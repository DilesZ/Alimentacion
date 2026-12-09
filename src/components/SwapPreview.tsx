// Vista previa al cambiar una receta [0030-B2].
//
// Al elegir una candidata se muestra primero la diferencia del día
// (kcal, macros, precio, tiempo) y solo después se confirma con
// «Cambiar por esta» (o se cancela). El cálculo vive en
// src/lib/swapPreview.ts (describeSwap); este componente solo lo
// enseña. Cambiar una receta no borra los demás cambios: el override
// solo toca su hueco.
import { formatDelta, type SwapMealValues, type SwapPreview } from "../lib/swapPreview";
import { formatNumber } from "../lib/nutrition";

interface SwapPreviewProps {
  mealLabel: string;
  current: SwapMealValues;
  candidate: SwapMealValues;
  preview: SwapPreview;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SwapPreviewPanel({ mealLabel, current, candidate, preview, onConfirm, onCancel }: SwapPreviewProps) {
  return (
    <div className="swap-preview" role="group" aria-label={`Vista previa del cambio en ${mealLabel}`}>
      <p>
        <strong>
          El día pasaría de {formatNumber(preview.before.calories)} a {formatNumber(preview.after.calories)} kcal
          ({preview.beforePercentage}% → {preview.afterPercentage}% del objetivo).
        </strong>
      </p>
      <p>
        Cambias «{current.title}» por «{candidate.title}».
      </p>
      {/* Sin «·» entre datos: flex con gap, como en las filas (H11). */}
      <ul className="swap-preview__diff">
        <li>
          <span>kcal</span>
          <span>{formatDelta(preview.delta.calories, "kcal")}</span>
        </li>
        <li>
          <span>Proteína</span>
          <span>{formatDelta(preview.delta.protein, "g")}</span>
        </li>
        <li>
          <span>Hidratos</span>
          <span>{formatDelta(preview.delta.carbs, "g")}</span>
        </li>
        <li>
          <span>Grasas</span>
          <span>{formatDelta(preview.delta.fat, "g")}</span>
        </li>
        <li>
          <span>Tiempo</span>
          <span>{formatDelta(preview.delta.minutes, "min")}</span>
        </li>
        <li>
          <span>Precio por ración</span>
          <span>{formatDelta(preview.delta.costPerServing, "€")}</span>
        </li>
      </ul>
      <div className="toolbar">
        <button className="btn btn--primary" type="button" onClick={onConfirm}>
          Cambiar por esta
        </button>
        <button className="btn btn--ghost" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
