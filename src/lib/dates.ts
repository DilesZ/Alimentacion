// Fechas reales del plan [0026-C-a].
//
// El plan es un ciclo de N días (30 o 31) que empieza en una fecha real:
// el día 1 es la fecha de anclaje (`startDate`, ISO `YYYY-MM-DD` en hora
// local) y el día N es `startDate + (N-1)` días. Todo lo demás (días
// libres, cambios manuales, compra) sigue claveado por número de día;
// las fechas solo se derivan del anclaje, así que el generador de menús
// no se toca: las recetas y kcal por día son exactamente las mismas.
//
// Reglas del anclaje (ver docs/tecnica.md, sección «Fechas reales»):
// - La primera vez que se abre la app (o si no hay anclaje guardado, como
//   en los planes creados antes de C-a) el anclaje es hoy y se guarda.
// - Regenerar el plan NO mueve el anclaje nunca: ni con el formulario sin
//   cambios (que tampoco borra ya los cambios manuales) ni con cambios.
// - El anclaje solo se mueve con la acción explícita «Empezar el plan
//   hoy», que el usuario acepta en un diálogo. Al moverlo, los días libres
//   y los cambios manuales se reasignan POR FECHA (ver
//   remapEatOutsByDate / remapOverridesByDate): lo que cae dentro del
//   nuevo ciclo se conserva en su fecha, lo que queda fuera se descarta
//   y se le dice al usuario cuántos se conservaron y cuántos se perdieron.
// - Si hoy ya pasó del último día del ciclo, el plan está terminado:
//   todayDayNumber devuelve null y la UI ofrece empezar un plan nuevo hoy.
//
// Todas las funciones son puras (sin `Date` implícito salvo el parámetro
// por defecto de todayISODate) para poder probarlas sin navegador ni
// reloj. Las fechas ISO se interpretan siempre en hora local, nunca UTC:
// `new Date(y, m-1, d)` evita el desplazamiento de un día que daría
// `new Date("2026-12-08")` en zonas UTC+X.

import type { EatOutDay } from "../types";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** ¿Es una fecha ISO válida (`YYYY-MM-DD` con día real del calendario)? */
export function isValidISODate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function parseISODate(iso: string): Date {
  const match = ISO_DATE_RE.exec(iso);
  if (!match) throw new Error(`Fecha no válida: ${iso}`);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Hoy en ISO, en hora local del navegador. */
export function todayISODate(now: Date = new Date()): string {
  return formatISODate(now);
}

/** Fecha ISO N días después (N puede ser negativo) de una fecha ISO. */
export function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return formatISODate(date);
}

/** Fecha ISO del día N del plan (1 = día del anclaje). */
export function dateISOForDay(anchorISO: string, day: number): string {
  return addDaysISO(anchorISO, day - 1);
}

/**
 * Número de día del plan (1..) al que corresponde una fecha ISO, o null
 * si la fecha es anterior al anclaje. No se limita por arriba: que el día
 * pase del final del ciclo lo decide todayDayNumber.
 */
export function dayNumberForDate(anchorISO: string, dateISO: string): number | null {
  if (!isValidISODate(anchorISO) || !isValidISODate(dateISO)) return null;
  const anchor = parseISODate(anchorISO);
  const date = parseISODate(dateISO);
  const diffDays = Math.round((date.getTime() - anchor.getTime()) / 86400000);
  return diffDays < 0 ? null : diffDays + 1;
}

/**
 * Día de hoy dentro del plan (1..days) o null si hoy está fuera del ciclo
 * (antes del anclaje, p. ej. por un cambio de reloj, o después del último
 * día: el plan terminó).
 */
export function todayDayNumber(anchorISO: string, days: number, todayISO: string): number | null {
  const day = dayNumberForDate(anchorISO, todayISO);
  if (day === null || day > days) return null;
  return day;
}

/** Fecha de fin del ciclo (último día del plan) en ISO. */
export function planEndISODate(anchorISO: string, days: number): string {
  return dateISOForDay(anchorISO, days);
}

/**
 * El anclaje se guarda con JSON.stringify (ver usePersistentState y
 * backup.ts: la clave contiene `"2026-12-08"`, CON comillas), pero
 * resolveAnchor recibía el valor crudo de localStorage y lo pasaba tal
 * cual a isValidISODate, cuya regex `^YYYY-MM-DD$` rechaza las
 * comillas: todo anclaje guardado se consideraba inválido y se
 * reescribía a hoy en cada carga [0044-L1]. Se desenvuelve el JSON
 * antes de validar; un valor sin comillas (legado) sigue valiendo.
 */
function unwrapStoredISODate(stored: string | null | undefined): string | null {
  if (!stored) return null;
  if (stored.length >= 2 && stored.startsWith('"') && stored.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(stored);
      return typeof parsed === "string" ? parsed : null;
    } catch {
      return null;
    }
  }
  return stored;
}

/**
 * Anclaje efectivo al arrancar: el guardado si es válido y no es futuro;
 * si no hay, es inválido o es futuro (reloj cambiado), hoy. Un anclaje
 * futuro no puede ser «el día 1» de un plan ya empezado.
 */
export function resolveAnchor(stored: string | null | undefined, todayISO: string): string {
  const value = unwrapStoredISODate(stored);
  if (value && isValidISODate(value) && value <= todayISO) return value;
  return todayISO;
}

// Intl en es-ES da "mar, 8 dic" y "martes, 8 de diciembre de 2026": la
// coma del formato corto se quita para que la tira de días lea "mar 8 dic".
const shortFormatter = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" });
const longFormatter = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const monthShortFormatter = new Intl.DateTimeFormat("es-ES", { month: "short" });

/** «mar 8 dic» — para la tira de días y los chips de semana. */
export function formatShortDate(iso: string): string {
  return shortFormatter.format(parseISODate(iso)).replace(",", "").replace(/\s+/g, " ").trim();
}

/** «martes, 8 de diciembre de 2026» — para el detalle del día y el hero. */
export function formatLongDate(iso: string): string {
  return longFormatter.format(parseISODate(iso));
}

/**
 * Rango de una semana en corto: «8–14 dic» si cae en el mismo mes,
 * «28 dic–3 ene» si cruza de mes. Los días son 1.. del plan.
 */
export function formatWeekRange(anchorISO: string, startDay: number, endDay: number): string {
  const startISO = dateISOForDay(anchorISO, startDay);
  const endISO = dateISOForDay(anchorISO, endDay);
  const start = parseISODate(startISO);
  const end = parseISODate(endISO);
  const startMonth = monthShortFormatter.format(start).replace(".", "");
  const endMonth = monthShortFormatter.format(end).replace(".", "");
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()}–${end.getDate()} ${endMonth}`;
  }
  return `${start.getDate()} ${startMonth}–${end.getDate()} ${endMonth}`;
}

export interface RemapResult<T> {
  kept: T[];
  dropped: T[];
}

/**
 * Reasigna los días libres POR FECHA al mover el anclaje: un día libre
 * del día D era la fecha `dateISOForDay(oldAnchor, D)`; en el nuevo ciclo
 * cae en el día que esa misma fecha ocupa, y se descarta si queda fuera
 * del ciclo (antes del nuevo anclaje o después del último día).
 */
export function remapEatOutsByDate(
  eatOuts: EatOutDay[],
  oldAnchorISO: string,
  newAnchorISO: string,
  days: number
): RemapResult<EatOutDay> {
  const kept: EatOutDay[] = [];
  const dropped: EatOutDay[] = [];
  for (const eatOut of eatOuts) {
    const dateISO = dateISOForDay(oldAnchorISO, eatOut.day);
    const newDay = dayNumberForDate(newAnchorISO, dateISO);
    if (newDay !== null && newDay >= 1 && newDay <= days) {
      kept.push({ ...eatOut, day: newDay });
    } else {
      dropped.push(eatOut);
    }
  }
  kept.sort((a, b) => a.day - b.day);
  return { kept, dropped };
}

export type OverridesMap = Record<string, string>;

/**
 * Igual que remapEatOutsByDate para los cambios manuales («día:comida»
 * -> id de receta): la fecha de cada cambio se conserva, el número de día
 * se recalcula en el nuevo ciclo; fuera de rango, se descarta.
 */
export function remapOverridesByDate(
  overrides: OverridesMap,
  oldAnchorISO: string,
  newAnchorISO: string,
  days: number
): { kept: OverridesMap; dropped: OverridesMap } {
  const kept: OverridesMap = {};
  const dropped: OverridesMap = {};
  for (const [key, recipeId] of Object.entries(overrides)) {
    const [dayPart, mealType] = key.split(":");
    const day = Number(dayPart);
    if (!mealType || !Number.isInteger(day) || day < 1) {
      dropped[key] = recipeId;
      continue;
    }
    const dateISO = dateISOForDay(oldAnchorISO, day);
    const newDay = dayNumberForDate(newAnchorISO, dateISO);
    if (newDay !== null && newDay >= 1 && newDay <= days) {
      kept[`${newDay}:${mealType}`] = recipeId;
    } else {
      dropped[key] = recipeId;
    }
  }
  return { kept, dropped };
}

export interface ReanchorPreview {
  keptEatOuts: number;
  droppedEatOuts: number;
  keptOverrides: number;
  droppedOverrides: number;
}

/**
 * Vista previa de «Empezar el plan hoy» sin aplicar nada: lo que tiene
 * fecha de hoy en adelante se conserva en su fecha; lo anterior a hoy se
 * pierde (queda fuera del nuevo ciclo, que empieza hoy y dura los mismos
 * días que el actual, así que todo lo de hoy en adelante cabe en él).
 */
export function previewReanchor(
  eatOuts: EatOutDay[],
  overrides: OverridesMap,
  oldAnchorISO: string,
  todayISO: string
): ReanchorPreview {
  const preview: ReanchorPreview = { keptEatOuts: 0, droppedEatOuts: 0, keptOverrides: 0, droppedOverrides: 0 };
  for (const eatOut of eatOuts) {
    if (dateISOForDay(oldAnchorISO, eatOut.day) >= todayISO) {
      preview.keptEatOuts += 1;
    } else {
      preview.droppedEatOuts += 1;
    }
  }
  for (const key of Object.keys(overrides)) {
    const day = Number(key.split(":")[0]);
    if (Number.isInteger(day) && day >= 1 && dateISOForDay(oldAnchorISO, day) >= todayISO) {
      preview.keptOverrides += 1;
    } else {
      preview.droppedOverrides += 1;
    }
  }
  return preview;
}

/**
 * Texto del diálogo de confirmación al mover el anclaje a hoy: dice
 * cuántos días libres y cambios manuales se conservan (en su fecha) y
 * cuántos se pierden por quedar fuera del nuevo ciclo.
 */
export function reanchorConfirmMessage(
  keptEatOuts: number,
  droppedEatOuts: number,
  keptOverrides: number,
  droppedOverrides: number
): string {
  const parts = ["El plan empezará hoy: el día 1 será hoy y las fechas de los días se mueven con él."];
  if (keptEatOuts > 0 || droppedEatOuts > 0) {
    parts.push(
      `Días de comer fuera: se conservan ${keptEatOuts} en su fecha y se pierden ${droppedEatOuts} por quedar fuera del nuevo ciclo.`
    );
  }
  if (keptOverrides > 0 || droppedOverrides > 0) {
    parts.push(
      `Recetas cambiadas a mano: se conservan ${keptOverrides} en su fecha y se pierden ${droppedOverrides} por quedar fuera del nuevo ciclo.`
    );
  }
  if (keptEatOuts === 0 && droppedEatOuts === 0 && keptOverrides === 0 && droppedOverrides === 0) {
    parts.push("No hay días libres ni cambios manuales que mover.");
  }
  parts.push("¿Empezar el plan hoy?");
  return parts.join(" ");
}
