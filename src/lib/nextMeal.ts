// «Qué toca ahora» [0027-A2].
//
// La siguiente comida por hora del día, para destacarla dentro de las
// filas compactas de Inicio (no volviendo a tarjetas grandes). La hora
// es la del navegador: no hay registro de lo que se come, solo un plan
// ya hecho, así que «ahora» es la primera ventana que aún no ha
// terminado. Después de la cena (23:00) no queda ninguna: el día ha
// terminado y la UI lo dice, sin inventar la siguiente.
//
// La marca de «hecha» por comida es solo estado local: qué huecos del
// día ya se han hecho, guardado por FECHA (no por número de día, para
// que no se arrastre a otro día si el plan se mueve). No cambia el plan,
// ni los totales, ni la lista de la compra: solo marca la fila.

import type { MealType } from "../types";

export const DONE_MEALS_STORAGE_KEY = "alimentacion:meals-done-v1";

// Ventanas horarias de cada hueco (hora local, en horas decimales).
// Desayuno 7:00–10:30, media mañana 10:30–13:00, comida 13:00–16:00,
// merienda 17:00–19:30, cena 20:00–23:00. Entre ventanas, «ahora» es
// la siguiente. [0036] La media mañana se añade al activar el hueco en
// el generador: sin ella, a las 11:00 «tocaba» la comida aunque la
// media mañana aún no hubiera pasado.
export const MEAL_WINDOWS: { mealType: MealType; startHour: number; endHour: number }[] = [
  { mealType: "desayuno", startHour: 7, endHour: 10.5 },
  { mealType: "media_manana", startHour: 10.5, endHour: 13 },
  { mealType: "comida", startHour: 13, endHour: 16 },
  { mealType: "merienda", startHour: 17, endHour: 19.5 },
  { mealType: "cena", startHour: 20, endHour: 23 }
];

export const currentOrNextMeal = (now: Date): MealType | null => {
  const hour = now.getHours() + now.getMinutes() / 60;
  for (const window of MEAL_WINDOWS) {
    if (hour < window.endHour) return window.mealType;
  }
  return null;
};

// Marcas de «hecha»: fecha ISO del día -> huecos hechos ese día.
export type DoneMealsMap = Record<string, MealType[]>;

export const isMealDone = (map: DoneMealsMap, dateISO: string, mealType: MealType): boolean =>
  (map[dateISO] ?? []).includes(mealType);

export const toggleDoneMeal = (map: DoneMealsMap, dateISO: string, mealType: MealType): DoneMealsMap => {
  const current = map[dateISO] ?? [];
  const next = current.includes(mealType)
    ? current.filter((meal) => meal !== mealType)
    : [...current, mealType];
  const copy = { ...map };
  if (next.length === 0) {
    delete copy[dateISO];
  } else {
    copy[dateISO] = next;
  }
  return copy;
};
