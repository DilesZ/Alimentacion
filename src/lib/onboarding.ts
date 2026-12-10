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
import { PLAN_INPUT_STORAGE_KEY, OVERRIDES_STORAGE_KEY, CART_STORAGE_KEY } from "./backup";
import { EAT_OUT_STORAGE_KEY, type GeneratorInput, type LifestyleMode } from "../types";

// Clave propia: «done» al terminar, «skipped» al saltar. Sin ella y sin
// plan, la visita es nueva y toca preguntar.
export const ONBOARDING_STORAGE_KEY = "alimentacion:onboarding-v1";

// Claves que prueban que ya existe un plan (o parte de él): la
// configuración generada, los días libres, los cambios manuales y el
// carrito. Basta con que exista UNA con contenido real: un usuario que
// vuelve ya tiene plan, aunque solo haya tocado el carrito.
//
// [0044-L2] Dos precisiones sobre lo que NO prueba un plan:
// - El anclaje (PLAN_START_STORAGE_KEY) ya NO está en la lista: abrir
//   la app una sola vez lo escribe el efecto de `usePersistentState`
//   en PlannerProvider, así que su mera existencia no prueba ningún
//   plan. Un plan real siempre trae PLAN_INPUT (se escribe al generar
//   y al restaurar), así que nada se pierde.
// - Días libres, cambios y carrito solo cuentan con CONTENIDO: sus
//   valores por defecto (`[]`, `{}`) también los escribe
//   `usePersistentState` en el primer montaje, antes de que el usuario
//   haya hecho nada. Un `[]` o un `{}` es «sin plan», no «con plan»:
//   en la [0043] esto se descartó como causa porque la puerta decide
//   en el primer render, antes de que corran los efectos; pero en una
//   RECARGA las claves ya existen desde la sesión anterior y la puerta
//   creía que había plan. Esa es la causa raíz de la línea 2.
export const PLAN_EXISTENCE_KEYS = [
  PLAN_INPUT_STORAGE_KEY,
  EAT_OUT_STORAGE_KEY,
  OVERRIDES_STORAGE_KEY,
  CART_STORAGE_KEY
] as const;

export type StorageReader = Pick<Storage, "getItem">;

/** ¿Hay que enseñar el onboarding? Solo en instalación nueva o a mitad del flujo. */
export function shouldShowOnboarding(storage: StorageReader): boolean {
  try {
    const seen = storage.getItem(ONBOARDING_STORAGE_KEY);
    if (seen === '"done"' || seen === '"skipped"' || seen === "done" || seen === "skipped") return false;
    // Un plan generado existe: el onboarding ya no tiene nada que
    // preguntar. Va antes del progreso: si el navegador se cerró entre
    // generar el plan y marcar «done», el plan elegido ya está guardado
    // y no se vuelve a preguntar.
    if (storage.getItem(PLAN_INPUT_STORAGE_KEY) !== null) return false;
    // Onboarding a mitad del flujo: el progreso guardado manda sobre
    // las claves de estado, que en el primer montaje ya llevan los
    // valores por defecto (`[]`, `{}`) escritos por `usePersistentState`.
    if (readOnboardingProgress(storage) !== null) return true;
    for (const key of [EAT_OUT_STORAGE_KEY, OVERRIDES_STORAGE_KEY, CART_STORAGE_KEY]) {
      if (hasMeaningfulPlanValue(storage.getItem(key))) return false;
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

/** ¿El valor guardado en una clave de estado es contenido real (no el valor por defecto vacío)? */
export function hasMeaningfulPlanValue(raw: string | null): boolean {
  if (raw === null) return false;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Valor ilegible: por prudencia se trata como plan existente (no se
    // enseña el onboarding encima de un estado que no se entiende).
    return true;
  }
  if (parsed === null) return false;
  if (Array.isArray(parsed)) return parsed.length > 0;
  if (typeof parsed === "object") return Object.keys(parsed).length > 0;
  // Cualquier otro valor (cadena, número, booleano) es contenido real.
  return true;
}

// Clave propia del progreso a mitad del flujo [0044-L2]: paso actual y
// respuestas ya introducidas. Se escribe al montar el onboarding y en
// cada cambio, y se borra al terminar o saltar: una recarga a mitad del
// flujo reanuda en el mismo paso con los mismos datos.
export const ONBOARDING_PROGRESS_STORAGE_KEY = "alimentacion:onboarding-progress-v1";

export interface OnboardingProgress {
  step: number;
  people: number;
  lifestyle: LifestyleMode;
  monthlyBudget: number;
}

/** Lee el progreso guardado a mitad del flujo, saneado; null si no hay o no es válido. */
export function readOnboardingProgress(storage: StorageReader): OnboardingProgress | null {
  try {
    const raw = storage.getItem(ONBOARDING_PROGRESS_STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as Partial<OnboardingProgress>;
    if (parsed === null || typeof parsed !== "object") return null;
    const step = parsed.step;
    if (typeof step !== "number" || !Number.isInteger(step) || step < 0 || step > 2) return null;
    // Las respuestas se sanean igual que al terminar (ver
    // buildOnboardingInput): un valor inválido vuelve al valor por
    // defecto en vez de romper la reanudación.
    const answers = buildOnboardingInput({
      people: parsed.people as number,
      lifestyle: parsed.lifestyle as LifestyleMode,
      monthlyBudget: parsed.monthlyBudget as number
    });
    return { step, people: answers.people, lifestyle: answers.lifestyle, monthlyBudget: answers.monthlyBudget };
  } catch {
    return null;
  }
}

/** Guarda el paso actual y las respuestas ya introducidas (al montar y en cada cambio). */
export function writeOnboardingProgress(
  storage: Pick<Storage, "setItem">,
  progress: OnboardingProgress
): void {
  try {
    storage.setItem(ONBOARDING_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Si no se puede guardar, la recarga volverá al paso 1: molesto pero no rompe nada.
  }
}

/** Borra el progreso al terminar o saltar (para no volver a enseñarlo). */
export function clearOnboardingProgress(storage: Pick<Storage, "removeItem">): void {
  try {
    storage.removeItem(ONBOARDING_PROGRESS_STORAGE_KEY);
  } catch {
    // Si no se puede borrar, shouldShowOnboarding ya devuelve false por
    // «done»/«skipped» o por el plan generado.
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
