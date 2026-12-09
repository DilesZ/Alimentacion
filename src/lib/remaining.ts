// Lo que queda del día [0027-A1].
//
// El anillo y las barras de Inicio mostraban lo CONSUMIDO en grande
// («100%», «2158 / 2150 kcal»): para saber si se puede comer algo más
// había que restar. Las apps de la categoría (MyFitnessPal, Lose It!)
// ponen lo RESTANTE en grande. Este módulo es el cálculo puro de esa
// diferencia (objetivo − consumido, por persona): solo presentación,
// ningún cálculo del plan cambia. El porcentaje consumido y el relleno
// del anillo siguen midiéndose como antes; aquí solo se deriva lo que
// falta (o lo que sobra, si el día va por encima del objetivo).
//
// `remaining` puede ser negativo: el día se pasó del objetivo y la UI lo
// dice tal cual («te pasas por X»), sin color de alarma (A6: un día que
// se pasa es un dato, no un fracaso).
export interface RemainingValue {
  actual: number;
  target: number;
  remaining: number;
  percentage: number;
  over: boolean;
}

export const remainingOf = (actual: number, target: number): RemainingValue => ({
  actual,
  target,
  // Enteros: la UI enseña cifras enteras (como «2.158 / 2.150 kcal»);
  // «7,85 kcal» sería una precisión falsa para un plan estimado.
  remaining: Math.round(target - actual),
  percentage: target === 0 ? 0 : Math.round((actual / target) * 100),
  over: actual > target
});

export interface DayRemaining {
  calories: RemainingValue;
  protein: RemainingValue;
  carbs: RemainingValue;
  fat: RemainingValue;
}

export const dayRemaining = (
  actual: { calories: number; protein: number; carbs: number; fat: number },
  target: { calories: number; protein: number; carbs: number; fat: number }
): DayRemaining => ({
  calories: remainingOf(actual.calories, target.calories),
  protein: remainingOf(actual.protein, target.protein),
  carbs: remainingOf(actual.carbs, target.carbs),
  fat: remainingOf(actual.fat, target.fat)
});
