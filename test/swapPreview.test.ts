// Tests de la vista previa al cambiar una receta
// (src/lib/swapPreview.ts) [0030-B2].
//
// Al elegir una candidata se muestra primero la diferencia del día
// (kcal, macros, precio, tiempo) y solo después se confirma. El día
// después es el día antes menos la comida actual más la candidata,
// por persona (las mismas cifras que enseñan el anillo y las filas).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { describeSwap, formatDelta, type DayTotalsPerPerson, type SwapMealValues } from "../src/lib/swapPreview";

const dayBefore: DayTotalsPerPerson = { calories: 2158, protein: 95, carbs: 250, fat: 72 };
const current: SwapMealValues = {
  title: "Garbanzos",
  caloriesPerPerson: 894,
  proteinPerPerson: 40,
  carbsPerPerson: 110,
  fatPerPerson: 30,
  minutes: 20,
  costPerServing: 1.2
};
const candidate: SwapMealValues = {
  title: "Lentejas",
  caloriesPerPerson: 800,
  proteinPerPerson: 45,
  carbsPerPerson: 100,
  fatPerPerson: 25,
  minutes: 15,
  costPerServing: 0.9
};

describe("describeSwap", () => {
  it("el día después es el día antes menos la actual más la candidata", () => {
    const preview = describeSwap(dayBefore, current, candidate, 2150);
    assert.equal(preview.after.calories, 2064);
    assert.equal(preview.after.protein, 100);
    assert.equal(preview.after.carbs, 240);
    assert.equal(preview.after.fat, 67);
    assert.equal(preview.before.calories, 2158);
  });

  it("los deltas son después menos antes, con signo", () => {
    const preview = describeSwap(dayBefore, current, candidate, 2150);
    assert.equal(preview.delta.calories, -94);
    assert.equal(preview.delta.protein, 5);
    assert.equal(preview.delta.carbs, -10);
    assert.equal(preview.delta.fat, -5);
    assert.equal(preview.delta.minutes, -5);
    assert.equal(preview.delta.costPerServing, -0.3);
  });

  it("los porcentajes del objetivo se calculan antes y después", () => {
    const preview = describeSwap(dayBefore, current, candidate, 2150);
    assert.equal(preview.beforePercentage, 100);
    assert.equal(preview.afterPercentage, 96);
  });

  it("con la misma receta no cambia nada (delta 0)", () => {
    const preview = describeSwap(dayBefore, current, current, 2150);
    assert.equal(preview.delta.calories, 0);
    assert.equal(preview.after.calories, 2158);
    assert.equal(preview.afterPercentage, preview.beforePercentage);
  });

  it("con objetivo 0 no divide por cero", () => {
    const preview = describeSwap(dayBefore, current, candidate, 0);
    assert.equal(preview.beforePercentage, 0);
    assert.equal(preview.afterPercentage, 0);
  });
});

describe("formatDelta", () => {
  it("con signo + y - y «igual» en 0", () => {
    assert.equal(formatDelta(12, "kcal"), "+12 kcal");
    assert.equal(formatDelta(-3, "g"), "-3 g");
    assert.equal(formatDelta(0, "kcal"), "igual (kcal)");
  });
});
