// Tests de regresión del realismo [0036] (fase del catálogo + fase 2).
//
// La [0036] reescribe las 68 recetas para que sean realistas (porciones
// con topes, sin fabricar en casa básicos que se compran hechos, sin
// pescado) y activa la media mañana en el generador. Estos tests anclan
// esas decisiones sobre el catálogo y sobre el plan generado, para que
// un cambio posterior no las deshaga en silencio.
//
// Se ejecutan con `npm test` (esbuild + runner de Node), igual que el
// resto. El plan base se genera una sola vez al recoger los tests.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateMonthlyPlan, getAllowedRecipesByMeal } from "../src/lib/generator";
import { ingredientsToNutrients } from "../src/lib/nutrition";
import { foodMap, recipes } from "../src/data/catalog";
import type { GeneratorInput } from "../src/types";

const defaultInput: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: [],
  lifestyle: "pasivo",
};

const basePlan = generateMonthlyPlan(defaultInput);

// Topes de porción por ración [0036]: la porción de la receta (servings: 1)
// no puede superarlos. Son los topes que fijó la auditoría de realismo:
// patata y boniato 200 g, huevo 100 g (2 huevos), legumbres cocidas 200 g,
// pan 80 g (2 rebanadas gruesas). En el plan con 1 persona los gramos
// escalados son los de la receta; los boosters se añaden a la comida y
// pueden engordar una línea (p. ej. huevo como booster de B12), así que
// el plan se comprueba sobre los ingredientes de la receta servida, no
// sobre la línea fusionada.
const PORTION_CAPS: Record<string, number> = {
  potato: 200,
  sweet_potato: 200,
  egg: 100,
  lentils: 200,
  chickpeas: 200,
  whole_bread: 80,
};

describe("porciones dentro de los topes [0036]", () => {
  it("ningún ingrediente de ninguna receta supera su tope por ración", () => {
    for (const recipe of recipes) {
      for (const ingredient of recipe.ingredients) {
        const cap = PORTION_CAPS[ingredient.foodId];
        if (cap !== undefined) {
          assert.ok(
            ingredient.grams <= cap,
            `${recipe.id}: ${ingredient.foodId} ${ingredient.grams} g, más de ${cap} g`,
          );
        }
      }
    }
  });

  it("en el plan generado (1 persona) las recetas servidas respetan los topes", () => {
    for (const day of basePlan.days) {
      for (const meal of day.meals) {
        if (meal.recipe.id.startsWith("eat-out-")) continue;
        for (const ingredient of meal.recipe.ingredients) {
          const cap = PORTION_CAPS[ingredient.foodId];
          if (cap !== undefined) {
            assert.ok(
              ingredient.grams <= cap,
              `día ${day.day} ${meal.mealType} ${meal.recipe.id}: ${ingredient.foodId} ${ingredient.grams} g, más de ${cap} g`,
            );
          }
        }
      }
    }
  });
});

describe("sin cocina desde cero [0036]", () => {
  it("ninguna receta lleva harina ni masa: no hay alimento 'flour' ni mención en títulos o pasos", () => {
    // La fase del catálogo eliminó la harina (y con ella las tostadas y
    // masas fabricadas en casa): los básicos se compran hechos.
    assert.ok(!("flour" in foodMap), "el catálogo no debe tener harina");
    assert.ok(!("harina" in foodMap), "el catálogo no debe tener harina");
    for (const recipe of recipes) {
      for (const ingredient of recipe.ingredients) {
        assert.ok(
          ingredient.foodId !== "flour" && ingredient.foodId !== "harina",
          `${recipe.id} lleva harina`,
        );
      }
      assert.ok(!/harina/i.test(recipe.title), `${recipe.id}: el título menciona harina`);
      for (const step of recipe.steps) {
        assert.ok(!/harina/i.test(step), `${recipe.id}: el paso menciona harina: "${step}"`);
        assert.ok(!/\bmasa\b/i.test(step), `${recipe.id}: el paso menciona masa: "${step}"`);
      }
    }
  });
});

describe("sin pescado [0036]", () => {
  it("ninguna receta lleva pescado, ni en ingredientes ni en el título", () => {
    // David no come pescado: las 3 recetas de pescado se sustituyeron
    // por pollo/huevo conservando sus IDs (lunch-sopa-fideos,
    // dinner-pescado, dinner-sardinas), así que el ID no dice nada y se
    // comprueban ingredientes y título. Los alimentos de pescado
    // (salmón, sardinas, pescado) ya no existen en el catálogo.
    const fishFoodIds = new Set(["fish", "salmon", "sardines", "tuna", "hake"]);
    for (const id of fishFoodIds) {
      assert.ok(!(id in foodMap), `el catálogo no debe tener ${id}`);
    }
    const fishTitle = /pescado|merluza|sardina|salmón|atún|bacalao|pez espada/i;
    for (const recipe of recipes) {
      for (const ingredient of recipe.ingredients) {
        assert.ok(
          !fishFoodIds.has(ingredient.foodId),
          `${recipe.id} lleva ${ingredient.foodId}`,
        );
      }
      assert.ok(!fishTitle.test(recipe.title), `${recipe.id}: el título menciona pescado: "${recipe.title}"`);
    }
  });

  it("ningún plan generado sirve pescado (tampoco como booster)", () => {
    for (const day of basePlan.days) {
      for (const meal of day.meals) {
        for (const ingredient of meal.scaledIngredients) {
          const food = foodMap[ingredient.foodId];
          assert.ok(food, `alimento desconocido ${ingredient.foodId} en el plan`);
          assert.ok(
            !/pescado/i.test(food.category) && !/pescado/i.test(food.name),
            `día ${day.day}: el plan sirve ${food.name}`,
          );
        }
      }
    }
  });
});

describe("recetas de molde sin dar la vuelta [0036]", () => {
  it("ningún paso de una receta de molde manda darle la vuelta", () => {
    // En un molde, darle la vuelta vuelca el contenido: los pasos de
    // molde dicen "sin remover ni darle la vuelta". La negación es la
    // instrucción correcta y sí está permitida; lo que se prohíbe es la
    // orden de girar ("dale la vuelta a mitad"). Las recetas sin molde
    // (tostadas, pollo) sí pueden llevarla.
    for (const recipe of recipes) {
      if (!recipe.steps.some((step) => /molde/i.test(step))) continue;
      for (const step of recipe.steps) {
        if (!/vuelta/i.test(step)) continue;
        assert.ok(
          /sin\b/i.test(step),
          `${recipe.id}: paso de molde que manda dar la vuelta: "${step}"`,
        );
      }
    }
  });
});

describe("media mañana activa [0036]", () => {
  it("el generador sirve media mañana todos los días, con peso > 0", () => {
    // mealWeights no se exporta: la activación se comprueba por sus
    // efectos. Antes de [0036] mealOrder no incluía la media mañana y
    // su peso era 0, aunque el catálogo ya tenía sus 5 recetas.
    const allowed = getAllowedRecipesByMeal(defaultInput);
    assert.equal(allowed.media_manana.length, 5, "debería haber 5 medias mañanas permitidas");
    for (const day of basePlan.days) {
      const snack = day.meals.find((meal) => meal.mealType === "media_manana");
      assert.ok(snack, `día ${day.day}: sin media mañana`);
      assert.ok(!snack.recipe.id.startsWith("eat-out-"), `día ${day.day}: media mañana de comer fuera`);
      assert.ok(snack.nutrients.calories > 0, `día ${day.day}: media mañana sin kcal`);
    }
    const meanMm =
      basePlan.days.reduce(
        (sum, day) => sum + day.meals.find((meal) => meal.mealType === "media_manana")!.nutrients.calories,
        0,
      ) / basePlan.days.length;
    assert.ok(meanMm > 200, `media mañana media ${meanMm.toFixed(1)} kcal/día, debería rondar 238-288`);
  });
});

describe("topes por ración [0036]", () => {
  it("ninguna receta supera 900 kcal ni 3,5 € por ración", () => {
    let maxKcal = 0;
    let maxCost = 0;
    for (const recipe of recipes) {
      const kcal = ingredientsToNutrients(recipe.ingredients).calories;
      maxKcal = Math.max(maxKcal, kcal);
      maxCost = Math.max(maxCost, recipe.budget.costPerServing);
      assert.ok(kcal <= 900, `${recipe.id} tiene ${kcal.toFixed(0)} kcal, más de 900`);
      assert.ok(
        recipe.budget.costPerServing <= 3.5,
        `${recipe.id} cuesta ${recipe.budget.costPerServing} €/ración, más de 3,5 €`,
      );
    }
    // Ancla de los valores medidos (medidas-0039.txt): máx. 872,8 kcal
    // (lunch-tofu-patata-garbanzos-tomate, densa vegana) y 3,13 €/ración
    // (dinner-pollo-boniato-huevo). [0039] El ancla sube de 820 a 880
    // kcal y de 3 a 3,2 € porque las recetas densas necesitan raciones
    // grandes para llegar a 3070 kcal/día en 5 comidas: la ración más
    // energética es una comida vegana de 690 g (tofu 200 + patata 200
    // + garbanzos 200 + tomate 80 + aceite 10) y la más cara sigue
    // siendo la cena de pollo con boniato y huevo. Los topes duros de
    // [0036] NO cambian (900 kcal y 3,5 €/ración): 872,8 y 3,13 siguen
    // dentro, y ninguna ración supera 770 g. Si una receta futura
    // supera 880 kcal o 3,2 € sin ser una densa justificada, este test
    // lo detecta.
    assert.ok(maxKcal <= 880, `máx. kcal/ración ${maxKcal.toFixed(1)}, esperado <= 880`);
    assert.ok(maxCost <= 3.2, `máx. coste/ración ${maxCost} €, esperado <= 3,2 €`);
  });
});

describe("sin pan sin gluten [0036]", () => {
  it("el alimento gluten_free_bread no existe y el modo sin gluten funciona sin él", () => {
    // La sustitución whole_bread -> gluten_free_bread era código muerto:
    // toda receta con pan queda excluida en modo sin gluten por el
    // alérgeno "gluten" (isRecipeAllowed), así que ninguna receta
    // seleccionada llega con pan a la sustitución. Se eliminó el
    // alimento y la sustitución (generador, HomePage y CalendarPage).
    assert.ok(!("gluten_free_bread" in foodMap), "gluten_free_bread debe estar eliminado");
    const glutenFreeInput: GeneratorInput = {
      ...defaultInput,
      restrictions: { vegetarian: false, vegan: false, glutenFree: true, allergies: [] },
    };
    const allowed = getAllowedRecipesByMeal(glutenFreeInput);
    assert.ok(allowed.desayuno.length >= 4, "sin gluten debe tener desayunos");
    assert.ok(allowed.media_manana.length >= 4, "sin gluten debe tener medias mañanas");
    assert.ok(allowed.comida.length >= 4, "sin gluten debe tener comidas");
    assert.ok(allowed.merienda.length >= 4, "sin gluten debe tener meriendas");
    assert.ok(allowed.cena.length >= 4, "sin gluten debe tener cenas");
    const plan = generateMonthlyPlan(glutenFreeInput);
    assert.equal(plan.days.length, 30);
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const ingredient of meal.scaledIngredients) {
          assert.ok(
            ingredient.foodId !== "gluten_free_bread" && ingredient.foodId !== "whole_bread",
            `día ${day.day}: pan en un plan sin gluten (${ingredient.foodId})`,
          );
        }
      }
    }
  });
});
