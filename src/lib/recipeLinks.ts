// Enlace profundo al detalle de una receta [0026-C-d].
//
// Las filas compactas de Inicio enlazan al detalle de la receta en
// Recetas con `?receta=<id>`: antes el detalle solo se alcanzaba
// buscando la receta entre las 117 tarjetas, así que «ver el detalle»
// desde Inicio no existía como acción. El parámetro se lee al entrar y
// se sincroniza al elegir otra receta, así que la URL es compartible y
// recargar no pierde la receta elegida. Un id desconocido o ausente se
// ignora y Recetas abre su primera receta, como antes.
//
// Historial [0031]/[0032]: la sincronización por montaje o por filtro
// escribe la URL con replace (no ensucia el historial), pero el clic
// del usuario en una tarjeta crea una entrada con push, para que
// Atrás vuelva a la receta anterior (comprobación visual de [0031] a
// 1920 px: con replace, Atrás salía de la web o se quedaba en la
// misma receta). La navegación por historial (Atrás/Adelante) manda
// sobre el clic: si la URL cambió por navegación, manda la URL.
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

// Reconciliación entre la URL (?receta=) y la receta seleccionada
// [0031]. La C-d solo leía el parámetro al montar (estado inicial) y
// solo escribía la URL desde el estado: al navegar dentro de la SPA a
// otro ?receta= (Atrás/Adelante, o un enlace desde Inicio estando ya
// en /recetas), la página ya estaba montada, el detalle se quedaba en
// la receta anterior y la URL se reescribía con la selección vieja
// (comprobación visual de [0030] a 1920 px: /recetas?receta=
// breakfast-yogurt abría el detalle de breakfast-milk). La URL y el
// estado se reconcilian en un solo efecto con esta decisión pura:
// - Si la URL cambió por navegación (su id válido difiere del último
//   visto), manda la URL: hay que seleccionar ese id.
// - Si no, y la URL no refleja la selección (clic en tarjeta, cambio
//   de filtro), manda el estado: hay que escribir su id en la URL.
// - Si ya coinciden, no se hace nada.
// Un id desconocido o ausente (urlId null) no cambia la selección: la
// URL se corrige con la receta elegida, como antes. `lastUrlId` es el
// último id válido visto en la URL; el efecto lo actualiza en cada
// pasada para no confundir una navegación con un cambio propio.
//
// Push frente a replace [0032]: escribir la URL es `push-url` solo
// cuando el cambio lo originó un clic del usuario en una tarjeta
// (`userPicked`); en los demás casos (montaje, cambio de filtro,
// corrección de un id desconocido) es `write-url` con replace, para
// no ensuciar el historial ni duplicar entradas. La navegación por
// historial manda sobre el clic: si la URL cambió, la decisión es
// `select` aunque `userPicked` sea true. `userPicked` es opcional y
// por defecto false, para que los usos que no distinguen el origen
// sigan escribiendo con replace, como antes de la [0032].
export type RecipeSelectionReconciliation =
  | { action: "select"; id: string }
  | { action: "write-url"; id: string }
  | { action: "push-url"; id: string }
  | { action: "none" };

export const reconcileRecipeSelection = (args: {
  urlId: string | null;
  lastUrlId: string | null;
  urlParam: string | null;
  selectedId: string;
  userPicked?: boolean;
}): RecipeSelectionReconciliation => {
  if (args.urlId !== args.lastUrlId) {
    if (args.urlId) return { action: "select", id: args.urlId };
    // Sin id válido en la URL no se toca la selección: se sigue abajo
    // y la URL se corrige con la receta elegida.
  }
  if (args.urlParam !== args.selectedId) {
    // Solo el clic del usuario crea entrada de historial, y solo
    // cuando la URL trae un id válido: corregir una URL sin id válido
    // (id desconocido o ausente) siempre es replace, para que Atrás
    // no vuelva a una URL inválida que solo se corregiría de nuevo.
    return args.userPicked && args.urlId !== null
      ? { action: "push-url", id: args.selectedId }
      : { action: "write-url", id: args.selectedId };
  }
  return { action: "none" };
};
