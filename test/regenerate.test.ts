// Tests de la confirmación antes de «Generar nuevo plan»
// (src/lib/regenerate.ts) [0027-A4].
//
// Regenerar con el formulario sin cambios no borra nada ([0026-C-a]):
// aquí se prueba que la vista previa lo dice así, y que cuando el
// formulario SÍ cambió, los cambios manuales se perderían (y los días
// libres que caen fuera del plan nuevo, si se acortan los días). Los
// días libres dentro del plan nuevo no se pierden nunca.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { describeRegenerateLoss, regenerateConfirmMessage } from "../src/lib/regenerate";
import type { EatOutDay, GeneratorInput } from "../src/types";

const baseInput = (): GeneratorInput => ({
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
});

describe("describeRegenerateLoss", () => {
  it("sin cambios en el formulario no se pierde nada, aunque haya cambios manuales y días libres", () => {
    const loss = describeRegenerateLoss(baseInput(), baseInput(), { "5:comida": "x" }, [
      { day: 10, mealType: "cena", preset: "burger_king", calories: 1100 }
    ]);
    assert.equal(loss.inputChanged, false);
    assert.equal(loss.lostOverrides, 0);
    assert.equal(loss.lostEatOuts, 0);
    assert.equal(loss.willLoseAnything, false);
  });

  it("con el formulario cambiado, los cambios manuales se perderían", () => {
    const next = baseInput();
    next.monthlyBudget = 300;
    const loss = describeRegenerateLoss(next, baseInput(), { "5:comida": "x", "6:cena": "y" }, []);
    assert.equal(loss.inputChanged, true);
    assert.equal(loss.lostOverrides, 2);
    assert.equal(loss.willLoseAnything, true);
  });

  it("cambiar solo las preferencias ya es un cambio de formulario", () => {
    const next = baseInput();
    next.preferences = ["vegetal"];
    const loss = describeRegenerateLoss(next, baseInput(), { "5:comida": "x" }, []);
    assert.equal(loss.inputChanged, true);
    assert.equal(loss.lostOverrides, 1);
  });

  it("acortar el plan de 31 a 30 días pierde el día libre del día 31, no los demás", () => {
    const current = baseInput();
    current.days = 31;
    const next = baseInput();
    next.days = 30;
    const eatOuts: EatOutDay[] = [
      { day: 10, mealType: "cena", preset: "burger_king", calories: 1100 },
      { day: 31, mealType: "comida", preset: "chino", calories: 900 }
    ];
    const loss = describeRegenerateLoss(next, current, {}, eatOuts);
    assert.equal(loss.lostEatOuts, 1);
    assert.deepEqual(loss.lostEatOutDays, [31]);
    assert.equal(loss.willLoseAnything, true);
  });

  it("sin cambios manuales ni días libres fuera, no hay nada que perder aunque cambie el formulario", () => {
    const next = baseInput();
    next.lifestyle = "activo";
    const loss = describeRegenerateLoss(next, baseInput(), {}, []);
    assert.equal(loss.inputChanged, true);
    assert.equal(loss.willLoseAnything, false);
  });
});

describe("regenerateConfirmMessage", () => {
  it("dice lo que se pierde y que las fechas no se mueven", () => {
    const next = baseInput();
    next.monthlyBudget = 300;
    const loss = describeRegenerateLoss(next, baseInput(), { "5:comida": "x" }, []);
    const message = regenerateConfirmMessage(loss);
    assert.match(message, /2 recetas cambiadas a mano|1 receta cambiada a mano/);
    assert.match(message, /las fechas no se mueven/);
    assert.match(message, /¿Generar el plan nuevo\?/);
  });

  it("sin pérdida, el mensaje no habla de perder nada", () => {
    const loss = describeRegenerateLoss(baseInput(), baseInput(), {}, []);
    const message = regenerateConfirmMessage(loss);
    assert.doesNotMatch(message, /perder/);
  });
});
