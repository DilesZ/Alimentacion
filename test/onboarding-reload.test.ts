// BORRADOR [0044-L2] — test/onboarding-reload.test.ts (archivo nuevo)
// Recarga a mitad del onboarding (src/lib/onboarding.ts).
//
// Causa raíz: los efectos de `usePersistentState` en PlannerProvider
// persisten los valores por defecto en el primer montaje (días libres
// `[]`, anclaje, cambios `{}`), así que tras una recarga
// shouldShowOnboarding veía esas claves y creía que ya había plan; y
// el paso y las respuestas vivían solo en `useState`, sin guardarse.
// Estos tests cubren la puerta (funciones puras) con los valores
// exactos que deja el primer montaje; el comportamiento del componente
// en un navegador real se verifica con Playwright (ver informe [0044]).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ONBOARDING_PROGRESS_STORAGE_KEY,
  clearOnboardingProgress,
  hasMeaningfulPlanValue,
  readOnboardingProgress,
  shouldShowOnboarding,
  writeOnboardingProgress,
  markOnboardingSeen,
  type OnboardingProgress,
  type StorageReader
} from "../src/lib/onboarding";

type FakeStorage = StorageReader & Pick<Storage, "setItem" | "removeItem">;

const fakeStorage = (entries: Record<string, string> = {}): FakeStorage => {
  const store = { ...entries };
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    }
  };
};

// Exactamente lo que deja el primer montaje de PlannerProvider en una
// instalación nueva: los tres `usePersistentState` escriben sus valores
// por defecto (días libres `[]`, anclaje con la fecha de hoy, cambios
// `{}`) y el carrito queda en `{}` si se visitó Compras sin tocar nada.
const FIRST_MOUNT_DEFAULTS: Record<string, string> = {
  "alimentacion:eat-out-v1": "[]",
  "alimentacion:plan-start-v1": JSON.stringify("2026-12-10"),
  "alimentacion:calendar-overrides-v1": "{}",
  "alimentacion:cart-v1": "{}"
};

const PROGRESS_STEP_2: OnboardingProgress = {
  step: 1,
  people: 3,
  lifestyle: "activo",
  monthlyBudget: 300
};

describe("recarga a mitad del onboarding", () => {
  it("con solo los valores por defecto del primer montaje sí aparece (causa raíz)", () => {
    assert.equal(shouldShowOnboarding(fakeStorage(FIRST_MOUNT_DEFAULTS)), true);
  });

  it("con progreso guardado a mitad del flujo sí aparece, aunque ya haya claves por defecto", () => {
    const storage = fakeStorage(FIRST_MOUNT_DEFAULTS);
    writeOnboardingProgress(storage, PROGRESS_STEP_2);
    assert.equal(shouldShowOnboarding(storage), true);
  });

  it("el progreso guardado se lee con el mismo paso y los mismos datos", () => {
    const storage = fakeStorage();
    writeOnboardingProgress(storage, PROGRESS_STEP_2);
    assert.deepEqual(readOnboardingProgress(storage), PROGRESS_STEP_2);
    assert.equal(
      storage.getItem(ONBOARDING_PROGRESS_STORAGE_KEY),
      JSON.stringify(PROGRESS_STEP_2)
    );
  });

  it("al terminar, el progreso se borra y ya no reaparece tras recargar", () => {
    const storage = fakeStorage(FIRST_MOUNT_DEFAULTS);
    writeOnboardingProgress(storage, PROGRESS_STEP_2);
    markOnboardingSeen(storage, "done");
    clearOnboardingProgress(storage);
    assert.equal(readOnboardingProgress(storage), null);
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("al saltar, el progreso se borra y ya no reaparece tras recargar", () => {
    const storage = fakeStorage(FIRST_MOUNT_DEFAULTS);
    writeOnboardingProgress(storage, PROGRESS_STEP_2);
    markOnboardingSeen(storage, "skipped");
    clearOnboardingProgress(storage);
    assert.equal(readOnboardingProgress(storage), null);
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("con plan guardado (configuración generada) no aparece, aunque quedara progreso", () => {
    const storage = fakeStorage({ "alimentacion:plan-input-v1": "{}" });
    writeOnboardingProgress(storage, PROGRESS_STEP_2);
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("con días libres reales guardados no aparece (usuario que vuelve)", () => {
    const storage = fakeStorage({
      "alimentacion:eat-out-v1": '[{"day":5,"preset":"chino"}]'
    });
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("con cambios manuales reales guardados no aparece", () => {
    const storage = fakeStorage({
      "alimentacion:calendar-overrides-v1": '{"1:desayuno":"breakfast-tostada"}'
    });
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("con carrito con contenido no aparece", () => {
    const storage = fakeStorage({ "alimentacion:cart-v1": '{"pan":1}' });
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("el progreso inválido no bloquea la reanudación: se ignora y se empieza en el paso 1", () => {
    const storage = fakeStorage({
      [ONBOARDING_PROGRESS_STORAGE_KEY]: "{no-json"
    });
    assert.equal(readOnboardingProgress(storage), null);
    assert.equal(shouldShowOnboarding(storage), true);
  });

  it("el progreso con paso fuera de rango se ignora", () => {
    for (const step of [-1, 3, 2.5, "1"]) {
      const storage = fakeStorage({
        [ONBOARDING_PROGRESS_STORAGE_KEY]: JSON.stringify({
          step,
          people: 2,
          lifestyle: "activo",
          monthlyBudget: 300
        })
      });
      assert.equal(readOnboardingProgress(storage), null, `paso ${step} debería ignorarse`);
    }
  });

  it("el progreso con respuestas inválidas se sanea a los valores por defecto sin perder el paso", () => {
    const storage = fakeStorage({
      [ONBOARDING_PROGRESS_STORAGE_KEY]: JSON.stringify({
        step: 2,
        people: 99,
        lifestyle: "otro",
        monthlyBudget: 10
      })
    });
    assert.deepEqual(readOnboardingProgress(storage), {
      step: 2,
      people: 8,
      lifestyle: "pasivo",
      monthlyBudget: 80
    });
  });
});

describe("hasMeaningfulPlanValue", () => {
  it("null, `[]`, `{}` y `null` no son contenido real", () => {
    assert.equal(hasMeaningfulPlanValue(null), false);
    assert.equal(hasMeaningfulPlanValue("[]"), false);
    assert.equal(hasMeaningfulPlanValue("{}"), false);
    assert.equal(hasMeaningfulPlanValue("null"), false);
  });

  it("un array u objeto con contenido sí lo es", () => {
    assert.equal(hasMeaningfulPlanValue('[{"day":5}]'), true);
    assert.equal(hasMeaningfulPlanValue('{"1:desayuno":"x"}'), true);
    assert.equal(hasMeaningfulPlanValue('{"pan":1}'), true);
  });

  it("una cadena con contenido (p. ej. el anclaje) sí lo es, pero el anclaje solo ya no cuenta", () => {
    assert.equal(hasMeaningfulPlanValue('"2026-12-10"'), true);
    assert.equal(
      shouldShowOnboarding(fakeStorage({ "alimentacion:plan-start-v1": '"2026-12-10"' })),
      true,
      "el anclaje solo no es un plan guardado"
    );
  });

  it("un valor ilegible se trata como plan por prudencia", () => {
    assert.equal(hasMeaningfulPlanValue("xxx"), true);
  });
});
