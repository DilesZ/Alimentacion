// Búsqueda de Recetas [0046-L1].
//
// El filtro de RecipesPage buscaba por título, cocina, etiquetas e
// ingredientes, pero con tres huecos medidos con la sonda
// sonda-busqueda.ts contra el catálogo real (118 recetas):
// - Sin normalizar tildes: "platano" daba 0 frente a "plátano" (11).
// - Las etiquetas internas son masculinas ("vegano", "vegetariano") y la
//   búsqueda es por subcadena, así que "vegana" y "vegetariana" daban 0
//   frente a 52 y 43; "sin gluten" daba 0 porque la etiqueta es
//   "sin_gluten" (guion bajo).
// - "ensalada" daba 0: la palabra ya no está en ningún título, etiqueta
//   ni ingrediente (la [0036] retiró el pescado y retituló las recetas;
//   p. ej. "lunch-ensalada" es hoy "Pollo en airfryer con tomate y
//   queso"). Solo sobrevive en los ids heredados, que no se indexaban.
//
// El arreglo es un superconjunto del comportamiento anterior: todo lo
// que encontraba antes lo sigue encontrando (misma semántica de
// subcadena sobre el mismo texto, solo normalizado y ampliado), y
// además encuentra estos casos. No toca el catálogo, el generador ni
// la persistencia.
//
// [0047-L1] La lista de palabras huérfanas crece de ["ensalada"] a
// ["ensalada", "fruta", "guiso", "menestra", "sopa"]: "sopa" 0 -> 2,
// "fruta" 0 -> 7, "guiso" 0 -> 1 y "menestra" 0 -> 1, medidas con
// sonda-0047-l1.ts. La auditoría completa (36 huérfanas de 73 palabras
// de id) está documentada junto a LEGACY_SLUG_WORDS; el resto queda
// fuera con su motivo.
import type { FoodItem, Recipe } from "../types";

/** Normaliza texto para buscar: minúsculas, sin tildes, con "_" y "-"
// como espacios, para que "platano", "plátano", "sin_gluten" y
// "sin gluten" busquen lo mismo. */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ");
}

// Variantes de género y número de una palabra de etiqueta: "vegano" ->
// "vegana", "veganos", "veganas"; "económica" -> "económico",
// "económicos", "económicas". Las palabras sin marca de género
// ("sin", "gluten") quedan como están.
function wordSearchForms(word: string): string[] {
  const forms = [word];
  if (/[oa]$/.test(word)) {
    const stem = word.slice(0, -1);
    const other = `${stem}${word.endsWith("o") ? "a" : "o"}`;
    forms.push(other);
    forms.push(`${word}s`, `${other}s`);
  }
  return forms;
}

// Todas las formas buscables de una etiqueta interna, incluida la
// forma legible ("sin_gluten" -> "sin gluten"). El producto de las
// variantes por palabra cubre etiquetas de varias palabras.
export function tagSearchForms(tag: string): string[] {
  const readable = tag.replace(/[_-]+/g, " ");
  const forms = new Set<string>([tag, readable]);
  let combos: string[] = [""];
  for (const word of readable.split(" ")) {
    const next: string[] = [];
    for (const prefix of combos) {
      for (const variant of wordSearchForms(word)) {
        next.push(prefix ? `${prefix} ${variant}` : variant);
      }
    }
    combos = next;
  }
  for (const combo of combos) forms.add(combo);
  return [...forms];
}

// Palabras huérfanas de los ids heredados [0046-L1, ampliada en
// [0047-L1]]: la palabra solo sobrevive en el slug y en ningún título,
// etiqueta ni ingrediente. SOLO se admiten las vetadas a mano. Indexar
// el id entero resucitaría conceptos que las recetas ya no son:
// "pescado" y "sardinas" (la [0036] retiró el pescado y David no lo
// come: "pescado" debe seguir dando 0), "arroz", "pasta", "quinoa",
// "pizza", "carbonara"... y "pollo" en "lunch-pasta-pollo" devolvería
// un plato de tofu. Por eso la lista es explícita.
//
// [0047-L1] Auditoría completa con sonda-0047-l1.ts contra el catálogo
// real (118 recetas, 73 palabras distintas en los ids, 36 huérfanas).
// Se añaden "sopa" (2 slugs), "fruta" (7), "guiso" (1) y "menestra"
// (1), con la evidencia en la sonda y en test/recipeSearch.test.ts:
// - "sopa": lunch-sopa-fideos ("Huevos en molde en airfryer con patata
//   y tomate") y dinner-sopa ("Calabaza y zanahoria en airfryer con
//   garbanzos y champiñones", la sopa con champiñones UV de la [0045]
//   retitulada). La primera NO es una sopa: falso positivo heredado del
//   slug, de la misma clase que los dos pollos que devuelve "ensalada".
// - "fruta": breakfast-fruta, breakfast-bol-fruta, breakfast-quinoa-
//   fruta, snack-fruta, snack-fruta-chocolate, snack-yogur-fruta y
//   snack-fruta-seca. 5 de 7 son fruta de verdad (manzana, plátano);
//   breakfast-quinoa-fruta y snack-fruta-seca llevan almendras/nueces
//   (frutos secos, defendible); snack-yogur-fruta ("Tostada en airfryer
//   con huevo, queso y patata") no tiene fruta: falso positivo heredado.
// - "guiso": lunch-guiso-lentejas ("Lentejas en airfryer con boniato",
//   lentejas/cebolla/tomate: un guiso de lentejas). "menestra":
//   lunch-menestra ("Verduras en airfryer con garbanzos": una menestra
//   de verduras con legumbre). Ambas son el tipo de plato que el slug
//   nombra, sin falsos positivos.
// Fuera, con motivo (ver sonda-0047-l1-antes.txt, 36 huérfanas):
// - Prefijos de tipo de comida, no conceptos de plato: "breakfast"
//   (27), "lunch" (29), "dinner" (29), "snack" (33), "merienda" (1);
//   el filtro por tipo ya existe y devolverían el grupo entero.
// - Concepto falso (el plato ya no es eso): "arroz" (6, ninguno lleva
//   arroz), "pasta" (4), "pizza" (1, pan con tomate), "carbonara" (1),
//   "quinoa" (3), "batido" (1, garbanzos), "barrita" (2), "galletas"
//   (2, tostadas), "crema" (1, boniato y brócoli), "cereales" (2),
//   "fideos" (1, huevos), "pisto" (1, huevo en molde), "panqueques"
//   (1, mini tortilla), "yogur"/"yogurt" (3, ninguno lleva yogur).
// - Ambiguas: "wrap" (1, el plato es hoy "Sándwich caliente"; el
//   retítulo pudo ser deliberado) y "frito" (1; la airfryer no fríe).
// - Adjetivos/técnica sin sentido solos: "blanco", "rapido", "seca",
//   "plancha". En inglés: "milk" (1; "leche" ya lo encuentra),
//   "omelette" (1; "tortilla" ya lo encuentra, 6).
// - Plural de un concepto ya indexado: "patatas" (1; "patata" ya
//   encuentra esa receta, 37). El hueco general de plurales
//   ("zanahorias", "tomates"...) es otra pieza, no esta.
// - Vetadas por decisión: "pescado" y "sardinas" (David no come
//   pescado; la [0036] lo retiró).
const LEGACY_SLUG_WORDS = ["ensalada", "fruta", "guiso", "menestra", "sopa"];

// Palabras del id heredado que están en la lista anterior.
function legacySlugWords(recipe: Recipe): string[] {
  return recipe.id
    .split(/[_-]+/)
    .map((word) => normalizeSearchText(word))
    .filter((word) => LEGACY_SLUG_WORDS.includes(word));
}

// Texto indexado de una receta: título, cocina, palabras huérfanas del
// id heredado, etiquetas (crudas y en todas sus formas) e ingredientes.
export function recipeSearchHaystack(recipe: Recipe, foodMap: Record<string, FoodItem>): string {
  const ingredientNames = recipe.ingredients.map(
    (ingredient) => foodMap[ingredient.foodId]?.name ?? ""
  );
  const tagForms = recipe.tags.flatMap((tag) => tagSearchForms(tag));
  return normalizeSearchText(
    `${recipe.title} ${recipe.cuisine} ${legacySlugWords(recipe).join(" ")} ${recipe.tags.join(" ")} ${tagForms.join(" ")} ${ingredientNames.join(" ")}`
  );
}

// La búsqueda vacía (o solo espacios) devuelve todas las recetas, como
// antes. El resto es subcadena sobre el texto normalizado.
export function recipeMatchesSearch(
  recipe: Recipe,
  query: string,
  foodMap: Record<string, FoodItem>
): boolean {
  const searchValue = normalizeSearchText(query).trim();
  if (!searchValue) return true;
  return recipeSearchHaystack(recipe, foodMap).includes(searchValue);
}
