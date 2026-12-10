import { foodMap, mealLabels, recipes } from "../data/catalog";
import {
  DayPlan,
  EAT_OUT_MAX_KCAL,
  EAT_OUT_MIN_KCAL,
  EAT_OUT_PRESETS,
  EAT_OUT_REBALANCE_FLOOR_KCAL,
  EatOutDay,
  FoodItem,
  GeneratorInput,
  LifestyleMode,
  MealPlanEntry,
  MealType,
  MonthlyPlan,
  NutrientKey,
  Recipe,
  RecipeIngredient,
  ShoppingListItem,
  ShoppingSectionGroup,
  WeeklyShoppingPlan
} from "../types";
import { addNutrients, buildProgress, defaultDailyTarget, emptyNutrients, ingredientsToNutrients, lifestyleDailyTarget, multiplyNutrients, percentage, round } from "./nutrition";

const mealOrder: MealType[] = ["desayuno", "media_manana", "comida", "merienda", "cena"];

// Pesos por franja del presupuesto diario de kcal [0036]. Son pesos
// derivados de las medias reales del catálogo permitido tras la [0036]
// (medidas con getAllowedRecipesByMeal, input base sin restricciones):
// desayuno 189,4 / media mañana 237,6 / comida 563,5 / merienda 392,8 /
// cena 558,6 kcal, suma 1941,9: 0,098/0,122/0,290/0,202/0,288, redondeados
// a 0,10/0,12/0,29/0,20/0,29 (suma 1,00). La media mañana se activa en
// esta pieza: sus 5 recetas existían en el catálogo desde antes pero
// mealOrder no la incluía, así que nunca se servían y su peso era 0.
// Con los pesos viejos de [0022] (0,07/0/0,34/0,24/0,35, derivados del
// catálogo airfryer con comidas de 866 y cenas de 887 kcal) la cena de
// Poco activo tendría 833 kcal de presupuesto y ninguna cena del catálogo
// nuevo llega a 735: la desviación por franja empujaría el día entero
// hacia abajo. La merienda queda como segunda comida pequeña con su peso
// rederivado (0,20, antes 0,24): no hizo falta cambiarlo por el
// reequilibrio, la media real (392,8) ya lo fija. Estos pesos SÍ se usan:
// buildDayPlan elige cada receta contra el presupuesto de su franja.
const mealWeights: Record<MealType, number> = {
  desayuno: 0.1,
  media_manana: 0.12,
  comida: 0.29,
  merienda: 0.2,
  cena: 0.29
};

// Revisión de alimentos excluidos del plan (2026-12-08): solo se excluye un
// alimento cuando hay un motivo concreto y documentado. Las alergias y las
// dietas ya las filtran isRecipeAllowed / isBoosterFoodAllowed, así que no
// hace falta bloquear aquí ningún alimento por esos motivos.
// - nutritional_yeast: COSTE POR GRAMO y DISPONIBILIDAD. Es el alimento más
//   caro del catálogo por gramo (3,45 € / 150 g) y su disponibilidad es
//   "media" en ambas cadenas; además su B12 es tan concentrada (17 mcg/100 g)
//   que pequeñas variaciones en gramos disparan ese nutriente.
// Eliminados de la lista por no tener motivo (2026-12-08):
// - avocado, chia, hummus, quinoa, soy_milk, tofu, uv_mushrooms: de precio
//   medio o bajo, disponibilidad alta y sin alérgenos más allá de los que ya
//   filtra el sistema de alergias. Varios son clave en modo vegano: el tofu y
//   la bebida de soja son las principales fuentes veganas de proteína, calcio
//   y B12, y los champiñones UV son la única fuente vegana de vitamina D del
//   catálogo además de la soja fortificada. Bloquearlos dejaba el plan vegano
//   sin desayunos y sin apenas variedad.
const disallowedFoodIds = new Set(["nutritional_yeast"]);

const preferredCuisineBonus = (recipe: Recipe, preferences: string[]) => {
  if (preferences.length === 0) {
    return 0;
  }

  return preferences.some((preference) =>
    `${recipe.title} ${recipe.cuisine} ${recipe.tags.join(" ")}`.toLowerCase().includes(preference.toLowerCase())
  )
    ? 1
    : 0;
};

// [0040] El tope de tiempo sube de 20 a 25 min: los tiempos declarados
// ahora son la suma de los minutos citados en los pasos (antes el
// declarado era menor que la suma en 96 recetas) y el máximo honesto es
// 25 min (tortilla de patata: 3 precalentar + 4 microondas + 18 cocinar).
// Sin este cambio, 13 recetas quedarían fuera del plan aunque sus pasos
// no hayan cambiado: solo se corrige el número que se muestra.
const isRecipePlanCompliant = (recipe: Recipe) =>
  recipe.preparationMinutes <= 25 &&
  recipe.ingredients.length <= 5 &&
  recipe.budget.costPerServing <= 3.5 &&
  recipe.ingredients.every((ingredient) => !disallowedFoodIds.has(ingredient.foodId));

const isRecipeAllowed = (recipe: Recipe, input: GeneratorInput) => {
  const recipeFoods = recipe.ingredients.map((ingredient) => foodMap[ingredient.foodId]).filter(Boolean);

  if (input.restrictions.vegan && recipeFoods.some((food) => !food.tags.includes("vegano"))) {
    return false;
  }

  if (!input.restrictions.vegan && input.restrictions.vegetarian && recipeFoods.some((food) => !food.tags.includes("vegetariano") && !food.tags.includes("vegano"))) {
    return false;
  }

  if (input.restrictions.glutenFree && recipeFoods.some((food) => food.allergens.includes("gluten"))) {
    return false;
  }

  if (input.restrictions.allergies.length > 0) {
    const blocked = new Set(input.restrictions.allergies.map((allergy) => allergy.toLowerCase()));
    if (recipeFoods.some((food) => food.allergens.some((allergen) => blocked.has(allergen.toLowerCase())))) {
      return false;
    }
  }

  return true;
};

// Misma lógica que isRecipeAllowed pero para un único alimento (un booster):
// si el alimento viola la dieta vegana/vegetariana, el modo sin gluten o
// alguna alergia, no se puede añadir como refuerzo nutricional.
const isBoosterFoodAllowed = (foodId: string, input: GeneratorInput): boolean => {
  const food = foodMap[foodId];
  if (!food) {
    return false;
  }

  if (input.restrictions.vegan && !food.tags.includes("vegano")) {
    return false;
  }

  if (!input.restrictions.vegan && input.restrictions.vegetarian && !food.tags.includes("vegetariano") && !food.tags.includes("vegano")) {
    return false;
  }

  if (input.restrictions.glutenFree && food.allergens.includes("gluten")) {
    return false;
  }

  if (input.restrictions.allergies.length > 0) {
    const blocked = new Set(input.restrictions.allergies.map((allergy) => allergy.toLowerCase()));
    if (food.allergens.some((allergen) => blocked.has(allergen.toLowerCase()))) {
      return false;
    }
  }

  return true;
};

// ---------------------------------------------------------------------------
// SESGO DE RECETAS POR MODO DE VIDA [0020]
// ---------------------------------------------------------------------------
// Las recetas no guardan kcal/macros: se calculan al vuelo con
// ingredientsToNutrients sobre los ingredientes tal como vienen en el
// catálogo (todas las recetas tienen servings: 1, así que las kcal de la
// receta son sus kcal por ración). La densidad proteica es gramos de
// proteína por cada 100 kcal (independiente de las raciones).
// Las métricas se calculan UNA sola vez por receta dentro de cada llamada
// (Map por id) y la ordenación se hace en getAllowedRecipesByMeal, una vez
// por generación: nunca se recalculan por día.
// - pasivo: SIN sesgo, devuelve el mismo orden de entrada (el orden actual
//   por bonus de preferencia, que getAllowedRecipesByMeal ya aplicó).
// - poco_activo: kcal por ración descendente (recetas algo más energéticas
//   primero), orden estable.
// - activo / muy_activo: densidad proteica descendente; desempate por
//   kcal por ración descendente y, como desempate final, el bonus de
//   preferencia existente; orden estable.
// Los filtros de dieta/alergias y isRecipePlanCompliant no se tocan: el
// sesgo solo reordena las recetas ya permitidas.
// ---------------------------------------------------------------------------

interface RecipeEnergyMetrics {
  caloriesPerServing: number;
  proteinPer100Kcal: number;
}

const recipeEnergyMetrics = (recipe: Recipe): RecipeEnergyMetrics => {
  const nutrients = ingredientsToNutrients(recipe.ingredients);
  const servings = recipe.servings > 0 ? recipe.servings : 1;
  const caloriesPerServing = nutrients.calories / servings;
  return {
    caloriesPerServing,
    proteinPer100Kcal: nutrients.calories > 0 ? (nutrients.protein / nutrients.calories) * 100 : 0
  };
};

export const sortRecipesByLifestyle = (
  inputRecipes: Recipe[],
  mode: LifestyleMode,
  preferences: string[] = []
): Recipe[] => {
  if (mode === "pasivo") {
    return [...inputRecipes];
  }

  // Métricas memoizadas por id dentro de esta llamada (una por receta).
  const metricsById = new Map<string, RecipeEnergyMetrics>();
  const metricsOf = (recipe: Recipe): RecipeEnergyMetrics => {
    const cached = metricsById.get(recipe.id);
    if (cached) {
      return cached;
    }
    const metrics = recipeEnergyMetrics(recipe);
    metricsById.set(recipe.id, metrics);
    return metrics;
  };

  return inputRecipes
    .map((recipe, index) => ({ recipe, index }))
    .sort((left, right) => {
      const leftMetrics = metricsOf(left.recipe);
      const rightMetrics = metricsOf(right.recipe);
      if (mode === "poco_activo") {
        return rightMetrics.caloriesPerServing - leftMetrics.caloriesPerServing || left.index - right.index;
      }
      // activo y muy_activo: densidad proteica, luego kcal, luego bonus.
      return (
        rightMetrics.proteinPer100Kcal - leftMetrics.proteinPer100Kcal ||
        rightMetrics.caloriesPerServing - leftMetrics.caloriesPerServing ||
        preferredCuisineBonus(right.recipe, preferences) - preferredCuisineBonus(left.recipe, preferences) ||
        left.index - right.index
      );
    })
    .map((entry) => entry.recipe);
};

export const getAllowedRecipesByMeal = (input: GeneratorInput): Record<MealType, Recipe[]> => {
  const mode = input.lifestyle ?? "pasivo";
  // [0039] Recetas dirigidas a unos modos (campo `lifestyles`): solo se
  // sirven en esos modos. Las densas ("alta-energia") solo existen para
  // activo y muy_activo, así que el plan de Pasivo y el de Poco activo
  // no ven ninguna receta nueva y no se mueven. El filtro vive aquí, el
  // único punto de entrada del plan (generación y cambios manuales):
  // la biblioteca de Recetas sigue mostrando todas las recetas.
  const filtered = recipes.filter(
    (recipe) =>
      isRecipeAllowed(recipe, input) &&
      isRecipePlanCompliant(recipe) &&
      (!recipe.lifestyles || recipe.lifestyles.includes(mode))
  );
  const groups = mealOrder.reduce(
    (accumulator, mealType) => {
      accumulator[mealType] = sortRecipesByLifestyle(
        filtered
          .filter((recipe) => recipe.mealType === mealType)
          .sort((left, right) => preferredCuisineBonus(right, input.preferences) - preferredCuisineBonus(left, input.preferences)),
        mode,
        input.preferences
      );
      return accumulator;
    },
    {} as Record<MealType, Recipe[]>
  );

  return groups;
};

// [0036] Sin sustitución del pan: la sustitución whole_bread ->
// gluten_free_bread en modo sin gluten era código muerto. Toda receta
// que lleva whole_bread queda excluida en modo sin gluten por
// isRecipeAllowed (whole_bread tiene el alérgeno "gluten"), así que
// ninguna receta seleccionada en ese modo llega aquí con pan; los
// boosters tampoco pueden añadirlo (isBoosterFoodAllowed bloquea el
// gluten). Por eso el alimento "gluten_free_bread" se eliminó del
// catálogo en esta pieza (junto con su referencia en
// whole_bread.alternativeIds) y la sustitución se quitó también de
// HomePage y CalendarPage (scaleSwappedIngredients), que la duplicaban
// para los cambios manuales. El parámetro glutenFree se conserva en la
// firma para no tocar los llamadores; el modo sin gluten sigue
// funcionando con las recetas que no llevan pan (10 desayunos, 4 medias
// mañanas, 17 comidas, 6 meriendas, 8 cenas permitidas). La sustitución
// de la pasta (whole_pasta -> gluten_free_pasta) ya se había eliminado
// en [0022] por el mismo motivo.
const scaleRecipeIngredients = (recipe: Recipe, factor: number, _glutenFree: boolean): RecipeIngredient[] =>
  recipe.ingredients.map((ingredient) => ({ ...ingredient, grams: round(ingredient.grams * factor) }));

const findFood = (foodId: string): FoodItem => foodMap[foodId];

// ---------------------------------------------------------------------------
// COMER FUERA (DÍA LIBRE) [0024]
// ---------------------------------------------------------------------------
// Un día libre sustituye una comida (solo "comida" o "cena") por una
// comida fuera de casa. La comida externa aporta SOLO kcal: sus macros y
// micros no se estiman (quedan a 0) porque inventarlos sería peor que
// reconocer que no se saben; la UI lo indica ("Macros no estimados") y
// los docs explican el efecto en la cobertura de proteína/micros de ese
// día. La comida sustituida no tiene ingredientes, así que tampoco entra
// en la lista de la compra (toShoppingList solo suma scaledIngredients).
// ---------------------------------------------------------------------------

// Prefijo de las recetas sintéticas de comer fuera: no están en el
// catálogo y nunca pasan por isRecipeAllowed/isRecipePlanCompliant; se
// construyen al generar el día y se reconocen por este prefijo (p. ej.
// para que "Cambiar receta" no las sustituya: ver applyOverridesToDays).
export const EAT_OUT_RECIPE_ID_PREFIX = "eat-out-";

export const isEatOutRecipe = (recipe: Recipe): boolean =>
  recipe.id.startsWith(EAT_OUT_RECIPE_ID_PREFIX);

// Sanea una lista de días libres: quita días fuera de rango, comidas que
// no son comida/cena y presets desconocidos; un mismo hueco (día:comida)
// solo puede tener un día libre y gana el último; las kcal de un preset
// conocido son las canónicas del preset (única fuente de verdad) y las de
// un personalizado se recortan a [300, 2500]. Devuelve la lista ordenada
// por día (y comida antes que cena). Sin días libres devuelve [].
export const sanitizeEatOuts = (eatOuts: EatOutDay[], days: number): EatOutDay[] => {
  const bySlot = new Map<string, EatOutDay>();
  for (const eatOut of eatOuts ?? []) {
    if (!eatOut || typeof eatOut.day !== "number" || eatOut.day < 1 || eatOut.day > days) {
      continue;
    }
    if (eatOut.mealType !== "comida" && eatOut.mealType !== "cena") {
      continue;
    }
    let calories: number;
    if (eatOut.preset === "personalizado") {
      const parsed = Math.round(Number(eatOut.calories));
      calories = Number.isFinite(parsed)
        ? Math.min(EAT_OUT_MAX_KCAL, Math.max(EAT_OUT_MIN_KCAL, parsed))
        : EAT_OUT_MIN_KCAL;
    } else if (eatOut.preset in EAT_OUT_PRESETS) {
      calories = EAT_OUT_PRESETS[eatOut.preset as keyof typeof EAT_OUT_PRESETS].calories;
    } else {
      continue;
    }
    bySlot.set(`${eatOut.day}:${eatOut.mealType}`, {
      day: eatOut.day,
      mealType: eatOut.mealType,
      preset: eatOut.preset,
      calories
    });
  }
  return [...bySlot.values()].sort(
    (a, b) => a.day - b.day || (a.mealType === "comida" ? -1 : 1)
  );
};

// ¿Dos inputs del generador describen el mismo plan? [0026-C-a] Compara
// por CONTENIDO, no por identidad de objeto: «Generar nuevo plan» crea
// siempre un input nuevo, así que comparar referencias borraría los
// cambios manuales aunque el formulario no hubiera cambiado (hallazgo H4
// de la auditoría [0026]). Con contenido igual, regenerar no borra nada
// ni mueve el anclaje de fechas; con contenido distinto, los cambios
// manuales eran del plan anterior y se limpian (ver PlannerProvider).
export const sameGeneratorInput = (a: GeneratorInput, b: GeneratorInput): boolean =>
  a.people === b.people &&
  a.days === b.days &&
  a.monthlyBudget === b.monthlyBudget &&
  a.lifestyle === b.lifestyle &&
  a.preferences.join(",") === b.preferences.join(",") &&
  a.restrictions.vegetarian === b.restrictions.vegetarian &&
  a.restrictions.vegan === b.restrictions.vegan &&
  a.restrictions.glutenFree === b.restrictions.glutenFree &&
  a.restrictions.allergies.join(",") === b.restrictions.allergies.join(",");

// Etiqueta visible de un día libre ("Burger King", "Chino", ...; el
// personalizado no tiene nombre de sitio).
export const eatOutPresetLabel = (eatOut: EatOutDay): string =>
  eatOut.preset === "personalizado" ? "Comida fuera de casa" : EAT_OUT_PRESETS[eatOut.preset].label;

// Receta sintética de la comida externa: título con el sitio, 0 minutos,
// sin ingredientes y sin coste. Sus nutrientes se ponen en la entrada del
// día (ver buildEatOutMealEntry), no aquí: la receta solo describe.
const buildEatOutRecipe = (eatOut: EatOutDay): Recipe => {
  const label = eatOutPresetLabel(eatOut);
  return {
    id: `${EAT_OUT_RECIPE_ID_PREFIX}${eatOut.day}-${eatOut.mealType}`,
    title: `${label} (comer fuera)`,
    mealType: eatOut.mealType,
    servings: 1,
    difficulty: "facil",
    preparationMinutes: 0,
    tags: ["comer-fuera"],
    cuisine: "comer-fuera",
    summary: `Comer fuera en ${label}: ${eatOut.calories} kcal por persona. Macros no estimados.`,
    steps: [
      `Comida fuera de casa en ${label}.`,
      "Macros no estimados: solo se cuentan las kcal de esta comida."
    ],
    ingredients: [],
    gallery: [],
    video: { searchQuery: label, fallbackImage: "", transcript: [] },
    budget: {
      estimatedCost: 0,
      costPerServing: 0,
      recommendedForBudget: false,
      monthlyFriendly: false,
      expensiveAlternatives: []
    }
  };
};

// Entrada de comida del día para un día libre: solo kcal (por persona ×
// personas), resto de nutrientes a 0, sin ingredientes. La nota explica
// en la UI que los macros no están estimados.
const buildEatOutMealEntry = (eatOut: EatOutDay, people: number): MealPlanEntry => {
  const nutrients = emptyNutrients();
  nutrients.calories = round(eatOut.calories * people);
  return {
    mealType: eatOut.mealType,
    recipe: buildEatOutRecipe(eatOut),
    scaledIngredients: [],
    nutrients,
    notes: [`Comer fuera: ${eatOutPresetLabel(eatOut)} · ${eatOut.calories} kcal por persona. Macros no estimados.`]
  };
};

// Comida que recibe los boosters ese día [0024]: la comida, salvo que ese
// día la comida sea comer fuera (entonces la cena); si también la cena es
// comer fuera, la merienda; el desayuno es el último recurso (nunca es
// comer fuera: los días libres solo son comida o cena). Sin días libres
// es siempre la comida, como en [0022].
export const boosterTargetMealForDay = (eatOutsToday: EatOutDay[]): MealType => {
  const eaten = new Set<MealType>(eatOutsToday.map((eatOut) => eatOut.mealType));
  if (!eaten.has("comida")) return "comida";
  if (!eaten.has("cena")) return "cena";
  if (!eaten.has("merienda")) return "merienda";
  return "desayuno";
};

// ---------------------------------------------------------------------------
// SELECCIÓN POR PRESUPUESTO DE KCAL [0021]
// ---------------------------------------------------------------------------
// Antes buildDayPlan usaba selectRecipeForDay, un round-robin determinista
// sobre el catálogo filtrado: la kcal diaria resultante era la media del
// catálogo (~2600 kcal base) fuera cual fuera el objetivo, así que Pasivo
// (2150) salía al 138 % y Muy activo (3070) al 91 %.
// La elección es conjunta sobre las 5 recetas del día: se evalúan todas
// las combinaciones (una receta permitida por franja) y se elige la de
// menor puntuación:
//   |total del día − objetivo del día|
//     + FRANJA_DEVIATION_WEIGHT × Σ |kcal de la franja − presupuesto de la franja|
//     + USAGE_PENALTY_KCAL × Σ usos previos de cada receta en su franja
//     + COST_SCORE_WEIGHT × Σ coste por ración de la combinación
// DESVIACIÓN RESPECTO A LA PROPUESTA DE LA INVESTIGACIÓN [0021]: la
// investigación proponía elección glotona por franja contra el presupuesto
// acumulado. Al implementarla, la última franja (cena) no podía compensar
// lo elegido antes: con penalización por uso 100, un día de Pasivo salía a
// 2576 kcal (+19,8 %) por una cena forzada de 941 kcal, y la variedad de
// cena se quedaba en 7 recetas (la banda ±20 % solo contiene 2 cenas en
// Pasivo). La elección conjunta resuelve ambas cosas — cada día se acerca
// al objetivo como un todo (rango medido 2122–2190 kcal en Pasivo, todos
// los días dentro de ±5 %) y la variedad llega a 8–13 por franja — al
// precio de evaluar ~20.000 combinaciones por día (~0,3 s por plan).
// El primer término acerca el total al objetivo; el segundo mantiene cada
// comida cerca de su presupuesto (pesos de mealWeights) para que el día no
// se compense con una comida enorme y una cena mínima; el tercero reparte
// los usos entre todas las recetas permitidas (variedad); el cuarto
// mantiene la compra dentro del presupuesto (ver COST_SCORE_WEIGHT).
// Todo es determinista: sin azar, mismo input → mismo plan. Las kcal por
// ración se calculan una sola vez por generación (kcalByRecipeId) y se
// comparan en términos por persona (las recetas tienen servings: 1 y se
// escalan por personas, así que la comparación no depende de input.people).
// ---------------------------------------------------------------------------

// Kcal que "cuesta" repetir una receta en la misma franja dentro del mes:
// con 50 kcal, una receta usada 3 veces (150 de penalización) pierde
// frente a otra sin usar que esté hasta 150 kcal más lejos del objetivo.
// [0022] Antes 100: con el catálogo airfryer la suma de medias (2397)
// está mucho más cerca del objetivo de Pasivo (2150) que en [0021]
// (~2600), así que Muy activo (3070) necesita repetir las recetas más
// energéticas y la penalización de 100 lo empujaba hacia abajo (media
// 2877, 93,7 %, 17/30 días dentro de ±5 %). Con 50, Muy activo llega al
// 99 % y la variedad se mantiene (los tests exigen >= 8 por franja).
const USAGE_PENALTY_KCAL = 50;

// Peso de la desviación por franja en la puntuación del día: 0,5 kcal de
// penalización por cada kcal que una franja se aleja de su presupuesto.
const FRANJA_DEVIATION_WEIGHT = 0.5;

// Peso del coste en la puntuación del día: 100 kcal de penalización por
// cada euro de coste por ración de la combinación. Sin él, el plan de Muy
// activo se iba a ~254 €/mes (por encima de los 250 €) porque a 3070 kcal
// el plan necesita más cantidad y el redondeo a packs de la compra lo
// empuja por encima del presupuesto. [0021] Era 70 y el plan de Muy
// activo quedaba en ~246 €; [0022] con los boosters ampliados (leche
// 200 g/día, tope total 170) el coste subió a 250,72 € y con 100 vuelve
// a ~247 € sin perder precisión (todos los días dentro de ±5 %). El peso
// sigue siendo bajo frente a la penalización por uso para que el coste no
// aplaste la variedad ni la precisión de kcal.
// Margen de desempate por coste [0021]: entre las combinaciones cuya
// puntuación está a menos de 15 kcal de la mejor, se elige la más barata
// (suma de costPerServing de las 5 recetas). El coste mensual real se
// calcula por packs (toShoppingList), así que el coste por ración es una
// aproximación suficiente para mantenerlo a raya.
const COST_SCORE_WEIGHT = 100;
const COST_TIEBREAK_KCAL = 15;

const buildDayPlan = (
  dayNumber: number,
  availableRecipes: Record<MealType, Recipe[]>,
  input: GeneratorInput,
  dayTargetCaloriesPerPerson: number,
  kcalByRecipeId: Map<string, number>,
  usageByMeal: Record<MealType, Map<string, number>>,
  boosterReserveKcalPerPerson: number,
  boosterTargetMeal: MealType,
  fixedMeals: EatOutDay[]
): DayPlan => {
  // Franjas fijas (comer fuera, [0024]) y libres. [0025] SELECCIÓN
  // SOMBRA: la elección conjunta se hace sobre las 5 franjas, incluida
  // la fija, con una receta "sombra" para esa franja que luego se
  // descarta y se sustituye por la comida externa. Antes ([0024]) la
  // búsqueda solo recorría las franjas libres y su objetivo era la suma
  // de SUS presupuestos: como en un día normal las comidas libres suman
  // ~290 kcal más que sus presupuestos (lo compensa una cena pequeña),
  // al fijar la cena el optimizador encogía las demás comidas para
  // acercarse a ese subtotal (la comida del día 1 pasaba de Garbanzos
  // 894 kcal a Hamburguesa de lentejas 832 kcal sin avisar, y en el día
  // 10 cambiaban desayuno y comida). Con la selección sombra el paisaje
  // de puntuación es EXACTAMENTE el de un día normal con el mismo
  // objetivo y el mismo estado de usos, así que las comidas libres salen
  // las mismas que sin día libre: solo cambia la comida sustituida. El
  // exceso real del día libre es entonces comer-fuera − receta
  // sustituida, y es lo que el reequilibrio reparte entre los días
  // posteriores (ver generateMonthlyPlan). La receta sombra NO consume
  // uso (no se sirve) y sus kcal NO entran en el total del día: solo
  // existe para que la elección de las demás no se deforme.
  const fixedByMeal = new Map<MealType, EatOutDay>(fixedMeals.map((eatOut) => [eatOut.mealType, eatOut]));
  // Presupuesto por franja (por persona) para las 5 franjas. A la comida
  // que recibe los boosters se le descuenta la kcal real de los boosters
  // de ese día, que se añaden después sobre esa comida (ver
  // generateMonthlyPlan): así el total del día, con boosters incluidos,
  // es el que se acerca al objetivo. [0022] Antes la reserva era del
  // desayuno; con desayunos de ~170 kcal la reserva (~50-100 kcal) no
  // cabe en el desayuno. [0024] La comida que recibe los boosters puede
  // no ser la comida (ver boosterTargetMealForDay): si la comida es comer
  // fuera, van a la cena. La franja fija nunca es la de los boosters.
  const mealBudgets = new Map<MealType, number>();
  for (const mealType of mealOrder) {
    mealBudgets.set(
      mealType,
      dayTargetCaloriesPerPerson * mealWeights[mealType] -
        (mealType === boosterTargetMeal ? boosterReserveKcalPerPerson : 0)
    );
  }
  // Objetivo de la puntuación: suma de los 5 presupuestos (ya con la
  // reserva descontada) = objetivo del día menos la reserva, como en
  // [0021]-[0023] y como sin días libres. Las kcal fijas de comer fuera
  // NO entran en la puntuación: su exceso es lo que se reparte después.
  const scoringTarget = mealOrder.reduce((sum, mealType) => sum + (mealBudgets.get(mealType) ?? 0), 0);
  const selectionLists = mealOrder.map((mealType) => availableRecipes[mealType]);

  // Puntuación de una combinación: distancia del total al objetivo, más
  // desviación por franja, más penalización por usos previos, más coste.
  // En un día libre el total es el de la combinación sombra (las 5
  // recetas elegidas, incluida la de la franja fija, que luego se
  // sustituye): así el exceso del día libre NO se compensa encogiendo
  // las demás comidas de ese día, sino en los días posteriores (ver
  // generateMonthlyPlan).
  //
  // [0036] La puntuación se acumula de forma incremental durante la
  // enumeración, en vez de recalcularse por combinación: con la media
  // mañana activa las combinaciones por día pasan de ~48.000 a ~240.000
  // (14×5×22×12×13) y recalcular cada una con su copia de array dejaba
  // cada generación de plan en decenas de segundos. Por franja se
  // precalcula, una sola vez por día, la parte de la puntuación que no
  // depende del resto de la combinación (desviación por franja +
  // penalización por usos, ya topada) y el coste; en la hoja solo falta
  // |total − objetivo|. La fórmula es la misma que antes, término a
  // término y en el mismo orden de suma.
  // La penalización se topa en 3 usos solo en franjas con menos de 8
  // recetas permitidas: ahí cada receta se usa 4+ veces en 30 días y
  // sin tope la penalización (600) pesaría más que la distancia al
  // objetivo, hundiendo la media diaria (p. ej. vegano Pasivo pasaba
  // del 89,6 % al 97,2 % con el tope). Con 8+ recetas la variedad de
  // 8 es alcanzable y la penalización no se topa, para que la rotación
  // no se agote a mitad de mes.
  interface ScoredRecipe {
    recipe: Recipe;
    kcal: number;
    cost: number;
    partial: number;
  }
  const scoredLists: ScoredRecipe[][] = selectionLists.map((list, index) => {
    const budget = mealBudgets.get(mealOrder[index]) ?? 0;
    return list.map((recipe) => {
      const kcal = kcalByRecipeId.get(recipe.id) ?? 0;
      const uses = usageByMeal[mealOrder[index]].get(recipe.id) ?? 0;
      const cappedUses = list.length < 8 ? Math.min(uses, 3) : uses;
      return {
        recipe,
        kcal,
        cost: recipe.budget.costPerServing,
        partial:
          FRANJA_DEVIATION_WEIGHT * Math.abs(kcal - budget) + USAGE_PENALTY_KCAL * cappedUses
      };
    });
  });

  // Dos pasadas sobre las combinaciones (sin días libres son
  // 14×5×22×12×13 ≈ 240.000 por día; con días libres las mismas, porque
  // la franja fija también participa con su receta sombra): primero la
  // mejor puntuación, luego la más barata entre las casi-mejores. Sin
  // almacenar combinaciones. La enumeración es recursiva para recorrer
  // las 5 franjas sin anidar cinco bucles a mano.
  // Poda exacta (branch-and-bound): la puntuación parcial acumulada
  // (desviación + usos + coste) más |total − objetivo| solo puede crecer
  // al añadir franjas, porque todos los términos son >= 0; si la parcial
  // ya supera el umbral de la pasada, ninguna combinación de esa rama
  // puede mejorar el resultado y se poda sin cambiarlo. En la primera
  // pasada el umbral es la mejor puntuación vista hasta ahora (solo
  // puede bajar, así que podar contra ella es seguro); en la segunda,
  // bestScore + COST_TIEBREAK_KCAL.
  const forEachCombination = (
    callback: (chosen: Recipe[], score: number, cost: number) => void,
    pruneAbove: () => number
  ): void => {
    const chosen: Recipe[] = [];
    const walk = (index: number, partial: number, cost: number, total: number): void => {
      if (index === scoredLists.length) {
        callback(chosen, partial + Math.abs(total - scoringTarget) + COST_SCORE_WEIGHT * cost, cost);
        return;
      }
      for (const scored of scoredLists[index]) {
        const nextPartial = partial + scored.partial;
        const nextCost = cost + scored.cost;
        if (nextPartial + COST_SCORE_WEIGHT * nextCost > pruneAbove()) {
          continue;
        }
        chosen.push(scored.recipe);
        walk(index + 1, nextPartial, nextCost, total + scored.kcal);
        chosen.pop();
      }
    };
    walk(0, 0, 0, 0);
  };

  let bestScore = Number.POSITIVE_INFINITY;
  forEachCombination(
    (_, score) => {
      if (score < bestScore) {
        bestScore = score;
      }
    },
    () => bestScore
  );

  let bestCombination: Recipe[] | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  let bestCombinationScore = Number.POSITIVE_INFINITY;
  forEachCombination(
    (chosen, score, cost) => {
      if (score > bestScore + COST_TIEBREAK_KCAL) {
        return;
      }
      if (cost < bestCost || (cost === bestCost && score < bestCombinationScore)) {
        bestCombination = [...chosen];
        bestCost = cost;
        bestCombinationScore = score;
      }
    },
    () => bestScore + COST_TIEBREAK_KCAL
  );

  // generateMonthlyPlan ya garantiza que ninguna lista está vacía.
  const selected = bestCombination as Recipe[] | null;
  if (!selected) {
    throw new Error("No se pudo elegir la combinación del día.");
  }
  const selectedByMeal = new Map<MealType, Recipe>();
  for (let index = 0; index < selected.length; index++) {
    const mealType = mealOrder[index];
    selectedByMeal.set(mealType, selected[index]);
    // [0025] La receta sombra de una franja fija NO consume uso: esa
    // comida no se sirve (la sustituye comer fuera). Solo las comidas
    // libres cuentan para la variedad de los días siguientes.
    if (fixedByMeal.has(mealType)) {
      continue;
    }
    usageByMeal[mealType].set(
      selected[index].id,
      (usageByMeal[mealType].get(selected[index].id) ?? 0) + 1
    );
  }

  const meals = mealOrder.map((mealType) => {
    const fixed = fixedByMeal.get(mealType);
    if (fixed) {
      return buildEatOutMealEntry(fixed, input.people);
    }
    const selectedRecipe = selectedByMeal.get(mealType) as Recipe;
    const scaledIngredients = scaleRecipeIngredients(selectedRecipe, input.people, input.restrictions.glutenFree);

    return {
      mealType,
      recipe: selectedRecipe,
      scaledIngredients,
      nutrients: ingredientsToNutrients(scaledIngredients),
      notes: [
        `Objetivo aproximado del bloque: ${Math.round((mealBudgets.get(mealType) ?? 0) * input.people)} kcal.`,
        `Receta base: ${mealLabels[mealType]}.`
      ]
    };
  });

  const totals = meals.reduce((accumulator, meal) => addNutrients(accumulator, meal.nutrients), emptyNutrients());
  return { day: dayNumber, meals, totals };
};

export const toShoppingList = (days: DayPlan[]): { shoppingList: ShoppingSectionGroup[]; totalEstimatedCost: number } => {
  const gramsByFood = new Map<string, number>();

  for (const day of days) {
    for (const meal of day.meals) {
      for (const ingredient of meal.scaledIngredients) {
        gramsByFood.set(ingredient.foodId, round((gramsByFood.get(ingredient.foodId) ?? 0) + ingredient.grams));
      }
    }
  }

  const items: ShoppingListItem[] = Array.from(gramsByFood.entries()).map(([foodId, gramsNeeded]) => {
    const food = findFood(foodId);
    const mercadonaProduct = food.supermarkets.find(p => p.chain === "Mercadona");
    const chosenProduct = mercadonaProduct ?? [...food.supermarkets].sort((left, right) => left.price / left.packSizeGrams - right.price / right.packSizeGrams)[0];
    const packsNeeded = Math.max(1, Math.ceil(gramsNeeded / chosenProduct.packSizeGrams));
    const estimatedCost = round(packsNeeded * chosenProduct.price);

    return {
      foodId,
      productName: food.name,
      chain: chosenProduct.chain,
      section: chosenProduct.section,
      gramsNeeded: round(gramsNeeded),
      packsNeeded,
      estimatedCost,
      availability: chosenProduct.availability,
      alternatives: food.alternativeIds.map((id) => foodMap[id]?.name).filter(Boolean),
      url: chosenProduct.url
    };
  });

  const groupedMap = new Map<string, ShoppingSectionGroup>();

  for (const item of items.sort((left, right) => left.chain.localeCompare(right.chain) || left.section.localeCompare(right.section) || left.productName.localeCompare(right.productName))) {
    const key = `${item.chain}-${item.section}`;

    if (!groupedMap.has(key)) {
      groupedMap.set(key, { chain: item.chain, section: item.section, items: [] });
    }

    groupedMap.get(key)!.items.push(item);
  }

  const shoppingList = Array.from(groupedMap.values());
  const totalEstimatedCost = round(items.reduce((sum, item) => sum + item.estimatedCost, 0));

  return { shoppingList, totalEstimatedCost };
};

export const buildWeeklyShopping = (days: DayPlan[]): WeeklyShoppingPlan[] => {
  const weeklyPlans: WeeklyShoppingPlan[] = [];

  for (let index = 0; index < days.length; index += 7) {
    const weekDays = days.slice(index, index + 7);
    const ingredientUsage = new Map<string, number>();

    for (const day of weekDays) {
      for (const meal of day.meals) {
        for (const ingredient of meal.scaledIngredients) {
          ingredientUsage.set(ingredient.foodId, round((ingredientUsage.get(ingredient.foodId) ?? 0) + ingredient.grams));
        }
      }
    }

    const highlights = Array.from(ingredientUsage.entries())
      .sort((left, right) => right[1] - left[1])
      .slice(0, 4)
      .map(([foodId]) => findFood(foodId).name);

    const { shoppingList, totalEstimatedCost } = toShoppingList(weekDays);

    weeklyPlans.push({
      week: weeklyPlans.length + 1,
      startDay: weekDays[0].day,
      endDay: weekDays[weekDays.length - 1].day,
      shoppingList,
      estimatedCost: totalEstimatedCost,
      reuseHighlights: highlights,
      wasteTips: [
        `Prioriza primero ${highlights.slice(0, 2).join(" y ").toLowerCase()} para reutilizarlos en varias recetas de la semana.`,
        "Lava y corta verduras en una sola tanda para desayunos, comidas y cenas.",
        "Reserva sobrantes de la airfryer (pollo, patata o garbanzos) para la siguiente receta del mismo bloque semanal."
      ]
    });
  }

  return weeklyPlans;
};

// Lista de la compra completa (mensual + semanal) a partir de unos días
// efectivos: sirve tanto para el plan generado como para el plan con los
// cambios manuales del calendario ya aplicados.
export const buildShoppingFromDays = (days: DayPlan[]): { shoppingList: ShoppingSectionGroup[]; totalEstimatedCost: number; weeklyShopping: WeeklyShoppingPlan[] } => {
  const { shoppingList, totalEstimatedCost } = toShoppingList(days);
  const weeklyShopping = buildWeeklyShopping(days);
  return { shoppingList, totalEstimatedCost, weeklyShopping };
};

// Reconstruye los días efectivos aplicando los cambios manuales del
// calendario (overrides "dia:tipoComida" -> id de receta). Misma lógica que
// CalendarPage: solo recetas permitidas por las restricciones del plan,
// ingredientes escalados por personas (con sustitución sin gluten) y
// nutrientes recalculados. Los overrides que ya no existen o que apuntan
// a la receta original se ignoran.
export const applyOverridesToDays = (
  days: DayPlan[],
  overrides: Record<string, string>,
  input: GeneratorInput
): DayPlan[] => {
  if (Object.keys(overrides).length === 0) {
    return days;
  }

  const allowedByMeal = getAllowedRecipesByMeal(input);

  return days.map((day) => {
    let changed = false;
    const meals = day.meals.map((meal) => {
      // [0024] Una comida de comer fuera no se puede cambiar por una
      // receta del catálogo: el día libre se quita desde el Calendario.
      // Si había un cambio manual guardado en ese hueco y luego se marca
      // comer fuera, el cambio queda ignorado (y vuelve a valer si se
      // quita el día libre).
      if (isEatOutRecipe(meal.recipe)) {
        return meal;
      }
      const overrideId = overrides[`${day.day}:${meal.mealType}`];
      if (!overrideId || overrideId === meal.recipe.id) {
        return meal;
      }
      const replacement = allowedByMeal[meal.mealType]?.find((recipe) => recipe.id === overrideId);
      if (!replacement) {
        return meal;
      }
      changed = true;
      const scaledIngredients = scaleRecipeIngredients(replacement, input.people, input.restrictions.glutenFree);
      return {
        ...meal,
        recipe: replacement,
        scaledIngredients,
        nutrients: ingredientsToNutrients(scaledIngredients),
        notes: [`Receta cambiada manualmente. Receta original: ${meal.recipe.title}.`]
      };
    });

    if (!changed) {
      return day;
    }

    return {
      ...day,
      meals,
      totals: meals.reduce((total, meal) => addNutrients(total, meal.nutrients), emptyNutrients())
    };
  });
};

const calculateBudgetStatus = (totalCost: number, budget: number): MonthlyPlan["budgetStatus"] => {
  if (totalCost <= budget * 0.9) {
    return "dentro";
  }

  if (totalCost <= budget) {
    return "ajustado";
  }

  return "excedido";
};

// ---------------------------------------------------------------------------
// BOOSTERS (rediseño 2026-12-08)
// ---------------------------------------------------------------------------
// Antes los boosters eran gramos fijos inventados (p. ej. 50 g de huevo para
// vitamina D) que no tenían en cuenta el déficit real, no se escalaban por
// personas y, en el caso de la vitamina K, usaban lechuga, que en el catálogo
// tiene 0 mcg de vitamina K por 100 g. Ahora la dosis se calcula desde los
// nutrientes por 100 g del propio catálogo y el déficit real del plan.
//
// FÓRMULA (por persona y día, para cada nutriente con cobertura < 90 %):
//   déficitDiarioPorPersona = (objetivoMensual - totalActual) / (días * personas)
//   gramosParaCubrirDéficit = déficitDiarioPorPersona / (nutrientePor100g / 100)
//   gramosTope = (0,25 * objetivoDiarioPorPersona) / (nutrientePor100g / 100)
//   dosis = min(gramosParaCubrirDéficit, gramosTope), redondeada HACIA ABAJO
//           a múltiplos de 5 g (así nunca se supera el objetivo ni el tope).
//   Si la dosis queda por debajo de 10 g por persona y día, se omite: es una
//   cantidad impracticable en cocina y en la lista de la compra.
//
// TOPE CONSERVADOR [0036: 30 %, antes 25 %]: un booster no aporta en un
// día más del 30 % del objetivo diario por persona de ese nutriente. Es un tope conservador definido desde
// el propio repo (no hay límites superiores de fuentes externas en el
// catálogo): la dosis se limita además al déficit real cuando este es menor
// que el tope, así que el nutriente nunca supera el objetivo por culpa de un
// booster. En ningún caso un booster puede por sí solo disparar un nutriente
// a valores absurdos.
// La dosis final se escala por personas (gramosPorDía = dosis * personas) y
// se añade a la comida de cada día, fusionándose con la línea existente si la
// comida ya lleva ese alimento (sin duplicar el mismo alimento en un día).
// Cada alimento solo se usa una vez como booster en todo el mes: si un
// alimento ya cubre un nutriente, el siguiente nutriente usa su siguiente
// candidato. Los candidatos se prueban en orden y solo valen si respetan la
// dieta y las alergias (isBoosterFoodAllowed) y si aportan algo de ese
// nutriente en el catálogo (nutrientePor100g > 0).
// ---------------------------------------------------------------------------

// Solo se refuerzan micronutrientes y fibra: energía, proteínas, hidratos y
// grasas dependen de la elección de recetas, no de un refuerzo puntual.
const BOOSTER_COVERAGE_THRESHOLD = 90; // % de cobertura mensual por debajo de la cual se refuerza
const BOOSTER_MAX_DAILY_SHARE = 0.30; // tope conservador: 30 % del objetivo diario por persona (25 % hasta [0036])
const BOOSTER_MIN_GRAMS_PER_PERSON = 10; // dosis mínima practicable por persona y día
const BOOSTER_GRAM_STEP = 5; // la dosis se redondea hacia abajo a múltiplos de 5 g
// TOPE DE ENERGÍA [0036, subido de 90 a 120]: un booster no puede
// aportar más de 120 kcal/día por persona. Si la dosis calculada supera
// el tope se rechaza ese candidato y se prueba el siguiente; si ninguno
// cabe, ese nutriente queda sin refuerzo. [0021] El tope nació en 50:
// sin él, el booster de zinc (165 g de garbanzos) añadía 271 kcal/día
// por sí solo y los boosters sumaban ~370 kcal/día en Pasivo. [0022] Con
// 50, el calcio quedaba fuera (leche 200 g = 84 kcal no cabía) y con 90
// cabían calcio (84) y vitamina E (almendras 10 g = 58). [0036] Con 90 y
// el 25 %, la leche se quedaba en 200 g (84 kcal, tope del 25 % del
// calcio) y, al perder las sardinas como fuente de vitamina D/B12/calcio,
// las coberturas caían (Pasivo: vitamina D 44 %, calcio 58 %,
// vitamina E 70 %). Con 120 y el 30 %, la dosis máxima de leche sube a
// 250 g (105 kcal) y las almendras a 15 g (87 kcal). En la práctica, en
// Pasivo la leche NO se añade: el total (220) se agota con B12 + C + D
// + E (huevo 20 g, naranja 35 g, champiñones UV 45 g, almendras 15 g =
// 142 kcal/día) y la leche (105 kcal) lo superaría, así que el calcio
// sigue sin booster directo y solo sube al 61 % por la naranja y las
// almendras; la vitamina D sube al 50 % (champiñones 45 g en vez de
// 35 g) y la vitamina E al 79 % (almendras 15 g en vez de 10 g). El
// vegano-Activo pasa del 94,9 % al 96,5 % (dentro de ±5 %). Las dosis
// siguen siendo practicables en cocina (un puñado de almendras, un
// huevo). La reserva de la comida descuenta esa kcal del presupuesto,
// así que el total del día no se dispara (medido: Pasivo 100,0 %,
// 30/30 días dentro de ±5 %).
const BOOSTER_MAX_KCAL_PER_DAY = 120;
// TOPE TOTAL DE ENERGÍA [0036, subido de 170 a 220]: todos los boosters
// juntos no pueden aportar más de 220 kcal/día por persona. [0021] Era
// 100 y [0022] lo subió a 170 para que cupiera la leche tras C + D + E
// (~84 kcal). [0036] Con los topes por booster y por nutriente subidos,
// la suma real medida es 142 kcal/día en Pasivo y 190 en Activo: el tope
// de 220 no es el que limita, sino el déficit y el tope del 30 % por
// nutriente (por eso subirlo más no añadiría kcal: planBoosters solo
// refuerza nutrientes por debajo del 90 %). Si un booster haría superar
// el total, se prueba el siguiente candidato de ese nutriente y, si
// ninguno cabe, ese nutriente queda sin refuerzo. El orden de prioridad
// es el de nutrientKeys: la vitamina D se refuerza antes que el
// magnesio, que es el que se cae cuando el total no da para todo.
const BOOSTER_MAX_TOTAL_KCAL_PER_DAY = 220;

// [0036] "sardines" ya no está en el catálogo (David no come pescado:
// la fase del catálogo sustituyó las 3 recetas de pescado y eliminó el
// alimento), así que era un candidato muerto: calculateBoosterGrams
// devolvía null e isBoosterFoodAllowed false para él. Se quita de
// vitamina D, B12 y calcio. La vitamina D pierde así su tercera fuente
// y gana la bebida de soja fortificada (1,2 mcg/100 g), que ya era
// candidata de B12 y calcio: con champiñones UV y huevo son las únicas
// fuentes de vitamina D que quedan en el catálogo.
const nutrientBoosterCandidates: Record<string, string[]> = {
  vitaminD: ["uv_mushrooms", "egg", "soy_milk"],
  vitaminB12: ["egg", "soy_milk"],
  calcium: ["milk", "soy_milk", "tofu"],
  iron: ["lentils", "spinach", "cocoa_powder"],
  vitaminC: ["orange", "kiwi", "broccoli"],
  vitaminA: ["carrot", "sweet_potato", "spinach"],
  vitaminE: ["almonds", "olive_oil"],
  vitaminK: ["spinach", "broccoli", "olive_oil"],
  magnesium: ["almonds", "cocoa_powder", "oats"],
  zinc: ["chickpeas", "lentils", "chicken", "oats"],
  fiber: ["lentils", "chickpeas", "oats", "almonds"]
};

// Dosis en gramos por persona y día para cubrir (hasta el tope) el déficit de
// un nutriente con un alimento concreto. Devuelve null si el alimento no
// aporta ese nutriente o si la dosis resultante no es practicable.
const calculateBoosterGramsPerPerson = (
  foodId: string,
  nutrientKey: NutrientKey,
  deficitPerPersonPerDay: number,
  dailyTargetPerPerson: number
): number | null => {
  const food = foodMap[foodId];
  if (!food) {
    return null;
  }

  const per100g = food.nutrientsPer100g[nutrientKey];
  if (!per100g || per100g <= 0) {
    return null;
  }

  const gramsForDeficit = (deficitPerPersonPerDay / per100g) * 100;
  const gramsForCap = ((BOOSTER_MAX_DAILY_SHARE * dailyTargetPerPerson) / per100g) * 100;
  const grams = Math.floor(Math.min(gramsForDeficit, gramsForCap) / BOOSTER_GRAM_STEP) * BOOSTER_GRAM_STEP;

  if (grams < BOOSTER_MIN_GRAMS_PER_PERSON) {
    return null;
  }

  // Tope de energía [0021]: la dosis no puede aportar más de
  // BOOSTER_MAX_KCAL_PER_DAY por persona y día; si lo supera, el llamador
  // prueba el siguiente candidato de la lista.
  const kcalPerDay = (food.nutrientsPer100g.calories * grams) / 100;
  if (kcalPerDay > BOOSTER_MAX_KCAL_PER_DAY) {
    return null;
  }

  return grams;
};

// Decide qué boosters aplicar y con qué dosis (por persona y día), sin
// tocar los días: es la primera mitad del antiguo applyBoosters. La
// segunda mitad (applyBoosterPlan) aplica esta lista fija a unos días.
// Separarlas permite [0021] calcular primero los boosters sobre un plan
// base, reservar su kcal en el presupuesto de comida, regenerar los días
// con esa reserva, volver a planificar sobre los nuevos totales (las
// comidas más ligeras pueden dejar algún nutriente por debajo del 90 %)
// y aplicar la segunda lista a los días definitivos.
// La selección es secuencial por nutriente y actualiza los totales
// acumulados tras cada booster, para que el siguiente nutriente se evalúe
// con la cobertura real ya reforzada (incluidos los nutrientes que cada
// alimento aporta de propina).
export interface PlannedBooster {
  foodId: string;
  gramsPerPerson: number;
}

const planBoosters = (
  monthlyTotals: ReturnType<typeof emptyNutrients>,
  monthlyTarget: ReturnType<typeof defaultDailyTarget>,
  input: GeneratorInput
): PlannedBooster[] => {
  const boosters: PlannedBooster[] = [];
  let currentTotals = { ...monthlyTotals };
  // Kcal/día por persona que ya aportan los boosters elegidos: el tope
  // total (220 kcal/día desde [0036]) se comprueba aquí, candidato a candidato.
  let boosterKcalSoFar = 0;
  // Un mismo alimento solo se añade una vez como booster en todo el mes
  // (por ejemplo el huevo cubre vitamina D y B12, las almendras vitamina E
  // y magnesio): así no aparece duplicado en el mismo día.
  const boostedFoodIds = new Set<string>();

  const nutrientKeys = Object.keys(monthlyTarget) as (keyof typeof monthlyTarget)[];

  for (const nutrientKey of nutrientKeys) {
    const candidates = nutrientBoosterCandidates[nutrientKey];
    if (!candidates) {
      continue;
    }

    const target = monthlyTarget[nutrientKey];
    const current = currentTotals[nutrientKey] ?? 0;
    const coverage = target > 0 ? (current / target) * 100 : 100;

    if (coverage >= BOOSTER_COVERAGE_THRESHOLD) {
      continue;
    }

    // Déficit mensual repartido por persona y día, y objetivo diario por
    // persona (el objetivo mensual ya incluye días y personas).
    const deficitPerPersonPerDay = (target - current) / (input.days * input.people);
    const dailyTargetPerPerson = target / (input.days * input.people);
    if (deficitPerPersonPerDay <= 0 || dailyTargetPerPerson <= 0) {
      continue;
    }

    // Primer candidato permitido por dieta/alergias, no usado ya como
    // booster y con una dosis calculable y practicable (incluido el tope
    // de kcal: si la dosis supera BOOSTER_MAX_KCAL_PER_DAY (120 desde
    // [0036]), o si sumada a los boosters ya elegidos supera
    // BOOSTER_MAX_TOTAL_KCAL_PER_DAY (220), se prueba el siguiente candidato).
    let chosenFoodId: string | null = null;
    let gramsPerPerson = 0;
    for (const candidate of candidates) {
      if (boostedFoodIds.has(candidate) || !isBoosterFoodAllowed(candidate, input)) {
        continue;
      }
      const grams = calculateBoosterGramsPerPerson(candidate, nutrientKey, deficitPerPersonPerDay, dailyTargetPerPerson);
      if (grams === null) {
        continue;
      }
      const candidateFood = foodMap[candidate];
      const candidateKcal = candidateFood ? (candidateFood.nutrientsPer100g.calories * grams) / 100 : 0;
      if (boosterKcalSoFar + candidateKcal > BOOSTER_MAX_TOTAL_KCAL_PER_DAY) {
        continue;
      }
      chosenFoodId = candidate;
      gramsPerPerson = grams;
      break;
    }

    if (!chosenFoodId) {
      continue;
    }

    boostedFoodIds.add(chosenFoodId);
    boosters.push({ foodId: chosenFoodId, gramsPerPerson });
    const chosenFood = foodMap[chosenFoodId];
    if (chosenFood) {
      boosterKcalSoFar += (chosenFood.nutrientsPer100g.calories * gramsPerPerson) / 100;
    }
    // Actualizar los totales acumulados con lo que aporta este booster en
    // todo el mes, para que el siguiente nutriente se evalúe con la
    // cobertura real ya reforzada.
    const nutrientsPerDay = ingredientsToNutrients([{ foodId: chosenFoodId, grams: gramsPerPerson * input.people }]);
    currentTotals = addNutrients(currentTotals, multiplyNutrients(nutrientsPerDay, input.days));
  }

  return boosters;
};

// Kcal por persona y día que aporta una lista de boosters planificados.
const boosterKcalPerPersonPerDay = (boosters: PlannedBooster[]): number =>
  boosters.reduce((sum, booster) => {
    const food = foodMap[booster.foodId];
    if (!food) {
      return sum;
    }
    return sum + (food.nutrientsPer100g.calories * booster.gramsPerPerson) / 100;
  }, 0);

// Aplica una lista fija de boosters (planBoosters) a unos días: la dosis se
// escala por personas y se añade a la comida de cada día, fusionándose con
// la línea existente si la comida ya lleva ese alimento. [0024] Si ese día
// la comida es comer fuera, los boosters van a la comida que toca ese día
// (ver boosterTargetMealForDay): nunca se añaden ingredientes a una comida
// externa, que no tiene lista de la compra.
const applyBoosterPlan = (
  days: DayPlan[],
  boosters: PlannedBooster[],
  input: GeneratorInput,
  eatOuts: EatOutDay[] = []
): { boostedDays: DayPlan[]; boostedTotals: ReturnType<typeof emptyNutrients> } => {
  // Copia profunda de los ingredientes: al fusionar un booster con un
  // ingrediente que ya existe en la comida no se debe mutar el día original.
  const currentDays = days.map((day) => ({
    ...day,
    meals: day.meals.map((meal) => ({
      ...meal,
      scaledIngredients: meal.scaledIngredients.map((ingredient) => ({ ...ingredient }))
    }))
  }));
  const eatOutsByDay = new Map<number, EatOutDay[]>();
  for (const eatOut of eatOuts) {
    const list = eatOutsByDay.get(eatOut.day) ?? [];
    list.push(eatOut);
    eatOutsByDay.set(eatOut.day, list);
  }

  for (const booster of boosters) {
    // La dosis se escala por personas: la comida lleva la cantidad total
    // del hogar, no la de una sola persona.
    const gramsPerDay = booster.gramsPerPerson * input.people;
    const nutrients = ingredientsToNutrients([{ foodId: booster.foodId, grams: gramsPerDay }]);

    for (const day of currentDays) {
      const targetMealType = boosterTargetMealForDay(eatOutsByDay.get(day.day) ?? []);
      const target = day.meals.find((meal) => meal.mealType === targetMealType);
      if (!target) {
        continue;
      }
      // Si la comida ya lleva ese alimento, se fusionan los gramos
      // en la misma línea en vez de añadir el alimento dos veces.
      const existing = target.scaledIngredients.find((ingredient) => ingredient.foodId === booster.foodId);
      if (existing) {
        existing.grams = round(existing.grams + gramsPerDay);
      } else {
        target.scaledIngredients.push({ foodId: booster.foodId, grams: gramsPerDay });
      }
      target.nutrients = addNutrients(target.nutrients, nutrients);
    }
  }

  const boostedDaysWithTotals = currentDays.map((day) => {
    const totals = day.meals.reduce((acc, meal) => addNutrients(acc, meal.nutrients), emptyNutrients());
    return { ...day, totals };
  });

  const finalTotals = boostedDaysWithTotals.reduce((acc, day) => addNutrients(acc, day.totals), emptyNutrients());

  return { boostedDays: boostedDaysWithTotals, boostedTotals: finalTotals };
};

// ---------------------------------------------------------------------------
// REEQUILIBRIO MENSUAL CON DÍAS LIBRES [0024]
// ---------------------------------------------------------------------------
// El objetivo MENSUAL de kcal no cambia con los días libres: lo que se
// pasa (o se queda corto) un día libre se reparte entre los días que
// quedan. La generación es secuencial, día a día, en orden cronológico:
//   objetivo del día = presupuesto que queda / días que quedan
//   (incluido el día actual), con suelo de 1500 kcal/persona/día.
// El presupuesto que queda se descuenta con las kcal REALES de los días
// ya generados (con la comida externa contada y con la reserva de
// boosters, que es justo la kcal que los boosters añadirán después), así
// que el total del mes, con boosters, queda cerca del objetivo aunque
// haya varios días libres. Un día libre NO se compensa encogiendo sus
// demás comidas (ver buildDayPlan): su exceso es lo que se reparte.
//   - Día libre más ligero que lo planeado: los días restantes SUBEN
//     (simétrico, sin techo salvo el propio cálculo).
//   - Suelo: si el objetivo reequilibrado bajaría de 1500, se queda en
//     1500 y el mes termina por encima del objetivo; la UI lo muestra
//     ("te pasas X kcal en el mes"). P. ej. un día libre de 2500 kcal en
//     la cena del día 29 deja un solo día para compensar.
//   - Día libre el último día: no hay días restantes, no hay
//     reequilibrio y el mes se pasa en el exceso de ese día.
// Sin días libres el objetivo de cada día es el del modo de vida (con la
// autocorrección de ±pocos kcal por el redondeo de los días anteriores),
// así que el comportamiento de [0021]-[0023] no cambia.
// ---------------------------------------------------------------------------
export const generateMonthlyPlan = (input: GeneratorInput, eatOuts: EatOutDay[] = []): MonthlyPlan => {
  const availableRecipes = getAllowedRecipesByMeal(input);

  for (const mealType of mealOrder) {
    if (availableRecipes[mealType].length === 0) {
      throw new Error(`No hay recetas compatibles para ${mealLabels[mealType]} con las restricciones seleccionadas.`);
    }
  }

  // [0020] El objetivo diario depende del modo de vida; el `?? "pasivo"`
  // es compatibilidad para inputs antiguos sin el campo (p. ej. objetos
  // construidos antes de [0020]): generan el plan por defecto (2150 kcal).
  const perPersonTarget = lifestyleDailyTarget(input.lifestyle ?? "pasivo");
  const dailyTarget = multiplyNutrients(perPersonTarget, input.people);
  const monthlyTarget = multiplyNutrients(dailyTarget, input.days);
  const cleanEatOuts = sanitizeEatOuts(eatOuts, input.days);
  const eatOutsByDay = new Map<number, EatOutDay[]>();
  for (const eatOut of cleanEatOuts) {
    const list = eatOutsByDay.get(eatOut.day) ?? [];
    list.push(eatOut);
    eatOutsByDay.set(eatOut.day, list);
  }

  // Kcal por ración (servings: 1) de cada receta permitida, calculadas una
  // sola vez por generación para la selección por presupuesto [0021].
  const kcalByRecipeId = new Map<string, number>();
  for (const mealType of mealOrder) {
    for (const recipe of availableRecipes[mealType]) {
      kcalByRecipeId.set(recipe.id, ingredientsToNutrients(recipe.ingredients).calories);
    }
  }

  // Genera los días con selección por presupuesto [0021] y reequilibrio
  // secuencial [0024]. El contador de usos es nuevo en cada llamada, así
  // que las tres fases empiezan con la variedad a cero. Devuelve también
  // el objetivo diario (por persona) usado en cada día, para que la UI
  // muestre el reequilibrio ("los días restantes bajan a X kcal/día").
  // [0025] Los días libres son un parámetro de buildDays: las fases de
  // boosters se calculan sobre el plan base (sin días libres) y solo la
  // pasada final usa los días libres reales (ver más abajo).
  const buildDays = (
    boosterReserveKcalPerPerson: number,
    eatOutsForBuild: EatOutDay[]
  ): { days: DayPlan[]; dailyTargetsPerPerson: number[] } => {
    const eatOutsByDayForBuild = new Map<number, EatOutDay[]>();
    for (const eatOut of eatOutsForBuild) {
      const list = eatOutsByDayForBuild.get(eatOut.day) ?? [];
      list.push(eatOut);
      eatOutsByDayForBuild.set(eatOut.day, list);
    }
    const usageByMeal = mealOrder.reduce(
      (accumulator, mealType) => {
        accumulator[mealType] = new Map<string, number>();
        return accumulator;
      },
      {} as Record<MealType, Map<string, number>>
    );
    // Presupuesto mensual por persona que queda por repartir. Cada día
    // consume sus kcal reales (recetas + comida externa + reserva de
    // boosters, que es lo que los boosters añadirán después): así el
    // objetivo de los días que quedan es exactamente lo que falta entre
    // los días que quedan.
    let remainingKcalPerPerson = perPersonTarget.calories * input.days;
    const days: DayPlan[] = [];
    const dailyTargetsPerPerson: number[] = [];
    for (let dayNumber = 1; dayNumber <= input.days; dayNumber++) {
      const remainingDays = input.days - dayNumber + 1;
      let dayTarget = remainingKcalPerPerson / remainingDays;
      if (dayTarget < EAT_OUT_REBALANCE_FLOOR_KCAL) {
        dayTarget = EAT_OUT_REBALANCE_FLOOR_KCAL;
      }
      const fixedToday = eatOutsByDayForBuild.get(dayNumber) ?? [];
      const day = buildDayPlan(
        dayNumber,
        availableRecipes,
        input,
        dayTarget,
        kcalByRecipeId,
        usageByMeal,
        boosterReserveKcalPerPerson,
        boosterTargetMealForDay(fixedToday),
        fixedToday
      );
      days.push(day);
      dailyTargetsPerPerson.push(round(dayTarget));
      remainingKcalPerPerson -= day.totals.calories / input.people + boosterReserveKcalPerPerson;
    }
    return { days, dailyTargetsPerPerson };
  };

  // Fase 1 [0021]: días sin reserva y boosters planificados sobre sus
  // totales. Fase 2: se regeneran los días descontando del presupuesto de
  // comida la kcal real de esos boosters y se vuelve a planificar: las
  // comidas más ligeras de la fase 2 pueden dejar algún nutriente por
  // debajo del 90 % que en la fase 1 no lo estaba (p. ej. el calcio en
  // Pasivo, que sin esta segunda planificación quedaba sin refuerzo por
  // usar totales obsoletos). Fase 3: días definitivos con la reserva de la
  // segunda lista y esos mismos boosters aplicados. [0022] La reserva es
  // de la comida, no del desayuno: con desayunos de ~170 kcal la reserva
  // (~50-100 kcal) no cabe en el desayuno. [0024] La reserva se descuenta
  // de la comida que recibe los boosters ese día (boosterTargetMealForDay),
  // que puede ser la cena si la comida es comer fuera.
  // [0025] Las fases 1 y 2 se hacen SIEMPRE sobre el plan base (sin días
  // libres) y la lista de boosters y la reserva resultantes se reutilizan
  // para la fase 3 con días libres. Antes ([0024]) las fases se hacían
  // sobre el plan con días libres: la lista de boosters salía distinta
  // (con Burger King el día 10 la reserva pasaba de 168,4 a 87,8
  // kcal/día) y eso cambiaba la selección de TODOS los días, incluidos
  // los anteriores al día libre (el desayuno del día 1 pasaba de Avena
  // 162 kcal a Batido de soja 173 kcal solo por marcar un día libre el
  // día 10). Con los boosters anclados al base, los días anteriores al
  // primer día libre son EXACTAMENTE el base y el día libre conserva
  // sus comidas libres (selección sombra, ver buildDayPlan).
  // Contrapartida documentada: los boosters no intentan compensar los
  // micros que la comida externa no aporta (ya era así en [0024]: con 3
  // días libres el calcio mensual bajaba del 73 % al 47 %); refuerzan el
  // plan base, no la comida externa. Sin días libres las fases son
  // exactamente las de [0021]-[0024]: buildDays con [] y la misma reserva.
  const baseBuild = buildDays(0, []);
  const baseTotals = baseBuild.days.reduce((totals, day) => addNutrients(totals, day.totals), emptyNutrients());
  const firstBoosters = planBoosters(baseTotals, monthlyTarget, input);
  const reservedBuild = buildDays(boosterKcalPerPersonPerDay(firstBoosters), []);
  const reservedTotals = reservedBuild.days.reduce((totals, day) => addNutrients(totals, day.totals), emptyNutrients());
  const boosters = planBoosters(reservedTotals, monthlyTarget, input);
  const finalBuild = buildDays(boosterKcalPerPersonPerDay(boosters), cleanEatOuts);

  const { boostedDays, boostedTotals } = applyBoosterPlan(finalBuild.days, boosters, input, cleanEatOuts);

  const nutrientProgress = buildProgress(boostedTotals, monthlyTarget);
  // La compra se calcula sobre los días CON boosters, para que los
  // alimentos añadidos como refuerzo (y su coste) aparezcan en la lista.
  // Las comidas de comer fuera no tienen ingredientes, así que no entran
  // en la compra.
  const { shoppingList, totalEstimatedCost, weeklyShopping } = buildShoppingFromDays(boostedDays);

  return {
    input,
    days: boostedDays,
    dailyTarget,
    monthlyTarget,
    monthlyTotals: boostedTotals,
    nutrientProgress,
    shoppingList,
    weeklyShopping,
    totalEstimatedCost,
    budgetStatus: calculateBudgetStatus(totalEstimatedCost, input.monthlyBudget * input.people),
    eatOuts: cleanEatOuts,
    dailyTargetsPerPerson: finalBuild.dailyTargetsPerPerson
  };
};

export const summarizeChainSpend = (shoppingList: ShoppingSectionGroup[]) => {
  const totals = new Map<string, number>();

  for (const group of shoppingList) {
    for (const item of group.items) {
      totals.set(group.chain, round((totals.get(group.chain) ?? 0) + item.estimatedCost));
    }
  }

  return Array.from(totals.entries()).map(([chain, cost]) => ({
    chain,
    cost,
    percentage: percentage(cost, Array.from(totals.values()).reduce((sum, value) => sum + value, 0))
  }));
};

export const summarizeDailyCoverage = (days: DayPlan[], dailyTarget: MonthlyPlan["dailyTarget"]) =>
  days.map((day) => ({
    day: `Dia ${day.day}`,
    energia: percentage(day.totals.calories, dailyTarget.calories),
    proteinas: percentage(day.totals.protein, dailyTarget.protein),
    micronutrientes: round(
      (
        percentage(day.totals.fiber, dailyTarget.fiber) +
        percentage(day.totals.vitaminA, dailyTarget.vitaminA) +
        percentage(day.totals.vitaminC, dailyTarget.vitaminC) +
        percentage(day.totals.iron, dailyTarget.iron) +
        percentage(day.totals.calcium, dailyTarget.calcium)
      ) / 5
    )
  }));
