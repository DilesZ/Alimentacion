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

const mealWeights: Record<MealType, number> = {
  desayuno: 0.25,
  media_manana: 0,
  comida: 0.35,
  merienda: 0.1,
  cena: 0.3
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
const selectRecipeForDay = (recipesForMeal: Recipe[], dayNumber: number, offset: number) => {
  const weekIndex = Math.floor((dayNumber - 1) / 7);
  const weeklySpan = Math.min(5, recipesForMeal.length);
  const weeklySlot = (dayNumber - 1) % weeklySpan;
  return recipesForMeal[(weekIndex * weeklySpan + weeklySlot + offset) % recipesForMeal.length];
};

const buildDayPlan = (
  dayNumber: number,
  availableRecipes: Record<MealType, Recipe[]>,
  input: GeneratorInput,
  perPersonTarget: ReturnType<typeof defaultDailyTarget>
): DayPlan => {
  const meals = mealOrder.map((mealType, index) => {
    const recipesForMeal = availableRecipes[mealType];
    const selectedRecipe = selectRecipeForDay(recipesForMeal, dayNumber, index);
    const scaledIngredients = scaleRecipeIngredients(selectedRecipe, input.people, input.restrictions.glutenFree);

    return {
      mealType,
      recipe: selectedRecipe,
      scaledIngredients,
      nutrients: ingredientsToNutrients(scaledIngredients),
      notes: [
        `Objetivo aproximado del bloque: ${Math.round(perPersonTarget.calories * mealWeights[mealType] * input.people)} kcal.`,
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

  return grams >= BOOSTER_MIN_GRAMS_PER_PERSON ? grams : null;
};

const applyBoosters = (
  days: DayPlan[],
  monthlyTotals: ReturnType<typeof emptyNutrients>,
  monthlyTarget: ReturnType<typeof defaultDailyTarget>,
  input: GeneratorInput
): { boostedDays: DayPlan[]; boostedTotals: ReturnType<typeof emptyNutrients> } => {
  let currentTotals = { ...monthlyTotals };
  // Copia profunda de los ingredientes: al fusionar un booster con un
  // ingrediente que ya existe en el desayuno no se debe mutar el día original.
  const currentDays = days.map((day) => ({
    ...day,
    meals: day.meals.map((meal) => ({
      ...meal,
      scaledIngredients: meal.scaledIngredients.map((ingredient) => ({ ...ingredient }))
    }))
  }));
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
    // booster y con una dosis calculable y practicable.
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
      chosenFoodId = candidate;
      gramsPerPerson = grams;
      break;
    }

    if (!chosenFoodId) {
      continue;
    }

    boostedFoodIds.add(chosenFoodId);
    // La dosis se escala por personas: el desayuno lleva la cantidad total
    // del hogar, no la de una sola persona.
    const gramsPerDay = gramsPerPerson * input.people;
    const nutrients = ingredientsToNutrients([{ foodId: chosenFoodId, grams: gramsPerDay }]);

    let boostedDayCount = 0;
    for (let dayIndex = 0; dayIndex < currentDays.length; dayIndex++) {
      const breakfast = currentDays[dayIndex].meals.find(m => m.mealType === "desayuno");
      if (breakfast) {
        // Si el desayuno ya lleva ese alimento, se fusionan los gramos
        // en la misma línea en vez de añadir el alimento dos veces.
        const existing = breakfast.scaledIngredients.find((ingredient) => ingredient.foodId === chosenFoodId);
        if (existing) {
          existing.grams = round(existing.grams + gramsPerDay);
        } else {
          breakfast.scaledIngredients.push({ foodId: chosenFoodId, grams: gramsPerDay });
        }
        breakfast.nutrients = addNutrients(breakfast.nutrients, nutrients);
        boostedDayCount++;
      }
    }

    // Actualizar los totales acumulados tras cada booster, para que el
    // siguiente nutriente se evalúe con la cobertura real ya reforzada.
    if (boostedDayCount > 0) {
      currentTotals = addNutrients(currentTotals, multiplyNutrients(nutrients, boostedDayCount));
    }
  }

  const boostedDaysWithTotals = currentDays.map(day => {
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

  const days = Array.from({ length: input.days }, (_, index) => buildDayPlan(index + 1, availableRecipes, input, perPersonTarget));

  const monthlyTotals = days.reduce((totals, day) => addNutrients(totals, day.totals), emptyNutrients());

  const { boostedDays, boostedTotals } = applyBoosters(days, monthlyTotals, monthlyTarget, input);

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
