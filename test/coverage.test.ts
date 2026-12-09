// Tests de los nutrientes a vigilar (src/lib/coverage.ts) [0027-A7].
//
// La sección enseña sin desplegar los 3 nutrientes más bajos del mes
// entre los que el anillo no muestra: las kcal y los macros (proteína,
// hidratos, grasas) ya están en el anillo y sus barras, así que aquí no
// se repiten; lo que se vigila son la fibra y los micronutrientes.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { watchNutrients } from "../src/lib/coverage";
import type { NutrientProgress } from "../src/types";

const progress = (entries: [NutrientProgress["nutrient"], number][]): NutrientProgress[] =>
  entries.map(([nutrient, percentage]) => ({ nutrient, actual: percentage, target: 100, percentage }));

describe("watchNutrients", () => {
  it("devuelve los 3 más bajos, ordenados de menor a mayor", () => {
    const watched = watchNutrients(
      progress([
        ["vitaminD", 37],
        ["vitaminB12", 25],
        ["calcium", 74],
        ["zinc", 85],
        ["iron", 90],
        ["fiber", 80]
      ])
    );
    assert.deepEqual(
      watched.map((item) => item.nutrient),
      ["vitaminB12", "vitaminD", "calcium"]
    );
    assert.deepEqual(
      watched.map((item) => item.percentage),
      [25, 37, 74]
    );
  });

  it("no repite kcal ni macros aunque sean los más bajos", () => {
    const watched = watchNutrients(
      progress([
        ["calories", 10],
        ["protein", 20],
        ["carbs", 30],
        ["fat", 40],
        ["vitaminD", 50],
        ["calcium", 60]
      ])
    );
    assert.deepEqual(
      watched.map((item) => item.nutrient),
      ["vitaminD", "calcium"]
    );
  });

  it("pone etiqueta y unidad legibles en cada nutriente", () => {
    const [first] = watchNutrients(progress([["vitaminB12", 25]]));
    assert.equal(first.label, "Vitamina B12");
    assert.equal(first.unit, "mcg");
  });

  it("con menos de 3 candidatos devuelve los que hay", () => {
    const watched = watchNutrients(progress([["zinc", 85]]));
    assert.equal(watched.length, 1);
    assert.equal(watched[0].nutrient, "zinc");
  });
});
