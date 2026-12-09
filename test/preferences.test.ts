// Tests de las preferencias del plan (src/lib/backup.ts,
// src/lib/generator.ts) [0027-A5].
//
// El generador ya aceptaba preferencias (preferredCuisineBonus) y el
// formulario de Inicio ya las comparaba, pero no había campo para
// cambiarlas: aquí se prueba que llegan al input del generador (se
// guardan saneadas en la configuración, distinguen un input de otro y
// no se pierden al restaurar una copia).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BACKUP_INPUT, sanitizeGeneratorInput } from "../src/lib/backup";
import { generateMonthlyPlan, sameGeneratorInput } from "../src/lib/generator";
import type { GeneratorInput } from "../src/types";

const baseInput = (): GeneratorInput => ({
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
});

describe("sanitizeGeneratorInput (preferencias)", () => {
  it("conserva las preferencias válidas", () => {
    const clean = sanitizeGeneratorInput({ ...baseInput(), preferences: ["vegetal", "alto en proteina"] });
    assert.deepEqual(clean.preferences, ["vegetal", "alto en proteina"]);
  });

  it("descarta preferencias desconocidas y quita duplicados", () => {
    const clean = sanitizeGeneratorInput({ ...baseInput(), preferences: ["vegetal", "picante", "vegetal"] });
    assert.deepEqual(clean.preferences, ["vegetal"]);
  });

  it("sin preferencias en la copia, usa las del plan por defecto", () => {
    const raw = { ...baseInput() };
    delete (raw as Partial<GeneratorInput>).preferences;
    const clean = sanitizeGeneratorInput(raw);
    assert.deepEqual(clean.preferences, [...DEFAULT_BACKUP_INPUT.preferences]);
  });
});

describe("sameGeneratorInput (preferencias)", () => {
  it("dos inputs iguales en preferencias son el mismo input", () => {
    assert.equal(sameGeneratorInput(baseInput(), baseInput()), true);
  });

  it("cambiar las preferencias ya es un input distinto (regenerar limpia los cambios manuales)", () => {
    const next = baseInput();
    next.preferences = ["vegetal"];
    assert.equal(sameGeneratorInput(next, baseInput()), false);
  });

  it("el orden de las preferencias sí distingue el input (comportamiento real: se compara por contenido unido con comas)", () => {
    const next = baseInput();
    next.preferences = ["rapido", "mediterranea"];
    // El generador compara por contenido unido con comas: el orden
    // SÍ distingue. Se documenta el comportamiento real: dos órdenes
    // distintos se tratan como inputs distintos (regenerar preguntará
    // y limpiará cambios, como con cualquier otro cambio).
    assert.equal(sameGeneratorInput(next, baseInput()), false);
  });
});

describe("generateMonthlyPlan (preferencias)", () => {
  it("genera un plan válido con preferencias nuevas, sin tocar nada más", () => {
    const input = baseInput();
    input.preferences = ["vegetal"];
    const plan = generateMonthlyPlan(input, []);
    assert.equal(plan.days.length, 30);
    assert.deepEqual(plan.input.preferences, ["vegetal"]);
    assert.ok(plan.monthlyTotals.calories > 0);
  });
});
