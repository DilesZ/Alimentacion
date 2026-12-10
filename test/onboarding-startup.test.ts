// Arranque con plan existente [0043]: la corrección del onboarding no
// debe romper la reescritura del anclaje inválido. Un anclaje guardado
// futuro (planes pre-C-a) se sigue resolviendo a hoy y reescribiendo,
// para que la próxima lectura ya lo encuentre resuelto. Este archivo va
// aparte de onboarding.test.ts porque el módulo PlannerProvider solo
// ejecuta sus inicializadores una vez por proceso.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PLAN_START_STORAGE_KEY } from "../src/lib/backup";
import { todayISODate } from "../src/lib/dates";

describe("arranque con anclaje inválido guardado", () => {
  it("un anclaje futuro guardado se resuelve a hoy y se reescribe", async () => {
    const store: Record<string, string> = { [PLAN_START_STORAGE_KEY]: "2099-01-01" };
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        getItem: (key: string) => (key in store ? store[key] : null),
        setItem: (key: string, value: string) => {
          store[key] = value;
        }
      }
    };
    await import("../src/app/PlannerProvider");
    assert.equal(store[PLAN_START_STORAGE_KEY], JSON.stringify(todayISODate()));
  });
});
