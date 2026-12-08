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
  sortRecipesByLifestyle,
  summarizeDailyCoverage,
} from "../src/lib/generator";
import { lifestyleDailyTarget, ingredientsToNutrients } from "../src/lib/nutrition";
import { foodMap } from "../src/data/catalog";
import type { DayPlan, GeneratorInput, LifestyleMode, MealType, NutrientKey, Recipe } from "../src/types";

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

const mealTypes: MealType[] = ["desayuno", "comida", "merienda", "cena"];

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
  it("no lanza y genera 30 días con las 4 comidas", () => {
    const plan = generateMonthlyPlan(defaultInput);
    assert.equal(plan.days.length, 30);
    for (const day of plan.days) {
      assert.equal(day.meals.length, 4);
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

    // La comida no recibe boosters, asi que sus gramos escalan exactos.
    const lunchOne = one.days[0].meals.find((meal) => meal.mealType === "comida")!;
    const lunchTwo = two.days[0].meals.find((meal) => meal.mealType === "comida")!;
    assert.equal(lunchTwo.recipe.id, lunchOne.recipe.id);
    assert.equal(lunchTwo.scaledIngredients.length, lunchOne.scaledIngredients.length);
    lunchOne.scaledIngredients.forEach((ingredient, index) => {
      assert.equal(lunchTwo.scaledIngredients[index].foodId, ingredient.foodId);
      closeTo(
        lunchTwo.scaledIngredients[index].grams,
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
    // lunch-sopa-fideos (8,49 g/100 kcal) antes que lunch-menestra (2,27).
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
    assert.equal(sorted[0].id, "lunch-sopa-fideos");
    assert.ok(
      sorted.findIndex((recipe) => recipe.id === "lunch-sopa-fideos") <
        sorted.findIndex((recipe) => recipe.id === "lunch-menestra"),
    );
  });

  it("poco_activo ordena por kcal por ración descendente (recetas reales)", () => {
    const allowed = getAllowedRecipesByMeal(defaultInput).comida;
    const sorted = sortRecipesByLifestyle(allowed, "poco_activo");
    // lunch-pasta-tomate (1165 kcal) antes que lunch-quinoa-verduras (509).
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
// archivo de tests): medias 2152/2378/2683/3052 kcal (100,1 %/99,9 %/
// 99,7 %/99,4 %), todos los días dentro de ±5 %, boosters 52/56/56/100
// kcal/día (máx. 99,5, garantizado por el tope total de 100) y costes
// 202/210/222/246 €. Con las preferencias de la UI (["mediterranea",
// "rapido"]) las cifras son las mismas salvo el redondeo.

// Kcal media diaria de un plan, y kcal/día aportadas por los boosters:
// total del día menos la suma de las recetas base escaladas por personas
// (los boosters solo añaden alimentos al desayuno).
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

describe("el plan generado se acerca al objetivo de kcal en los 4 modos [0021]", () => {
  for (const mode of Object.keys(lifestyleTargets) as LifestyleMode[]) {
    const target = lifestyleTargets[mode].calories;
    const plan = generateMonthlyPlan({ ...defaultInput, lifestyle: mode });

    it(`media diaria del modo ${mode} dentro de ±5 % (${target} kcal)`, () => {
      const mean = meanDailyKcal(plan);
      assert.ok(
        Math.abs(mean - target) / target <= 0.05,
        `media ${mean.toFixed(1)} fuera de ±5 % de ${target}`,
      );
    });

    it(`cada día del modo ${mode} dentro de ±15 % (${target} kcal)`, () => {
      for (const day of plan.days) {
        assert.ok(
          Math.abs(day.totals.calories - target) / target <= 0.15,
          `día ${day.day}: ${day.totals.calories} kcal fuera de ±15 % de ${target}`,
        );
      }
    });

    it(`los boosters del modo ${mode} aportan como mucho 100 kcal/día`, () => {
      const boosterKcal = boosterKcalPerDay(plan, { ...defaultInput, lifestyle: mode });
      assert.ok(boosterKcal <= 100, `boosters ${boosterKcal.toFixed(1)} kcal/día, más de 100`);
    });

    it(`cada franja del modo ${mode} usa al menos 8 recetas distintas en 30 días`, () => {
      for (const mealType of mealTypes) {
        const distinct = new Set(
          plan.days.map((day) => day.meals.find((meal) => meal.mealType === mealType)!.recipe.id),
        ).size;
        assert.ok(distinct >= 8, `${mealType} usa solo ${distinct} recetas distintas`);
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

describe("dietas restrictivas y techo del catálogo [0021]", () => {
  it("el plan vegano en pasivo queda dentro de ±5 % y en poco_activo dentro de ±10 %", () => {
    // Vegano Pasivo 97,2 % y Poco activo 93,2 % (medidos): el subconjunto
    // permitido es pequeño (5/7/3/5 recetas por franja) y la media se
    // resiente, pero sigue dentro de la tolerancia documentada.
    const passive = generateMonthlyPlan({ ...veganInput, lifestyle: "pasivo" });
    const meanPassive = meanDailyKcal(passive);
    assert.ok(
      Math.abs(meanPassive - 2150) / 2150 <= 0.05,
      `vegano pasivo: media ${meanPassive.toFixed(1)} fuera de ±5 % de 2150`,
    );
    const littleActive = generateMonthlyPlan({ ...veganInput, lifestyle: "poco_activo" });
    const meanLittle = meanDailyKcal(littleActive);
    assert.ok(
      Math.abs(meanLittle - 2380) / 2380 <= 0.1,
      `vegano poco_activo: media ${meanLittle.toFixed(1)} fuera de ±10 % de 2380`,
    );
  });

  it("el plan vegano no puede llegar a 2690 ni a 3070 kcal: techo del catálogo", () => {
    // La receta vegana más energética por franja suma 529+725+469+582 =
    // 2305 kcal/día como máximo: Activo (2690) y Muy activo (3070) son
    // inalcanzables sin inventar recetas ni usar la media_manana (5
    // recetas que mealOrder no sirve). No es un fallo del ajuste: es el
    // techo del catálogo permitido. Activo y Muy activo generan por eso
    // el mismo plan vegano.
    const ceiling = maxAchievableDayKcal(veganInput);
    assert.ok(ceiling < 2690, `techo vegano ${ceiling} debería estar por debajo de 2690`);
    assert.ok(ceiling < 3070, `techo vegano ${ceiling} debería estar por debajo de 3070`);
    const active = generateMonthlyPlan({ ...veganInput, lifestyle: "activo" });
    const veryActive = generateMonthlyPlan({ ...veganInput, lifestyle: "muy_activo" });
    assert.deepEqual(
      veryActive.days.map((day) => day.meals.map((meal) => meal.recipe.id)),
      active.days.map((day) => day.meals.map((meal) => meal.recipe.id)),
      "vegano activo y muy_activo generan el mismo plan: el techo manda",
    );
  });

  it("el plan sin gluten llega a ±5 % hasta activo y a ±10 % en muy_activo", () => {
    // Sin gluten Pasivo 99,7 %, Poco activo 98,6 %, Activo 96,6 % y Muy
    // activo 92,1 % (medidos): en Muy activo el techo del catálogo
    // permitido (~2949 kcal/día como máximo) impide llegar a 3070.
    for (const [mode, tolerance] of [
      ["pasivo", 0.05],
      ["poco_activo", 0.05],
      ["activo", 0.05],
      ["muy_activo", 0.1],
    ] as Array<[LifestyleMode, number]>) {
      const input = {
        ...defaultInput,
        restrictions: { vegetarian: false, vegan: false, glutenFree: true, allergies: [] },
        lifestyle: mode,
      };
      const plan = generateMonthlyPlan(input);
      const mean = meanDailyKcal(plan);
      const target = lifestyleTargets[mode].calories;
      assert.ok(
        Math.abs(mean - target) / target <= tolerance,
        `sin gluten ${mode}: media ${mean.toFixed(1)} fuera de ±${tolerance * 100} % de ${target}`,
      );
    }
  });
});
