// Onboarding corto de primera visita [0030-B1] (nivel B, propuesta
// [0026] B1, hallazgo G1).
//
// Un usuario nuevo hereda decisiones que no tomó: la app abre con un
// plan ya generado con valores por defecto (1 persona, 30 días, 250 €,
// Pasivo, mediterránea/rápido) sin haber preguntado nada. El onboarding
// pregunta 3 cosas en menos de 1 minuto (personas, modo de vida,
// presupuesto) y genera el plan con esos valores. Después, «Configura
// tu plan» es el mismo formulario: se puede cambiar todo luego.
//
// Reglas:
// - Solo aparece en una instalación nueva: si ya existe un plan
//   (cualquiera de las claves de estado en localStorage), NO aparece y
//   el plan actual NO se borra ni se regenera. El plan de David ya
//   existe, así que para él no cambia nada.
// - Se puede saltar («Saltar»): se usa el plan por defecto y no vuelve
//   a aparecer (se guarda «skipped», igual que «done» al terminar).
// - Sin cuentas, sin obligar: saltar es una opción visible, no un
//   callejón sin salida.
// - Este módulo es puro salvo la lectura del almacenamiento, que se
//   inyecta para poder probarlo sin navegador (ver
//   test/onboarding.test.ts): la UI lo llama con window.localStorage.
import { PLAN_INPUT_STORAGE_KEY, PLAN_START_STORAGE_KEY, OVERRIDES_STORAGE_KEY, CART_STORAGE_KEY } from "./backup";
import { EAT_OUT_STORAGE_KEY, type GeneratorInput, type LifestyleMode } from "../types";

// Clave propia: «done» al terminar, «skipped» al saltar. Sin ella y sin
// plan, la visita es nueva y toca preguntar.
export const ONBOARDING_STORAGE_KEY = "alimentacion:onboarding-v1";

// Claves que prueban que ya existe un plan (o parte de él): la
// configuración generada, el anclaje de fechas, los días libres, los
// cambios manuales y el carrito. Basta con que exista UNA: un usuario
// que vuelve ya tiene plan, aunque solo haya tocado el carrito.
export const PLAN_EXISTENCE_KEYS = [
  PLAN_INPUT_STORAGE_KEY,
  PLAN_START_STORAGE_KEY,
  EAT_OUT_STORAGE_KEY,
  OVERRIDES_STORAGE_KEY,
  CART_STORAGE_KEY
] as const;

export type StorageReader = Pick<Storage, "getItem">;

/** ¿Hay que enseñar el onboarding? Solo en instalación nueva. */
export function shouldShowOnboarding(storage: StorageReader): boolean {
  try {
    const seen = storage.getItem(ONBOARDING_STORAGE_KEY);
    if (seen === '"done"' || seen === '"skipped"' || seen === "done" || seen === "skipped") return false;
    for (const key of PLAN_EXISTENCE_KEYS) {
      if (storage.getItem(key) !== null) return false;
    }
    return true;
  } catch {
    // Sin almacenamiento legible no se puede saber si hay plan: no se
    // bloquea la app con un onboarding que no se puede guardar.
    return false;
  }
}

/** Marca el onboarding como terminado o saltado (para no volver a enseñarlo). */
export function markOnboardingSeen(
  storage: Pick<Storage, "setItem">,
  value: "done" | "skipped"
): void {
  try {
    storage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Si no se puede guardar, el onboarding volverá a aparecer en la
    // próxima visita: molesto pero no rompe nada.
  }
}

// Valores del onboarding: los 3 pasos. Días siempre 30 (el formulario
// de «Configura tu plan» permite 30 o 31 después), restricciones sin
// marcar y preferencias por defecto (mediterránea/rápido, las mismas
// que el plan por defecto de siempre).
export interface OnboardingAnswers {
  people: number;
  lifestyle: LifestyleMode;
  monthlyBudget: number;
}

export const ONBOARDING_DEFAULTS: OnboardingAnswers = {
  people: 1,
  lifestyle: "pasivo",
  monthlyBudget: 250
};

/** Construye la configuración del generador a partir de las respuestas. */
export function buildOnboardingInput(answers: OnboardingAnswers): GeneratorInput {
  const people =
    typeof answers.people === "number" && Number.isFinite(answers.people)
      ? Math.min(8, Math.max(1, Math.floor(answers.people)))
      : ONBOARDING_DEFAULTS.people;
  const monthlyBudget =
    typeof answers.monthlyBudget === "number" && Number.isFinite(answers.monthlyBudget)
      ? Math.max(80, Math.round(answers.monthlyBudget))
      : ONBOARDING_DEFAULTS.monthlyBudget;
  const lifestyle: LifestyleMode =
    answers.lifestyle === "pasivo" ||
    answers.lifestyle === "poco_activo" ||
    answers.lifestyle === "activo" ||
    answers.lifestyle === "muy_activo"
      ? answers.lifestyle
      : ONBOARDING_DEFAULTS.lifestyle;
  return {
    people,
    days: 30,
    monthlyBudget,
    restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
    preferences: ["mediterranea", "rapido"],
    lifestyle
  };
}
