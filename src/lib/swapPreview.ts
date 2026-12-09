// Vista previa al cambiar una receta [0030-B2] (nivel B, propuesta
// [0026] B2, hallazgo H8).
//
// «Cambiar» era a ciegas: la candidata enseñaba sus kcal, pero no el
// total del día resultante, así que elegir era irreversible salvo
// «Volver a la original». Ahora, al elegir una candidata se muestra
// primero la diferencia (kcal, macros, precio, tiempo) y solo después
// se confirma con «Cambiar por esta» (o se cancela). Cambiar una receta
// no borra los demás cambios: el override solo toca su hueco (ver
// chooseRecipe en HomePage/CalendarPage).
//
// Este módulo es el cálculo puro de esa diferencia: el día antes y
// después del cambio, por persona (así coinciden las cifras que ya
// enseña Inicio: el anillo, las filas y la vista previa hablan de lo
// mismo). El precio es por ración (candidate.budget.costPerServing) y
// el tiempo son los minutos de preparación. Solo presentación: ningún
// cálculo del plan cambia.
export interface SwapMealValues {
  title: string;
  caloriesPerPerson: number;
  proteinPerPerson: number;
  carbsPerPerson: number;
  fatPerPerson: number;
  minutes: number;
  costPerServing: number;
}

export interface DayTotalsPerPerson {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SwapDelta {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  minutes: number;
  costPerServing: number;
}

export interface SwapPreview {
  before: DayTotalsPerPerson;
  after: DayTotalsPerPerson;
  delta: SwapDelta;
  // Porcentaje del objetivo diario de kcal, antes y después.
  beforePercentage: number;
  afterPercentage: number;
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

/** Diferencia del día si se cambia la comida actual por la candidata. */
export function describeSwap(
  dayBefore: DayTotalsPerPerson,
  current: SwapMealValues,
  candidate: SwapMealValues,
  dayTargetCalories: number
): SwapPreview {
  const after: DayTotalsPerPerson = {
    calories: round1(dayBefore.calories - current.caloriesPerPerson + candidate.caloriesPerPerson),
    protein: round1(dayBefore.protein - current.proteinPerPerson + candidate.proteinPerPerson),
    carbs: round1(dayBefore.carbs - current.carbsPerPerson + candidate.carbsPerPerson),
    fat: round1(dayBefore.fat - current.fatPerPerson + candidate.fatPerPerson)
  };
  const delta: SwapDelta = {
    calories: round1(after.calories - dayBefore.calories),
    protein: round1(after.protein - dayBefore.protein),
    carbs: round1(after.carbs - dayBefore.carbs),
    fat: round1(after.fat - dayBefore.fat),
    minutes: candidate.minutes - current.minutes,
    costPerServing: round1(candidate.costPerServing - current.costPerServing)
  };
  const percentageOf = (kcal: number): number =>
    dayTargetCalories > 0 ? Math.round((kcal / dayTargetCalories) * 100) : 0;
  return {
    before: dayBefore,
    after,
    delta,
    beforePercentage: percentageOf(dayBefore.calories),
    afterPercentage: percentageOf(after.calories)
  };
}

/** Texto corto de un delta con signo («+12 kcal», «-3 g», «igual»). */
export function formatDelta(value: number, unit: string): string {
  const rounded = round1(value);
  if (rounded === 0) return `igual (${unit})`;
  const sign = rounded > 0 ? "+" : "-";
  return `${sign}${Math.abs(rounded)} ${unit}`;
}
