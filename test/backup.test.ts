// Tests de la copia de seguridad (src/lib/backup.ts) [0026-C-e].
//
// Se ejecutan con `npm test` (ver scripts/run-tests.mjs), igual que los
// demás: esbuild + runner de Node, sin dependencias nuevas. No hay DOM en
// estos tests: se comprueba el formato (construir, serializar, validar,
// sanear, resumir, escribir en un almacenamiento falso); el flujo de la
// UI (elegir archivo, vista previa, confirmación, recarga) se verifica
// visualmente. `parseBackup` no toca ningún almacenamiento: validar un
// archivo nunca aplica nada.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { foodMap, recipes } from "../src/data/catalog";
import {
  BACKUP_APP_ID,
  BACKUP_FORMAT_VERSION,
  CALENDAR_WEEK_STORAGE_KEY,
  CART_STORAGE_KEY,
  PLAN_INPUT_STORAGE_KEY,
  PLAN_START_STORAGE_KEY,
  RESTORED_NOTICE_SESSION_KEY,
  SHOPPING_WEEK_STORAGE_KEY,
  backupFileName,
  buildBackup,
  parseBackup,
  readRestoredNotice,
  readStoredExtras,
  sanitizeCart,
  sanitizeGeneratorInput,
  sanitizeOverrides,
  serializeBackup,
  summarizeBackup,
  writeBackupToStorage,
  writeRestoredNotice
} from "../src/lib/backup";
import type { AppBackup, BackupData, BackupStorage } from "../src/lib/backup";
import type { EatOutDay, GeneratorInput } from "../src/types";

// Almacenamiento falso en memoria (Map): el mismo contrato que
// localStorage, sin tocar el navegador.
const fakeStorage = (): BackupStorage & { dump: () => Record<string, string> } => {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map)
  };
};

const richInput = (): GeneratorInput => ({
  people: 2,
  days: 31,
  monthlyBudget: 300,
  restrictions: { vegetarian: true, vegan: false, glutenFree: true, allergies: ["nuez", "nuez", "  "] },
  preferences: ["vegetal", "rapido", "inventada"],
  lifestyle: "activo"
});

const richData = (): BackupData => {
  const foodIds = Object.keys(foodMap);
  const eatOuts: EatOutDay[] = [
    { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 },
    { day: 10, mealType: "comida", preset: "personalizado", calories: 800 },
    { day: 99, mealType: "cena", preset: "chino", calories: 900 },
    { day: 5, mealType: "desayuno", preset: "chino", calories: 900 }
  ];
  return {
    input: richInput(),
    startDate: "2026-12-08",
    eatOuts,
    overrides: {
      "1:comida": recipes[0].id,
      "2:cena": "receta-que-no-existe",
      "99:comida": recipes[1].id,
      "1:desayuno": recipes[2].id,
      mal: recipes[3].id
    },
    cart: { [foodIds[0]]: 2, [foodIds[1]]: 0, "no-existe": 1, [foodIds[2]]: -1 },
    calendarWeek: 3,
    shoppingWeek: 5
  };
};

describe("copia de seguridad [0026-C-e]", () => {
  // Una copia «sucia»: los datos sin sanear, como llegarían en un archivo
  // escrito a mano o de una versión con el catálogo distinto. buildBackup
  // ya sanea, así que para probar lo que descarta parseBackup hay que
  // leer el JSON sucio directamente, no el que buildBackup escribió.
  const dirtyJson = (): string =>
    JSON.stringify({
      app: BACKUP_APP_ID,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: "2026-12-09T00:30:00.000Z",
      data: richData()
    });

  it("(a) ida y vuelta exacta: construir, serializar y leer devuelve el mismo estado saneado", () => {
    const backup = buildBackup(richData(), new Date("2026-12-09T00:30:00.000Z"));
    assert.equal(backup.app, BACKUP_APP_ID);
    assert.equal(backup.formatVersion, BACKUP_FORMAT_VERSION);
    assert.equal(backup.exportedAt, "2026-12-09T00:30:00.000Z");
    const parsed = parseBackup(serializeBackup(backup));
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.deepEqual(parsed.dropped, { eatOuts: 0, overrides: 0, cart: 0 });
    const data = parsed.backup.data;
    assert.equal(data.input.people, 2);
    assert.equal(data.input.days, 31);
    assert.equal(data.input.monthlyBudget, 300);
    assert.equal(data.input.lifestyle, "activo");
    assert.deepEqual(data.input.restrictions.allergies, ["nuez"]);
    assert.deepEqual(data.input.preferences, ["vegetal", "rapido"]);
    assert.equal(data.startDate, "2026-12-08");
    assert.deepEqual(data.eatOuts, [
      { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 },
      { day: 10, mealType: "comida", preset: "personalizado", calories: 800 }
    ]);
    assert.deepEqual(data.overrides, { "1:comida": recipes[0].id, "1:desayuno": recipes[2].id });
    const foodIds = Object.keys(foodMap);
    assert.deepEqual(data.cart, { [foodIds[0]]: 2 });
    assert.equal(data.calendarWeek, 3);
    assert.equal(data.shoppingWeek, 5);
  });

  it("(a2) leer una copia sucia descarta lo inválido y lo cuenta", () => {
    const parsed = parseBackup(dirtyJson());
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.deepEqual(parsed.dropped, { eatOuts: 2, overrides: 3, cart: 2 });
    const data = parsed.backup.data;
    assert.deepEqual(data.eatOuts, [
      { day: 1, mealType: "cena", preset: "burger_king", calories: 1100 },
      { day: 10, mealType: "comida", preset: "personalizado", calories: 800 }
    ]);
    assert.deepEqual(data.overrides, { "1:comida": recipes[0].id, "1:desayuno": recipes[2].id });
    assert.deepEqual(data.input.restrictions.allergies, ["nuez"]);
    assert.deepEqual(data.input.preferences, ["vegetal", "rapido"]);
  });

  it("(b) parseBackup no escribe nada: validar un archivo nunca aplica nada", () => {
    const storage = fakeStorage();
    storage.setItem(CART_STORAGE_KEY, JSON.stringify({}));
    const before = storage.dump();
    parseBackup(serializeBackup(buildBackup(richData())));
    parseBackup("esto no es JSON");
    assert.deepEqual(storage.dump(), before);
  });

  it("(c) archivos inválidos o de otra versión se rechazan con un error claro", () => {
    const cases: Array<[string, string]> = [
      ["", "vacío"],
      ["esto no es JSON", "no JSON"],
      ["[]", "no un objeto"],
      [JSON.stringify({ app: "otra-app", formatVersion: 1, data: {} }), "otra app"],
      [JSON.stringify({ formatVersion: 1, data: {} }), "sin app"],
      [JSON.stringify({ app: BACKUP_APP_ID, formatVersion: 2, data: {} }), "versión nueva"],
      [JSON.stringify({ app: BACKUP_APP_ID, formatVersion: 0, data: {} }), "versión vieja"],
      [JSON.stringify({ app: BACKUP_APP_ID, data: {} }), "sin versión"],
      [JSON.stringify({ app: BACKUP_APP_ID, formatVersion: 1 }), "sin data"],
      [JSON.stringify({ app: BACKUP_APP_ID, formatVersion: 1, data: { startDate: "8/12/2026" } }), "fecha no ISO"],
      [JSON.stringify({ app: BACKUP_APP_ID, formatVersion: 1, data: { startDate: "2026-02-30" } }), "fecha imposible"]
    ];
    for (const [text, label] of cases) {
      const parsed = parseBackup(text);
      assert.equal(parsed.ok, false, label);
      if (!parsed.ok) assert.ok(parsed.error.length > 10, `${label}: ${parsed.error}`);
    }
  });

  it("(d) sanitizeGeneratorInput recorta lo inválido y cae al valor por defecto", () => {
    const fallback: GeneratorInput = {
      people: 1,
      days: 30,
      monthlyBudget: 250,
      restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
      preferences: ["mediterranea", "rapido"],
      lifestyle: "pasivo"
    };
    const clean = sanitizeGeneratorInput(
      {
        people: 99,
        days: 0,
        monthlyBudget: -5,
        restrictions: { vegetarian: "sí", vegan: true, glutenFree: 1, allergies: ["nuez", 3, " nuez ", ""] },
        preferences: ["vegetal", "inventada", "vegetal"],
        lifestyle: "otro"
      },
      fallback
    );
    assert.equal(clean.people, 12);
    assert.equal(clean.days, 30); // los planes son de 30 o 31 días: 0 se acerca a 30
    assert.equal(sanitizeGeneratorInput({ days: 31 }, fallback).days, 31);
    assert.equal(sanitizeGeneratorInput({ days: 40 }, fallback).days, 31);
    assert.equal(sanitizeGeneratorInput({ days: "31" }, fallback).days, 30);
    assert.equal(clean.monthlyBudget, 250);
    assert.equal(clean.restrictions.vegetarian, false);
    assert.equal(clean.restrictions.vegan, true);
    assert.equal(clean.restrictions.glutenFree, false);
    assert.deepEqual(clean.restrictions.allergies, ["nuez"]);
    assert.deepEqual(clean.preferences, ["vegetal"]);
    assert.equal(clean.lifestyle, "pasivo");
    assert.deepEqual(sanitizeGeneratorInput(null, fallback), fallback);
    assert.deepEqual(sanitizeGeneratorInput("texto", fallback), fallback);
  });

  it("(e) sanitizeOverrides solo conserva huecos válidos con recetas que existen", () => {
    const { overrides, dropped } = sanitizeOverrides(
      {
        "31:comida": recipes[0].id,
        "32:comida": recipes[0].id,
        "0:cena": recipes[0].id,
        "5:merienda": "receta-que-no-existe",
        "5:cena": recipes[1].id
      },
      31
    );
    assert.deepEqual(overrides, { "31:comida": recipes[0].id, "5:cena": recipes[1].id });
    assert.equal(dropped, 3);
    assert.deepEqual(sanitizeOverrides(null, 30), { overrides: {}, dropped: 0 });
  });

  it("(f) sanitizeCart solo conserva alimentos que existen con envases enteros > 0", () => {
    const foodIds = Object.keys(foodMap);
    const { cart, dropped } = sanitizeCart({
      [foodIds[0]]: 2,
      [foodIds[1]]: 2.9,
      [foodIds[2]]: 0,
      [foodIds[3]]: -1,
      "no-existe": 3
    });
    assert.deepEqual(cart, { [foodIds[0]]: 2, [foodIds[1]]: 2 });
    assert.equal(dropped, 2);
  });

  it("(g) el resumen describe la copia y avisa de lo descartado", () => {
    const parsed = parseBackup(dirtyJson());
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    const lines = summarizeBackup(parsed.backup, parsed.dropped);
    const joined = lines.join("\n");
    assert.match(joined, /2 personas/);
    assert.match(joined, /31 días/);
    assert.match(joined, /300 €/);
    assert.match(joined, /Activo/);
    assert.match(joined, /8 de diciembre de 2026/);
    assert.match(joined, /2 días de comer fuera/);
    assert.match(joined, /2 recetas cambiadas/);
    assert.match(joined, /Carrito: 1 producto \(2 envases\)/);
    assert.match(joined, /se descartaron 2 días libres/);
    assert.match(joined, /se descartaron 3 cambios manuales/);
    assert.match(joined, /se descartaron 2 productos del carrito/);
  });

  it("(h) el resumen sin nada que contar no inventa contenido", () => {
    const backup: AppBackup = {
      app: BACKUP_APP_ID,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: "2026-12-09T00:30:00.000Z",
      data: {
        input: {
          people: 1,
          days: 30,
          monthlyBudget: 250,
          restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
          preferences: ["mediterranea", "rapido"],
          lifestyle: "pasivo"
        },
        startDate: "2026-12-08",
        eatOuts: [],
        overrides: {},
        cart: {},
        calendarWeek: 0,
        shoppingWeek: 1
      }
    };
    const lines = summarizeBackup(backup);
    const joined = lines.join("\n");
    assert.match(joined, /Sin días de comer fuera/);
    assert.match(joined, /Sin recetas cambiadas a mano/);
    assert.match(joined, /Carrito vacío/);
    assert.doesNotMatch(joined, /Aviso/);
  });

  it("(i) escribir y releer en el almacenamiento devuelve las 7 claves", () => {
    const storage = fakeStorage();
    const backup = buildBackup(richData());
    writeBackupToStorage(backup, storage);
    const dump = storage.dump();
    assert.equal(Object.keys(dump).length, 7);
    assert.deepEqual(JSON.parse(dump[PLAN_INPUT_STORAGE_KEY] as string).people, 2);
    assert.deepEqual(JSON.parse(dump[PLAN_START_STORAGE_KEY] as string), "2026-12-08");
    assert.equal(JSON.parse(dump[CART_STORAGE_KEY] as string)[Object.keys(foodMap)[0]], 2);
    assert.equal(JSON.parse(dump[SHOPPING_WEEK_STORAGE_KEY] as string), 5);
    assert.equal(JSON.parse(dump[CALENDAR_WEEK_STORAGE_KEY] as string), 3);
    const extras = readStoredExtras(storage);
    assert.deepEqual(extras.cart, { [Object.keys(foodMap)[0]]: 2 });
    assert.equal(extras.calendarWeek, 3);
    assert.equal(extras.shoppingWeek, 5);
  });

  it("(j) leer los extras tolera claves rotas o fuera de rango", () => {
    const storage = fakeStorage();
    storage.setItem(CART_STORAGE_KEY, "{roto");
    storage.setItem(CALENDAR_WEEK_STORAGE_KEY, "99");
    storage.setItem(SHOPPING_WEEK_STORAGE_KEY, "\"no-numero\"");
    const extras = readStoredExtras(storage);
    assert.deepEqual(extras.cart, {});
    assert.equal(extras.calendarWeek, 4);
    assert.equal(extras.shoppingWeek, 1);
    const empty = readStoredExtras(fakeStorage());
    assert.deepEqual(empty, { cart: {}, calendarWeek: 0, shoppingWeek: 1 });
  });

  it("(k) el aviso de restauración se lee una sola vez", () => {
    const session = fakeStorage();
    assert.equal(readRestoredNotice(session), null);
    writeRestoredNotice(["Copia restaurada: 2 días libres."], session);
    assert.deepEqual(readRestoredNotice(session), ["Copia restaurada: 2 días libres."]);
    assert.equal(readRestoredNotice(session), null);
    session.setItem(RESTORED_NOTICE_SESSION_KEY, "{corrupto");
    assert.equal(readRestoredNotice(session), null);
  });

  it("(l) el nombre del archivo lleva la fecha de exportación", () => {
    assert.equal(backupFileName(new Date("2026-12-09T00:30:00.000Z")), "alimentacion-copia-seguridad-2026-12-09.json");
  });

  it("(m) una copia sin días libres ni cambios se exporta y se lee sin avisos", () => {
    const data: BackupData = {
      input: {
        people: 1,
        days: 30,
        monthlyBudget: 250,
        restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
        preferences: ["mediterranea", "rapido"],
        lifestyle: "pasivo"
      },
      startDate: "2026-12-08",
      eatOuts: [],
      overrides: {},
      cart: {},
      calendarWeek: 0,
      shoppingWeek: 1
    };
    const parsed = parseBackup(serializeBackup(buildBackup(data)));
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.deepEqual(parsed.dropped, { eatOuts: 0, overrides: 0, cart: 0 });
    assert.deepEqual(parsed.backup.data, data);
  });
});
