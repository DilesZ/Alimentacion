// Confirmación antes de «Generar nuevo plan» [0027-A4].
//
// El botón era una trampa (H4): regenerar con el formulario cambiado
// borraba en silencio los cambios manuales de receta (el proveedor los
// limpia cuando el input cambia por contenido, [0026-C-a]). La
// confirmación vive en la UI, pero lo que se perdería se calcula aquí,
// en puro, para poder probarlo sin navegador: si el formulario NO
// cambió, no se pierde nada y no se pregunta; si cambió, se pierden los
// cambios manuales; si además el plan nuevo tiene menos días, los días
// libres que caen fuera también se pierden. Los días libres dentro del
// plan nuevo se conservan siempre (el generador los vuelve a aplicar),
// y el anclaje de fechas no se mueve nunca al regenerar.

import { sameGeneratorInput } from "./generator";
import type { OverridesMap } from "./dates";
import type { EatOutDay, GeneratorInput } from "../types";

export interface RegenerateLoss {
  inputChanged: boolean;
  lostOverrides: number;
  lostEatOuts: number;
  lostEatOutDays: number[];
  willLoseAnything: boolean;
}

export const describeRegenerateLoss = (
  nextInput: GeneratorInput,
  currentInput: GeneratorInput,
  overrides: OverridesMap,
  eatOuts: EatOutDay[]
): RegenerateLoss => {
  const inputChanged = !sameGeneratorInput(nextInput, currentInput);
  const lostOverrides = inputChanged ? Object.keys(overrides).length : 0;
  const lostEatOutDays = eatOuts
    .filter((eatOut) => eatOut.day > nextInput.days)
    .map((eatOut) => eatOut.day);
  return {
    inputChanged,
    lostOverrides,
    lostEatOuts: lostEatOutDays.length,
    lostEatOutDays,
    willLoseAnything: lostOverrides > 0 || lostEatOutDays.length > 0
  };
};

export const regenerateConfirmMessage = (loss: RegenerateLoss): string => {
  const parts = ["Vas a generar un plan nuevo con cambios en la configuración."];
  if (loss.lostOverrides > 0) {
    parts.push(
      `Se perderán ${loss.lostOverrides} ${loss.lostOverrides === 1 ? "receta cambiada a mano" : "recetas cambiadas a mano"}.`
    );
  }
  if (loss.lostEatOuts > 0) {
    parts.push(
      `El plan nuevo tiene menos días: ${loss.lostEatOuts === 1 ? "un día de comer fuera queda fuera" : `${loss.lostEatOuts} días de comer fuera quedan fuera`} (día ${loss.lostEatOutDays.join(", ")}).`
    );
  }
  parts.push("Los días de comer fuera dentro del plan nuevo se conservan, y el plan seguirá empezando el mismo día: las fechas no se mueven.");
  parts.push("¿Generar el plan nuevo?");
  return parts.join(" ");
};
