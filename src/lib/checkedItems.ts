// Tachado de «comprado» en Compras [0030-B4] (nivel B, propuesta
// [0026] B5, hallazgo S3).
//
// El carrito es cantidad de envases (0, 1, 2…), no un check de «ya lo
// tengo / ya lo compré»: en el súper no se podía tachar lo comprado sin
// quitarlo del carrito. El tachado es independiente del carrito y de
// los totales: marcar un producto como comprado no cambia ni el total
// mensual, ni el semanal, ni el carrito. Es solo una marca por producto
// (foodId), persistente en localStorage con su propia clave.
//
// El tachado NO entra en la copia de seguridad de C-e (formato v1): el
// formato no se amplía en esta pieza para no romper las copias que ya
// existen. Al importar una copia, el tachado se queda como estaba en
// este navegador. Queda documentado en docs/tecnica.md.
//
// Este módulo es puro: el mapa es `foodId -> true` (solo se guardan los
// marcados; desmarcar borra la entrada, así que el mapa no crece con
// productos desmarcados).
export const CHECKED_STORAGE_KEY = "alimentacion:checked-v1";

export type CheckedItems = Record<string, true>;

/** ¿Está marcado este producto como comprado? */
export function isChecked(items: CheckedItems, foodId: string): boolean {
  return items[foodId] === true;
}

/** Marca o desmarca un producto (devuelve un mapa nuevo, sin mutar). */
export function toggleChecked(items: CheckedItems, foodId: string): CheckedItems {
  const next = { ...items };
  if (next[foodId]) {
    delete next[foodId];
  } else {
    next[foodId] = true;
  }
  return next;
}

/** ¿Cuántos productos hay marcados como comprados? */
export function checkedCount(items: CheckedItems): number {
  return Object.keys(items).length;
}

/** Desmarca todos los productos (botón «Restablecer comprados»). */
export function resetChecked(): CheckedItems {
  return {};
}

/** Sanea un mapa leído del almacenamiento: solo entradas válidas. */
export function sanitizeChecked(raw: unknown): CheckedItems {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const clean: CheckedItems = {};
  for (const [foodId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value === true && foodId.length > 0) clean[foodId] = true;
  }
  return clean;
}
