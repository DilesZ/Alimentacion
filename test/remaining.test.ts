// Tests de lo que queda del día (src/lib/remaining.ts) [0027-A1].
//
// El anillo enseña lo restante en grande: el cálculo es objetivo −
// consumido, por persona. Solo presentación: ningún cálculo del plan
// cambia, así que aquí solo se prueba la diferencia (y el signo cuando
// el día va por encima del objetivo).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dayRemaining, remainingOf } from "../src/lib/remaining";

describe("remainingOf", () => {
  it("lo que queda es objetivo menos consumido", () => {
    const value = remainingOf(1000, 2150);
    assert.equal(value.remaining, 1150);
    assert.equal(value.percentage, 47);
    assert.equal(value.over, false);
  });

  it("el restante se redondea a entero, como el resto de cifras de la UI", () => {
    const value = remainingOf(2157.85, 2150);
    assert.equal(value.remaining, -8);
    assert.equal(value.over, true);
  });

  it("por encima del objetivo el restante es negativo y over es true", () => {
    const value = remainingOf(2158, 2150);
    assert.equal(value.remaining, -8);
    assert.equal(value.percentage, 100);
    assert.equal(value.over, true);
  });

  it("consumido cero: queda todo el objetivo", () => {
    const value = remainingOf(0, 2150);
    assert.equal(value.remaining, 2150);
    assert.equal(value.percentage, 0);
    assert.equal(value.over, false);
  });

  it("objetivo cero: el porcentaje es 0 y no divide por cero", () => {
    const value = remainingOf(50, 0);
    assert.equal(value.remaining, -50);
    assert.equal(value.percentage, 0);
    assert.equal(value.over, true);
  });
});

describe("dayRemaining", () => {
  it("calcula el restante de kcal y de cada macro", () => {
    const remaining = dayRemaining(
      { calories: 2158, protein: 70, carbs: 200, fat: 60 },
      { calories: 2150, protein: 95, carbs: 280, fat: 72 }
    );
    assert.equal(remaining.calories.remaining, -8);
    assert.equal(remaining.calories.over, true);
    assert.equal(remaining.protein.remaining, 25);
    assert.equal(remaining.protein.over, false);
    assert.equal(remaining.carbs.remaining, 80);
    assert.equal(remaining.fat.remaining, 12);
  });
});
