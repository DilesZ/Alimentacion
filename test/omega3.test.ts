// Tests de omega-3 [0043-L1].
//
// Dos piezas: (1) el ALA vegetal se recupera con lino en dos recetas de
// garbanzos muy servidas en vegano/sin-gluten (lunch-garbanzos-tomate y
// dinner-garbanzos-espinacas); (2) el EPA+DHA no viene de la comida
// (David no come pescado) sino de un suplemento diario de aceite de
// algas en cápsulas, con producto real verificado y coste mensual aparte.
//
// Se ejecutan con `npm test` (esbuild + runner de Node). Los 13 planes
// se generan una sola vez al recoger los tests.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generateMonthlyPlan } from "../src/lib/generator";
import {
  ALA_ADEQUATE_INTAKE_G_PER_DAY,
  ALA_PER_100G,
  ALGAE_OIL_ALTERNATIVE,
  ALGAE_OIL_SUPPLEMENT,
  EPA_DHA_ADEQUATE_INTAKE_MG_PER_DAY,
  alaInGrams,
  algaeOilEpaDhaMgPerDay,
  monthlyCostWithAlgaeOil
} from "../src/lib/nutrition";
import { recipes } from "../src/data/catalog";
import type { GeneratorInput, LifestyleMode } from "../src/types";

const input = (lifestyle: LifestyleMode, rest: Partial<GeneratorInput["restrictions"]> = {}): GeneratorInput => ({
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [], ...rest },
  preferences: ["mediterranea", "rapido"],
  lifestyle
});

const alaPerDay = (plan: ReturnType<typeof generateMonthlyPlan>): number => {
  let total = 0;
  for (const day of plan.days) {
    for (const meal of day.meals) {
      for (const ing of meal.scaledIngredients) {
        total += ((ALA_PER_100G[ing.foodId] ?? 0) * ing.grams) / 100;
      }
    }
  }
  return total / plan.days.length;
};

const byId = new Map(recipes.map((r) => [r.id, r]));
const modes: LifestyleMode[] = ["pasivo", "poco_activo", "activo", "muy_activo"];
const plans = new Map<string, ReturnType<typeof generateMonthlyPlan>>();
for (const mode of modes) {
  plans.set(mode, generateMonthlyPlan(input(mode)));
  plans.set(`vegano-${mode}`, generateMonthlyPlan(input(mode, { vegan: true })));
  plans.set(`singluten-${mode}`, generateMonthlyPlan(input(mode, { glutenFree: true })));
}
plans.set("vegetariano-pasivo", generateMonthlyPlan(input("pasivo", { vegetarian: true })));

describe("omega-3 [0043-L1]: ALA con lino en recetas de garbanzos", () => {
  it("lunch-garbanzos-tomate y dinner-garbanzos-espinacas llevan 10 g de lino y siguen con 5 ingredientes", () => {
    for (const id of ["lunch-garbanzos-tomate", "dinner-garbanzos-espinacas"]) {
      const recipe = byId.get(id);
      assert.ok(recipe, `${id} existe`);
      assert.equal(recipe!.ingredients.length, 5, `${id} mantiene 5 ingredientes (con 6 saldría del plan)`);
      assert.deepEqual(
        recipe!.ingredients.find((i) => i.foodId === "flaxseed"),
        { foodId: "flaxseed", grams: 10 },
        `${id} lleva 10 g de lino`
      );
      assert.equal(alaInGrams(recipe!.ingredients), 2.36, `${id} aporta 2,36 g de ALA por ración (lino 2,28 + aceite 0,08)`);
      assert.ok(
        recipe!.steps.some((s) => s === "Espolvorea el lino molido por encima."),
        `${id} explica el lino en un paso de una sola acción`
      );
      assert.ok(recipe!.tags.includes("vegano") && recipe!.tags.includes("sin_gluten"), `${id} sigue vegana y sin gluten`);
    }
  });

  it("vegano-Pasivo y sin-gluten-Pasivo recuperan el ALA hasta el AI de 1,6 g/día", () => {
    const vegan = alaPerDay(plans.get("vegano-pasivo")!);
    const glutenFree = alaPerDay(plans.get("singluten-pasivo")!);
    assert.ok(vegan >= ALA_ADEQUATE_INTAKE_G_PER_DAY, `vegano-Pasivo ALA ${vegan} g/día >= 1,6`);
    assert.ok(glutenFree >= ALA_ADEQUATE_INTAKE_G_PER_DAY, `sin-gluten-Pasivo ALA ${glutenFree} g/día >= 1,6`);
  });

  it("ningún modo ni variante baja de 1,6 g/día de ALA", () => {
    for (const mode of modes) {
      assert.ok(alaPerDay(plans.get(mode)!) >= 1.6, `${mode} ALA >= 1,6`);
      assert.ok(alaPerDay(plans.get(`vegano-${mode}`)!) >= 1.6, `vegano-${mode} ALA >= 1,6`);
      assert.ok(alaPerDay(plans.get(`singluten-${mode}`)!) >= 1.6, `sin-gluten-${mode} ALA >= 1,6`);
    }
    assert.ok(alaPerDay(plans.get("vegetariano-pasivo")!) >= 1.6, "vegetariano-Pasivo ALA >= 1,6");
  });

  it("la proteína de las variantes justas no baja del objetivo", () => {
    // vegano-Poco activo 105,2/105 g y vegetariano-Pasivo 95,3/95 g en
    // [0041]/[0042]: los intercambios con lino suman proteína (el lino
    // sustituye a zanahoria/cebolla, no a legumbre), así que no pueden
    // bajar; se ancla que siguen por encima del objetivo.
    const veganPoco = plans.get("vegano-poco_activo")!;
    const vegetariano = plans.get("vegetariano-pasivo")!;
    assert.ok(veganPoco.monthlyTotals.protein / 30 >= veganPoco.dailyTarget.protein,
      `vegano-Poco activo ${veganPoco.monthlyTotals.protein / 30} g/día >= ${veganPoco.dailyTarget.protein}`);
    assert.ok(vegetariano.monthlyTotals.protein / 30 >= vegetariano.dailyTarget.protein,
      `vegetariano-Pasivo ${vegetariano.monthlyTotals.protein / 30} g/día >= ${vegetariano.dailyTarget.protein}`);
  });
});

describe("omega-3 [0043-L1]: aceite de algas como suplemento, no como ingrediente", () => {
  it("ninguna receta usa aceite de algas como ingrediente", () => {
    assert.ok(!recipes.some((r) => r.ingredients.some((i) => i.foodId === "algae_oil")),
      "el aceite de algas no es ingrediente de cocina: es suplemento en cápsulas");
  });

  it("el suplemento de referencia aporta al menos 250 mg EPA+DHA al día con 1 cápsula", () => {
    assert.equal(ALGAE_OIL_SUPPLEMENT.capsulesPerDay, 1);
    assert.ok(algaeOilEpaDhaMgPerDay() >= EPA_DHA_ADEQUATE_INTAKE_MG_PER_DAY,
      `${algaeOilEpaDhaMgPerDay()} mg EPA+DHA/día >= 250 mg`);
    assert.equal(ALGAE_OIL_SUPPLEMENT.monthlyCostEur, 13.01, "13,01 €/mes (26,02 € / 60 cápsulas, 1 al día)");
  });

  it("la alternativa IVB también cubre 250 mg/día y es más barata al mes", () => {
    assert.ok(algaeOilEpaDhaMgPerDay(ALGAE_OIL_ALTERNATIVE) >= 250);
    assert.ok(ALGAE_OIL_ALTERNATIVE.monthlyCostEur < ALGAE_OIL_SUPPLEMENT.monthlyCostEur);
  });

  it("comida + suplemento entra en 250 €/mes salvo en Muy activo", () => {
    // Pasivo 188,44 + 13,01 = 201,45 €. Muy activo ya roza el tope con
    // solo la comida (239,57 €): con el suplemento pasa a 252,58 €, así
    // que en ese modo el suplemento es opcional y va fuera del
    // presupuesto de la compra; se ancla el número para que no se
    // esconda el desvío.
    for (const mode of ["pasivo", "poco_activo", "activo"] as LifestyleMode[]) {
      const plan = plans.get(mode)!;
      assert.ok(monthlyCostWithAlgaeOil(plan.totalEstimatedCost) <= 250,
        `${mode}: comida + algas ${monthlyCostWithAlgaeOil(plan.totalEstimatedCost)} € <= 250 €`);
    }
    const veryActive = plans.get("muy_activo")!;
    assert.ok(monthlyCostWithAlgaeOil(veryActive.totalEstimatedCost) > 250,
      `muy_activo: comida + algas ${monthlyCostWithAlgaeOil(veryActive.totalEstimatedCost)} € > 250 € (suplemento opcional, fuera de la compra)`);
  });

  it("la línea del suplemento es visible en Inicio y se marca opcional si supera el presupuesto", () => {
    // Sin DOM (convención de test/flowUi.test.ts): se vigila en el código.
    const home = readFileSync(join(process.cwd(), "src/pages/HomePage.tsx"), "utf8");
    assert.match(home, /Omega-3 \(EPA\+DHA\): sin pescado, la comida no aporta EPA\+DHA/,
      "Inicio no muestra la línea visible del suplemento de algas");
    assert.match(home, /ALGAE_OIL_SUPPLEMENT\.productName/, "la línea no usa el producto verificado");
    assert.match(home, /algaeOilEpaDhaMgPerDay\(\)/, "la línea no muestra los mg de EPA+DHA del suplemento");
    assert.match(home, /monthlyCostWithAlgaeOil\(monthlyPerPerson\) > plan\.input\.monthlyBudget/,
      "la línea no marca el suplemento como opcional cuando compra + suplemento superan el presupuesto");
    assert.match(home, /aparte de la compra/, "la línea no aclara que el suplemento va aparte de la compra");
  });
});
