import { useEffect, useMemo, useState } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels, recipes } from "../data/catalog";
import { getPageIllustration, getRecipeIllustration } from "../lib/media";
import { formatNumber, ingredientsToNutrients } from "../lib/nutrition";

const allMealTypes = ["todas", "desayuno", "media_manana", "comida", "merienda", "cena"] as const;
const mealIcons: Record<string, string> = {
  desayuno: "🌅",
  media_manana: "🥪",
  comida: "☀️",
  merienda: "🍪",
  cena: "🌙"
};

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
    keywords: "recetas saludables, cocina, alimentacion, menu semanal",
    preloadImage: getPageIllustration("recetas")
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
    <div className="page-grid">
      {/* HERO */}
      <section className="hero-section recipes-hero">
        <div className="hero-content">
          <h1>Recetas</h1>
          <p className="hero-subtitle">{recipes.length} recetas disponibles</p>
        </div>
      </section>

      {/* BARRA DE BÚSQUEDA Y FILTROS */}
      <section className="toolbar panel" aria-label="Buscar y filtrar recetas">
        <div className="form-row">
          <div className="form-group search-group">
            <label htmlFor="recipes-search">
              <span aria-hidden="true">🔍</span> Buscar
            </label>
            <input
              className="search-input"
              id="recipes-search"
              type="search"
              value={search}
              placeholder="Buscar receta o ingrediente..."
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="recipes-meal-type">
              <span aria-hidden="true">🍽️</span> Tipo
            </label>
            <select id="recipes-meal-type" value={mealTypeFilter} onChange={(event) => setMealTypeFilter(event.target.value as typeof mealTypeFilter)}>
              {allMealTypes.map((option) => (
                <option key={option} value={option}>
                  {option === "todas" ? "Todos" : mealLabels[option]}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="recipes-diet">
              <span aria-hidden="true">🥗</span> Dieta
            </label>
            <select id="recipes-diet" value={dietFilter} onChange={(event) => setDietFilter(event.target.value)}>
              <option value="todas">Todas</option>
              <option value="vegetariano">Vegetariano</option>
              <option value="vegano">Vegano</option>
              <option value="sin_gluten">Sin gluten</option>
            </select>
          </div>
        </div>

        <div className="chip-row" role="group" aria-label="Filtrar por tipo de comida">
          {allMealTypes.map((option) => {
            const active = mealTypeFilter === option;
            return (
              <button
                key={option}
                type="button"
                className={`chip ${active ? "chip-active" : ""}`}
                aria-pressed={active}
                onClick={() => setMealTypeFilter(option)}
              >
                {option === "todas" ? (
                  "Todos"
                ) : (
                  <>
                    <span aria-hidden="true">{mealIcons[option]}</span> {mealLabels[option]}
                  </>
                )}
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

      {/* RECETA SELECCIONADA - GRANDE Y VISUAL */}
      {selectedRecipe && recipeNutrition ? (
      <section className="selected-recipe" aria-live="polite">
        <div className="recipe-hero-card">
          <img
            className="recipe-main-image"
            src={getRecipeIllustration(selectedRecipe)}
            alt={selectedRecipe.title}
          />

          <div className="recipe-hero-content">
            <div className="recipe-badges">
              <span className="meal-badge">
                <span aria-hidden="true">{mealIcons[selectedRecipe.mealType]}</span> {mealLabels[selectedRecipe.mealType]}
              </span>
              <span className="time-badge">
                <span aria-hidden="true">⏱️</span> {selectedRecipe.preparationMinutes} min
              </span>
              <span className="cost-badge">
                <span aria-hidden="true">💰</span> {formatNumber(selectedRecipe.budget.costPerServing)}€
              </span>
            </div>

            <h2>{selectedRecipe.title}</h2>

            <div className="recipe-tags">
              {selectedRecipe.tags.map((tag) => (
                <span key={tag} className={dietBadgeClass(tag)}>{tag}</span>
              ))}
            </div>

            <div className="recipe-stats-grid">
              <div className="stat-item">
                <span className="stat-icon" aria-hidden="true">🔥</span>
                <span className="stat-val">{formatNumber(recipeNutrition.calories)}</span>
                <span className="stat-lbl">kcal</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon" aria-hidden="true">🥩</span>
                <span className="stat-val">{formatNumber(recipeNutrition.protein)}</span>
                <span className="stat-lbl">proteína</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon" aria-hidden="true">🥗</span>
                <span className="stat-val">{formatNumber(recipeNutrition.fiber)}</span>
                <span className="stat-lbl">fibra</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon" aria-hidden="true">🍞</span>
                <span className="stat-val">{formatNumber(recipeNutrition.carbs)}</span>
                <span className="stat-lbl">carbs</span>
              </div>
            </div>
          </div>
        </div>

        <div className="recipe-details-grid">
          <div className="detail-card ingredients-card">
            <h3>
              <span aria-hidden="true">🥕</span> Ingredientes
            </h3>
            <div className="servings-control">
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
            <ul className="ingredients-list">
              {selectedRecipe.ingredients.map((ingredient) => (
                <li key={`${selectedRecipe.id}-${ingredient.foodId}`}>
                  <span className="ing-name">{foodMap[ingredient.foodId].name}</span>
                  <span className="ing-amount">{Math.round(ingredient.grams * servings)} g</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="detail-card steps-card">
            <h3>
              <span aria-hidden="true">👩‍🍳</span> Preparacion
            </h3>
            <ol className="steps-list">
              {selectedRecipe.steps.map((step, index) => (
                <li key={index}>
                  <span className="step-num" aria-hidden="true">{index + 1}</span>
                  <span className="step-text">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      ) : (
      <section className="empty-state panel" aria-live="polite">
        <h2>Sin resultados</h2>
        <p>No hay recetas que coincidan con los filtros aplicados. Prueba a quitar filtros o a buscar otro ingrediente.</p>
      </section>
      )}

      {/* GALERÍA DE RECETAS */}
      <section className="recipes-gallery">
        <h2 aria-live="polite">Todas las recetas ({filteredRecipes.length})</h2>
        <div className="gallery-grid">
          {filteredRecipes.map((recipe) => {
            const active = recipe.id === selectedRecipe?.id;
            const nutrition = ingredientsToNutrients(recipe.ingredients);

            return (
              <button
                key={recipe.id}
                type="button"
                className={`recipe-card ${active ? "recipe-card-active" : ""}`}
                onClick={() => setSelectedRecipeId(recipe.id)}
                aria-pressed={active}
              >
                <span className="recipe-card__media">
                  <img src={getRecipeIllustration(recipe)} alt={recipe.title} />
                </span>
                <span className="recipe-card__body">
                  <span className="badge">
                    <span aria-hidden="true">{mealIcons[recipe.mealType]}</span> {mealLabels[recipe.mealType]}
                  </span>
                  <h3>{recipe.title}</h3>
                  <span className="recipe-tags">
                    {recipe.tags.map((tag) => (
                      <span key={tag} className={dietBadgeClass(tag)}>{tag}</span>
                    ))}
                  </span>
                  <span className="gallery-meta">
                    <span>
                      <span aria-hidden="true">⏱️</span> {recipe.preparationMinutes} min
                    </span>
                    <span>
                      <span aria-hidden="true">🔥</span> {formatNumber(nutrition.calories)} kcal
                    </span>
                    <span>
                      <span aria-hidden="true">💰</span> {formatNumber(recipe.budget.costPerServing)}€
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
