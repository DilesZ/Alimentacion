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
  summarizeDailyCoverage,
} from "../src/lib/generator";
import { foodMap } from "../src/data/catalog";
import type { DayPlan, GeneratorInput, MealType, NutrientKey } from "../src/types";

const defaultInput: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: [],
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
