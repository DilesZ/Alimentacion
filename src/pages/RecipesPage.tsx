import { useEffect, useMemo, useState } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels, recipes } from "../data/catalog";
import { formatNumber, ingredientsToNutrients } from "../lib/nutrition";

const allMealTypes = ["todas", "desayuno", "media_manana", "comida", "merienda", "cena"] as const;

// Badge de dieta: solo "vegano" y "sin_gluten" llevan modificador;
// el resto de etiquetas usa .badge sin más.
const dietBadgeClass = (tag: string): string => {
  if (tag === "vegano") return "badge badge--veg";
  if (tag === "sin_gluten") return "badge badge--gf";
  return "badge";
};

export default function RecipesPage() {
  const [search, setSearch] = useState("");
  const [mealTypeFilter, setMealTypeFilter] = useState<(typeof allMealTypes)[number]>("todas");
  const [dietFilter, setDietFilter] = useState("todas");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(recipes[0].id);
  const [servings, setServings] = useState(1);

  usePageMeta({
    title: "Recetas | Planificador Nutricional Saludable",
    description: "Biblioteca de recetas saludables para planificar tu alimentacion.",
    keywords: "recetas saludables, cocina, alimentacion, menu semanal"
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
        <p>{recipes.length} recetas disponibles</p>
      </section>

      {/* BÚSQUEDA Y FILTROS: buscador + 2 selects en la misma fila (.toolbar
          + .field, clases existentes); los chips van en su propia fila. */}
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
          <label htmlFor="recipes-meal-type">Tipo de comida</label>
          <select
            id="recipes-meal-type"
            value={mealTypeFilter}
            onChange={(event) => setMealTypeFilter(event.target.value as typeof mealTypeFilter)}
          >
            {allMealTypes.map((option) => (
              <option key={option} value={option}>
                {option === "todas" ? "Todos" : mealLabels[option]}
              </option>
            ))}
          </select>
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

        <div className="chip-row" role="group" aria-label="Filtrar por tipo de comida">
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
                    className="recipe-card"
                    onClick={() => setSelectedRecipeId(recipe.id)}
                    aria-pressed={active}
                  >
                    {/* Tarjeta sin media: sin rectángulo gris vacío. La categoría
                        aparece UNA sola vez, como badge dentro del flujo. */}
                    <span className="recipe-card__body">
                      <span className="badge">{mealLabels[recipe.mealType]}</span>
                      <span>{recipe.title}</span>
                      <span className="chip-row">
                        {recipe.tags.map((tag) => (
                          <span key={tag} className={dietBadgeClass(tag)}>
                            {tag}
                          </span>
                        ))}
                      </span>
                      {/* Pie con separadores reales: cada dato en su span y
                          " · " entre ellos (JSX elimina el salto de línea
                          entre elementos, por eso antes se veía "3 min626 kcal"). */}
                      <span className="recipe-card__meta">
                        <span>{recipe.preparationMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatNumber(nutrition.calories)} kcal</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatNumber(recipe.budget.costPerServing)} € por porción</span>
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
            {/* Sin cabecera gris vacía: el detalle empieza en los badges. */}
            <div className="chip-row">
              <span className="badge">{mealLabels[selectedRecipe.mealType]}</span>
              <span className="badge">{selectedRecipe.preparationMinutes} min</span>
              <span className="badge">{formatNumber(selectedRecipe.budget.costPerServing)} € por porción</span>
            </div>

            <h2>{selectedRecipe.title}</h2>

            <div className="chip-row">
              {selectedRecipe.tags.map((tag) => (
                <span key={tag} className={dietBadgeClass(tag)}>
                  {tag}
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
                <span>{formatNumber(recipeNutrition.protein)} g</span>
                <span>proteína</span>
              </div>
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.fiber)} g</span>
                <span>fibra</span>
              </div>
              <div className="stat-card">
                <span>{formatNumber(recipeNutrition.carbs)} g</span>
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
                      {foodMap[ingredient.foodId].name} · {Math.round(ingredient.grams * servings)} g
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
