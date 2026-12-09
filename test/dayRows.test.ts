// Tests de las filas compactas del día en Inicio (src/lib/dayRows.ts)
// [0026-C-d].
//
// Se ejecutan con `npm test` (ver scripts/run-tests.mjs), igual que el
// resto: esbuild + runner de Node, sin dependencias nuevas. No hay DOM
// en estos tests: se comprueba el modelo puro que alimenta las filas
// (buildDayRows) contra la entrada del día que alimentaba las tarjetas,
// para probar que la fila no pierde información (misma receta, mismas
// kcal, mismos macros) y que cambiar receta y comer fuera siguen
// disponibles desde las filas. El renderizado en Inicio se verifica
// visualmente tras la subida.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { recipes } from "../src/data/catalog";
import {
  applyOverridesToDays,
  generateMonthlyPlan,
  getAllowedRecipesByMeal
} from "../src/lib/generator";
import { buildDayRows, servingLabel } from "../src/lib/dayRows";
import { getEatOutCardArt, getRecipeCardArt } from "../src/lib/recipeArt";
import {
  RECIPE_DETAIL_PARAM,
  recipeDetailIdFromSearchParams,
  recipeDetailUrl
} from "../src/lib/recipeLinks";
import type { EatOutDay, GeneratorInput } from "../src/types";

const baseInput = (): GeneratorInput => ({
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
});

// El plan se genera una sola vez por archivo (cuesta ~2 s): todos los
// tests leen del mismo plan base y del mismo plan con día libre.
const basePlan = generateMonthlyPlan(baseInput(), []);
const bkPlan = generateMonthlyPlan(baseInput(), [
  { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 } satisfies EatOutDay
]);
const allowedByMeal = getAllowedRecipesByMeal(baseInput());

const rowsOf = (plan: typeof basePlan, dayNumber: number, overrides: Record<string, string> = {}) => {
  const effective = applyOverridesToDays(plan.days, overrides, plan.input);
  const day = effective.find((d) => d.day === dayNumber) ?? effective[0];
  return buildDayRows(day, { people: 1, overrides, allowedByMeal });
};

describe("filas compactas del día [0026-C-d]", () => {
  it("(a) un día tiene 5 filas, una por hueco, en orden desayuno/media mañana/comida/merienda/cena", () => {
    // [0036] La media mañana se activa en el generador: el día pasa de
    // 4 a 5 filas.
    const rows = rowsOf(basePlan, 1);
    assert.equal(rows.length, 5);
    assert.deepEqual(
      rows.map((row) => row.mealType),
      ["desayuno", "media_manana", "comida", "merienda", "cena"]
    );
    assert.deepEqual(
      rows.map((row) => row.slotLabel),
      ["Desayuno", "Media mañana", "Comida", "Merienda", "Cena"]
    );
  });

  it("(a2) cada fila lleva su ventana horaria, también la de comer fuera [0037]", () => {
    // La ventana es del hueco, no de la receta: la fila de la media
    // mañana muestra «10:30–13:00» y cada una de las 5 su ventana; la
    // cena Burger King del día 1 también lleva la suya («20:00–23:00»).
    const rows = rowsOf(basePlan, 1);
    assert.deepEqual(
      rows.map((row) => row.timeWindow),
      ["7:00–10:30", "10:30–13:00", "13:00–16:00", "17:00–19:30", "20:00–23:00"]
    );
    const bkRows = rowsOf(bkPlan, 1);
    assert.equal(bkRows.length, 5);
    assert.equal(bkRows[4].mealType, "cena");
    assert.equal(bkRows[4].isEatOut, true);
    assert.equal(bkRows[4].timeWindow, "20:00–23:00");
  });

  it("(b) cada fila lleva la misma receta, kcal, macros, minutos y raciones que la tarjeta", () => {
    const day = basePlan.days[0];
    const rows = rowsOf(basePlan, 1);
    assert.equal(day.meals.length, 5);
    for (let i = 0; i < 5; i++) {
      const meal = day.meals[i];
      const row = rows[i];
      assert.equal(row.recipeId, meal.recipe.id, `fila ${i}: receta distinta`);
      assert.equal(row.title, meal.recipe.title, `fila ${i}: título distinto`);
      assert.equal(row.caloriesPerPerson, meal.nutrients.calories, `fila ${i}: kcal distintas`);
      assert.equal(row.proteinPerPerson, meal.nutrients.protein, `fila ${i}: proteína distinta`);
      assert.equal(row.carbsPerPerson, meal.nutrients.carbs, `fila ${i}: hidratos distintos`);
      assert.equal(row.fatPerPerson, meal.nutrients.fat, `fila ${i}: grasas distintas`);
      assert.equal(row.preparationMinutes, meal.recipe.preparationMinutes, `fila ${i}: minutos distintos`);
      assert.equal(row.servings, meal.recipe.servings, `fila ${i}: raciones distintas`);
      assert.equal(row.art, getRecipeCardArt(meal.recipe), `fila ${i}: miniatura distinta a la tarjeta`);
      assert.ok(row.art.startsWith("data:image/svg+xml"), `fila ${i}: la miniatura no es SVG en línea`);
    }
  });

  // Las sumas se comparan con tolerancia de 0,01 (precisión mostrada):
  // sumar 5 divisiones en coma flotante deja polvo (2148.7000000000003
  // frente a 2148,7) que no es una diferencia real del plan.
  const close = (actual: number, expected: number, what: string) =>
    assert.ok(Math.abs(actual - expected) < 0.01, `${what}: ${actual} frente a ${expected}`);

  it("(c) la suma de las 5 filas es el total del día, los 30 días (nada se pierde al compactar)", () => {
    for (const day of basePlan.days) {
      const rows = buildDayRows(day, { people: 1, overrides: {}, allowedByMeal });
      assert.equal(rows.length, 5, `día ${day.day}: no son 5 filas`);
      close(
        rows.reduce((sum, row) => sum + row.caloriesPerPerson, 0),
        day.totals.calories,
        `día ${day.day}: las kcal de las filas no suman el total del día`
      );
      close(
        rows.reduce((sum, row) => sum + row.proteinPerPerson, 0),
        day.totals.protein,
        `día ${day.day}: la proteína de las filas no suma el total del día`
      );
      close(
        rows.reduce((sum, row) => sum + row.carbsPerPerson, 0),
        day.totals.carbs,
        `día ${day.day}: los hidratos de las filas no suman el total del día`
      );
      close(
        rows.reduce((sum, row) => sum + row.fatPerPerson, 0),
        day.totals.fat,
        `día ${day.day}: las grasas de las filas no suman el total del día`
      );
      assert.deepEqual(
        rows.map((row) => row.recipeId),
        day.meals.map((meal) => meal.recipe.id),
        `día ${day.day}: las recetas de las filas no son las del día`
      );
    }
  });

  it("(d) con 2 personas las filas muestran las cifras por persona (la mitad del hogar)", () => {
    const day = basePlan.days[0];
    const rows = buildDayRows(day, { people: 2, overrides: {}, allowedByMeal });
    for (let i = 0; i < 5; i++) {
      assert.equal(rows[i].caloriesPerPerson, day.meals[i].nutrients.calories / 2);
      assert.equal(rows[i].proteinPerPerson, day.meals[i].nutrients.protein / 2);
    }
  });

  it("(e) cambiar receta desde la fila: la fila cambia, marca «Cambiada a mano» y ofrece candidatas", () => {
    const day1 = basePlan.days[0];
    const original = day1.meals.find((meal) => meal.mealType === "comida");
    assert.ok(original);
    const other = (allowedByMeal.comida ?? []).find((recipe) => recipe.id !== original.recipe.id);
    assert.ok(other, "sin candidatas para cambiar la comida del día 1");
    const rows = rowsOf(basePlan, 1, { "1:comida": other.id });
    const comida = rows.find((row) => row.mealType === "comida");
    assert.ok(comida);
    assert.equal(comida.recipeId, other.id);
    assert.equal(comida.title, other.title);
    assert.equal(comida.isSwapped, true);
    assert.equal(comida.swapAvailable, true);
    assert.ok(!comida.swapCandidateIds.includes(comida.recipeId), "la receta actual no es candidata de sí misma");
    assert.ok(
      comida.swapCandidateIds.every((id) => (allowedByMeal.comida ?? []).some((recipe) => recipe.id === id)),
      "una candidata no está permitida para la comida"
    );
    // Las demás filas no se mueven con el cambio.
    const baseRows = rowsOf(basePlan, 1);
    for (const row of rows) {
      if (row.mealType === "comida") continue;
      const baseRow = baseRows.find((r) => r.mealType === row.mealType);
      assert.equal(row.recipeId, baseRow?.recipeId, `la fila ${row.mealType} cambió sin tocarla`);
    }
  });

  it("(f) comer fuera desde la fila: la cena del día 1 es Burger King, 1100 kcal, sin macros ni minutos", () => {
    const rows = rowsOf(bkPlan, 1);
    const cena = rows.find((row) => row.mealType === "cena");
    assert.ok(cena);
    assert.equal(cena.isEatOut, true);
    assert.equal(cena.title, "Burger King (comer fuera)");
    assert.equal(cena.caloriesPerPerson, 1100);
    assert.equal(cena.proteinPerPerson, 0);
    assert.equal(cena.carbsPerPerson, 0);
    assert.equal(cena.fatPerPerson, 0);
    assert.equal(cena.preparationMinutes, null);
    assert.equal(cena.canEatOut, true);
    assert.equal(cena.swapAvailable, false);
    assert.equal(cena.art, getEatOutCardArt("cena"));
    // Solo comida y cena pueden ser comer fuera; y las otras 4 filas
    // son las mismas recetas que sin día libre.
    const baseRows = rowsOf(basePlan, 1);
    for (const row of rows) {
      assert.equal(row.canEatOut, row.mealType === "comida" || row.mealType === "cena");
      if (row.mealType === "cena") continue;
      const baseRow = baseRows.find((r) => r.mealType === row.mealType);
      assert.equal(row.recipeId, baseRow?.recipeId, `la fila ${row.mealType} cambió con el día libre`);
      assert.equal(row.isEatOut, false);
    }
  });

  it("(g) la ración se lee «1 ración» (todas las recetas son de 1 ración) y el plural existe", () => {
    assert.equal(servingLabel(1), "1 ración");
    assert.equal(servingLabel(2), "2 raciones");
    assert.equal(servingLabel(4), "4 raciones");
    for (const recipe of recipes) {
      assert.equal(recipe.servings, 1, `${recipe.id}: raciones distintas de 1`);
    }
  });

  it("(h) las cadenas del modelo de fila no llevan el glifo «·» (no puede quedar colgando)", () => {
    const rows = rowsOf(basePlan, 1);
    for (const row of rows) {
      assert.ok(!row.slotLabel.includes("·"), `${row.mealType}: la etiqueta lleva «·»`);
      assert.ok(!row.servingLabel.includes("·"), `${row.mealType}: la ración lleva «·»`);
    }
    assert.ok(!servingLabel(2).includes("·"));
  });

  it("(i) la miniatura de cada fila es la ilustración de [0026-C-b], sin URLs externas", () => {
    for (const recipe of recipes) {
      const art = getRecipeCardArt(recipe);
      assert.ok(art.startsWith("data:image/svg+xml"), `${recipe.id}: no es data URI SVG`);
      assert.ok(!art.includes("http://") && !art.includes("https://"), `${recipe.id}: URL externa`);
    }
    assert.ok(getEatOutCardArt("comida").startsWith("data:image/svg+xml"));
    assert.ok(getEatOutCardArt("cena").startsWith("data:image/svg+xml"));
  });
});

describe("enlace profundo al detalle de receta [0026-C-d]", () => {
  const ids = recipes.map((recipe) => recipe.id);

  it("(j) la URL del detalle lleva ?receta=<id> y se resuelve de vuelta", () => {
    const id = recipes[0].id;
    const url = recipeDetailUrl(id);
    assert.ok(url.startsWith(`/recetas?${RECIPE_DETAIL_PARAM}=`), url);
    const params = new URLSearchParams(url.split("?")[1]);
    assert.equal(recipeDetailIdFromSearchParams(params, ids), id);
  });

  it("(k) un id desconocido, vacío o ausente se ignora (Recetas abre su primera receta)", () => {
    assert.equal(
      recipeDetailIdFromSearchParams(new URLSearchParams(`${RECIPE_DETAIL_PARAM}=no-existe`), ids),
      null
    );
    assert.equal(
      recipeDetailIdFromSearchParams(new URLSearchParams(`${RECIPE_DETAIL_PARAM}=`), ids),
      null
    );
    assert.equal(recipeDetailIdFromSearchParams(new URLSearchParams(""), ids), null);
    assert.equal(
      recipeDetailIdFromSearchParams(new URLSearchParams("otra=cosa"), ids),
      null
    );
  });
});
