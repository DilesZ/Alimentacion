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

// Palabras huérfanas de los ids heredados [0046-L1]: la palabra solo
// sobrevive en el slug y en ningún título, etiqueta ni ingrediente.
// SOLO se admiten las vetadas a mano. Indexar el id entero resucitaría
// conceptos que las recetas ya no son: "pescado" y "sardinas" (la [0036]
// retiró el pescado y David no lo come: "pescado" debe seguir dando 0),
// "arroz", "pasta", "quinoa", "pizza", "carbonara"... y "pollo" en
// "lunch-pasta-pollo" devolvería un plato de tofu. Por eso la lista es
// explícita: hoy solo "ensalada", el término observado en la
// comprobación visual de la [0045] (4 recetas con ese slug).
const LEGACY_SLUG_WORDS = ["ensalada"];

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
