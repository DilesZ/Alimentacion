// Enlace profundo al detalle de una receta [0026-C-d].
//
// Las filas compactas de Inicio enlazan al detalle de la receta en
// Recetas con `?receta=<id>`: antes el detalle solo se alcanzaba
// buscando la receta entre las 68 tarjetas, así que «ver el detalle»
// desde Inicio no existía como acción. El parámetro se lee al entrar y
// se sincroniza al elegir otra receta (replace: no ensucia el historial),
// así que la URL es compartible y recargar no pierde la receta elegida.
// Un id desconocido o ausente se ignora y Recetas abre su primera receta,
// como antes.
export const RECIPE_DETAIL_PARAM = "receta";

export const recipeDetailUrl = (recipeId: string): string =>
  `/recetas?${RECIPE_DETAIL_PARAM}=${encodeURIComponent(recipeId)}`;

// Id válido del parámetro, o null si falta, está vacío o no es una
// receta del catálogo. Recibe la lista de ids válidos para no importar
// el catálogo aquí (este módulo no debe depender de los datos).
export const recipeDetailIdFromSearchParams = (
  searchParams: URLSearchParams,
  validIds: readonly string[]
): string | null => {
  const id = searchParams.get(RECIPE_DETAIL_PARAM);
  if (!id) return null;
  return validIds.includes(id) ? id : null;
};
