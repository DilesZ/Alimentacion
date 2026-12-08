import { foodMap, mealLabels, recipes } from "../data/catalog";
import {
  DayPlan,
  FoodItem,
  GeneratorInput,
  LifestyleMode,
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

const mealOrder: MealType[] = ["desayuno", "comida", "merienda", "cena"];

// Pesos por franja del presupuesto diario de kcal [0021]. Son pesos
// realistas derivados del catálogo permitido (medias reales por franja
// ~27/27/19/27), no los 25/35/10/30 anteriores: con el peso viejo la
// merienda tenía 215 kcal de presupuesto en Pasivo y 0 de 12 meriendas
// permitidas están por debajo de esa cifra (mínimo 225 kcal, media 467).
// Con 25/30/20/25 el presupuesto de merienda en Pasivo es 430 kcal y hay
// recetas por debajo en las 4 franjas. Estos pesos SÍ se usan: buildDayPlan
// elige cada receta contra el presupuesto acumulado del día.
const mealWeights: Record<MealType, number> = {
  desayuno: 0.25,
  media_manana: 0,
  comida: 0.3,
  merienda: 0.2,
  cena: 0.25
};

// Revisión de alimentos excluidos del plan (2026-12-08): solo se excluye un
// alimento cuando hay un motivo concreto y documentado. Las alergias y las
// dietas ya las filtran isRecipeAllowed / isBoosterFoodAllowed, así que no
// hace falta bloquear aquí ningún alimento por esos motivos.
// - salmon: COSTE. Una ración normal (200 g) cuesta ~3,87 € solo en salmón
//   (5,80 € / 300 g en Mercadona) y rompería por sí sola el tope de
//   3,5 €/ración de isRecipePlanCompliant.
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
const disallowedFoodIds = new Set(["salmon", "nutritional_yeast"]);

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

const isRecipePlanCompliant = (recipe: Recipe) =>
  recipe.preparationMinutes <= 20 &&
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
  const filtered = recipes.filter((recipe) => isRecipeAllowed(recipe, input) && isRecipePlanCompliant(recipe));
  const mode = input.lifestyle ?? "pasivo";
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

const scaleRecipeIngredients = (recipe: Recipe, factor: number, glutenFree: boolean): RecipeIngredient[] =>
  recipe.ingredients.map((ingredient) => {
    if (glutenFree && ingredient.foodId === "whole_bread") {
      return { ...ingredient, foodId: "gluten_free_bread", grams: round(ingredient.grams * factor) };
    }

    if (glutenFree && ingredient.foodId === "whole_pasta") {
      return { ...ingredient, foodId: "gluten_free_pasta", grams: round(ingredient.grams * factor) };
    }

    return { ...ingredient, grams: round(ingredient.grams * factor) };
  });

const findFood = (foodId: string): FoodItem => foodMap[foodId];
// ---------------------------------------------------------------------------
// SELECCIÓN POR PRESUPUESTO DE KCAL [0021]
// ---------------------------------------------------------------------------
// Antes buildDayPlan usaba selectRecipeForDay, un round-robin determinista
// sobre el catálogo filtrado: la kcal diaria resultante era la media del
// catálogo (~2600 kcal base) fuera cual fuera el objetivo, así que Pasivo
// (2150) salía al 138 % y Muy activo (3070) al 91 %.
// La elección es conjunta sobre las 4 recetas del día: se evalúan todas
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
// se compense con un desayuno enorme y una cena mínima; el tercero reparte
// los usos entre todas las recetas permitidas (variedad); el cuarto
// mantiene la compra dentro del presupuesto (ver COST_SCORE_WEIGHT).
// Todo es determinista: sin azar, mismo input → mismo plan. Las kcal por
// ración se calculan una sola vez por generación (kcalByRecipeId) y se
// comparan en términos por persona (las recetas tienen servings: 1 y se
// escalan por personas, así que la comparación no depende de input.people).
// ---------------------------------------------------------------------------

// Kcal que "cuesta" repetir una receta en la misma franja dentro del mes:
// con 100 kcal, una receta usada 3 veces (300 de penalización) pierde
// frente a otra sin usar que esté hasta 300 kcal más lejos del objetivo.
const USAGE_PENALTY_KCAL = 100;

// Peso de la desviación por franja en la puntuación del día: 0,5 kcal de
// penalización por cada kcal que una franja se aleja de su presupuesto.
const FRANJA_DEVIATION_WEIGHT = 0.5;

// Peso del coste en la puntuación del día: 70 kcal de penalización por
// cada euro de coste por ración de la combinación. Sin él, el plan de Muy
// activo se iba a ~254 €/mes (por encima de los 250 €) porque a 3070 kcal
// el plan necesita más cantidad y el redondeo a packs de la compra lo
// empuja por encima del presupuesto. El peso es deliberadamente bajo
// frente a la penalización por uso (100) para que el coste no aplaste la
// variedad ni la precisión de kcal: con 70 el plan de Muy activo queda en
// ~246 € y la precisión se mantiene (todos los días dentro de ±5 %).
// Margen de desempate por coste [0021]: entre las combinaciones cuya
// puntuación está a menos de 15 kcal de la mejor, se elige la más barata
// (suma de costPerServing de las 4 recetas). El coste mensual real se
// calcula por packs (toShoppingList), así que el coste por ración es una
// aproximación suficiente para mantenerlo a raya.
const COST_SCORE_WEIGHT = 70;
const COST_TIEBREAK_KCAL = 15;

const buildDayPlan = (
  dayNumber: number,
  availableRecipes: Record<MealType, Recipe[]>,
  input: GeneratorInput,
  perPersonTarget: ReturnType<typeof defaultDailyTarget>,
  kcalByRecipeId: Map<string, number>,
  usageByMeal: Record<MealType, Map<string, number>>,
  breakfastReserveKcalPerPerson: number
): DayPlan => {
  // Presupuesto por franja (por persona). Al desayuno se le descuenta la
  // kcal real de los boosters de ese día, que se añaden después sobre el
  // desayuno (ver generateMonthlyPlan): así el total del día, con boosters
  // incluidos, es el que se acerca al objetivo.
  const mealBudgets = mealOrder.map(
    (mealType) =>
      perPersonTarget.calories * mealWeights[mealType] -
      (mealType === "desayuno" ? breakfastReserveKcalPerPerson : 0)
  );
  const dayTarget = mealBudgets.reduce((sum, budget) => sum + budget, 0);
  const lists = mealOrder.map((mealType) => availableRecipes[mealType]);

  const costCombination = (chosen: Recipe[]): number =>
    chosen.reduce((sum, recipe) => sum + recipe.budget.costPerServing, 0);

  // Puntuación de una combinación: distancia del total al objetivo, más
  // desviación por franja, más penalización por usos previos, más coste.
  const scoreCombination = (chosen: Recipe[]): number => {
    let score = 0;
    let total = 0;
    for (let index = 0; index < chosen.length; index++) {
      const kcal = kcalByRecipeId.get(chosen[index].id) ?? 0;
      total += kcal;
      score += FRANJA_DEVIATION_WEIGHT * Math.abs(kcal - mealBudgets[index]);
      // La penalización se topa en 3 usos solo en franjas con menos de 8
      // recetas permitidas: ahí cada receta se usa 4+ veces en 30 días y
      // sin tope la penalización (600) pesaría más que la distancia al
      // objetivo, hundiendo la media diaria (p. ej. vegano Pasivo pasaba
      // del 89,6 % al 97,2 % con el tope). Con 8+ recetas la variedad de
      // 8 es alcanzable y la penalización no se topa, para que la rotación
      // no se agote a mitad de mes.
      const uses = usageByMeal[mealOrder[index]].get(chosen[index].id) ?? 0;
      const cappedUses = lists[index].length < 8 ? Math.min(uses, 3) : uses;
      score += USAGE_PENALTY_KCAL * cappedUses;
    }
    return score + Math.abs(total - dayTarget) + COST_SCORE_WEIGHT * costCombination(chosen);
  };

  // Dos pasadas sobre las combinaciones (13×13×12×10 ≈ 20.000 por día):
  // primero la mejor puntuación, luego la más barata entre las
  // casi-mejores. Sin almacenar combinaciones.
  let bestScore = Number.POSITIVE_INFINITY;
  for (const first of lists[0]) {
    for (const second of lists[1]) {
      for (const third of lists[2]) {
        for (const fourth of lists[3]) {
          const score = scoreCombination([first, second, third, fourth]);
          if (score < bestScore) {
            bestScore = score;
          }
        }
      }
    }
  }

  let bestCombination: Recipe[] | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  let bestCombinationScore = Number.POSITIVE_INFINITY;
  for (const first of lists[0]) {
    for (const second of lists[1]) {
      for (const third of lists[2]) {
        for (const fourth of lists[3]) {
          const chosen = [first, second, third, fourth];
          const score = scoreCombination(chosen);
          if (score > bestScore + COST_TIEBREAK_KCAL) {
            continue;
          }
          const cost = costCombination(chosen);
          if (cost < bestCost || (cost === bestCost && score < bestCombinationScore)) {
            bestCombination = chosen;
            bestCost = cost;
            bestCombinationScore = score;
          }
        }
      }
    }
  }

  // generateMonthlyPlan ya garantiza que ninguna lista está vacía.
  const selected = bestCombination as Recipe[];
  for (let index = 0; index < selected.length; index++) {
    const mealType = mealOrder[index];
    usageByMeal[mealType].set(
      selected[index].id,
      (usageByMeal[mealType].get(selected[index].id) ?? 0) + 1
    );
  }

  const meals = mealOrder.map((mealType, index) => {
    const selectedRecipe = selected[index];
    const scaledIngredients = scaleRecipeIngredients(selectedRecipe, input.people, input.restrictions.glutenFree);

    return {
      mealType,
      recipe: selectedRecipe,
      scaledIngredients,
      nutrients: ingredientsToNutrients(scaledIngredients),
      notes: [
        `Objetivo aproximado del bloque: ${Math.round(mealBudgets[index] * input.people)} kcal.`,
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
        "Reserva sobrantes cocinados de arroz, lentejas o pollo para la siguiente receta del mismo bloque semanal."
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
// TOPE CONSERVADOR: un booster no aporta en un día más del 25 % del objetivo
// diario por persona de ese nutriente. Es un tope conservador definido desde
// el propio repo (no hay límites superiores de fuentes externas en el
// catálogo): la dosis se limita además al déficit real cuando este es menor
// que el tope, así que el nutriente nunca supera el objetivo por culpa de un
// booster. En ningún caso un booster puede por sí solo disparar un nutriente
// a valores absurdos.
// La dosis final se escala por personas (gramosPorDía = dosis * personas) y
// se añade al desayuno de cada día, fusionándose con la línea existente si el
// desayuno ya lleva ese alimento (sin duplicar el mismo alimento en un día).
// Cada alimento solo se usa una vez como booster en todo el mes: si un
// alimento ya cubre un nutriente, el siguiente nutriente usa su siguiente
// candidato. Los candidatos se prueban en orden y solo valen si respetan la
// dieta y las alergias (isBoosterFoodAllowed) y si aportan algo de ese
// nutriente en el catálogo (nutrientePor100g > 0).
// ---------------------------------------------------------------------------

// Solo se refuerzan micronutrientes y fibra: energía, proteínas, hidratos y
// grasas dependen de la elección de recetas, no de un refuerzo puntual.
const BOOSTER_COVERAGE_THRESHOLD = 90; // % de cobertura mensual por debajo de la cual se refuerza
const BOOSTER_MAX_DAILY_SHARE = 0.25; // tope conservador: 25 % del objetivo diario por persona
const BOOSTER_MIN_GRAMS_PER_PERSON = 10; // dosis mínima practicable por persona y día
const BOOSTER_GRAM_STEP = 5; // la dosis se redondea hacia abajo a múltiplos de 5 g
// TOPE DE ENERGÍA [0021]: un booster no puede aportar más de 50 kcal/día
// por persona. Antes el tope solo limitaba el nutriente reforzado y el
// booster de zinc (165 g de garbanzos) añadía 271 kcal/día por sí solo;
// los boosters sumaban ~370 kcal/día en Pasivo. Con el tope, si la dosis
// calculada supera 50 kcal se rechaza ese candidato y se prueba el
// siguiente; si ninguno cabe, ese nutriente queda sin refuerzo (como ya
// ocurría con vitamina D/B12 vegana por el tope del 25 %). Consecuencia
// medida [0021] (modos por defecto): sobreviven los boosters de vitamina D
// (champiñones UV 35 g, ~8 kcal/día) y de calcio (leche 105–115 g, ~44–48
// kcal/día) en los 4 modos, y de magnesio (cacao 20 g, ~46 kcal/día) solo
// en Muy activo; zinc y vitamina E quedan sin refuerzo en los 4 modos
// (sus candidatos eficaces cuestan 58–271 kcal/día). Coberturas finales:
// vitamina D 41–58 %, vitamina E 56–64 %, calcio 98–101 %, zinc 58–85 %,
// magnesio 85–98 % (antes: D 52–55 %, E 75–78 %, calcio 98–108 %, zinc
// 100 %, magnesio 106–108 %). Es el compromiso elegido: mejor un
// micronutriente algo bajo que +271 kcal/día.
const BOOSTER_MAX_KCAL_PER_DAY = 50;
// TOPE TOTAL DE ENERGÍA [0021]: todos los boosters juntos no pueden
// aportar más de 100 kcal/día por persona. Con el tope por booster (50)
// dos o tres boosters podían sumar 101,6 kcal/día (p. ej. leche 48,3 +
// cacao 45,6 + champiñones 7,7 en Poco activo); el tope total lo garantiza
// por construcción. Si un booster haría superar el total, se prueba el
// siguiente candidato de ese nutriente y, si ninguno cabe, ese nutriente
// queda sin refuerzo. El orden de prioridad es el de nutrientKeys: la
// vitamina D (cobertura ~20-40 %) se refuerza antes que el magnesio, que
// es el que se cae cuando el total no da para todo.
const BOOSTER_MAX_TOTAL_KCAL_PER_DAY = 100;

const nutrientBoosterCandidates: Record<string, string[]> = {
  vitaminD: ["uv_mushrooms", "egg", "sardines"],
  vitaminB12: ["egg", "sardines", "soy_milk"],
  calcium: ["milk", "soy_milk", "tofu", "sardines"],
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
// base, reservar su kcal en el presupuesto de desayuno, regenerar los días
// con esa reserva, volver a planificar sobre los nuevos totales (los
// desayunos más ligeros pueden dejar algún nutriente por debajo del 90 %)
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
  // total de [0021] (100 kcal/día) se comprueba aquí, candidato a candidato.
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
    // de kcal de [0021]: si la dosis supera 50 kcal/día, o si sumada a
    // los boosters ya elegidos supera 100 kcal/día en total, se prueba el
    // siguiente candidato).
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
// escala por personas y se añade al desayuno de cada día, fusionándose con
// la línea existente si el desayuno ya lleva ese alimento.
const applyBoosterPlan = (
  days: DayPlan[],
  boosters: PlannedBooster[],
  input: GeneratorInput
): { boostedDays: DayPlan[]; boostedTotals: ReturnType<typeof emptyNutrients> } => {
  // Copia profunda de los ingredientes: al fusionar un booster con un
  // ingrediente que ya existe en el desayuno no se debe mutar el día original.
  const currentDays = days.map((day) => ({
    ...day,
    meals: day.meals.map((meal) => ({
      ...meal,
      scaledIngredients: meal.scaledIngredients.map((ingredient) => ({ ...ingredient }))
    }))
  }));

  for (const booster of boosters) {
    // La dosis se escala por personas: el desayuno lleva la cantidad total
    // del hogar, no la de una sola persona.
    const gramsPerDay = booster.gramsPerPerson * input.people;
    const nutrients = ingredientsToNutrients([{ foodId: booster.foodId, grams: gramsPerDay }]);

    for (const day of currentDays) {
      const breakfast = day.meals.find((meal) => meal.mealType === "desayuno");
      if (!breakfast) {
        continue;
      }
      // Si el desayuno ya lleva ese alimento, se fusionan los gramos
      // en la misma línea en vez de añadir el alimento dos veces.
      const existing = breakfast.scaledIngredients.find((ingredient) => ingredient.foodId === booster.foodId);
      if (existing) {
        existing.grams = round(existing.grams + gramsPerDay);
      } else {
        breakfast.scaledIngredients.push({ foodId: booster.foodId, grams: gramsPerDay });
      }
      breakfast.nutrients = addNutrients(breakfast.nutrients, nutrients);
    }
  }

  const boostedDaysWithTotals = currentDays.map((day) => {
    const totals = day.meals.reduce((acc, meal) => addNutrients(acc, meal.nutrients), emptyNutrients());
    return { ...day, totals };
  });

  const finalTotals = boostedDaysWithTotals.reduce((acc, day) => addNutrients(acc, day.totals), emptyNutrients());

  return { boostedDays: boostedDaysWithTotals, boostedTotals: finalTotals };
};

export const generateMonthlyPlan = (input: GeneratorInput): MonthlyPlan => {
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

  // Kcal por ración (servings: 1) de cada receta permitida, calculadas una
  // sola vez por generación para la selección por presupuesto [0021].
  const kcalByRecipeId = new Map<string, number>();
  for (const mealType of mealOrder) {
    for (const recipe of availableRecipes[mealType]) {
      kcalByRecipeId.set(recipe.id, ingredientsToNutrients(recipe.ingredients).calories);
    }
  }

  // Genera los días con selección por presupuesto [0021]. El contador de
  // usos es nuevo en cada llamada, así que las tres fases empiezan con la
  // variedad a cero.
  const buildDays = (breakfastReserveKcalPerPerson: number): DayPlan[] => {
    const usageByMeal = mealOrder.reduce(
      (accumulator, mealType) => {
        accumulator[mealType] = new Map<string, number>();
        return accumulator;
      },
      {} as Record<MealType, Map<string, number>>
    );
    return Array.from({ length: input.days }, (_, index) =>
      buildDayPlan(index + 1, availableRecipes, input, perPersonTarget, kcalByRecipeId, usageByMeal, breakfastReserveKcalPerPerson)
    );
  };

  // Fase 1 [0021]: días sin reserva y boosters planificados sobre sus
  // totales. Fase 2: se regeneran los días descontando del presupuesto de
  // desayuno la kcal real de esos boosters y se vuelve a planificar: los
  // desayunos más ligeros de la fase 2 pueden dejar algún nutriente por
  // debajo del 90 % que en la fase 1 no lo estaba (p. ej. el calcio en
  // Pasivo, que sin esta segunda planificación quedaba sin refuerzo por
  // usar totales obsoletos). Fase 3: días definitivos con la reserva de la
  // segunda lista y esos mismos boosters aplicados.
  const baseDays = buildDays(0);
  const baseTotals = baseDays.reduce((totals, day) => addNutrients(totals, day.totals), emptyNutrients());
  const firstBoosters = planBoosters(baseTotals, monthlyTarget, input);
  const reservedDays = buildDays(boosterKcalPerPersonPerDay(firstBoosters));
  const reservedTotals = reservedDays.reduce((totals, day) => addNutrients(totals, day.totals), emptyNutrients());
  const boosters = planBoosters(reservedTotals, monthlyTarget, input);
  const days = buildDays(boosterKcalPerPersonPerDay(boosters));

  const { boostedDays, boostedTotals } = applyBoosterPlan(days, boosters, input);

  const nutrientProgress = buildProgress(boostedTotals, monthlyTarget);
  // La compra se calcula sobre los días CON boosters, para que los
  // alimentos añadidos como refuerzo (y su coste) aparezcan en la lista.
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
    budgetStatus: calculateBudgetStatus(totalEstimatedCost, input.monthlyBudget * input.people)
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
