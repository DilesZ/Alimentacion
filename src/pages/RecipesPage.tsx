import { useEffect, useMemo, useState } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels, recipes } from "../data/catalog";
import { formatNumber, ingredientsToNutrients } from "../lib/nutrition";
import { getRecipeCardArt } from "../lib/recipeArt";

const allMealTypes = ["todas", "desayuno", "media_manana", "comida", "merienda", "cena"] as const;

// Badge de dieta: solo "vegano" y "sin_gluten" llevan modificador;
// el resto de etiquetas usa .badge sin más.
const dietBadgeClass = (tag: string): string => {
  if (tag === "vegano") return "badge badge--veg";
  if (tag === "sin_gluten") return "badge badge--gf";
  return "badge";
};

// Etiqueta visible de cada clave interna de dieta/etiqueta [0016 lote B]:
// las claves internas (p. ej. "sin_gluten") nunca se muestran tal cual.
// Toda etiqueta visible sale de aquí, con primera letra en mayúscula y
// tildes correctas. Si aparece una clave nueva sin entrada, el fallback
// la hace legible (guiones bajos -> espacios, primera letra en mayúscula).
const tagLabels: Record<string, string> = {
  vegetariano: "Vegetariano",
  vegano: "Vegano",
  sin_gluten: "Sin gluten",
  económica: "Económica",
  // [0022] Todas las recetas se cocinan en airfryer (el helper recipe()
  // añade el tag automáticamente): la etiqueta se muestra en cada tarjeta
  // y en el detalle. No hay filtro/chip "Airfryer" porque filtraría
  // siempre las 68 recetas; la búsqueda sí encuentra "airfryer".
  airfryer: "Airfryer"
};

const tagLabel = (tag: string): string => {
  const label = tagLabels[tag];
  if (label) return label;
  const readable = tag.replace(/_/g, " ");
  return readable.charAt(0).toUpperCase() + readable.slice(1);
};

// Etiquetas que se MUESTRAN para una receta [0016 lote B]. Las claves
// internas de recipe.tags quedan intactas (los filtros de dieta y la
// búsqueda siguen usándolas), solo se depura lo visible:
// - Si la receta es vegana, no se muestra también "vegetariano": lo
//   vegano ya implica vegetariano.
// - Si el título ya contiene la palabra ("vegana", "vegetariana",
//   "sin gluten"), no se repite la misma etiqueta junto al título.
// - Sin duplicados.
const visibleTags = (recipe: { title: string; tags: string[] }): string[] => {
  const title = recipe.title.toLowerCase();
  const seen = new Set<string>();
  return recipe.tags.filter((tag) => {
    if (tag === "vegetariano" && recipe.tags.includes("vegano")) return false;
    if (tag === "vegano" && /vegan[oa]s?\b/.test(title)) return false;
    if (tag === "vegetariano" && /vegetarian[oa]s?\b/.test(title)) return false;
    if (tag === "sin_gluten" && title.includes("sin gluten")) return false;
    if (seen.has(tag)) return false;
    seen.add(tag);
    return true;
  });
};

export default function RecipesPage() {
  const [search, setSearch] = useState("");
  const [mealTypeFilter, setMealTypeFilter] = useState<(typeof allMealTypes)[number]>("todas");
  const [dietFilter, setDietFilter] = useState("todas");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(recipes[0].id);
  const [servings, setServings] = useState(1);

  usePageMeta({
    title: "Recetas | Planificador Nutricional Saludable",
    description: "Biblioteca de recetas saludables en airfryer para planificar tu alimentacion.",
    keywords: "recetas saludables, airfryer, cocina, alimentacion, menu semanal"
  });

  const filteredRecipes = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return recipes.filter((recipe) => {
      if (mealTypeFilter !== "todas" && recipe.mealType !== mealTypeFilter) {
        return false;
      }

      if (dietFilter !== "todas" && !recipe.tags.includes(dietFilter)) {
        return false;
      }

      if (!searchValue) {
        return true;
      }

      const ingredientNames = recipe.ingredients.map((ingredient) => foodMap[ingredient.foodId].name.toLowerCase());
      const haystack = `${recipe.title} ${recipe.cuisine} ${recipe.tags.join(" ")} ${ingredientNames.join(" ")}`.toLowerCase();
      return haystack.includes(searchValue);
    });
  }, [dietFilter, mealTypeFilter, search]);

  const selectedRecipe = useMemo(
    () => filteredRecipes.find((recipe) => recipe.id === selectedRecipeId) ?? filteredRecipes[0],
    [filteredRecipes, selectedRecipeId]
  );

  // La nutricion mostrada escala con las porciones, igual que los gramos
  // de los ingredientes de la lista.
  const recipeNutrition = useMemo(
    () =>
      selectedRecipe
        ? ingredientsToNutrients(
            selectedRecipe.ingredients.map((ingredient) => ({ ...ingredient, grams: ingredient.grams * servings }))
          )
        : null,
    [selectedRecipe, servings]
  );

  useEffect(() => {
    if (!filteredRecipes.some((recipe) => recipe.id === selectedRecipeId) && filteredRecipes[0]) {
      setSelectedRecipeId(filteredRecipes[0].id);
    }
  }, [filteredRecipes, selectedRecipeId]);

  useEffect(() => {
    if (selectedRecipe) {
      setServings(selectedRecipe.servings);
    }
  }, [selectedRecipe]);

  const hasActiveFilters = search !== "" || mealTypeFilter !== "todas" || dietFilter !== "todas";
  const clearFilters = () => {
    setSearch("");
    setMealTypeFilter("todas");
    setDietFilter("todas");
  };

  return (
    <div className="page">
      {/* HERO: solo contexto, sin decoración. Lose It!: lo primero es buscar. */}
      <section className="page-hero">
        <p className="hero-kicker">Biblioteca</p>
        <h1>Recetas</h1>
        <p>{recipes.length} recetas disponibles · Todas se cocinan en airfryer</p>
      </section>

      {/* BÚSQUEDA Y FILTROS [0013 lote B]: buscador + select de dieta en la
          misma fila (.toolbar + .field, clases existentes). El filtro por
          tipo de comida vive SOLO en las pastillas (chip-row) de abajo: el
          select "Tipo de comida" duplicado se eliminó. */}
      <section className="toolbar" aria-label="Buscar y filtrar recetas">
        <div className="field">
          <label htmlFor="recipes-search">Buscar</label>
          <input
            className="search-input"
            id="recipes-search"
            type="search"
            value={search}
            placeholder="Buscar receta o ingrediente..."
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="recipes-diet">Dieta</label>
          <select id="recipes-diet" value={dietFilter} onChange={(event) => setDietFilter(event.target.value)}>
            <option value="todas">Todas</option>
            <option value="vegetariano">Vegetariano</option>
            <option value="vegano">Vegano</option>
            <option value="sin_gluten">Sin gluten</option>
          </select>
        </div>

        <div className="chip-row chip-row--filters" role="group" aria-label="Filtrar por tipo de comida">
          {allMealTypes.map((option) => {
            const active = mealTypeFilter === option;
            return (
              <button
                key={option}
                type="button"
                className={`chip${active ? " chip--active" : ""}`}
                aria-pressed={active}
                onClick={() => setMealTypeFilter(option)}
              >
                {option === "todas" ? "Todos" : mealLabels[option]}
              </button>
            );
          })}
          {hasActiveFilters ? (
            <button className="btn btn--ghost" type="button" onClick={clearFilters}>
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </section>

      <p aria-live="polite">Todas las recetas ({filteredRecipes.length})</p>

      {selectedRecipe && recipeNutrition ? (
        <>
          {/* GALERÍA: tarjetas grandes, una decisión por tarjeta. */}
          <section aria-label="Lista de recetas">
            <div className="recipes-grid">
              {filteredRecipes.map((recipe) => {
                const active = recipe.id === selectedRecipe?.id;
                const nutrition = ingredientsToNutrients(recipe.ingredients);

                return (
                  <button
                    key={recipe.id}
                    type="button"
                    className={`recipe-card${active ? " recipe-card--selected" : ""}`}
                    onClick={() => setSelectedRecipeId(recipe.id)}
                    aria-pressed={active}
                  >
                    {/* [0026-C-b] Ilustración de plato en la tarjeta
                        (decorativa: el título está justo debajo, alt vacío).
                        El <span> es hijo flex de .recipe-card, así que
                        width:100% de .recipe-card__media aplica. */}
                    <span className="recipe-card__media">
                      <img src={getRecipeCardArt(recipe)} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    </span>
                    <span className="recipe-card__body">
                      <span className="badge">{mealLabels[recipe.mealType]}</span>
                      <span>{recipe.title}</span>
                      <span className="chip-row">
                        {visibleTags(recipe).map((tag) => (
                          <span key={tag} className={dietBadgeClass(tag)}>
                            {tagLabel(tag)}
                          </span>
                        ))}
                      </span>
                      {/* Pie con separadores reales: cada dato en su span y
                          " · " entre ellos (JSX elimina el salto de línea
                          entre elementos, por eso antes se veía "3 min626 kcal").
                          [0023] El "·" va DENTRO del dato siguiente, no como
                          span suelto: .recipe-card__meta es flex con wrap y
                          el span "·" solo podía partir la línea justo
                          después de él ("15 min · 162 kcal ·"). Con
                          .meta-item (nowrap) la línea solo parte ENTRE
                          datos, nunca tras un separador. */}
                      <span className="recipe-card__meta">
                        <span className="meta-item">{recipe.preparationMinutes}{"\u00A0"}min</span>
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(nutrition.calories)}{"\u00A0"}kcal</span>
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(recipe.budget.costPerServing)}{"\u00A0"}€ por porción</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* DETALLE: progressive disclosure. Solo aparece la receta elegida,
              con lo necesario para cocinarla: nada más. */}
          <section className="section-card" aria-live="polite" aria-label={`Detalle de ${selectedRecipe.title}`}>
            {/* [0026-C-b] La ilustración de plato preside el detalle (la
                misma que en la tarjeta; decorativa, alt vacío). */}
            <div className="recipe-detail__media">
              <img src={getRecipeCardArt(selectedRecipe)} alt="" aria-hidden="true" decoding="async" />
            </div>
            {/* Sin cabecera gris vacía: el detalle empieza en los badges. */}
            <div className="chip-row">
              <span className="badge">{mealLabels[selectedRecipe.mealType]}</span>
              <span className="badge">{selectedRecipe.preparationMinutes}{"\u00A0"}min</span>
              <span className="badge">{formatNumber(selectedRecipe.budget.costPerServing)}{"\u00A0"}€ por porción</span>
            </div>

            <h2>{selectedRecipe.title}</h2>

            <div className="chip-row">
              {visibleTags(selectedRecipe).map((tag) => (
                <span key={tag} className={dietBadgeClass(tag)}>
                  {tagLabel(tag)}
                </span>
              ))}
            </div>

            <p>{selectedRecipe.summary}</p>

            {/* Macros: las 4 cajas con el mismo estilo. Antes solo la de kcal
                llevaba .stat-card--accent, sin criterio frente a las demás. */}
            <div className="stat-grid">
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.calories)}</span>
                <span>kcal</span>
              </div>
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.protein)}{"\u00A0"}g</span>
                <span>proteína</span>
              </div>
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.fiber)}{"\u00A0"}g</span>
                <span>fibra</span>
              </div>
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.carbs)}{"\u00A0"}g</span>
                <span>carbohidratos</span>
              </div>
            </div>

            <div>
              <div className="section-card">
                <h3>Ingredientes</h3>
                <div>
                  <label htmlFor="recipe-servings">Porciones:</label>
                  <input
                    id="recipe-servings"
                    type="number"
                    min={1}
                    max={8}
                    value={servings}
                    onChange={(event) => setServings(Math.max(1, Number(event.target.value) || 1))}
                  />
                </div>
                <ul>
                  {selectedRecipe.ingredients.map((ingredient) => (
                    <li key={`${selectedRecipe.id}-${ingredient.foodId}`}>
                      {/* Nombre y cantidad en un solo texto con " · " real:
                          dos spans adyacentes en JSX se pegaban ("Leche400 g"). */}
                      {foodMap[ingredient.foodId].name} · {Math.round(ingredient.grams * servings)}{"\u00A0"}g
                    </li>
                  ))}
                </ul>
              </div>

              <div className="section-card">
                <h3>Preparación</h3>
                <ol>
                  {selectedRecipe.steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="empty-state" aria-live="polite">
          <h2>Sin resultados</h2>
          <p>No hay recetas que coincidan con los filtros aplicados. Prueba a quitar filtros o a buscar otro ingrediente.</p>
          {hasActiveFilters ? (
            <button className="btn btn--ghost" type="button" onClick={clearFilters}>
              Limpiar filtros
            </button>
          ) : null}
        </section>
      )}
    </div>
  );
}
