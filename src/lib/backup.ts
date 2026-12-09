// Copia de seguridad [0026-C-e] (nivel C, pieza C-e de la propuesta [0026]).
//
// Versión gratuita de C-e: exportar e importar una copia de seguridad de
// todos los datos que hoy viven solo en localStorage (configuración del
// plan, anclaje de fechas, cambios manuales de receta, días libres
// «Comer fuera», carrito y semanas elegidas), como archivo JSON
// descargable y como texto copiable. Sin backend, sin cuentas, sin
// servicios externos, sin costes: las cuentas y la sincronización entre
// dispositivos quedan FUERA a propósito (exigen backend y rompen la regla
// de cero costes); la copia de seguridad es la alternativa gratuita.
//
// Diseño:
// - Todo lo que se guarda es JSON plano con versión de formato
//   (`formatVersion: 1`): un archivo de otra app, de una versión más
//   nueva o corrupto se rechaza con un error claro, nunca se aplica a
//   medias. Lo que no se reconoce (recetas o alimentos que ya no existen,
//   días fuera de rango) se descarta y se cuenta en el resumen, para que
//   la importación nunca rompa el plan por un dato viejo.
// - La importación es atómica: primero se valida TODO el archivo y solo
//   si es válido se escribe; nada se sobrescribe sin confirmación del
//   usuario (la UI muestra el resumen antes de aplicar).
// - La restauración se hace escribiendo las 7 claves en localStorage y
//   recargando la página: así TODAS las vistas (incluidas las que guardan
//   su estado en su propio componente, como el carrito) re-lean el estado
//   restaurado por el mismo camino que una apertura normal. La
//   configuración del plan también se guarda
//   (`alimentacion:plan-input-v1`): antes no sobrevivía a la recarga
//   (el proveedor siempre arrancaba con los valores por defecto), así que
//   sin esa clave la restauración no sería exacta ni duradera.
// - Este módulo es puro salvo las funciones de almacenamiento y de
//   descarga/portapapeles, que van al final y se prueban con un
//   almacenamiento falso. No importa PlannerProvider (lo importa él).

import { foodMap, recipes } from "../data/catalog";
import { formatLongDate, isValidISODate, type OverridesMap } from "./dates";
import { sanitizeEatOuts } from "./generator";
import {
  EAT_OUT_STORAGE_KEY,
  LIFESTYLE_MODES,
  type EatOutDay,
  type GeneratorInput,
  type LifestyleMode
} from "../types";

// Identidad del formato: una copia solo es válida si dice ser de esta app
// y lleva la versión que esta app sabe leer.
export const BACKUP_APP_ID = "alimentacion-saludable-paiporta";
export const BACKUP_FORMAT_VERSION = 1;

// Claves de localStorage que forman el estado del usuario. Son la única
// fuente de verdad de estos nombres: PlannerProvider y las páginas las
// importan de aquí (antes dos de ellas vivían en PlannerProvider).
export const PLAN_INPUT_STORAGE_KEY = "alimentacion:plan-input-v1";
export const PLAN_START_STORAGE_KEY = "alimentacion:plan-start-v1";
export const OVERRIDES_STORAGE_KEY = "alimentacion:calendar-overrides-v1";
export const CART_STORAGE_KEY = "alimentacion:cart-v1";
export const CALENDAR_WEEK_STORAGE_KEY = "alimentacion:calendar-week-v1";
export const SHOPPING_WEEK_STORAGE_KEY = "alimentacion:shopping-week-v1";
// Aviso de «copia restaurada» tras la recarga: vive en sessionStorage
// (una sola vez, no es estado del usuario).
export const RESTORED_NOTICE_SESSION_KEY = "alimentacion:backup-restored-v1";

// Preferencias de cocina conocidas (misma lista que
// `preferenceOptions` en PlannerProvider: si se añade una, hay que
// añadirla aquí también).
const PREFERENCE_OPTIONS = ["mediterranea", "alto en proteina", "rapido", "vegetal"] as const;
const LIFESTYLE_MODES_LIST = ["pasivo", "poco_activo", "activo", "muy_activo"] as const;

// Entrada por defecto del generador: espejo de `initialInput` en
// PlannerProvider (mismo contenido: 1 persona, 30 días, 250 €, Pasivo,
// mediterránea/rápido, sin restricciones). Se usa como base cuando una
// copia trae la configuración incompleta o inválida.
export const DEFAULT_BACKUP_INPUT: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: { vegetarian: false, vegan: false, glutenFree: false, allergies: [] },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
};

export type CartState = Record<string, number>;

export interface BackupData {
  input: GeneratorInput;
  startDate: string; // ISO YYYY-MM-DD, día 1 del plan
  eatOuts: EatOutDay[];
  overrides: OverridesMap; // «día:tipoComida» -> id de receta
  cart: CartState; // id de alimento -> envases
  calendarWeek: number; // semana visible en Calendario (0..4)
  shoppingWeek: number; // semana visible en Compras (1..5)
}

export interface AppBackup {
  app: string;
  formatVersion: number;
  exportedAt: string; // ISO con hora
  data: BackupData;
}

export interface DroppedCounts {
  eatOuts: number; // días libres descartados (fuera de rango o preset desconocido)
  overrides: number; // cambios manuales descartados (hueco o receta desconocidos)
  cart: number; // productos del carrito descartados (alimento desconocido o cantidad inválida)
}

const emptyDropped = (): DroppedCounts => ({ eatOuts: 0, overrides: 0, cart: 0 });

// ---------------------------------------------------------------------------
// Saneado (tolerante: lo inválido se recorta o se descarta, nunca se rompe)
// ---------------------------------------------------------------------------

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const intInRange = (value: unknown, min: number, max: number, fallback: number): number => {
  const parsed = typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : NaN;
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
};

/** Sanea una configuración del generador: lo inválido vuelve al valor por defecto. */
export function sanitizeGeneratorInput(raw: unknown, fallback: GeneratorInput = DEFAULT_BACKUP_INPUT): GeneratorInput {
  if (!isRecord(raw)) return { ...fallback, restrictions: { ...fallback.restrictions } };
  const restrictions = isRecord(raw.restrictions) ? raw.restrictions : {};
  const allergies = Array.isArray(restrictions.allergies)
    ? [...new Set(restrictions.allergies.filter((a): a is string => typeof a === "string").map((a) => a.trim()).filter(Boolean))].slice(0, 20)
    : [...fallback.restrictions.allergies];
  const preferences = Array.isArray(raw.preferences)
    ? [...new Set(raw.preferences.filter((p): p is string => typeof p === "string" && (PREFERENCE_OPTIONS as readonly string[]).includes(p)))]
    : [...fallback.preferences];
  const lifestyle: LifestyleMode = typeof raw.lifestyle === "string" && (LIFESTYLE_MODES_LIST as readonly string[]).includes(raw.lifestyle)
    ? (raw.lifestyle as LifestyleMode)
    : fallback.lifestyle;
  const monthlyBudget =
    typeof raw.monthlyBudget === "number" && Number.isFinite(raw.monthlyBudget) && raw.monthlyBudget >= 0
      ? Math.min(10000, Math.round(raw.monthlyBudget * 100) / 100)
      : fallback.monthlyBudget;
  // Los planes son de 30 o 31 días (ver GeneratorInput): cualquier otro
  // valor se acerca al más cercano, y si no es un número, al de reserva.
  const daysRaw = typeof raw.days === "number" && Number.isFinite(raw.days) ? Math.floor(raw.days) : NaN;
  const days: 30 | 31 = Number.isNaN(daysRaw) ? fallback.days : daysRaw >= 31 ? 31 : 30;
  return {
    people: intInRange(raw.people, 1, 12, fallback.people),
    days,
    monthlyBudget,
    restrictions: {
      vegetarian: restrictions.vegetarian === true,
      vegan: restrictions.vegan === true,
      glutenFree: restrictions.glutenFree === true,
      allergies
    },
    preferences: preferences.length > 0 ? preferences : [...fallback.preferences],
    lifestyle
  };
}

const OVERRIDE_KEY_RE = /^(\d+):(desayuno|media_manana|comida|merienda|cena)$/;

/** Sanea los cambios manuales: solo huecos válidos con recetas que existen. */
export function sanitizeOverrides(
  raw: unknown,
  days: number,
  validRecipeIds: ReadonlySet<string> = new Set(recipes.map((recipe) => recipe.id))
): { overrides: OverridesMap; dropped: number } {
  const overrides: OverridesMap = {};
  let dropped = 0;
  if (!isRecord(raw)) return { overrides, dropped: 0 };
  for (const [key, value] of Object.entries(raw)) {
    const match = OVERRIDE_KEY_RE.exec(key);
    const day = match ? Number(match[1]) : 0;
    if (!match || day < 1 || day > days || typeof value !== "string" || !validRecipeIds.has(value)) {
      dropped += 1;
      continue;
    }
    overrides[key] = value;
  }
  return { overrides, dropped };
}

/** Sanea el carrito: solo alimentos que existen, con envases enteros > 0. */
export function sanitizeCart(
  raw: unknown,
  validFoodIds: ReadonlySet<string> = new Set(Object.keys(foodMap))
): { cart: CartState; dropped: number } {
  const cart: CartState = {};
  let dropped = 0;
  if (!isRecord(raw)) return { cart, dropped: 0 };
  for (const [foodId, value] of Object.entries(raw)) {
    const packs = typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : NaN;
    if (!validFoodIds.has(foodId) || Number.isNaN(packs) || packs < 0) {
      dropped += 1;
      continue;
    }
    if (packs > 0) cart[foodId] = packs;
  }
  return { cart, dropped };
}

// ---------------------------------------------------------------------------
// Construcción y resumen
// ---------------------------------------------------------------------------

/** Construye una copia a partir del estado actual (sin leer localStorage). */
export function buildBackup(data: BackupData, exportedAt: Date = new Date()): AppBackup {
  return {
    app: BACKUP_APP_ID,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: exportedAt.toISOString(),
    data: {
      input: sanitizeGeneratorInput(data.input),
      startDate: data.startDate,
      eatOuts: sanitizeEatOuts(data.eatOuts, data.input.days),
      overrides: sanitizeOverrides(data.overrides, data.input.days).overrides,
      cart: sanitizeCart(data.cart).cart,
      calendarWeek: intInRange(data.calendarWeek, 0, 4, 0),
      shoppingWeek: intInRange(data.shoppingWeek, 1, 5, 1)
    }
  };
}

export function serializeBackup(backup: AppBackup): string {
  return JSON.stringify(backup, null, 2);
}

export function backupFileName(exportedAt: Date = new Date()): string {
  const stamp = exportedAt.toISOString().slice(0, 10);
  return `alimentacion-copia-seguridad-${stamp}.json`;
}

/** Resumen legible de una copia, para mostrarlo antes de restaurar. */
export function summarizeBackup(backup: AppBackup, dropped: DroppedCounts = emptyDropped()): string[] {
  const { input, startDate, eatOuts, overrides, cart } = backup.data;
  const cartProducts = Object.keys(cart).length;
  const cartPacks = Object.values(cart).reduce((sum, packs) => sum + packs, 0);
  const lines = [
    `${input.people} ${input.people === 1 ? "persona" : "personas"} · ${input.days} días · ${input.monthlyBudget} € por persona y mes`,
    `Modo de vida: ${LIFESTYLE_MODES[input.lifestyle].label}`,
    `Plan del ${formatLongDate(startDate)}`,
    `${eatOuts.length === 0 ? "Sin días de comer fuera" : `${eatOuts.length} ${eatOuts.length === 1 ? "día" : "días"} de comer fuera`}`,
    `${Object.keys(overrides).length === 0 ? "Sin recetas cambiadas a mano" : `${Object.keys(overrides).length} ${Object.keys(overrides).length === 1 ? "receta cambiada" : "recetas cambiadas"} a mano`}`,
    cartProducts === 0 ? "Carrito vacío" : `Carrito: ${cartProducts} ${cartProducts === 1 ? "producto" : "productos"} (${cartPacks} ${cartPacks === 1 ? "envase" : "envases"})`
  ];
  if (dropped.eatOuts > 0) lines.push(`Aviso: se descartaron ${dropped.eatOuts} ${dropped.eatOuts === 1 ? "día libre" : "días libres"} no válidos.`);
  if (dropped.overrides > 0) lines.push(`Aviso: se descartaron ${dropped.overrides} ${dropped.overrides === 1 ? "cambio manual" : "cambios manuales"} de recetas que ya no existen.`);
  if (dropped.cart > 0) lines.push(`Aviso: se descartaron ${dropped.cart} ${dropped.cart === 1 ? "producto" : "productos"} del carrito que ya no existen.`);
  return lines;
}

// ---------------------------------------------------------------------------
// Lectura y validación de un archivo (nunca se aplica nada sin validar todo)
// ---------------------------------------------------------------------------

export type ParseBackupResult =
  | { ok: true; backup: AppBackup; dropped: DroppedCounts }
  | { ok: false; error: string };

/** Valida el texto de un archivo y devuelve la copia saneada o un error claro. */
export function parseBackup(text: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: "El archivo no es un JSON válido. Revisa que sea una copia exportada desde esta app." };
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: "El archivo no contiene una copia válida (tiene que ser un objeto JSON)." };
  }
  if (parsed.app !== BACKUP_APP_ID) {
    return { ok: false, error: "Este archivo no es una copia de seguridad de Alimentación." };
  }
  if (typeof parsed.formatVersion !== "number") {
    return { ok: false, error: "La copia no indica su versión de formato." };
  }
  if (parsed.formatVersion > BACKUP_FORMAT_VERSION) {
    return {
      ok: false,
      error: `La copia es de la versión ${parsed.formatVersion}, más nueva que la de esta app (${BACKUP_FORMAT_VERSION}). Actualiza la app e inténtalo de nuevo.`
    };
  }
  if (parsed.formatVersion < BACKUP_FORMAT_VERSION) {
    return { ok: false, error: `La copia es de la versión ${parsed.formatVersion}, que esta app ya no sabe leer.` };
  }
  if (!isRecord(parsed.data)) {
    return { ok: false, error: "La copia no trae datos (falta el apartado «data»)." };
  }
  const data = parsed.data;
  if (typeof data.startDate !== "string" || !isValidISODate(data.startDate)) {
    return { ok: false, error: "La copia trae una fecha de inicio del plan no válida." };
  }
  const dropped = emptyDropped();
  const input = sanitizeGeneratorInput(data.input);
  const eatOutsRaw = Array.isArray(data.eatOuts) ? data.eatOuts : [];
  const eatOuts = sanitizeEatOuts(eatOutsRaw, input.days);
  dropped.eatOuts = eatOutsRaw.length - eatOuts.length;
  const { overrides, dropped: droppedOverrides } = sanitizeOverrides(data.overrides, input.days);
  dropped.overrides = droppedOverrides;
  const { cart, dropped: droppedCart } = sanitizeCart(data.cart);
  dropped.cart = droppedCart;
  return {
    ok: true,
    backup: {
      app: BACKUP_APP_ID,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "",
      data: {
        input,
        startDate: data.startDate,
        eatOuts,
        overrides,
        cart,
        calendarWeek: intInRange(data.calendarWeek, 0, 4, 0),
        shoppingWeek: intInRange(data.shoppingWeek, 1, 5, 1)
      }
    },
    dropped
  };
}

// ---------------------------------------------------------------------------
// Almacenamiento (con el almacenamiento inyectable para poder probarlo)
// ---------------------------------------------------------------------------

export type BackupStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function defaultBackupStorage(): BackupStorage {
  if (typeof window === "undefined" || !window.localStorage) {
    throw new Error("El almacenamiento local no está disponible en este navegador.");
  }
  return window.localStorage;
}

/** Lee del almacenamiento lo que no vive en el proveedor (carrito y semanas). */
export function readStoredExtras(storage: BackupStorage): {
  cart: CartState;
  calendarWeek: number;
  shoppingWeek: number;
} {
  let cart: CartState = {};
  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    cart = raw ? sanitizeCart(JSON.parse(raw) as unknown).cart : {};
  } catch {
    cart = {};
  }
  const readWeek = (key: string, min: number, max: number, fallback: number): number => {
    try {
      const raw = storage.getItem(key);
      return raw === null ? fallback : intInRange(JSON.parse(raw) as unknown, min, max, fallback);
    } catch {
      return fallback;
    }
  };
  return {
    cart,
    calendarWeek: readWeek(CALENDAR_WEEK_STORAGE_KEY, 0, 4, 0),
    shoppingWeek: readWeek(SHOPPING_WEEK_STORAGE_KEY, 1, 5, 1)
  };
}

/**
 * Escribe una copia validada en localStorage (las 7 claves). Es la única
 * escritura de la importación: la página se recarga después para que
 * todas las vistas re-lean el estado restaurado por el camino normal.
 */
export function writeBackupToStorage(backup: AppBackup, storage: BackupStorage = defaultBackupStorage()): void {
  const { data } = backup;
  storage.setItem(PLAN_INPUT_STORAGE_KEY, JSON.stringify(data.input));
  storage.setItem(EAT_OUT_STORAGE_KEY, JSON.stringify(data.eatOuts));
  storage.setItem(PLAN_START_STORAGE_KEY, JSON.stringify(data.startDate));
  storage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(data.overrides));
  storage.setItem(CART_STORAGE_KEY, JSON.stringify(data.cart));
  storage.setItem(CALENDAR_WEEK_STORAGE_KEY, JSON.stringify(data.calendarWeek));
  storage.setItem(SHOPPING_WEEK_STORAGE_KEY, JSON.stringify(data.shoppingWeek));
}

// ---------------------------------------------------------------------------
// Descarga, portapapeles y aviso tras la restauración (mejor esfuerzo)
// ---------------------------------------------------------------------------

export function downloadBackupText(text: string, fileName: string): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new Error("La descarga no está disponible aquí.");
  }
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyBackupText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Cae al método clásico de abajo.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

type SessionStorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultSessionStorage(): SessionStorageLike | null {
  try {
    return typeof window !== "undefined" && window.sessionStorage ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Guarda el aviso de restauración para mostrarlo tras la recarga (una sola vez). */
export function writeRestoredNotice(lines: string[], session: SessionStorageLike | null = defaultSessionStorage()): void {
  try {
    session?.setItem(RESTORED_NOTICE_SESSION_KEY, JSON.stringify(lines));
  } catch {
    // El aviso es un extra: si no se puede guardar, la restauración sigue hecha.
  }
}

/** Lee y borra el aviso de restauración (null si no hay ninguno). */
export function readRestoredNotice(session: SessionStorageLike | null = defaultSessionStorage()): string[] | null {
  try {
    const raw = session?.getItem(RESTORED_NOTICE_SESSION_KEY) ?? null;
    if (raw === null) return null;
    session?.removeItem(RESTORED_NOTICE_SESSION_KEY);
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((line): line is string => typeof line === "string") ? parsed : null;
  } catch {
    return null;
  }
}
