// Tests del onboarding de primera visita (src/lib/onboarding.ts)
// [0030-B1].
//
// El onboarding solo aparece en una instalación nueva: si ya existe
// un plan (cualquiera de las claves de estado), NO aparece y el plan
// actual no se toca. Saltar («skipped») o terminar («done») también lo
// esconde para siempre. La configuración construida usa los valores por
// defecto de siempre para lo que no se pregunta (30 días, sin
// restricciones, mediterránea/rápido).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ONBOARDING_STORAGE_KEY,
  PLAN_EXISTENCE_KEYS,
  buildOnboardingInput,
  markOnboardingSeen,
  shouldShowOnboarding,
  type StorageReader
} from "../src/lib/onboarding";

const fakeStorage = (entries: Record<string, string> = {}): StorageReader & Pick<Storage, "setItem"> => {
  const store = { ...entries };
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    }
  };
};

describe("shouldShowOnboarding", () => {
  it("en una instalación nueva (sin claves) sí aparece", () => {
    assert.equal(shouldShowOnboarding(fakeStorage()), true);
  });

  it("con plan existente (configuración guardada) NO aparece", () => {
    const storage = fakeStorage({ "alimentacion:plan-input-v1": "{}" });
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("con cualquiera de las claves de estado con contenido ya NO aparece", () => {
    // [0044-L2] Solo cuenta el CONTENIDO: los valores por defecto (`[]`,
    // `{}`) que `usePersistentState` escribe en el primer montaje no son
    // un plan (ver onboarding-reload.test.ts). La configuración generada
    // cuenta por su mera presencia: solo se escribe al generar o restaurar.
    const meaningful: Record<string, string> = {
      "alimentacion:plan-input-v1": "{}",
      "alimentacion:eat-out-v1": '[{"day":5,"preset":"chino"}]',
      "alimentacion:calendar-overrides-v1": '{"1:desayuno":"breakfast-tostada"}',
      "alimentacion:cart-v1": '{"pan":1}'
    };
    for (const key of PLAN_EXISTENCE_KEYS) {
      const storage = fakeStorage({ [key]: meaningful[key] });
      assert.equal(shouldShowOnboarding(storage), false, `con ${key} con contenido no debería aparecer`);
    }
  });

  it("con solo el carrito con contenido tampoco aparece (ya es un usuario que vuelve)", () => {
    const storage = fakeStorage({ "alimentacion:cart-v1": '{"pan":1}' });
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("tras terminar («done») no vuelve a aparecer", () => {
    const storage = fakeStorage();
    markOnboardingSeen(storage, "done");
    assert.equal(storage.getItem(ONBOARDING_STORAGE_KEY), '"done"');
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("tras saltar («skipped») no vuelve a aparecer", () => {
    const storage = fakeStorage();
    markOnboardingSeen(storage, "skipped");
    assert.equal(shouldShowOnboarding(storage), false);
  });

  it("si el almacenamiento falla, no se bloquea la app con el onboarding", () => {
    const broken: StorageReader = {
      getItem: () => {
        throw new Error("sin almacenamiento");
      }
    };
    assert.equal(shouldShowOnboarding(broken), false);
  });
});

describe("buildOnboardingInput", () => {
  it("construye la configuración con las 3 respuestas y los valores por defecto de siempre", () => {
    const input = buildOnboardingInput({ people: 2, lifestyle: "activo", monthlyBudget: 300 });
    assert.equal(input.people, 2);
    assert.equal(input.days, 30);
    assert.equal(input.monthlyBudget, 300);
    assert.equal(input.lifestyle, "activo");
    assert.deepEqual(input.preferences, ["mediterranea", "rapido"]);
    assert.deepEqual(input.restrictions, { vegetarian: false, vegan: false, glutenFree: false, allergies: [] });
  });

  it("recorta personas a 1..8 y presupuesto a un mínimo de 80 €", () => {
    const input = buildOnboardingInput({ people: 99, lifestyle: "pasivo", monthlyBudget: 10 });
    assert.equal(input.people, 8);
    assert.equal(input.monthlyBudget, 80);
  });

  it("con valores inválidos usa los valores por defecto", () => {
    const input = buildOnboardingInput({ people: NaN, lifestyle: "otro" as never, monthlyBudget: NaN });
    assert.equal(input.people, 1);
    assert.equal(input.lifestyle, "pasivo");
    assert.equal(input.monthlyBudget, 250);
  });
});

// Orden de inicialización [0043]: el onboarding nunca aparecía en
// instalación limpia porque importar PlannerProvider (antes del primer
// render, y por tanto antes de que OnboardingGate preguntase) escribía
// la clave de anclaje `alimentacion:plan-start-v1` con la fecha de hoy,
// y shouldShowOnboarding la interpretaba como «ya hay plan». Estos
// tests importan el proveedor con un localStorage falso y comprueban
// que el arranque no deja rastro en instalación nueva, sin perder la
// reescritura del anclaje inválido en usuarios que ya tienen plan.
describe("arranque sin rastro en instalación nueva", () => {
  const recordingStorage = (entries: Record<string, string> = {}) => {
    const store = { ...entries };
    return {
      getItem: (key: string) => (key in store ? store[key] : null),
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      snapshot: () => ({ ...store })
    };
  };

  it("importar PlannerProvider con el almacenamiento vacío no crea ninguna clave de plan", async () => {
    const storage = recordingStorage();
    (globalThis as unknown as { window: unknown }).window = { localStorage: storage };
    await import("../src/app/PlannerProvider");
    assert.deepEqual(storage.snapshot(), {}, "el arranque no debe escribir nada en instalación limpia");
    assert.equal(shouldShowOnboarding(storage), true, "tras el arranque, la puerta debe seguir viendo instalación nueva");
  });
});
