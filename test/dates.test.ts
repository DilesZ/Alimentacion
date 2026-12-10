// Tests de las fechas reales del plan (src/lib/dates.ts) [0026-C-a].
//
// Se ejecutan con `npm test` (ver scripts/run-tests.mjs), igual que
// test/generator.test.ts: esbuild + runner de Node, sin dependencias nuevas.
// Las fechas ISO se interpretan en hora local; los tests construyen las
// fechas con componentes locales (new Date(2026, 11, 8, ...)) para no
// depender de la zona horaria del contenedor.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  addDaysISO,
  dateISOForDay,
  dayNumberForDate,
  formatLongDate,
  formatShortDate,
  formatWeekRange,
  isValidISODate,
  planEndISODate,
  previewReanchor,
  reanchorConfirmMessage,
  remapEatOutsByDate,
  remapOverridesByDate,
  resolveAnchor,
  todayDayNumber,
  todayISODate
} from "../src/lib/dates";
import { generateMonthlyPlan, sameGeneratorInput } from "../src/lib/generator";
import type { EatOutDay, GeneratorInput } from "../src/types";

// Entrada de la app: 1 persona, 30 días, 250 €, sin restricciones,
// preferencias ["mediterranea", "rapido"], Pasivo (igual que [0024]/[0025]).
const defaultInput: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
};

// Anclaje de los escenarios: martes 8 de diciembre de 2026.
const ANCHOR = "2026-12-08";

describe("fechas ISO en hora local [0026-C-a]", () => {
  it("todayISODate usa los componentes locales, no UTC", () => {
    assert.equal(todayISODate(new Date(2026, 11, 8, 15, 30)), "2026-12-08");
    assert.equal(todayISODate(new Date(2027, 0, 6, 0, 5)), "2027-01-06");
  });

  it("isValidISODate rechaza días imposibles y formatos cortos", () => {
    assert.equal(isValidISODate("2026-12-08"), true);
    assert.equal(isValidISODate("2028-02-29"), true); // 2028 es bisiesto
    assert.equal(isValidISODate("2026-02-29"), false); // 2026 no es bisiesto
    assert.equal(isValidISODate("2026-13-01"), false);
    assert.equal(isValidISODate("2026-12-8"), false);
    assert.equal(isValidISODate(""), false);
  });

  it("addDaysISO cruza de mes y de año, incluido el 29 de febrero", () => {
    assert.equal(addDaysISO("2026-12-08", 1), "2026-12-09");
    assert.equal(addDaysISO("2026-12-08", 30), "2027-01-07");
    assert.equal(addDaysISO("2026-12-31", 1), "2027-01-01");
    assert.equal(addDaysISO("2028-02-28", 1), "2028-02-29");
    assert.equal(addDaysISO("2026-12-08", -8), "2026-11-30");
  });
});

describe("anclaje del plan: día 1 = hoy [0026-C-a]", () => {
  it("dateISOForDay: el día 1 es el anclaje y el día 30 es 29 días después", () => {
    assert.equal(dateISOForDay(ANCHOR, 1), "2026-12-08");
    assert.equal(dateISOForDay(ANCHOR, 7), "2026-12-14");
    assert.equal(dateISOForDay(ANCHOR, 30), "2027-01-06");
    assert.equal(dateISOForDay(ANCHOR, 31), "2027-01-07");
  });

  it("dayNumberForDate: la fecha del anclaje es el día 1 y antes del anclaje es null", () => {
    assert.equal(dayNumberForDate(ANCHOR, "2026-12-08"), 1);
    assert.equal(dayNumberForDate(ANCHOR, "2026-12-17"), 10);
    assert.equal(dayNumberForDate(ANCHOR, "2027-01-06"), 30);
    assert.equal(dayNumberForDate(ANCHOR, "2026-12-07"), null);
    assert.equal(dayNumberForDate(ANCHOR, "no-es-fecha"), null);
  });

  it("todayDayNumber: hoy avanza dentro del ciclo y es null cuando el plan terminó", () => {
    assert.equal(todayDayNumber(ANCHOR, 30, "2026-12-08"), 1);
    assert.equal(todayDayNumber(ANCHOR, 30, "2026-12-17"), 10);
    assert.equal(todayDayNumber(ANCHOR, 30, "2027-01-06"), 30);
    assert.equal(todayDayNumber(ANCHOR, 30, "2027-01-07"), null); // plan terminado
    assert.equal(todayDayNumber(ANCHOR, 30, "2026-12-07"), null); // antes del anclaje
  });

  it("planEndISODate: el último día de un ciclo de 30 días que empieza el 8 dic es el 6 ene", () => {
    assert.equal(planEndISODate(ANCHOR, 30), "2027-01-06");
    assert.equal(planEndISODate(ANCHOR, 31), "2027-01-07");
  });

  it("resolveAnchor: se conserva el guardado válido y no futuro; si no, hoy", () => {
    assert.equal(resolveAnchor("2026-12-01", "2026-12-08"), "2026-12-01");
    assert.equal(resolveAnchor("2026-12-08", "2026-12-08"), "2026-12-08");
    assert.equal(resolveAnchor("2026-12-20", "2026-12-08"), "2026-12-08"); // futuro -> hoy
    assert.equal(resolveAnchor(null, "2026-12-08"), "2026-12-08"); // sin anclaje (planes pre-C-a)
    assert.equal(resolveAnchor(undefined, "2026-12-08"), "2026-12-08");
    assert.equal(resolveAnchor("2026-02-30", "2026-12-08"), "2026-12-08"); // inválido -> hoy
  });

  it("resolveAnchor [0044-L1]: el valor guardado es JSON con comillas y se acepta", () => {
    // Así lo guardan usePersistentState y backup.ts (JSON.stringify):
    // antes isValidISODate rechazaba las comillas y el anclaje se
    // reescribía a hoy en cada carga, sin sobrevivir ni un día.
    assert.equal(resolveAnchor('"2026-12-01"', "2026-12-08"), "2026-12-01"); // ayer entrecomillado no es hoy
    assert.equal(resolveAnchor('"2026-12-08"', "2026-12-08"), "2026-12-08"); // hoy entrecomillado
    assert.equal(resolveAnchor('"2026-12-01"', "2026-12-09"), "2026-12-01"); // sigue el mismo al día siguiente
    assert.equal(resolveAnchor('"2026-12-20"', "2026-12-08"), "2026-12-08"); // futuro entrecomillado -> hoy
    assert.equal(resolveAnchor('"2026-02-30"', "2026-12-08"), "2026-12-08"); // inválido entrecomillado -> hoy
    assert.equal(resolveAnchor('"no-es-fecha"', "2026-12-08"), "2026-12-08"); // basura entrecomillada -> hoy
    assert.equal(resolveAnchor('""', "2026-12-08"), "2026-12-08"); // cadena vacía entrecomillada -> hoy
    assert.equal(resolveAnchor('"2026-12-01', "2026-12-08"), "2026-12-08"); // comilla sin cerrar -> hoy
  });
});

describe("formato de fechas en español [0026-C-a]", () => {
  it("formatShortDate: «mar 8 dic» para la tira de días", () => {
    assert.equal(formatShortDate("2026-12-08"), "mar 8 dic");
    assert.equal(formatShortDate("2027-01-06"), "mié 6 ene");
  });

  it("formatLongDate: «martes, 8 de diciembre de 2026» para el detalle", () => {
    assert.equal(formatLongDate("2026-12-08"), "martes, 8 de diciembre de 2026");
  });

  it("formatWeekRange: misma semana en un mes y semana que cruza de mes", () => {
    assert.equal(formatWeekRange(ANCHOR, 1, 7), "8–14 dic");
    assert.equal(formatWeekRange(ANCHOR, 25, 30), "1–6 ene");
    assert.equal(formatWeekRange(ANCHOR, 24, 30), "31 dic–6 ene");
  });
});

describe("re-anclaje a hoy: los días libres y cambios se reasignan POR FECHA [0026-C-a]", () => {
  // Anclaje viejo 8 dic, nuevo 13 dic (5 días después), ciclo de 30 días.
  const OLD_ANCHOR = "2026-12-08";
  const NEW_ANCHOR = "2026-12-13";

  it("remapEatOutsByDate: conserva la fecha, no el número de día", () => {
    const eatOuts: EatOutDay[] = [
      { day: 10, mealType: "comida", preset: "chino", calories: 900 }, // 17 dic -> día 5
      { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 }, // 8 dic -> fuera
      { day: 30, mealType: "cena", preset: "telepizza", calories: 1000 } // 6 ene -> día 25
    ];
    const { kept, dropped } = remapEatOutsByDate(eatOuts, OLD_ANCHOR, NEW_ANCHOR, 30);
    assert.deepEqual(kept, [
      { day: 5, mealType: "comida", preset: "chino", calories: 900 },
      { day: 25, mealType: "cena", preset: "telepizza", calories: 1000 }
    ]);
    assert.deepEqual(dropped, [{ day: 1, mealType: "cena", preset: "burger_king", calories: 1100 }]);
  });

  it("remapEatOutsByDate: mismo anclaje no mueve nada", () => {
    const eatOuts: EatOutDay[] = [{ day: 10, mealType: "cena", preset: "burger_king", calories: 1100 }];
    const { kept, dropped } = remapEatOutsByDate(eatOuts, OLD_ANCHOR, OLD_ANCHOR, 30);
    assert.deepEqual(kept, eatOuts);
    assert.deepEqual(dropped, []);
  });

  it("remapOverridesByDate: la receta cambiada sigue en su fecha", () => {
    const overrides = { "10:cena": "receta-a", "1:comida": "receta-b", "30:desayuno": "receta-c" };
    const { kept, dropped } = remapOverridesByDate(overrides, OLD_ANCHOR, NEW_ANCHOR, 30);
    assert.deepEqual(kept, { "5:cena": "receta-a", "25:desayuno": "receta-c" });
    assert.deepEqual(dropped, { "1:comida": "receta-b" });
  });

  it("remapOverridesByDate: claves mal formadas se descartan, no rompen", () => {
    const { kept, dropped } = remapOverridesByDate({ "x:cena": "r1", "5:cena": "r2" }, OLD_ANCHOR, NEW_ANCHOR, 30);
    // 5: cena (12 dic) queda antes del nuevo anclaje (13 dic): también se descarta.
    assert.deepEqual(kept, {});
    assert.deepEqual(dropped, { "x:cena": "r1", "5:cena": "r2" });
  });

  it("previewReanchor + mensaje: cuentan lo que se conserva y lo que se pierde", () => {
    const eatOuts: EatOutDay[] = [
      { day: 10, mealType: "comida", preset: "chino", calories: 900 },
      { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 }
    ];
    const preview = previewReanchor(eatOuts, { "12:comida": "r1", "2:cena": "r2" }, OLD_ANCHOR, "2026-12-13");
    assert.deepEqual(preview, { keptEatOuts: 1, droppedEatOuts: 1, keptOverrides: 1, droppedOverrides: 1 });
    const message = reanchorConfirmMessage(preview.keptEatOuts, preview.droppedEatOuts, preview.keptOverrides, preview.droppedOverrides);
    assert.match(message, /se conservan 1 en su fecha y se pierden 1/);
    assert.match(message, /¿Empezar el plan hoy\?/);
  });

  it("escenario completo: Burger King el día 10 (17 dic) sigue siendo el 17 dic tras re-anclar al 13 dic, y el mes sigue en el objetivo", () => {
    const bkDay10: EatOutDay[] = [{ day: 10, mealType: "cena", preset: "burger_king", calories: 1100 }];
    const before = generateMonthlyPlan(defaultInput, bkDay10);
    // Hoy es el 13 dic (día 6 del ciclo viejo): el día libre del 17 dic pasa al día 5.
    assert.equal(todayDayNumber(OLD_ANCHOR, 30, "2026-12-13"), 6);
    const { kept, dropped } = remapEatOutsByDate(bkDay10, OLD_ANCHOR, NEW_ANCHOR, 30);
    assert.deepEqual(dropped, []);
    assert.deepEqual(kept, [{ day: 5, mealType: "cena", preset: "burger_king", calories: 1100 }]);
    const after = generateMonthlyPlan(defaultInput, kept);
    // El día libre sigue en la misma fecha (17 dic = día 5 del nuevo ciclo).
    assert.equal(after.days[4].day, 5);
    assert.match(after.days[4].meals.find((meal) => meal.mealType === "cena")?.recipe.title ?? "", /Burger King/);
    // Y el día 10 del nuevo ciclo (22 dic) ya no es comer fuera.
    assert.doesNotMatch(after.days[9].meals.find((meal) => meal.mealType === "cena")?.recipe.title ?? "", /Burger King/);
    // El mes sigue en el objetivo en ambos ciclos (reequilibrio intacto).
    for (const plan of [before, after]) {
      const pct = (plan.monthlyTotals.calories / plan.monthlyTarget.calories) * 100;
      assert.ok(pct >= 99.5 && pct <= 100.5, `mes en ${pct.toFixed(1)} %`);
    }
  });
});

describe("regenerar sin cambios no borra nada ni mueve el anclaje [0026-C-a, H4]", () => {
  it("sameGeneratorInput: mismo contenido con otro objeto es el mismo plan", () => {
    const copy: GeneratorInput = {
      ...defaultInput,
      restrictions: { ...defaultInput.restrictions, allergies: [] },
      preferences: [...defaultInput.preferences]
    };
    assert.equal(sameGeneratorInput(defaultInput, copy), true);
    assert.equal(sameGeneratorInput(defaultInput, { ...defaultInput, people: 2 }), false);
    assert.equal(sameGeneratorInput(defaultInput, { ...defaultInput, lifestyle: "activo" }), false);
    assert.equal(
      sameGeneratorInput(defaultInput, {
        ...defaultInput,
        restrictions: { ...defaultInput.restrictions, allergies: ["soja"] }
      }),
      false
    );
    assert.equal(sameGeneratorInput(defaultInput, { ...defaultInput, preferences: ["rapido", "mediterranea"] }), false);
  });

  it("el plan base no se mueve: el generador no depende de fechas", () => {
    // El anclaje vive en el proveedor, no en generateMonthlyPlan: dos
    // generaciones con el mismo input son idénticas, con anclaje 8 dic o
    // 13 dic. Es la garantía de que C-a no toca el menú.
    const first = generateMonthlyPlan(defaultInput, []);
    const second = generateMonthlyPlan(defaultInput, []);
    assert.deepEqual(
      first.days.map((day) => day.totals.calories),
      second.days.map((day) => day.totals.calories)
    );
    // [0036] El día 1 es 2149 kcal redondeado (2148,7 sin redondear:
    // la UI muestra el valor redondeado, como en medidas-0036.txt).
    // Antes 2158 (2157,85): el plan SE MUEVE en esta pieza (media
    // mañana activa, pesos rederivados, topes de boosters nuevos) y el
    // día 1 baja 9 kcal. Lo que no se mueve es la garantía: dos
    // generaciones con el mismo input son idénticas.
    // [0040] El día 1 es 2148 kcal redondeado (2148,1 sin redondear):
    // baja 0,8 kcal porque el generador re-pickea al cambiar la
    // chía de breakfast-bol-fruta (10 -> 20 g, ALA) y añadir lino
    // a lunch-lentejas; la media mensual no se mueve (2150,3 kcal,
    // 100,0 %, 30/30 días ±5 %).
    // [0041] El día 1 es 2150 kcal redondeado (2150,5 sin redondear):
    // sube 2,4 kcal porque el generador re-pickea al fusionar los
    // garbanzos de media mañana y subir la proteína vegana (sopa con
    // lentejas, barrita-leche con 200 g de garbanzos); la media
    // mensual no se mueve (2150,1 kcal, 100,0 %, 30/30 días ±5 %).
    // [0043-L1] El día 1 es 2172 kcal redondeado (2172,4 sin
    // redondear): sube 21,9 kcal porque el generador re-pickea al
    // añadir lino a lunch-garbanzos-tomate y dinner-garbanzos-espinacas
    // (las dos recetas quedan más cerca de su presupuesto de hueco y
    // la rotación cambia: el día 1 ni siquiera sirve las dos recetas
    // tocadas). La media mensual no se mueve (2150,4 kcal,
    // 100,0 %, 30/30 días ±5 %) y el escenario BK sigue restaurando
    // exacto.
    // [0045] El día 1 es 2157 kcal redondeado (2156,55 sin
    // redondear): baja 15,4 kcal porque el generador re-pickea al
    // añadir la cena vegana dinner-tofu-garbanzos y al tocar
    // dinner-sopa (champiñones) y dinner-garbanzos-espinacas
    // (brócoli). La media mensual no se mueve (2150,4 kcal,
    // 100,0 %, 30/30 días ±5 %).
    // [0046-L2] El día 1 es 2129 kcal redondeado (2128,8 sin
    // redondear): baja 27,7 kcal porque el generador re-pickea al
    // añadir tofu a breakfast-batido-soja, snack-yogurt,
    // dinner-ensalada-vegana, dinner-garbanzos-espinacas y
    // dinner-omelette (proteína de vegetariano/vegano-Pasivo).
    // La media mensual no se mueve (2150,4 kcal, 100,0 %,
    // 30/30 días ±5 %) y el escenario BK sigue restaurando exacto.
    assert.equal(Math.round(first.days[0].totals.calories), 2129);
  });
});
