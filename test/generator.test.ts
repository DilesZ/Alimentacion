// Tests del generador de planes mensuales (src/lib/generator.ts).
//
// Se ejecutan con `npm test`, que empaqueta este archivo con esbuild
// (ya instalado como dependencia de Vite, sin dependencias nuevas) y lo
// ejecuta con el runner de tests de Node (`node:test`).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyOverridesToDays,
  buildShoppingFromDays,
  generateMonthlyPlan,
  getAllowedRecipesByMeal,
  sanitizeEatOuts,
  sortRecipesByLifestyle,
  summarizeDailyCoverage,
} from "../src/lib/generator";
import { lifestyleDailyTarget, ingredientsToNutrients } from "../src/lib/nutrition";
import { foodMap, recipes } from "../src/data/catalog";
import type { DayPlan, EatOutDay, GeneratorInput, LifestyleMode, MealType, NutrientKey, Recipe } from "../src/types";

const defaultInput: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: [],
  lifestyle: "pasivo",
};

const veganInput: GeneratorInput = {
  ...defaultInput,
  restrictions: { vegetarian: false, vegan: true, glutenFree: false, allergies: [] },
};

const vegetarianInput: GeneratorInput = {
  ...defaultInput,
  restrictions: { vegetarian: true, vegan: false, glutenFree: false, allergies: [] },
};

// [0036] 5 huecos: la media mañana se activa en el generador (antes
// mealOrder no la incluía y su peso era 0, aunque el catálogo ya tenía
// sus 5 recetas). Todo lo que itera mealTypes (recetas permitidas,
// techos, variedad) pasa a 5 franjas.
const mealTypes: MealType[] = ["desayuno", "media_manana", "comida", "merienda", "cena"];

const nutrientKeys: NutrientKey[] = [
  "calories",
  "protein",
  "carbs",
  "fat",
  "fiber",
  "vitaminA",
  "vitaminB12",
  "vitaminC",
  "vitaminD",
  "vitaminE",
  "vitaminK",
  "iron",
  "calcium",
  "zinc",
  "magnesium",
];

// Los nutrientes se redondean a 2 decimales en cada suma, asi que las
// comparaciones de totales usan una tolerancia pequena en lugar de
// igualdad exacta.
const closeTo = (actual: number, expected: number, tolerance: number, label: string) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: esperado ${expected} ± ${tolerance}, obtenido ${actual}`,
  );
};

const sumMealsNutrient = (day: DayPlan, key: NutrientKey): number =>
  day.meals.reduce((sum, meal) => sum + meal.nutrients[key], 0);

// Gramos totales por alimento en unos dias, con el mismo redondeo que
// toShoppingList (redondeo tras cada suma).
const gramsByFood = (days: DayPlan[]): Map<string, number> => {
  const grams = new Map<string, number>();
  for (const day of days) {
    for (const meal of day.meals) {
      for (const ingredient of meal.scaledIngredients) {
        const previous = grams.get(ingredient.foodId) ?? 0;
        grams.set(ingredient.foodId, Math.round((previous + ingredient.grams) * 100) / 100);
      }
    }
  }
  return grams;
};

describe("generateMonthlyPlan con el input por defecto (1 persona, 30 días, 250 €)", () => {
  it("no lanza y genera 30 días con las 5 comidas", () => {
    const plan = generateMonthlyPlan(defaultInput);
    assert.equal(plan.days.length, 30);
    for (const day of plan.days) {
      assert.equal(day.meals.length, 5);
      assert.deepEqual(
        day.meals.map((meal) => meal.mealType),
        mealTypes,
      );
    }
  });

  it("tiene los objetivos de kcal/persona correctos", () => {
    const plan = generateMonthlyPlan(defaultInput);
    assert.equal(plan.dailyTarget.calories, 2150);
    assert.equal(plan.monthlyTarget.calories, 2150 * 30);
    assert.equal(plan.monthlyTarget.protein, 95 * 30);
  });

  it("totales diarios y mensuales coherentes con la suma de las comidas", () => {
    const plan = generateMonthlyPlan(defaultInput);
    for (const day of plan.days) {
      for (const key of nutrientKeys) {
        closeTo(day.totals[key], sumMealsNutrient(day, key), 0.05, `total ${key} del día ${day.day}`);
      }
    }
    for (const key of nutrientKeys) {
      closeTo(
        plan.monthlyTotals[key],
        plan.days.reduce((sum, day) => sum + day.totals[key], 0),
        1,
        `total mensual de ${key}`,
      );
    }
    for (const progress of plan.nutrientProgress) {
      assert.equal(progress.actual, plan.monthlyTotals[progress.nutrient]);
      closeTo(
        progress.percentage,
        (progress.actual / progress.target) * 100,
        1,
        `progreso de ${progress.nutrient}`,
      );
    }
  });

  it("hay recetas permitidas para cada comida", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput);
    for (const mealType of mealTypes) {
      assert.ok(allowed[mealType].length > 0, `debería haber recetas de ${mealType}`);
    }
  });
});

describe("escalado por personas", () => {
  it("2 personas duplican el objetivo de kcal y los gramos de cada receta", () => {
    const one = generateMonthlyPlan(defaultInput);
    const two = generateMonthlyPlan({ ...defaultInput, people: 2 });
    assert.equal(two.dailyTarget.calories, 2150 * 2);
    assert.equal(two.monthlyTarget.calories, 2150 * 2 * 30);
    assert.equal(two.monthlyTarget.protein, 95 * 2 * 30);

    // [0022] La cena no recibe boosters (van a la comida), asi que sus
    // gramos escalan exactos. Antes era la comida; desde [0022] los
    // boosters se añaden a la comida porque el desayuno (~170 kcal) no
    // tiene margen para ellos.
    const dinnerOne = one.days[0].meals.find((meal) => meal.mealType === "cena")!;
    const dinnerTwo = two.days[0].meals.find((meal) => meal.mealType === "cena")!;
    assert.equal(dinnerTwo.recipe.id, dinnerOne.recipe.id);
    assert.equal(dinnerTwo.scaledIngredients.length, dinnerOne.scaledIngredients.length);
    dinnerOne.scaledIngredients.forEach((ingredient, index) => {
      assert.equal(dinnerTwo.scaledIngredients[index].foodId, ingredient.foodId);
      closeTo(
        dinnerTwo.scaledIngredients[index].grams,
        ingredient.grams * 2,
        0.1,
        `gramos de ${ingredient.foodId} para 2 personas`,
      );
    });
  });
});

describe("dieta vegana", () => {
  it("las recetas permitidas en modo vegano son veganas: sin huevo, leche ni pollo", () => {
    const allowed = getAllowedRecipesByMeal(veganInput);
    const forbidden = new Set(["egg", "milk", "chicken"]);
    for (const mealType of mealTypes) {
      for (const recipe of allowed[mealType]) {
        for (const ingredient of recipe.ingredients) {
          assert.ok(!forbidden.has(ingredient.foodId), `${recipe.id} no debe incluir ${ingredient.foodId}`);
          const food = foodMap[ingredient.foodId];
          assert.ok(food, `el alimento ${ingredient.foodId} debe existir en el catálogo`);
          assert.ok(food.tags.includes("vegano"), `${food.name} debe tener la etiqueta vegano`);
        }
      }
    }
  });

  it("genera un plan vegano completo sin huevo, leche ni pollo (tampoco como boosters)", () => {
    // Desde [0008] el catálogo tiene 5 desayunos veganos, así que el plan
    // vegano ya se puede generar. Comprueba que ni las recetas ni los
    // boosters introducen alimentos de origen animal.
    const plan = generateMonthlyPlan(veganInput);
    assert.equal(plan.days.length, 30);
    assert.ok(
      getAllowedRecipesByMeal(veganInput).desayuno.length > 0,
      "debería haber desayunos veganos",
    );
    const forbidden = new Set(["egg", "milk", "chicken"]);
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const ingredient of meal.scaledIngredients) {
          assert.ok(
            !forbidden.has(ingredient.foodId),
            `${ingredient.foodId} no debe aparecer en un plan vegano`,
          );
        }
      }
    }
    for (const group of plan.shoppingList) {
      for (const item of group.items) {
        assert.ok(
          !forbidden.has(item.foodId),
          `la compra vegana no debe incluir ${item.productName}`,
        );
      }
    }
  });
});

describe("dieta vegetariana", () => {
  it("el plan vegetariano solo usa alimentos vegetarianos o veganos, también en la compra", () => {
    const plan = generateMonthlyPlan(vegetarianInput);
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const ingredient of meal.scaledIngredients) {
          const food = foodMap[ingredient.foodId];
          assert.ok(food, `el alimento ${ingredient.foodId} debe existir en el catálogo`);
          assert.ok(
            food.tags.includes("vegetariano") || food.tags.includes("vegano"),
            `${food.name} debe ser vegetariano o vegano`,
          );
        }
      }
    }
    for (const group of plan.shoppingList) {
      for (const item of group.items) {
        const food = foodMap[item.foodId];
        assert.ok(
          food && (food.tags.includes("vegetariano") || food.tags.includes("vegano")),
          `la compra vegetariana no debe incluir ${item.productName}`,
        );
      }
    }
  });
});

describe("presupuesto", () => {
  it("budgetStatus es coherente con el coste y los umbrales (90 % y 100 %)", () => {
    const plan = generateMonthlyPlan(defaultInput);
    const budget = defaultInput.monthlyBudget * defaultInput.people;
    const expected =
      plan.totalEstimatedCost <= budget * 0.9
        ? "dentro"
        : plan.totalEstimatedCost <= budget
          ? "ajustado"
          : "excedido";
    assert.equal(plan.budgetStatus, expected);
    if (plan.budgetStatus === "dentro" || plan.budgetStatus === "ajustado") {
      assert.ok(plan.totalEstimatedCost <= budget, "el total no debe superar el presupuesto");
    }
  });

  it("un presupuesto ridículo queda excedido y uno enorme queda dentro", () => {
    assert.equal(
      generateMonthlyPlan({ ...defaultInput, monthlyBudget: 1 }).budgetStatus,
      "excedido",
    );
    assert.equal(
      generateMonthlyPlan({ ...defaultInput, monthlyBudget: 100000 }).budgetStatus,
      "dentro",
    );
  });
});

describe("cambios manuales del calendario y lista de la compra", () => {
  it("un override cambia la receta del día y recalcula sus totales", () => {
    const plan = generateMonthlyPlan(defaultInput);
    const allowed = getAllowedRecipesByMeal(defaultInput);
    const breakfast = plan.days[0].meals.find((meal) => meal.mealType === "desayuno")!;
    const replacement = allowed.desayuno.find((recipe) => recipe.id !== breakfast.recipe.id);
    assert.ok(replacement, "debería haber otra receta de desayuno permitida");

    const overridden = applyOverridesToDays(plan.days, { "1:desayuno": replacement.id }, defaultInput);
    const newBreakfast = overridden[0].meals.find((meal) => meal.mealType === "desayuno")!;
    assert.equal(newBreakfast.recipe.id, replacement.id);
    closeTo(
      overridden[0].totals.calories,
      sumMealsNutrient(overridden[0], "calories"),
      0.05,
      "totales del día 1 tras el override",
    );
  });

  it("un override a una receta inexistente se ignora", () => {
    const plan = generateMonthlyPlan(defaultInput);
    const breakfast = plan.days[0].meals.find((meal) => meal.mealType === "desayuno")!;
    const ignored = applyOverridesToDays(plan.days, { "1:desayuno": "receta_inexistente" }, defaultInput);
    const kept = ignored[0].meals.find((meal) => meal.mealType === "desayuno")!;
    assert.equal(kept.recipe.id, breakfast.recipe.id);
  });

  it("la compra se calcula sobre los días efectivos: gramos, packs y coste coherentes", () => {
    const plan = generateMonthlyPlan(defaultInput);
    const allowed = getAllowedRecipesByMeal(defaultInput);
    const breakfast = plan.days[0].meals.find((meal) => meal.mealType === "desayuno")!;
    const replacement = allowed.desayuno.find((recipe) => recipe.id !== breakfast.recipe.id)!;
    const overridden = applyOverridesToDays(plan.days, { "1:desayuno": replacement.id }, defaultInput);

    const { shoppingList, totalEstimatedCost, weeklyShopping } = buildShoppingFromDays(overridden);
    const expectedGrams = gramsByFood(overridden);

    let itemCount = 0;
    let sumItems = 0;
    for (const group of shoppingList) {
      for (const item of group.items) {
        itemCount++;
        sumItems += item.estimatedCost;
        closeTo(item.gramsNeeded, expectedGrams.get(item.foodId) ?? 0, 1, `gramos de ${item.foodId}`);
        const food = foodMap[item.foodId];
        assert.ok(food, `el alimento ${item.foodId} debe existir en el catálogo`);
        const product = food.supermarkets.find((entry) => entry.chain === item.chain);
        assert.ok(product, `debería haber un producto de ${item.chain} para ${food.name}`);
        assert.equal(
          item.packsNeeded,
          Math.max(1, Math.ceil(item.gramsNeeded / product.packSizeGrams)),
          `packs de ${item.foodId}`,
        );
        closeTo(item.estimatedCost, item.packsNeeded * product.price, 0.01, `coste de ${item.foodId}`);
      }
    }
    assert.ok(itemCount > 0, "la compra no debe estar vacía");
    closeTo(totalEstimatedCost, sumItems, 0.01, "coste total de la compra");

    // 30 días = 5 semanas que cubren del día 1 al 30 sin huecos.
    assert.equal(weeklyShopping.length, 5);
    assert.deepEqual(
      weeklyShopping.map((week) => [week.startDay, week.endDay]),
      [
        [1, 7],
        [8, 14],
        [15, 21],
        [22, 28],
        [29, 30],
      ],
    );
    for (const week of weeklyShopping) {
      const weekDays = overridden.slice(week.startDay - 1, week.endDay);
      const weekGrams = gramsByFood(weekDays);
      for (const group of week.shoppingList) {
        for (const item of group.items) {
          closeTo(item.gramsNeeded, weekGrams.get(item.foodId) ?? 0, 1, `gramos semanales de ${item.foodId}`);
        }
      }
    }
  });

  it("summarizeDailyCoverage refleja la energía real de cada día", () => {
    const plan = generateMonthlyPlan(defaultInput);
    const coverage = summarizeDailyCoverage(plan.days, plan.dailyTarget);
    assert.equal(coverage.length, 30);
    closeTo(
      coverage[0].energia,
      (plan.days[0].totals.calories / plan.dailyTarget.calories) * 100,
      1,
      "energía del día 1",
    );
  });
});

describe("variantes de duración", () => {
  it("un mes de 31 días genera 31 días y 5 semanas", () => {
    const plan = generateMonthlyPlan({ ...defaultInput, days: 31 });
    assert.equal(plan.days.length, 31);
    assert.equal(plan.weeklyShopping.length, 5);
    assert.equal(plan.weeklyShopping[4].endDay, 31);
  });
});

// ---------------------------------------------------------------------------
// Modos de vida [0020]
// ---------------------------------------------------------------------------

// Tabla exacta de objetivos diarios por modo (por persona y día); la fibra
// (30 g) y los micronutrientes son iguales en todos los modos.
// [0021] Los hidratos se subieron para que los macros sumen (4/4/9) la kcal
// del objetivo: pasivo 95×4+280×4+72×9=2148 (−2), poco_activo 2380 exacto,
// activo 2690 exacto, muy_activo 136×4+400×4+103×9=3071 (+1). Antes sumaban
// un 5,7 % menos (p. ej. 2028 en vez de 2150).
const lifestyleTargets: Record<LifestyleMode, { calories: number; protein: number; carbs: number; fat: number }> = {
  pasivo: { calories: 2150, protein: 95, carbs: 280, fat: 72 },
  poco_activo: { calories: 2380, protein: 105, carbs: 310, fat: 80 },
  activo: { calories: 2690, protein: 119, carbs: 351, fat: 90 },
  muy_activo: { calories: 3070, protein: 136, carbs: 400, fat: 103 },
};

describe("objetivo diario por modo de vida [0020]", () => {
  for (const mode of Object.keys(lifestyleTargets) as LifestyleMode[]) {
    it(`el modo ${mode} tiene su objetivo exacto de kcal y macros`, () => {
      const expected = lifestyleTargets[mode];
      const target = lifestyleDailyTarget(mode);
      assert.equal(target.calories, expected.calories);
      assert.equal(target.protein, expected.protein);
      assert.equal(target.carbs, expected.carbs);
      assert.equal(target.fat, expected.fat);
      // Fibra y micronutrientes: iguales en todos los modos, sin escalar.
      assert.equal(target.fiber, 30);
      assert.equal(target.vitaminD, 15);
      assert.equal(target.vitaminB12, 2.4);
      assert.equal(target.calcium, 1000);
    });
  }

  it("el modo pasivo devuelve exactamente el objetivo por defecto anterior", () => {
    const target = lifestyleDailyTarget("pasivo");
    assert.equal(target.calories, 2150);
    assert.equal(target.protein, 95);
    assert.equal(target.carbs, 280);
    assert.equal(target.fat, 72);
  });
});

describe("generación con modo de vida [0020]", () => {
  it("un input sin campo lifestyle genera el plan por defecto (2150 kcal)", () => {
    // Compatibilidad con inputs construidos antes de [0020]: el campo falta.
    const legacyInput = { ...defaultInput } as Partial<GeneratorInput>;
    delete legacyInput.lifestyle;
    const plan = generateMonthlyPlan(legacyInput as GeneratorInput);
    assert.equal(plan.dailyTarget.calories, 2150);
    assert.equal(plan.dailyTarget.protein, 95);
    assert.equal(plan.monthlyTarget.calories, 2150 * 30);
    assert.equal(plan.days.length, 30);
  });

  it("cambiar de pasivo a muy_activo cambia dailyTarget y monthlyTarget", () => {
    const passive = generateMonthlyPlan(defaultInput);
    const veryActive = generateMonthlyPlan({ ...defaultInput, lifestyle: "muy_activo" });
    assert.equal(passive.dailyTarget.calories, 2150);
    assert.equal(veryActive.dailyTarget.calories, 3070);
    assert.equal(veryActive.dailyTarget.protein, 136);
    assert.equal(veryActive.dailyTarget.carbs, 400);
    assert.equal(veryActive.dailyTarget.fat, 103);
    assert.equal(passive.monthlyTarget.calories, 2150 * 30);
    assert.equal(veryActive.monthlyTarget.calories, 3070 * 30);
    assert.equal(veryActive.monthlyTarget.protein, 136 * 30);
    assert.equal(veryActive.input.lifestyle, "muy_activo");
    assert.equal(veryActive.days.length, 30);
  });

  it("cada modo genera un plan completo con su propio objetivo diario", () => {
    for (const mode of Object.keys(lifestyleTargets) as LifestyleMode[]) {
      const plan = generateMonthlyPlan({ ...defaultInput, lifestyle: mode });
      assert.equal(plan.days.length, 30);
      assert.equal(plan.dailyTarget.calories, lifestyleTargets[mode].calories);
      assert.equal(plan.dailyTarget.protein, lifestyleTargets[mode].protein);
    }
  });
});

// Receta mínima construida para los tests de ordenación: solo importan los
// ingredientes (kcal y proteína salen del catálogo real). El resto de
// campos son el mínimo que exige el tipo Recipe.
const makeRecipe = (
  id: string,
  mealType: MealType,
  ingredients: Array<[string, number]>,
  cuisine = "mediterranea",
): Recipe => ({
  id,
  title: id,
  mealType,
  servings: 1,
  difficulty: "facil",
  preparationMinutes: 5,
  tags: [],
  cuisine,
  summary: id,
  steps: [],
  ingredients: ingredients.map(([foodId, grams]) => ({ foodId, grams })),
  gallery: [],
  video: { searchQuery: id, fallbackImage: "", transcript: [] },
  budget: {
    estimatedCost: 1,
    costPerServing: 1,
    recommendedForBudget: true,
    monthlyFriendly: true,
    expensiveAlternatives: [],
  },
});

// Densidades proteicas reales del catálogo (g proteína / 100 kcal):
// tofu 12,01; whole_bread 3,56. Con 100 g de tofu (144 kcal) frente a
// 300 g de pan (741 kcal) los dos criterios discrepan: en modo activo
// gana el tofu (más densidad) y en poco_activo gana el pan (más kcal).
// Densidades reales de las comidas [0022] (tras reescribir el catálogo
// a airfryer): lunch-quinoa-ensalada 13,64 (la mayor), lunch-ensalada
// 11,76, lunch-sopa-fideos 7,55, lunch-menestra 4,18, lunch-pizza 3,35
// (la menor). Kcal por ración: lunch-pizza 1353 (la mayor),
// lunch-pasta-tomate 1151, lunch-quinoa-verduras 865.
const tofuRecipe = makeRecipe("test-tofu", "comida", [["tofu", 100]]);
const breadRecipe = makeRecipe("test-pan", "comida", [["whole_bread", 300]]);

describe("ordenación de recetas por modo de vida [0020]", () => {
  it("pasivo conserva el orden de entrada exacto", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput);
    for (const mealType of mealTypes) {
      assert.deepEqual(
        sortRecipesByLifestyle(allowed[mealType], "pasivo").map((recipe) => recipe.id),
        allowed[mealType].map((recipe) => recipe.id),
      );
    }
  });

  it("pasivo no muta el array de entrada", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput);
    const before = allowed.comida.map((recipe) => recipe.id);
    sortRecipesByLifestyle(allowed.comida, "activo");
    sortRecipesByLifestyle(allowed.comida, "poco_activo");
    assert.deepEqual(
      allowed.comida.map((recipe) => recipe.id),
      before,
    );
  });

  it("activo ordena por densidad proteica descendente (recetas reales)", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput).comida;
    const sorted = sortRecipesByLifestyle(allowed, "activo");
    // lunch-sopa-fideos (7,55 g/100 kcal) antes que lunch-menestra (4,18).
    assert.ok(
      sorted.findIndex((recipe) => recipe.id === "lunch-sopa-fideos") <
        sorted.findIndex((recipe) => recipe.id === "lunch-menestra"),
      "la receta de alta densidad proteica debe ir antes que la de baja",
    );
    // La densidad no crece nunca a lo largo de la lista ordenada.
    const densities = sorted.map((recipe) => {
      const nutrients = recipe.ingredients.reduce(
        (totals, ingredient) => {
          const food = foodMap[ingredient.foodId]!;
          return {
            calories: totals.calories + (food.nutrientsPer100g.calories * ingredient.grams) / 100,
            protein: totals.protein + (food.nutrientsPer100g.protein * ingredient.grams) / 100,
          };
        },
        { calories: 0, protein: 0 },
      );
      return nutrients.calories > 0 ? (nutrients.protein / nutrients.calories) * 100 : 0;
    });
    for (let index = 1; index < densities.length; index++) {
      assert.ok(
        densities[index] <= densities[index - 1] + 0.001,
        `densidad en posición ${index} (${densities[index]}) mayor que la anterior (${densities[index - 1]})`,
      );
    }
  });

  it("muy_activo usa el mismo criterio que activo (densidad proteica primero)", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput).comida;
    const sorted = sortRecipesByLifestyle(allowed, "muy_activo");
    // [0022] La mayor densidad es lunch-quinoa-ensalada (13,64 g/100 kcal),
    // antes lunch-sopa-fideos (7,55); la comparación con lunch-menestra
    // (4,18) sigue valiendo para ambas.
    assert.equal(sorted[0].id, "lunch-quinoa-ensalada");
    assert.ok(
      sorted.findIndex((recipe) => recipe.id === "lunch-sopa-fideos") <
        sorted.findIndex((recipe) => recipe.id === "lunch-menestra"),
    );
  });

  it("poco_activo ordena por kcal por ración descendente (recetas reales)", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput).comida;
    const sorted = sortRecipesByLifestyle(allowed, "poco_activo");
    // lunch-pasta-tomate (1151 kcal) antes que lunch-quinoa-verduras (865).
    assert.ok(
      sorted.findIndex((recipe) => recipe.id === "lunch-pasta-tomate") <
        sorted.findIndex((recipe) => recipe.id === "lunch-quinoa-verduras"),
      "la receta más energética debe ir antes que la menos energética",
    );
    const calories = sorted.map((recipe) =>
      recipe.ingredients.reduce(
        (sum, ingredient) =>
          sum + (foodMap[ingredient.foodId]!.nutrientsPer100g.calories * ingredient.grams) / 100,
        0,
      ),
    );
    for (let index = 1; index < calories.length; index++) {
      assert.ok(
        calories[index] <= calories[index - 1] + 0.01,
        `kcal en posición ${index} (${calories[index]}) mayor que la anterior (${calories[index - 1]})`,
      );
    }
  });

  it("activo prefiere densidad proteica y poco_activo prefiere kcal (par construido)", () => {
    // Tofu: 144 kcal, densidad 12,01. Pan: 741 kcal, densidad 3,56.
    assert.deepEqual(
      sortRecipesByLifestyle([breadRecipe, tofuRecipe], "activo").map((recipe) => recipe.id),
      ["test-tofu", "test-pan"],
    );
    assert.deepEqual(
      sortRecipesByLifestyle([tofuRecipe, breadRecipe], "poco_activo").map((recipe) => recipe.id),
      ["test-pan", "test-tofu"],
    );
    assert.deepEqual(
      sortRecipesByLifestyle([tofuRecipe, breadRecipe], "pasivo").map((recipe) => recipe.id),
      ["test-tofu", "test-pan"],
    );
  });

  it("en activo, a igualdad de densidad y kcal decide el bonus de preferencia", () => {
    // Mismos ingredientes (misma densidad y mismas kcal), distinta cocina.
    const mediterranean = makeRecipe("test-igual-med", "comida", [["tofu", 100]], "mediterranea");
    const asian = makeRecipe("test-igual-asi", "comida", [["tofu", 100]], "asiatica");
    assert.deepEqual(
      sortRecipesByLifestyle([asian, mediterranean], "activo", ["mediterranea"]).map(
        (recipe) => recipe.id,
      ),
      ["test-igual-med", "test-igual-asi"],
    );
    // Sin preferencias no hay bonus: se mantiene el orden de entrada.
    assert.deepEqual(
      sortRecipesByLifestyle([asian, mediterranean], "activo", []).map((recipe) => recipe.id),
      ["test-igual-asi", "test-igual-med"],
    );
  });
});

// ---------------------------------------------------------------------------
// Ajuste del generador a la kcal objetivo [0021]
// ---------------------------------------------------------------------------
//
// Causa raíz (medida en la investigación [0021]): el generador no tenía
// ningún presupuesto de kcal — elegía recetas por round-robin y los
// boosters añadían ~370 kcal/día sin contabilizar energía. Pasivo salía al
// 138 % del objetivo (2976 de media) y Muy activo al 91 % (2786), con el
// mismo plan en Activo y Muy activo. Ahora la selección es por presupuesto
// (elección conjunta del día contra el objetivo, con reserva de la kcal de
// los boosters en el desayuno) y cada booster tiene un tope de 50 kcal/día.
//
// Cifras medidas con el input por defecto y preferencias vacías (este
// archivo de tests) tras [0039]: medias 2149/2371/2690/3070 kcal
// (100,0 %/99,6 %/100,0 %/100,0 %), días dentro de ±5 % 30/27/30/30,
// boosters 142/183/204/132 kcal/día (tope total 220, por booster 120,
// por nutriente 30 %) y costes 188/208/204/228 €. Tras [0036] eran
// 2149/2371/2451/2451 kcal (100,0 %/99,6 %/91,1 %/79,8 %), días dentro
// de ±5 % 30/27/7/0, boosters 142/183/190/190 kcal/día y costes
// 188/208/225/225 €. Tras [0022] eran 2151/2377/2687/3052 kcal
// (100,0 %/99,9 %/99,9 %/99,4 %), todos los días dentro de ±5 %,
// boosters 168/161/150/164 kcal/día (tope total 170, por booster 90)
// y costes 212/216/219/235 €. Con las preferencias de la UI
// (["mediterranea", "rapido"]) las cifras son las mismas salvo el
// redondeo (medidas-0039.txt). Los 4 modos cumplen el objetivo:
// Activo y Muy activo se arreglaron en [0039] con recetas densas por
// modo (puerta "lifestyles" en el generador): el techo del catálogo
// subió de 2647,4 a 3672,9 kcal/día en recetas (máx. por hueco
// 548 + 588 + 873 + 804 + 859), así que Muy activo (3070) ya es
// alcanzable con margen (techo + boosters 220 = 3893).

// Kcal media diaria de un plan, y kcal/día aportadas por los boosters:
// total del día menos la suma de las recetas base escaladas por personas
// (los boosters solo añaden alimentos a la comida desde [0022]; antes
// iban al desayuno).
const meanDailyKcal = (plan: ReturnType<typeof generateMonthlyPlan>): number =>
  plan.days.reduce((sum, day) => sum + day.totals.calories, 0) / plan.days.length;

const boosterKcalPerDay = (plan: ReturnType<typeof generateMonthlyPlan>, input: GeneratorInput): number => {
  let boosterTotal = 0;
  for (const day of plan.days) {
    let base = 0;
    for (const meal of day.meals) {
      base += ingredientsToNutrients(
        meal.recipe.ingredients.map((ingredient) => ({ ...ingredient, grams: ingredient.grams * input.people })),
      ).calories;
    }
    boosterTotal += day.totals.calories - base;
  }
  return boosterTotal / plan.days.length;
};

// Receta más energética permitida por franja (techo del día alcanzable con
// el catálogo y las restricciones dadas): suma de los máximos por franja.
const maxAchievableDayKcal = (input: GeneratorInput): number => {
  const allowed = getAllowedRecipesByMeal(input);
  return mealTypes.reduce((sum, mealType) => {
    const kcal = allowed[mealType].map(
      (recipe) => ingredientsToNutrients(recipe.ingredients).calories,
    );
    return sum + Math.max(...kcal);
  }, 0);
};

describe("el plan generado se acerca al objetivo de kcal en los 4 modos [0021, cifras [0039]]", () => {
  // Los 4 modos cumplen ±5 % de media (y todos los días ±15 %).
  // [0039] Activo y Muy activo llegaban al 91,1 % y al 79,8 % con el
  // catálogo realista de [0036] (techo 2647,4 kcal/día en recetas +
  // 220 de boosters = 2867,4, el 93,4 % de 3070: Muy activo era
  // matemáticamente imposible). La [0039] añade 50 recetas densas con
  // puerta por modo (solo activo/muy_activo) y el techo sube a 3672,9
  // kcal/día en recetas (548 + 588 + 873 + 804 + 859): Activo 100,0 %
  // (30/30 días ±5 %) y Muy activo 100,0 % (30/30). Los rangos ya no
  // son rangos "medidos con holgura" sino el objetivo ±5 %: si el
  // catálogo pierde recetas densas, estos tests lo detectan.
  const expected: Record<LifestyleMode, { pctMin: number; pctMax: number; daysWithin15Min: number }> = {
    pasivo: { pctMin: 95, pctMax: 105, daysWithin15Min: 30 },
    poco_activo: { pctMin: 95, pctMax: 105, daysWithin15Min: 30 },
    activo: { pctMin: 95, pctMax: 105, daysWithin15Min: 30 },
    muy_activo: { pctMin: 95, pctMax: 105, daysWithin15Min: 30 },
  };
  for (const mode of Object.keys(lifestyleTargets) as LifestyleMode[]) {
    const target = lifestyleTargets[mode].calories;
    const plan = generateMonthlyPlan({ ...defaultInput, lifestyle: mode });
    const mean = meanDailyKcal(plan);
    const pct = (mean / target) * 100;
    const within15 = plan.days.filter(
      (day) => Math.abs(day.totals.calories - target) / target <= 0.15,
    ).length;

    it(`media diaria del modo ${mode} en su rango medido (${target} kcal)`, () => {
      const range = expected[mode];
      assert.ok(
        pct >= range.pctMin && pct <= range.pctMax,
        `${mode}: media ${mean.toFixed(1)} (${pct.toFixed(1)} %) fuera de ${range.pctMin}-${range.pctMax} % de ${target}`,
      );
    });

    it(`días del modo ${mode} dentro de ±15 %: al menos ${expected[mode].daysWithin15Min}/30`, () => {
      assert.ok(
        within15 >= expected[mode].daysWithin15Min,
        `${mode}: solo ${within15}/30 días dentro de ±15 % de ${target}`,
      );
    });

    it(`los boosters del modo ${mode} aportan como mucho 220 kcal/día`, () => {
      // [0036] Tope total subido de 170 a 220 y por booster de 90 a 120
      // (y por nutriente del 25 % al 30 %): al perder las sardinas como
      // fuente de vitamina D/B12/calcio, las coberturas caían (Pasivo:
      // vitamina D 44 %, calcio 58 %, vitamina E 70 %); con los topes
      // nuevos las almendras llegan a 15 g y los champiñones UV a 45 g,
      // y Pasivo sube a vitamina D 50 %, calcio 61 % y vitamina E 79 %
      // (la leche, 250 g máximos, no cabe en Pasivo: el total se agota
      // antes; ver el comentario del tope en el generador). Medido
      // [0039]: boosters 142/183/204/132 kcal/día (huevo + naranja +
      // champiñones + almendras en Pasivo).
      const boosterKcal = boosterKcalPerDay(plan, { ...defaultInput, lifestyle: mode });
      assert.ok(boosterKcal <= 220, `boosters ${boosterKcal.toFixed(1)} kcal/día, más de 220`);
    });

    it(`cada franja del modo ${mode} rota: al menos 6 recetas distintas, 3 en media mañana`, () => {
      // [0022] Antes >= 8 (en [0021] el catálogo era unimodal por franja
      // y cada modo usaba 8-13 recetas). El catálogo airfryer es bimodal
      // por franja (rung bajo ~300-500 kcal y rung alto ~700-1350 kcal) y
      // cada modo usa el rung cercano a su presupuesto: Pasivo rota 6
      // cenas y 7 meriendas, Muy activo 9-10 por franja. Con >= 8 el
      // test fallaba en Pasivo aunque el plan sea correcto (30/30 días
      // dentro de ±5 %); 6 sigue garantizando rotación real.
      // [0036] La media mañana solo tiene 5 recetas en el catálogo y su
      // presupuesto (~286 kcal en Poco activo) está pegado a las dos más
      // energéticas (290 y 289 kcal): Pasivo usa las 5, Poco activo 3.
      // El mínimo para ella es 3, no 6: con 6 sería imposible por
      // construcción en Poco activo. [0039] Activo usa 13 y Muy activo
      // 11 medias mañanas distintas (la puerta por modo abre el rung
      // denso), pero Poco activo sigue en 3, así que el mínimo sigue
      // siendo 3. Medido [0039] (des/mm/com/mer/cen): pasivo
      // 13/5/12/10/12, poco 13/3/13/10/9, activo 19/13/15/16/14, muy
      // activo 16/11/12/11/10.
      for (const mealType of mealTypes) {
        const distinct = new Set(
          plan.days.map((day) => day.meals.find((meal) => meal.mealType === mealType)!.recipe.id),
        ).size;
        const minimum = mealType === "media_manana" ? 3 : 6;
        assert.ok(distinct >= minimum, `${mealType} usa solo ${distinct} recetas distintas`);
      }
    });

    it(`la compra del modo ${mode} sigue dentro del presupuesto (250 €)`, () => {
      assert.ok(
        plan.totalEstimatedCost <= 250,
        `coste ${plan.totalEstimatedCost} € por encima de 250 €`,
      );
    });
  }

  it("los macros de cada modo suman su kcal objetivo (±2 kcal por el redondeo a gramos enteros)", () => {
    for (const mode of Object.keys(lifestyleTargets) as LifestyleMode[]) {
      const target = lifestyleDailyTarget(mode);
      const fromMacros = target.protein * 4 + target.carbs * 4 + target.fat * 9;
      assert.ok(
        Math.abs(fromMacros - target.calories) <= 2,
        `${mode}: macros suman ${fromMacros} kcal frente a ${target.calories} kcal`,
      );
    }
  });
});

describe("dietas restrictivas y techo del catálogo [0021, cifras [0039]]", () => {
  it("el plan vegano en los 4 modos queda dentro de ±5 %", () => {
    // [0039] El vegano-Muy activo era el cabo que quedaba: con el
    // catálogo de [0036] su techo en recetas era 2579,4 kcal/día
    // (220,4 + 290,2 + 763,2 + 571,2 + 734,4) y ni con boosters
    // llegaba (medido 84,9 %, 0/30 días ±5 %). La primera oleada de
    // densas veganas lo subió al 95,9 % (19/30) y la segunda oleada
    // (desayunos de tofu 391-548 kcal, medias mañanas de legumbres
    // 492-588 kcal, merienda de 804 kcal) lo cierra: medido [0039]
    // pasivo 100,0 %, poco_activo 100,0 %, activo 100,0 %,
    // muy_activo 100,0 % (30/30 días ±5 % en los 4). El techo vegano
    // en muy_activo es ahora 3662,6 kcal/día (548 + 588 + 873 + 804
    // + 849), por encima de 3070 con margen.
    for (const mode of ["pasivo", "poco_activo", "activo", "muy_activo"] as LifestyleMode[]) {
      const plan = generateMonthlyPlan({ ...veganInput, lifestyle: mode });
      const mean = meanDailyKcal(plan);
      const target = lifestyleTargets[mode].calories;
      assert.ok(
        Math.abs(mean - target) / target <= 0.05,
        `vegano ${mode}: media ${mean.toFixed(1)} fuera de ±5 % de ${target}`,
      );
    }
  });

  it("el techo vegano en muy_activo llega a 3687,8 kcal/día", () => {
    // El techo depende del modo: veganInput lleva lifestyle pasivo y
    // con pasivo las densas (puerta activo/muy_activo) quedan fuera,
    // así que el techo con pasivo sigue siendo 2579,4. El techo que
    // importa para Muy activo se mide con lifestyle muy_activo:
    // 548,4 + 588,4 + 872,8 + 804,4 + 873,8 = 3687,8 kcal/día en
    // recetas, por encima de 3070; con boosters (~164 kcal/día
    // medidos) el máximo teórico es ~3852. Medido: media 3070 kcal
    // (100,0 %), 30/30 días dentro de ±5 % y 30/30 dentro de ±15 %.
    // [0040] El techo baja de 3662,6 a 3634,4 (-28,2) porque el
    // redondeo del aceite (15 -> 10 g) quita 45 kcal a las dos cenas
    // veganas más energéticas (dinner-garbanzos-boniato-tofu 848,6 y
    // dinner-lentejas-boniato-tofu 824,6) y el máximo de cena pasa a
    // ser dinner-garbanzos-boniato-lentejas (820,4, sin aceite que
    // redondear); el resto de huecos no se mueve. Sigue sobrando
    // margen sobre 3070.
    // [0047-L2] El techo sube de 3634,4 a 3687,8 (+53,4) porque
    // dinner-garbanzos-boniato-lentejas gana 10 g de lino molido
    // (820,4 -> 873,8 kcal) para dar aire al ALA de
    // vegetariano-Muy activo (1,64 -> 2,17 g/día); sigue siendo el
    // máximo de cena y el resto de huecos no se mueve.
    const ceiling = maxAchievableDayKcal({ ...veganInput, lifestyle: "muy_activo" });
    assert.ok(Math.abs(ceiling - 3687.8) < 1, `techo vegano muy_activo ${ceiling}, esperado 3687,8`);
    assert.ok(ceiling > 3070, `techo vegano muy_activo ${ceiling} debería estar por encima de 3070`);
    const veryActive = generateMonthlyPlan({ ...veganInput, lifestyle: "muy_activo" });
    const mean = meanDailyKcal(veryActive);
    const pct = (mean / 3070) * 100;
    assert.ok(
      pct >= 95 && pct <= 105,
      `vegano muy_activo: media ${mean.toFixed(1)} (${pct.toFixed(1)} %) fuera de 95-105 % de 3070`,
    );
    const within15 = veryActive.days.filter(
      (day) => Math.abs(day.totals.calories - 3070) / 3070 <= 0.15,
    ).length;
    assert.ok(within15 >= 30, `vegano muy_activo: solo ${within15}/30 días dentro de ±15 % de 3070`);
  });

  it("el plan sin gluten llega a ±5 % en los 4 modos", () => {
    // [0039] Sin gluten Pasivo 99,9 %, Poco activo 99,7 %, Activo
    // 100,0 % y Muy activo 100,0 % (medidos). En [0036] eran 99,9 %/
    // 99,7 %/91,9 %/80,9 %: el mismo techo que el plan base (las
    // recetas con pan quedan fuera, pero las densas veganas y de huevo
    // son sin gluten por sus alimentos —tofu, legumbres, patata,
    // boniato, huevo, queso— y suben el techo sin gluten en
    // muy_activo a 3672,9 kcal/día (548 + 588 + 873 + 804 + 859).
    // El pan sin gluten ya no existe (ver realism.test.ts): el modo
    // funciona con las recetas sin pan (10/4/12/4/8 permitidas por
    // franja en pasivo).
    const expected: Array<[LifestyleMode, number, number]> = [
      ["pasivo", 95, 105],
      ["poco_activo", 95, 105],
      ["activo", 95, 105],
      ["muy_activo", 95, 105],
    ];
    for (const [mode, pctMin, pctMax] of expected) {
      const input = {
        ...defaultInput,
        restrictions: { vegetarian: false, vegan: false, glutenFree: true, allergies: [] },
        lifestyle: mode,
      };
      const plan = generateMonthlyPlan(input);
      const mean = meanDailyKcal(plan);
      const pct = (mean / lifestyleTargets[mode].calories) * 100;
      assert.ok(
        pct >= pctMin && pct <= pctMax,
        `sin gluten ${mode}: media ${mean.toFixed(1)} (${pct.toFixed(1)} %) fuera de ${pctMin}-${pctMax} %`,
      );
    }
  });
});

// ---------------------------------------------------------------------------
// Todo airfryer y desayunos ligeros [0022]
// ---------------------------------------------------------------------------
//
// Decisión del usuario (literal): todas las recetas en airfryer, aunque se
// pierdan sopas, pastas y ensaladas; desayunos bajos porque apenas toma
// nada en el desayuno. El catálogo tiene 118 recetas: las 67 base
// ([0022], IDs sin romper para no perder los overrides del calendario;
// [0041] fusiona snack-garbanzos-aceite en snack-yogurt)
// más 50 densas por modo ([0039]: 35 en la primera oleada y 15 en la
// segunda, todas con puerta "activo"/"muy_activo" y tag "alta-energia")
// más 1 cena vegana ([0045]: dinner-tofu-garbanzos, sin puerta por
// modo, para cerrar vegano-Poco activo en 30/30 días).
// El helper recipe() añade el tag "airfryer" automáticamente y cada paso
// menciona la airfryer con temperatura en °C y minutos.

describe("catálogo airfryer [0022]", () => {
  it("las 118 recetas tienen el tag airfryer", () => {
    assert.equal(recipes.length, 118);
    for (const recipe of recipes) {
      assert.ok(recipe.tags.includes("airfryer"), `${recipe.id} no tiene el tag airfryer`);
    }
  });

  it("todos los pasos mencionan la airfryer y al menos uno lleva temperatura en °C", () => {
    // [0040] Al partir los pasos multi-acción en una acción por paso,
    // los pasos de preparación (cortar, pelar, escurrir, mezclar,
    // espolvorear, añadir, montar) y de servir ya no mencionan la
    // airfryer: no cocinan nada, solo preparan o sirven, y forzar la
    // palabra ("Corta la patata en dados para la airfryer") suena
    // forzado. Lo que la regla [0022] protege es que TODA la cocción
    // sea en airfryer: eso lo garantizan el tag, que al menos un paso
    // lleve temperatura, que ningún paso mencione otro método (test
    // siguiente, que sigue prohibiendo sartén/horno/hervir/cocer) y
    // que cada paso de cocción o comprobación mencione la airfryer
    // (la cesta, el molde y el "sacar de la airfryer" se dicen
    // explícitos al partir). Los pasos sin la palabra solo pueden
    // empezar por un verbo de preparación o de servir de esta lista
    // cerrada; el microondas que aparece en "Corta ... y caliéntalos
    // 4 minutos en el microondas" es solo el ablandado previo de la
    // patata/boniato, deliberado desde [0036], no el método de cocción.
    // [0041] Al partir los pasos con "y" que quedaban, los fragmentos
    // resultantes empiezan por más verbos de preparación o de servir
    // (poner, cortar, secar, servir, formar, montar, aplastar) y por
    // "Caliéntalos", que es el mismo ablandado previo en microondas de
    // [0036] (ahora como paso propio, no dentro de "Corta ... y ...").
    // La lista sigue cerrada y la protección no cambia: el tag, la
    // temperatura, el test de métodos prohibidos y que cada paso de
    // cocción o comprobación mencione la airfryer.
    const prepVerbs = /^(Corta|Escurre|Espolvorea|Añade|Mézclalos|Mézclalas|Pela|Sírvela|Ponlos|Ponlas|Pon|Ponlo|Ponla|Córtalo|Sécalos|Sécalas|Sirve|Sírvelo|Forma|Monta|Aplasta|Caliéntalos)\b/;
    for (const recipe of recipes) {
      assert.ok(recipe.steps.length >= 3, `${recipe.id} debería tener al menos 3 pasos`);
      for (const step of recipe.steps) {
        assert.ok(
          step.toLowerCase().includes("airfryer") || prepVerbs.test(step),
          `${recipe.id}: el paso "${step}" no menciona la airfryer ni es preparación/servir`,
        );
      }
      assert.ok(
        recipe.steps.some((step) => /°C/.test(step)),
        `${recipe.id} no tiene ningún paso con temperatura en °C`,
      );
    }
  });

  it("ningún paso menciona sartén, horno, hervir, cocer ni sopa", () => {
    // Con límites de palabra: "cebolla" y "enrolla" contienen "olla"
    // pero no son la olla, y no deben dar falsos positivos.
    const forbidden = /\b(sartén|horno|hervir|cocer|cuece|saltear|freír|olla|sopa)\b/i;
    for (const recipe of recipes) {
      for (const step of recipe.steps) {
        assert.ok(!forbidden.test(step), `${recipe.id}: paso con método antiguo: "${step}"`);
      }
    }
  });

  it("los desayunos base no superan 250 kcal (media 150-210) y los densos solo existen para activo/muy_activo", () => {
    // [0039] La regla de [0022] (desayunos ligeros porque David apenas
    // desayuna) sigue valiendo para los 14 desayunos base, que son los
    // únicos que ven Pasivo y Poco activo. Los 13 desayunos densos
    // (272-548 kcal) existen solo para Activo y Muy activo: llevan
    // puerta "lifestyles" y tag "alta-energia", y el generador no los
    // sirve a Pasivo/Poco activo (ver el test de la puerta por modo).
    const base = recipes.filter((recipe) => recipe.mealType === "desayuno" && !recipe.lifestyles);
    assert.equal(base.length, 14);
    const kcal = base.map((recipe) => ingredientsToNutrients(recipe.ingredients).calories);
    for (let index = 0; index < base.length; index++) {
      assert.ok(kcal[index] <= 250, `${base[index].id} tiene ${kcal[index].toFixed(0)} kcal, más de 250`);
    }
    const mean = kcal.reduce((sum, value) => sum + value, 0) / kcal.length;
    assert.ok(mean >= 150 && mean <= 210, `media de desayuno ${mean.toFixed(1)} fuera de 150-210 kcal`);
    const dense = recipes.filter((recipe) => recipe.mealType === "desayuno" && recipe.lifestyles);
    assert.equal(dense.length, 13);
    for (const recipe of dense) {
      assert.deepEqual(recipe.lifestyles, ["activo", "muy_activo"], `${recipe.id} debería tener puerta activo/muy_activo`);
      assert.ok(recipe.tags.includes("alta-energia"), `${recipe.id} debería llevar el tag alta-energia`);
    }
  });

  it("hay al menos 4 recetas permitidas por franja y dieta (vegana, vegetariana, sin gluten)", () => {
    // Permitidas = pasan isRecipeAllowed + isRecipePlanCompliant.
    // Medido [0036] por franja (desayuno/media mañana/comida/merienda/
    // cena): vegano 7/4/8/5/4, vegetariano 14/5/14/12/8, sin gluten
    // 10/4/17/6/8. La media mañana vegana y sin gluten tienen 4: el
    // mínimo del test es 4 y no 5 por eso.
    const diets: Array<{ label: string; input: GeneratorInput }> = [
      { label: "vegano", input: veganInput },
      { label: "vegetariano", input: vegetarianInput },
      {
        label: "sin gluten",
        input: {
          ...defaultInput,
          restrictions: { vegetarian: false, vegan: false, glutenFree: true, allergies: [] },
        },
      },
    ];
    for (const { label, input } of diets) {
      const allowed = getAllowedRecipesByMeal(input);
      for (const mealType of mealTypes) {
        assert.ok(
          allowed[mealType].length >= 4,
          `${label}/${mealType} tiene solo ${allowed[mealType].length} recetas permitidas`,
        );
      }
    }
  });
});

describe("títulos únicos [0023]", () => {
  it("ningún título se repite (ni exacto ni sin tildes/mayúsculas)", () => {
    // La [0022] dejó 4 títulos duplicados exactos en el catálogo
    // (la comprobación visual encontró "Tostada en airfryer con huevo y
    // queso" dos veces en merienda; la auditoría encontró otros 3 pares).
    // Dos recetas distintas con el mismo título son indistinguibles en
    // Recetas, Inicio y Calendario aunque tengan kcal y precio distintos.
    const seen = new Map<string, string>();
    for (const recipe of recipes) {
      assert.ok(!seen.has(recipe.title), `título duplicado "${recipe.title}": ${seen.get(recipe.title)} y ${recipe.id}`);
      seen.set(recipe.title, recipe.id);
    }
    const normalize = (title: string) =>
      title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const seenNormalized = new Map<string, string>();
    for (const recipe of recipes) {
      const key = normalize(recipe.title);
      assert.ok(
        !seenNormalized.has(key),
        `título casi duplicado "${recipe.title}": ${seenNormalized.get(key)} y ${recipe.id}`,
      );
      seenNormalized.set(key, recipe.id);
    }
  });

  it("las 4 recetas renombradas en [0023] tienen el título que refleja sus ingredientes", () => {
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    // snack-yogur-fruta lleva patata (130 g) y menos queso (60 g) que
    // snack-galletas-leche; snack-fruta-chocolate lleva cacao y menos
    // almendras que breakfast-fruta; snack-barrita lleva chía además de
    // cacao; snack-yogurt es la fusión [0041] de los dos garbanzos
    // crujientes de media mañana (snack-garbanzos-aceite eliminado).
    assert.equal(byId.get("snack-yogur-fruta")?.title, "Tostada en airfryer con huevo, queso y patata");
    assert.equal(byId.get("snack-fruta-chocolate")?.title, "Manzana asada en airfryer con cacao y almendras");
    assert.equal(byId.get("snack-barrita")?.title, "Plátano asado en airfryer con cacao y chía");
    assert.equal(byId.get("snack-yogurt")?.title, "Garbanzos crujientes en airfryer para picar");
  });
});

describe("boosters en la comida [0022]", () => {
  it("el desayuno no recibe boosters y la comida sí", () => {
    // Los boosters añaden alimentos a una franja: se mide por franja la
    // diferencia entre los nutrientes del día y la suma de sus recetas
    // base. En Pasivo los boosters suman ~142 kcal/día, todos en la
    // comida; el desayuno queda exactamente con su receta base.
    // [0036] Antes ~168 kcal/día (tope total 170); ahora el tope total
    // es 220 y la suma medida en Pasivo es 141,8 kcal/día.
    const plan = generateMonthlyPlan(defaultInput);
    let lunchExtra = 0;
    for (const day of plan.days) {
      for (const meal of day.meals) {
        const base = ingredientsToNutrients(
          meal.recipe.ingredients.map((ingredient) => ({ ...ingredient, grams: ingredient.grams * defaultInput.people })),
        ).calories;
        const extra = meal.nutrients.calories - base;
        if (meal.mealType === "desayuno") {
          assert.ok(Math.abs(extra) < 0.1, `día ${day.day}: el desayuno tiene ${extra.toFixed(1)} kcal extra`);
        }
        if (meal.mealType === "comida") {
          lunchExtra += extra;
        }
      }
    }
    const lunchExtraPerDay = lunchExtra / plan.days.length;
    assert.ok(
      lunchExtraPerDay > 50,
      `la comida debería llevar los boosters (~142 kcal/día), lleva ${lunchExtraPerDay.toFixed(1)}`,
    );
    assert.ok(lunchExtraPerDay <= 220, `boosters en la comida ${lunchExtraPerDay.toFixed(1)} kcal/día, más de 220`);
  });

  it("el plan en pasivo y poco_activo queda dentro de ±5 % de media con desayunos ligeros", () => {
    // La [0022] mueve los boosters a la comida y baja los desayunos a
    // ~184 kcal de media. [0036] La media diaria sigue dentro de ±5 %
    // en Pasivo (100,0 %) y Poco activo (99,6 %), con la media mañana
    // ya activa. [0039] Activo (100,0 %) y Muy activo (100,0 %) también
    // quedan dentro gracias a las recetas densas por modo (ver el test
    // de los 4 modos más arriba); este test solo ancla Pasivo y Poco
    // activo porque son los modos con desayunos ligeros.
    for (const mode of ["pasivo", "poco_activo"] as LifestyleMode[]) {
      const plan = generateMonthlyPlan({ ...defaultInput, lifestyle: mode });
      const mean = meanDailyKcal(plan);
      const target = lifestyleTargets[mode].calories;
      assert.ok(
        Math.abs(mean - target) / target <= 0.05,
        `${mode}: media ${mean.toFixed(1)} fuera de ±5 % de ${target}`,
      );
    }
  });
});

describe("comer fuera con reequilibrio mensual [0024]", () => {
  // Plan compartido por los tests de un solo día libre: Burger King en la
  // cena del día 10, Pasivo. Se genera una sola vez al recoger los tests
  // (cada generación tarda ~2,4 s).
  const bkDay10: EatOutDay = { day: 10, mealType: "cena", preset: "burger_king", calories: 999 };
  const bkPlan = generateMonthlyPlan(defaultInput, [bkDay10]);

  it("el preset manda sobre las kcal guardadas y la comida externa solo aporta kcal", () => {
    // Las kcal guardadas (999) se ignoran: el preset Burger King son 1100.
    assert.deepEqual(bkPlan.eatOuts, [{ day: 10, mealType: "cena", preset: "burger_king", calories: 1100 }]);
    const dinner = bkPlan.days[9].meals.find((meal) => meal.mealType === "cena")!;
    assert.ok(dinner.recipe.id.startsWith("eat-out-"), `id de receta externa: ${dinner.recipe.id}`);
    assert.equal(dinner.recipe.title, "Burger King (comer fuera)");
    assert.equal(dinner.nutrients.calories, 1100);
    assert.equal(dinner.nutrients.protein, 0);
    assert.equal(dinner.nutrients.carbs, 0);
    assert.deepEqual(dinner.scaledIngredients, []);
    // El día libre se pasa del objetivo (la cena planeada rondaba 750).
    assert.ok(bkPlan.days[9].totals.calories > 2150, `día 10: ${bkPlan.days[9].totals.calories} kcal`);
  });

  it("el mes total queda dentro de ±2 % y los días restantes bajan de objetivo", () => {
    const monthlyTarget = 2150 * 30;
    const total = bkPlan.monthlyTotals.calories;
    assert.ok(
      Math.abs(total - monthlyTarget) / monthlyTarget <= 0.02,
      `total mensual ${total.toFixed(1)} fuera de ±2 % de ${monthlyTarget}`,
    );
    // El objetivo del día 10 (antes del día libre) sigue siendo ~2150.
    assert.ok(
      Math.abs(bkPlan.dailyTargetsPerPerson[9] - 2150) <= 30,
      `objetivo del día 10: ${bkPlan.dailyTargetsPerPerson[9]}`,
    );
    // Los días 11-30 bajan: el exceso (~350 kcal) se reparte entre 20 días.
    const after = bkPlan.dailyTargetsPerPerson.slice(10);
    const meanAfter = after.reduce((sum, value) => sum + value, 0) / after.length;
    assert.ok(meanAfter < 2145, `media de objetivos tras el día libre: ${meanAfter.toFixed(1)}`);
    assert.ok(meanAfter > 2050, `media de objetivos tras el día libre: ${meanAfter.toFixed(1)}`);
    // Y ningún día restante sube por encima del objetivo original.
    assert.ok(Math.max(...after) <= 2150 + 30, `objetivo restante máximo: ${Math.max(...after)}`);
  });

  it("varios días libres se compensan en orden cronológico", () => {
    const plan = generateMonthlyPlan(defaultInput, [
      { day: 5, mealType: "comida", preset: "chino", calories: 900 },
      { day: 12, mealType: "cena", preset: "telepizza", calories: 1000 },
      { day: 20, mealType: "cena", preset: "burger_king", calories: 1100 },
    ]);
    assert.equal(plan.eatOuts.length, 3);
    const monthlyTarget = 2150 * 30;
    assert.ok(
      Math.abs(plan.monthlyTotals.calories - monthlyTarget) / monthlyTarget <= 0.02,
      `total mensual ${plan.monthlyTotals.calories.toFixed(1)} fuera de ±2 % de ${monthlyTarget}`,
    );
    const before = plan.dailyTargetsPerPerson.slice(0, 5);
    const after = plan.dailyTargetsPerPerson.slice(20);
    const meanBefore = before.reduce((sum, value) => sum + value, 0) / before.length;
    const meanAfter = after.reduce((sum, value) => sum + value, 0) / after.length;
    assert.ok(meanAfter < meanBefore - 10, `antes ${meanBefore.toFixed(1)}, después ${meanAfter.toFixed(1)}`);
  });

  it("día libre el último día: sin reequilibrio, el mes se pasa", () => {
    const plan = generateMonthlyPlan(defaultInput, [
      { day: 30, mealType: "cena", preset: "burger_king", calories: 1100 },
    ]);
    assert.ok(
      plan.monthlyTotals.calories > plan.monthlyTarget.calories,
      `el mes debería pasarse: ${plan.monthlyTotals.calories.toFixed(1)} vs ${plan.monthlyTarget.calories}`,
    );
    // Los días 1-29 no se tocaron: sus objetivos siguen ~2150.
    for (let index = 0; index < 29; index++) {
      assert.ok(
        Math.abs(plan.dailyTargetsPerPerson[index] - 2150) <= 60,
        `objetivo del día ${index + 1}: ${plan.dailyTargetsPerPerson[index]}`,
      );
    }
    assert.ok(plan.days[29].totals.calories > 2150, `día 30: ${plan.days[29].totals.calories} kcal`);
  });

  it("el suelo de 1500 kcal impide compensar un exceso enorme", () => {
    // Cinco cenas personalizadas de 2500 kcal (días 25-29): exceso de
    // ~1750 kcal por día, imposible de compensar en un solo día restante.
    const huge: EatOutDay[] = [25, 26, 27, 28, 29].map((day) => ({
      day,
      mealType: "cena" as const,
      preset: "personalizado" as const,
      calories: 2500,
    }));
    const plan = generateMonthlyPlan(defaultInput, huge);
    assert.ok(
      Math.min(...plan.dailyTargetsPerPerson) >= 1500,
      `objetivo mínimo: ${Math.min(...plan.dailyTargetsPerPerson)}`,
    );
    assert.equal(plan.dailyTargetsPerPerson[29], 1500);
    assert.ok(
      plan.monthlyTotals.calories > plan.monthlyTarget.calories,
      `el mes debería pasarse pese al suelo: ${plan.monthlyTotals.calories.toFixed(1)}`,
    );
  });

  it("sanitizeEatOuts: fuera de rango, duplicados y kcal recortadas", () => {
    // Día 0 y 31 fuera de rango, desayuno no puede ser día libre, preset
    // desconocido se descarta, y en el mismo hueco gana el último.
    const cleaned = sanitizeEatOuts(
      [
        { day: 0, mealType: "cena", preset: "chino", calories: 900 },
        { day: 31, mealType: "cena", preset: "chino", calories: 900 },
        { day: 5, mealType: "desayuno", preset: "chino", calories: 900 },
        { day: 5, mealType: "cena", preset: "falso" as EatOutDay["preset"], calories: 900 },
        { day: 5, mealType: "cena", preset: "personalizado", calories: 100 },
        { day: 5, mealType: "cena", preset: "personalizado", calories: 9999 },
      ],
      30,
    );
    assert.deepEqual(cleaned, [{ day: 5, mealType: "cena", preset: "personalizado", calories: 2500 }]);
    // Preset conocido: sus kcal canónicas, no las guardadas.
    assert.deepEqual(sanitizeEatOuts([{ day: 3, mealType: "comida", preset: "chino", calories: 1 }], 30), [
      { day: 3, mealType: "comida", preset: "chino", calories: 900 },
    ]);
    assert.deepEqual(sanitizeEatOuts([], 30), []);
  });

  it("los boosters no entran en la comida externa y van a la cena ese día", () => {
    // Día libre en la COMIDA (chino, día 10): los boosters de ese día no
    // pueden ir a la comida, así que van a la cena (ver
    // boosterTargetMealForDay).
    const plan = generateMonthlyPlan(defaultInput, [
      { day: 10, mealType: "comida", preset: "chino", calories: 900 },
    ]);
    const lunch = plan.days[9].meals.find((meal) => meal.mealType === "comida")!;
    assert.ok(lunch.recipe.id.startsWith("eat-out-"));
    assert.deepEqual(lunch.scaledIngredients, []);
    assert.equal(lunch.nutrients.calories, 900);
    const dinner = plan.days[9].meals.find((meal) => meal.mealType === "cena")!;
    const dinnerBase = ingredientsToNutrients(dinner.recipe.ingredients).calories;
    assert.ok(
      dinner.nutrients.calories - dinnerBase > 50,
      `la cena del día 10 debería llevar los boosters: extra ${(dinner.nutrients.calories - dinnerBase).toFixed(1)} kcal`,
    );
  });

  it("un override en la comida externa se ignora y en otro hueco funciona", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput);
    const dinnerReplacement = allowed.cena[0];
    const breakfast = bkPlan.days[9].meals.find((meal) => meal.mealType === "desayuno")!;
    const breakfastReplacement = allowed.desayuno.find((recipe) => recipe.id !== breakfast.recipe.id)!;
    const overridden = applyOverridesToDays(
      bkPlan.days,
      { "10:cena": dinnerReplacement.id, "10:desayuno": breakfastReplacement.id },
      defaultInput,
    );
    const dinner = overridden[9].meals.find((meal) => meal.mealType === "cena")!;
    assert.ok(dinner.recipe.id.startsWith("eat-out-"), `la cena externa no debe cambiar: ${dinner.recipe.id}`);
    const newBreakfast = overridden[9].meals.find((meal) => meal.mealType === "desayuno")!;
    assert.equal(newBreakfast.recipe.id, breakfastReplacement.id);
  });

  it("sin días libres los objetivos diarios son el del modo", () => {
    const plan = generateMonthlyPlan(defaultInput);
    assert.deepEqual(plan.eatOuts, []);
    assert.equal(plan.dailyTargetsPerPerson.length, 30);
    for (const target of plan.dailyTargetsPerPerson) {
      assert.ok(target >= 2000 && target <= 2300, `objetivo diario ${target} fuera de 2000-2300`);
    }
    const meanTarget =
      plan.dailyTargetsPerPerson.reduce((sum, value) => sum + value, 0) / plan.dailyTargetsPerPerson.length;
    assert.ok(Math.abs(meanTarget - 2150) <= 30, `media de objetivos ${meanTarget.toFixed(1)}`);
  });
});

describe("comer fuera [0025]: quitar un día libre restaura el base exacto", () => {
  // Regresión del defecto encontrado en la comprobación visual tras la
  // [0024]: al quitar la cena Burger King del día 1, las casillas de los
  // días 2-7 no volvían a los valores del plan base (2147/2144/2150/2156/
  // 2149/2148 → 2104/2135/2155/2159/2153/2146) y la comida del propio día
  // 1 cambiaba de Garbanzos 894 kcal a Hamburguesa de lentejas 832 kcal.
  // Causa raíz (ver docs/tecnica.md): (1) buildDayPlan reoptimizaba las
  // comidas libres del día libre contra la suma de SUS presupuestos, lo
  // que las encogía; (2) los boosters se planificaban sobre el plan con
  // días libres y la reserva cambiaba (168,4 → 87,8 kcal/día con BK el
  // día 10), moviendo la selección de todos los días. Arreglo: selección
  // sombra de las 5 franjas en el día libre + boosters anclados al base.
  // Los planes se generan una sola vez al recoger los tests (cada uno
  // tarda ~2,4 s).
  const bkDay1: EatOutDay = { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 };
  const bkDay10: EatOutDay = { day: 10, mealType: "cena", preset: "burger_king", calories: 1100 };
  const basePlan = generateMonthlyPlan(defaultInput);
  const bkDay1Plan = generateMonthlyPlan(defaultInput, [bkDay1]);
  const bkDay10Plan = generateMonthlyPlan(defaultInput, [bkDay10]);
  const threeEatOuts: EatOutDay[] = [
    { day: 5, mealType: "comida", preset: "chino", calories: 900 },
    { day: 12, mealType: "cena", preset: "telepizza", calories: 1000 },
    { day: 20, mealType: "cena", preset: "burger_king", calories: 1100 },
  ];
  const threePlan = generateMonthlyPlan(defaultInput, threeEatOuts);
  const twoPlan = generateMonthlyPlan(defaultInput, [threeEatOuts[0], threeEatOuts[2]]);

  // Comparación día a día: mismas recetas y mismas kcal en cada comida.
  const samePlan = (left: DayPlan[], right: DayPlan[]): boolean =>
    left.every((day, index) => {
      const other = right[index];
      return (
        day.totals.calories === other.totals.calories &&
        day.meals.every((meal, mealIndex) => meal.recipe.id === other.meals[mealIndex].recipe.id)
      );
    });

  it("(a) quitar el día libre restaura el plan base exacto, día a día", () => {
    // Quitar el día libre es regenerar sin él: el plan resultante debe
    // ser el base, no solo en totales mensuales sino receta a receta.
    const restored = generateMonthlyPlan(defaultInput);
    assert.ok(samePlan(restored.days, basePlan.days), "el plan restaurado difiere del base");
    assert.equal(restored.monthlyTotals.calories, basePlan.monthlyTotals.calories);
    assert.equal(restored.totalEstimatedCost, basePlan.totalEstimatedCost);
  });

  it("(b) marcar el día libre solo cambia la comida sustituida de ese día", () => {
    // Día 1 con Burger King en la cena: desayuno, media mañana, comida
    // y merienda son las del base (antes la comida bajaba de Garbanzos
    // 894 kcal a Hamburguesa de lentejas 832 kcal). El exceso del día
    // es exacto: 1100 − ~599 (la cena del base) ≈ 501 kcal.
    for (const mealType of ["desayuno", "media_manana", "comida", "merienda"] as MealType[]) {
      const inBase = basePlan.days[0].meals.find((meal) => meal.mealType === mealType)!;
      const inBk = bkDay1Plan.days[0].meals.find((meal) => meal.mealType === mealType)!;
      assert.equal(inBk.recipe.id, inBase.recipe.id, `día 1 ${mealType}: ${inBk.recipe.id} vs ${inBase.recipe.id}`);
      assert.equal(inBk.nutrients.calories, inBase.nutrients.calories, `día 1 ${mealType} kcal`);
    }
    const dinner = bkDay1Plan.days[0].meals.find((meal) => meal.mealType === "cena")!;
    assert.equal(dinner.nutrients.calories, 1100);
    // El exceso es exacto: 1100 − kcal de la cena sustituida del base
    // (~598,8 kcal en [0036]). Los boosters se cancelan: van sobre la
    // comida en ambos planes.
    const baseDinner = basePlan.days[0].meals.find((meal) => meal.mealType === "cena")!;
    const expectedExcess = 1100 - baseDinner.nutrients.calories;
    const actualExcess = bkDay1Plan.days[0].totals.calories - basePlan.days[0].totals.calories;
    assert.ok(
      Math.abs(actualExcess - expectedExcess) < 0.01,
      `exceso del día 1: ${actualExcess} vs ${expectedExcess}`,
    );
    // Día libre el día 10: los días 1-9 son exactamente el base y las
    // comidas libres del día 10 también (antes el desayuno del día 1
    // cambiaba solo por marcar el día libre el día 10).
    assert.ok(samePlan(bkDay10Plan.days.slice(0, 9), basePlan.days.slice(0, 9)), "días 1-9 difieren del base");
    for (const mealType of ["desayuno", "media_manana", "comida", "merienda"] as MealType[]) {
      const inBase = basePlan.days[9].meals.find((meal) => meal.mealType === mealType)!;
      const inBk = bkDay10Plan.days[9].meals.find((meal) => meal.mealType === mealType)!;
      assert.equal(inBk.recipe.id, inBase.recipe.id, `día 10 ${mealType}: ${inBk.recipe.id} vs ${inBase.recipe.id}`);
    }
  });

  it("(c) cada día restante tiene su objetivo reequilibrado y se acerca a él", () => {
    // Con Burger King el día 1, los días 2-30 bajan a ~2132-2138 kcal de
    // objetivo de media y sus totales reales quedan dentro de ±5 % de
    // ese objetivo propio (no solo de la media del aviso). El objetivo
    // de un día concreto puede subir algo por encima de 2150: si un día
    // anterior quedó por debajo de su objetivo, el reequilibrio reparte
    // ese sobrante entre los que quedan (simétrico al exceso del día
    // libre; medido: máximo 2161,8). Por eso el rango es 2100-2200 y no
    // "por debajo de 2150".
    const targets = bkDay1Plan.dailyTargetsPerPerson;
    assert.ok(targets[0] === 2150, `objetivo del día 1: ${targets[0]}`);
    for (let index = 1; index < 30; index++) {
      const target = targets[index];
      assert.ok(target >= 2100 && target <= 2200, `objetivo del día ${index + 1} fuera de 2100-2200: ${target}`);
      const total = bkDay1Plan.days[index].totals.calories;
      const deviation = Math.abs(total - target) / target;
      assert.ok(deviation <= 0.05, `día ${index + 1}: ${total} kcal vs objetivo ${target} (${(deviation * 100).toFixed(1)} %)`);
    }
    const meanAfter = targets.slice(1).reduce((sum, value) => sum + value, 0) / 29;
    assert.ok(meanAfter > 2125 && meanAfter < 2145, `media de objetivos restantes: ${meanAfter.toFixed(1)}`);
  });

  it("(d) quitar un día libre de en medio deja el plan con los demás, exacto", () => {
    // Tres días libres (5, 12, 20); quitar el del día 12 debe dar
    // exactamente el plan generado con solo los del 5 y el 20.
    assert.ok(samePlan(twoPlan.days, generateMonthlyPlan(defaultInput, [threeEatOuts[0], threeEatOuts[2]]).days));
    // Y los días anteriores al día 12 quitado no cambian respecto al
    // plan de tres días libres.
    assert.ok(samePlan(threePlan.days.slice(0, 11), twoPlan.days.slice(0, 11)), "días 1-11 difieren al quitar el día 12");
    // El día 12 conserva sus comidas libres del plan de tres días libres.
    for (const mealType of ["desayuno", "media_manana", "comida", "merienda"] as MealType[]) {
      const inThree = threePlan.days[11].meals.find((meal) => meal.mealType === mealType)!;
      const inTwo = twoPlan.days[11].meals.find((meal) => meal.mealType === mealType)!;
      assert.equal(inTwo.recipe.id, inThree.recipe.id, `día 12 ${mealType}`);
    }
  });
});
