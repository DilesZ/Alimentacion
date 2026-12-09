// Cobertura de nutrientes con contenido real [0027-A7].
//
// La sección de Inicio mostraba solo la media del mes y un texto con
// jerga («tope del 25% de los refuerzos»): la caja quedaba vacía en
// escritorio (H7). Ahora se ven sin desplegar los 3 nutrientes a
// vigilar: los más bajos del mes entre los que el anillo no enseña.
// Las kcal y los macros (proteína, hidratos, grasas) ya están en el
// anillo y sus barras, así que aquí no se repiten: lo que se vigila son
// la fibra y los micronutrientes. El detalle por nutriente sigue
// colapsado debajo, como antes.

import { nutrientLabels, nutrientUnits } from "./nutrition";
import type { NutrientKey, NutrientProgress } from "../types";

// Ya visibles en el anillo y las barras del día: no se repiten aquí.
const SHOWN_IN_RING: readonly NutrientKey[] = ["calories", "protein", "carbs", "fat"];

export interface WatchedNutrient {
  nutrient: NutrientKey;
  label: string;
  unit: string;
  actual: number;
  target: number;
  percentage: number;
}

export const watchNutrients = (progress: NutrientProgress[], count = 3): WatchedNutrient[] =>
  progress
    .filter((item) => !SHOWN_IN_RING.includes(item.nutrient))
    .sort((left, right) => left.percentage - right.percentage)
    .slice(0, count)
    .map((item) => ({
      nutrient: item.nutrient,
      label: nutrientLabels[item.nutrient],
      unit: nutrientUnits[item.nutrient],
      actual: item.actual,
      target: item.target,
      percentage: Math.round(item.percentage)
    }));
