import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels, recipes } from "../data/catalog";
import { formatNumber, ingredientsToNutrients } from "../lib/nutrition";
import { getRecipeCardArt } from "../lib/recipeArt";
import {
  RECIPE_DETAIL_PARAM,
  recipeDetailIdFromSearchParams,
  reconcileRecipeSelection
} from "../lib/recipeLinks";
import { getVerifiedVideoId, youtubePrivacyEmbedUrl } from "../lib/recipeMedia";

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
  // [0026-C-d] Enlace profundo al detalle: las filas de Inicio enlazan
  // con ?receta=<id>. Un id desconocido se ignora y se abre la primera
  // receta, como antes.
  const [searchParams, setSearchParams] = useSearchParams();
  const recipeIds = useMemo(() => recipes.map((recipe) => recipe.id), []);
  const deepLinkedId = recipeDetailIdFromSearchParams(searchParams, recipeIds);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(deepLinkedId ?? recipes[0].id);
  const [servings, setServings] = useState(1);
  // [0026-C-c] El detalle vive debajo de las 117 tarjetas: al elegir
  // una tarjeta la vista NO bajaba hasta él (comprobación visual de
  // la C-b) y había que buscarlo a mano. Al pulsar una tarjeta se
  // desplaza la vista al detalle; al filtrar o al entrar en la página
  // no se desplaza nada (la selección inicial no es del usuario).
  const detailRef = useRef<HTMLElement | null>(null);
  // [0026-C-d] Con enlace profundo la elección ya es del usuario: al
  // entrar se baja al detalle, igual que al pulsar una tarjeta.
  const userPickedRef = useRef(deepLinkedId !== null);
  // [0026-C-c] El reproductor de YouTube no se carga hasta que el
  // usuario pide ver el vídeo (click-to-load): sin autoplay y sin
  // peticiones a YouTube al abrir el detalle.
  const [videoOpen, setVideoOpen] = useState(false);
  // [0030-B6] Modo cocina: los pasos uno a uno en grande (paso actual,
  // «Siguiente» / «Anterior», «Salir»). Sin cambiar el contenido de
  // los pasos: el texto del paso ya lleva la temperatura y el tiempo.
  const [cookMode, setCookMode] = useState(false);
  const [cookStep, setCookStep] = useState(0);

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
      // Al cambiar de receta se cierra el reproductor: el vídeo es de
      // la receta anterior y no debe seguir cargado. También se sale del
      // modo cocina: los pasos son de la receta anterior.
      setVideoOpen(false);
      setCookMode(false);
      setCookStep(0);
    }
  }, [selectedRecipe]);

  // [0026-C-d] Desplazar la vista al detalle solo cuando el usuario
  // elige una tarjeta (no al entrar ni al filtrar).
  useEffect(() => {
    if (userPickedRef.current) {
      userPickedRef.current = false;
      // [0030-B3] En escritorio el detalle es un panel lateral visible
      // junto a la lista: no hace falta bajar. En móvil (≤900 px) el
      // detalle sigue debajo de la lista y hay que bajar hasta él, como
      // hasta ahora.
      if (window.matchMedia("(max-width: 900px)").matches) {
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [selectedRecipeId]);

  // [0031] La URL y la selección se reconcilian en un solo efecto, en
  // los dos sentidos (ver reconcileRecipeSelection en
  // src/lib/recipeLinks.ts). La C-d solo leía ?receta= al montar y solo
  // escribía la URL desde el estado, así que al navegar dentro de la
  // SPA a otro ?receta= la página ya estaba montada y el detalle se
  // quedaba en la receta anterior. El ref recuerda el último id visto
  // en la URL para no confundir una navegación con un cambio propio; la
  // URL solo se escribe con replace cuando difiere, para no entrar en
  // bucle ni ensuciar el historial. Un id desconocido o ausente no
  // cambia la selección: la URL vuelve a reflejar la receta elegida,
  // como antes.
  // [0032] El clic del usuario en una tarjeta crea entrada de
  // historial (push), para que Atrás vuelva a la receta anterior: con
  // replace, Atrás salía de la web o se quedaba en la misma receta
  // (comprobación visual de [0031] a 1920 px). El ref se marca solo si
  // la tarjeta pulsada es otra receta (pulsar la misma no crea
  // entrada) y se consume y se limpia al principio de cada pasada del
  // efecto, así que un clic no puede convertir en push una escritura
  // posterior por montaje o por filtro.
  const lastUrlIdRef = useRef<string | null>(deepLinkedId);
  const pushHistoryRef = useRef(false);
  useEffect(() => {
    const userPicked = pushHistoryRef.current;
    pushHistoryRef.current = false;
    const urlId = recipeDetailIdFromSearchParams(searchParams, recipeIds);
    const decision = reconcileRecipeSelection({
      urlId,
      lastUrlId: lastUrlIdRef.current,
      urlParam: searchParams.get(RECIPE_DETAIL_PARAM),
      selectedId: selectedRecipeId,
      userPicked
    });
    lastUrlIdRef.current = urlId;
    if (decision.action === "select") {
      // En móvil el detalle queda debajo de la lista: bajar hasta él,
      // como al entrar con enlace profundo (C-d).
      userPickedRef.current = true;
      setSelectedRecipeId(decision.id);
    } else if (decision.action === "push-url") {
      lastUrlIdRef.current = decision.id;
      setSearchParams({ [RECIPE_DETAIL_PARAM]: decision.id }, { replace: false });
    } else if (decision.action === "write-url") {
      lastUrlIdRef.current = decision.id;
      setSearchParams({ [RECIPE_DETAIL_PARAM]: decision.id }, { replace: true });
    }
  }, [searchParams, selectedRecipeId, recipeIds, setSearchParams]);

  // [0026-C-c] Solo se muestra vídeo si el ID está verificado
  // (src/lib/recipeMedia.ts). Hoy ningún ID lo está (el único del
  // catálogo era un vídeo privado), así que esta sección no se
  // renderiza para ninguna receta hasta que se verifique un vídeo.
  const verifiedVideoId = selectedRecipe ? getVerifiedVideoId(selectedRecipe) : undefined;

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
        {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
        <p className="meta-line">
          <span>{recipes.length} recetas disponibles</span>
          <span>Todas se cocinan en airfryer</span>
        </p>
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
        // [0030-B3] Panel lateral en escritorio: la lista y el detalle
        // van lado a lado (la rejilla es la primera columna y el detalle
        // la segunda, fijo al hacer scroll). En móvil (≤900 px) apilan
        // como hasta ahora: lista arriba, detalle debajo.
        <div className="recipes-layout">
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
                    onClick={() => {
                      userPickedRef.current = true;
                      // [0032] El clic en una tarjeta distinta crea
                      // entrada de historial (push): Atrás debe volver
                      // a la receta anterior. Pulsar la misma receta no
                      // crea entrada.
                      if (recipe.id !== selectedRecipeId) pushHistoryRef.current = true;
                      setSelectedRecipeId(recipe.id);
                    }}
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
                      {/* [0027-A8] Pie con separadores del CSS: cada
                          dato en su span y el «·» lo pone ::before solo
                          entre elementos (ver styles.css). El patrón
                          .meta-item de [0023] movía el problema: el
                          separador podía encabezar la segunda línea. */}
                      <span className="recipe-card__meta meta-line">
                        <span>
                          {recipe.preparationMinutes}
                          {"\u00A0"}min
                        </span>
                        <span>
                          {formatNumber(nutrition.calories)}
                          {"\u00A0"}kcal
                        </span>
                        <span>
                          {formatNumber(recipe.budget.costPerServing)}
                          {"\u00A0"}€ por porción
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* DETALLE: progressive disclosure. Solo aparece la receta elegida,
              con lo necesario para cocinarla: nada más. */}
          <section
            className="section-card recipe-detail"
            id="recipe-detail"
            ref={detailRef}
            aria-live="polite"
            aria-label={`Detalle de ${selectedRecipe.title}`}
          >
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

            {/* [0030-B6] Modo cocina: los pasos uno a uno en grande,
                pensado para cocinar con el móvil en la cocina y no para
                el sofá. La temperatura y el tiempo van en el texto de
                cada paso (no hay campo estructurado de temperatura en el
                catálogo); el total de minutos va en la cabecera.
                [0034] La ilustración es la miniatura de paso (plato
                con el número grande, sin microtexto) y el CSS ya no la
                deja en 112 px: en modo cocina ocupa todo el ancho del
                panel (máx. 360 px). El contador «Paso X de N» ya
                mostraba el número en grande. */}
            {!cookMode ? (
              <div className="toolbar">
                <button
                  className="btn btn--secondary"
                  type="button"
                  onClick={() => {
                    setCookMode(true);
                    setCookStep(0);
                  }}
                >
                  Modo cocina
                </button>
              </div>
            ) : null}

            {cookMode ? (
              <div className="section-card cook-mode" aria-live="polite" aria-label={`Modo cocina: paso ${cookStep + 1} de ${selectedRecipe.steps.length}`}>
                <p className="cook-mode__counter">
                  Paso {cookStep + 1} de {selectedRecipe.steps.length}
                </p>
                {selectedRecipe.gallery[cookStep] ? (
                  <img
                    className="recipe-step__media cook-mode__media"
                    src={selectedRecipe.gallery[cookStep].image}
                    alt={selectedRecipe.gallery[cookStep].alt}
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
                <p className="cook-mode__step">{selectedRecipe.steps[cookStep]}</p>
                {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
                <p className="meta-line">
                  <span>
                    {selectedRecipe.preparationMinutes}
                    {"\u00A0"}min en total
                  </span>
                  <span>
                    {formatNumber(recipeNutrition.calories)}
                    {"\u00A0"}kcal
                  </span>
                </p>
                <div className="toolbar">
                  <button
                    className="btn"
                    type="button"
                    disabled={cookStep === 0}
                    onClick={() => setCookStep((step) => Math.max(0, step - 1))}
                  >
                    Anterior
                  </button>
                  <button
                    className="btn btn--primary"
                    type="button"
                    disabled={cookStep >= selectedRecipe.steps.length - 1}
                    onClick={() => setCookStep((step) => Math.min(selectedRecipe.steps.length - 1, step + 1))}
                  >
                    Siguiente
                  </button>
                  <button className="btn btn--ghost" type="button" onClick={() => setCookMode(false)}>
                    Salir del modo cocina
                  </button>
                </div>
              </div>
            ) : (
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
                      {/* [0027-A8] Nombre y cantidad como datos
                          separados: el «·» lo pone el CSS, no el texto. */}
                      <span className="meta-line meta-line--inline">
                        <span>{foodMap[ingredient.foodId].name}</span>
                        <span>
                          {Math.round(ingredient.grams * servings)}
                          {"\u00A0"}g
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="section-card">
                <h3>Preparación</h3>
                {/* [0026-C-c] Galería por pasos: cada paso lleva su
                    ilustración (recipe.gallery, un SVG por paso) junto
                    al texto, no otra imagen grande: la ilustración
                    grande del detalle ([0026-C-b]) sigue siendo la
                    única imagen principal. La galería cubre hasta 6
                    pasos; si una receta tuviera más pasos, los últimos
                    salen sin imagen y el test lo vigila.
                    [0034] La miniatura ya no lleva el texto del paso
                    dentro (a 112 px era microtexto ilegible e idéntico
                    en los 4 pasos): la imagen es el plato con el número
                    de paso grande en una pastilla (getStepArt) y el
                    número va además en HTML junto a la miniatura, para
                    que cada paso se distinga del resto a simple vista.
                    El número en HTML va oculto a los lectores de
                    pantalla (la lista ordenada ya anuncia la posición
                    del paso). */}
                <ol className="recipe-steps">
                  {selectedRecipe.steps.map((step, index) => {
                    const media = selectedRecipe.gallery[index];
                    return (
                      <li key={index} className="recipe-step">
                        {media ? (
                          <span className="recipe-step__media-wrap">
                            <img
                              className="recipe-step__media"
                              src={media.image}
                              alt={media.alt}
                              loading="lazy"
                              decoding="async"
                            />
                            <span className="recipe-step__number" aria-hidden="true">
                              {index + 1}
                            </span>
                          </span>
                        ) : (
                          <span className="recipe-step__number recipe-step__number--solo" aria-hidden="true">
                            {index + 1}
                          </span>
                        )}
                        <span>{step}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* [0026-C-c] Vídeo de la receta: solo si el ID está
                  verificado (getVerifiedVideoId). Hoy ninguna receta
                  tiene vídeo verificado, así que este bloque no se
                  renderiza; cuando lo haya, el reproductor no se carga
                  hasta pulsar "Ver vídeo" (click-to-load, sin autoplay,
                  modo de privacidad mejorada de YouTube) y la imagen
                  de portada es el fallback del catálogo. Sin vídeo
                  verificado no se muestra ningún botón roto ni un
                  reproductor vacío: el texto de los pasos ya es la
                  transcripción. */}
              {verifiedVideoId ? (
                <div className="section-card recipe-video">
                  <h3>Vídeo de la receta</h3>
                  {videoOpen ? (
                    <div className="recipe-video__player">
                      <iframe
                        src={youtubePrivacyEmbedUrl(verifiedVideoId)}
                        title={`Vídeo: ${selectedRecipe.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="recipe-video__cover"
                      onClick={() => setVideoOpen(true)}
                      aria-label={`Ver el vídeo de ${selectedRecipe.title}`}
                    >
                      <img src={selectedRecipe.video.fallbackImage} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                      <span>Ver vídeo</span>
                    </button>
                  )}
                  <p>El vídeo se carga desde YouTube solo si lo pides.</p>
                </div>
              ) : null}
            </div>
            )}
          </section>
        </div>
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
