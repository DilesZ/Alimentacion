import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { budgetStatusLabel, usePlanner } from "../app/PlannerProvider";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels } from "../data/catalog";
import { applyOverridesToDays, getAllowedRecipesByMeal, isEatOutRecipe } from "../lib/generator";
import { dateISOForDay, formatLongDate, formatShortDate, previewReanchor, reanchorConfirmMessage, todayISODate } from "../lib/dates";
import { getPageIllustration } from "../lib/media";
import { getEatOutCardArt, getRecipeCardArt } from "../lib/recipeArt";
import {
  formatNumber,
  ingredientsToNutrients,
  nutrientLabels,
  nutrientUnits,
  percentage,
  round
} from "../lib/nutrition";
import { LIFESTYLE_MODES, type LifestyleMode, type MealType, type Recipe } from "../types";

// Mismo escalado que el generador y que CalendarPage (src/pages/CalendarPage.tsx):
// gramos por persona y sustitución sin gluten, para que una receta cambiada
// a mano tenga los mismos nutrientes que si la hubiera elegido el generador.
const scaleSwappedIngredients = (recipe: Recipe, people: number, glutenFree: boolean) =>
  recipe.ingredients.map((ingredient) => {
    let foodId = ingredient.foodId;
    if (glutenFree && foodId === "whole_bread") foodId = "gluten_free_bread";
    // [0022] Sin sustitución de pasta: ninguna receta usa pasta y
    // "gluten_free_pasta" no existe en el catálogo.
    return { ...ingredient, foodId, grams: round(ingredient.grams * people) };
  });

// Fechas reales [0026-C-a]: el día 1 del plan es startDate y «Hoy» es el
// día real de hoy dentro del ciclo (todayDay), no el día 1. Si el plan
// terminó (todayDay null), se empieza por el último día y se avisa.
export default function HomePage() {
  const {
    allergyInput,
    error,
    formState,
    generatePlan,
    plan,
    setAllergyInput,
    setFormState,
    startDate,
    todayDay,
    planEndDate,
    planEnded,
    eatOuts,
    overrides,
    setOverrides,
    reanchorToToday
  } = usePlanner();
  const [selectedDay, setSelectedDay] = useState(() => todayDay ?? plan.input.days);
  const [swapTarget, setSwapTarget] = useState<MealType | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [coverageOpen, setCoverageOpen] = useState(false);
  const [swapMessage, setSwapMessage] = useState("");
  // Resultado de «Empezar un plan nuevo hoy» (ver handleReanchor).
  const [reanchorNotice, setReanchorNotice] = useState("");

  usePageMeta({
    title: "Inicio | Planificador Nutricional Saludable",
    description: "Resumen nutricional, configuracion del plan mensual y panel principal de planificacion alimentaria saludable.",
    keywords: "planificador nutricional, menu mensual, resumen nutricional, dieta saludable, paiporta",
    preloadImage: getPageIllustration("inicio")
  });

  // [0026-C-a] «Empezar un plan nuevo hoy»: solo cuando el ciclo terminó.
  // Mueve el anclaje a hoy con aceptación explícita (diálogo con lo que se
  // conserva y lo que se pierde, por fecha); nunca en silencio. Como el
  // ciclo viejo ya pasó, todo lo guardado queda fuera del nuevo y se
  // pierde: el diálogo lo dice antes de aceptar.
  const handleReanchor = () => {
    const preview = previewReanchor(eatOuts, overrides, startDate, todayISODate());
    const accepted = window.confirm(
      reanchorConfirmMessage(preview.keptEatOuts, preview.droppedEatOuts, preview.keptOverrides, preview.droppedOverrides)
    );
    if (!accepted) return;
    const summary = reanchorToToday();
    setReanchorNotice(
      summary.moved
        ? `El plan empieza hoy (${formatLongDate(summary.newStartDate)}). Días de comer fuera: ${summary.keptEatOuts} conservados en su fecha, ${summary.droppedEatOuts} perdidos. Recetas cambiadas a mano: ${summary.keptOverrides} conservadas, ${summary.droppedOverrides} perdidas.`
        : "El plan ya empezaba hoy: no se ha movido nada."
    );
    setSelectedDay(1);
  };

  // Días efectivos: el plan con los cambios manuales ya aplicados, con la
  // misma función que usa ShoppingPage (applyOverridesToDays). Sin cambios
  // manuales devuelve los días del plan tal cual.
  const effectiveDays = useMemo(
    () => applyOverridesToDays(plan.days, overrides, plan.input),
    [overrides, plan.days, plan.input]
  );
  const currentDay = useMemo(
    () => effectiveDays.find((day) => day.day === selectedDay) ?? effectiveDays[0],
    [effectiveDays, selectedDay]
  );
  const hasOverrides = Object.keys(overrides).length > 0;

  const peopleCount = plan.input.people > 0 ? plan.input.people : 1;
  const monthlyPerPerson = plan.input.people > 0 ? plan.totalEstimatedCost / plan.input.people : plan.totalEstimatedCost;
  const avgCoverage = plan.nutrientProgress.length > 0
    ? Math.round(plan.nutrientProgress.reduce((sum, item) => sum + Math.min(item.percentage, 100), 0) / plan.nutrientProgress.length)
    : 0;
  // kcal/día por persona: el total mensual es del hogar completo, así que
  // se divide por días y también por personas.
  const kcalPerPersonPerDay = plan.input.days > 0 ? plan.monthlyTotals.calories / plan.input.days / peopleCount : 0;

  // Objetivos y totales DEL DÍA por persona: plan.dailyTarget y los totales
  // del día son del hogar completo; dividir por personas no cambia los
  // porcentajes, pero sí muestra las cifras que corresponden a cada persona.
  // [0024] Objetivo de kcal del día seleccionado: con días libres es el
  // objetivo reequilibrado de ese día (ver plan.dailyTargetsPerPerson);
  // los objetivos de macros no cambian (el reequilibrio solo toca kcal).
  const dayTarget = {
    calories: plan.dailyTargetsPerPerson[selectedDay - 1] ?? plan.dailyTarget.calories / peopleCount,
    protein: plan.dailyTarget.protein / peopleCount,
    carbs: plan.dailyTarget.carbs / peopleCount,
    fat: plan.dailyTarget.fat / peopleCount
  };
  const dayPerPerson = currentDay
    ? {
        calories: currentDay.totals.calories / peopleCount,
        protein: currentDay.totals.protein / peopleCount,
        carbs: currentDay.totals.carbs / peopleCount,
        fat: currentDay.totals.fat / peopleCount,
        fiber: currentDay.totals.fiber / peopleCount
      }
    : null;
  const kcalPercentage = dayPerPerson ? Math.round(percentage(dayPerPerson.calories, dayTarget.calories)) : 0;
  const ringFill = Math.min(kcalPercentage, 100) / 100;
  const ringCircumference = 2 * Math.PI * 84;

  // Recetas elegibles para cambiar una comida: las mismas que ofrece
  // CalendarPage (permitidas por las restricciones del plan y conformes
  // al plan: <= 20 min, <= 5 ingredientes, <= 3,5 €/ración).
  const allowedByMeal = useMemo(() => getAllowedRecipesByMeal(plan.input), [plan.input]);

  const chooseRecipe = (mealType: MealType, recipeId: string) => {
    if (!currentDay) return;
    setOverrides((prev) => ({ ...prev, [`${currentDay.day}:${mealType}`]: recipeId }));
    const chosen = allowedByMeal[mealType]?.find((recipe) => recipe.id === recipeId);
    setSwapMessage(
      chosen
        ? `Cambiada la receta de ${mealLabels[mealType].toLowerCase()} por “${chosen.title}”.`
        : "Receta cambiada."
    );
    setSwapTarget(null);
  };

  const restoreOriginal = (mealType: MealType) => {
    if (!currentDay) return;
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[`${currentDay.day}:${mealType}`];
      return next;
    });
    setSwapMessage(`Receta original de ${mealLabels[mealType].toLowerCase()} restaurada.`);
  };

  // El formulario muestra cambios que aún no se han aplicado al plan
  // hasta pulsar "Generar nuevo plan" (incluidas las alergias escritas).
  const parsedAllergies = allergyInput.split(",").map((item) => item.trim()).filter(Boolean);
  const hasUnappliedChanges =
    formState.people !== plan.input.people ||
    formState.days !== plan.input.days ||
    formState.monthlyBudget !== plan.input.monthlyBudget ||
    formState.restrictions.vegetarian !== plan.input.restrictions.vegetarian ||
    formState.restrictions.vegan !== plan.input.restrictions.vegan ||
    formState.restrictions.glutenFree !== plan.input.restrictions.glutenFree ||
    formState.preferences.join(",") !== plan.input.preferences.join(",") ||
    formState.lifestyle !== plan.input.lifestyle ||
    parsedAllergies.join(",") !== plan.input.restrictions.allergies.join(",");

  // Si el plan inicial falló (PlannerProvider usa un plan vacío seguro),
  // se muestra el error con opción de reintentar en vez de romperse.
  if (!currentDay || !dayPerPerson) {
    return (
      <div className="page">
        <section className="empty-state">
          <p className="hero-kicker">Tu plan mensual</p>
          <h1>Tu Plan de Alimentación Mensual</h1>
          <p>No se pudo generar el plan. Revisa la configuración e inténtalo de nuevo.</p>
          {error ? <p role="alert">{error}</p> : null}
          <button className="btn btn--primary" onClick={generatePlan}>
            Reintentar
          </button>
        </section>
      </div>
    );
  }

  const dayMeals = currentDay.meals;

  return (
    <div className="page">
      {/* HERO — hoy, no el mes: qué día es, para cuántas personas y cuánto cuesta */}
      <section className="page-hero">
        {/* [0026-C-a] Fecha real del día seleccionado: «Hoy · martes, 8 de
            diciembre de 2026». Antes el día 1 era «Hoy» siempre, aunque
            hoy fuera el día 10 del ciclo. */}
        <p className="hero-kicker">
          {selectedDay === todayDay ? "Hoy" : `Día ${selectedDay}`} · {formatLongDate(dateISOForDay(startDate, selectedDay))} · Tu plan mensual
        </p>
        <h1>{selectedDay === todayDay ? "Tu día de hoy" : `Día ${selectedDay} de tu plan`}</h1>
        <p>
          {plan.input.days} días · {plan.input.people} {plan.input.people === 1 ? "persona" : "personas"} ·{" "}
          {formatNumber(monthlyPerPerson)}{"\u00A0"}€ por persona al mes ·{" "}
          {LIFESTYLE_MODES[plan.input.lifestyle ?? "pasivo"].label}
        </p>
        {planEnded ? (
          <p className="notice notice--warn" role="status" aria-live="polite">
            Tu plan de {plan.input.days} días terminó el {formatLongDate(planEndDate)}. Estás viendo el último día del
            ciclo terminado: empieza un plan nuevo hoy para volver a tener fechas reales.
          </p>
        ) : null}
        {reanchorNotice ? (
          <p className="notice" role="status" aria-live="polite">
            {reanchorNotice}
          </p>
        ) : null}
        <div className="toolbar">
          <button className="btn btn--primary" onClick={generatePlan}>
            Generar nuevo plan
          </button>
          <Link className="btn btn--ghost" to="/compras">
            Ver la compra
          </Link>
          {planEnded ? (
            <button className="btn btn--secondary" type="button" onClick={handleReanchor}>
              Empezar un plan nuevo hoy
            </button>
          ) : null}
        </div>
      </section>

      {/* ANILLO DEL DÍA — kcal consumidas frente al objetivo, por persona */}
      {/* [0013 lote A] .today-card: anillo a la izquierda y macros a la derecha
          en dos columnas (antes todo apilado en vertical y quedaba un gran
          vacío blanco a la derecha del anillo). En móvil (<=640px) las dos
          columnas se apilan y el anillo queda centrado. */}
      <section className="section-card today-card" aria-labelledby="today-ring-title">
        <h2 id="today-ring-title">Cómo va tu día</h2>
        <div className="today-card__main">
          <div className="today-card__ring">
            <div className="ring">
              <svg
                viewBox="0 0 200 200"
                role="img"
                aria-label={`${formatNumber(dayPerPerson.calories)} de ${formatNumber(dayTarget.calories)} kilocalorías por persona, ${kcalPercentage} por ciento del objetivo del día`}
              >
                <circle cx="100" cy="100" r="84" fill="none" stroke="#e5e7eb" strokeWidth="14" />
                <circle
                  cx="100"
                  cy="100"
                  r="84"
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${ringFill * ringCircumference} ${ringCircumference}`}
                  transform="rotate(-90 100 100)"
                />
              </svg>
              <p className="ring__value">
                <strong>{kcalPercentage}%</strong>
                <span>
                  {formatNumber(dayPerPerson.calories)} / {formatNumber(dayTarget.calories)}{"\u00A0"}kcal
                </span>
              </p>
            </div>
            <p className="today-card__target">Objetivo del día por persona: {formatNumber(dayTarget.calories)}{"\u00A0"}kcal.</p>
          </div>
          <div className="today-card__macros">
            {/* MACROS — proteína primero, luego hidratos y grasas */}
            <div aria-label="Macros del día por persona">
              {(
                [
                  { key: "protein", label: "Proteína", actual: dayPerPerson.protein, target: dayTarget.protein, unit: "g" },
                  { key: "carbs", label: "Hidratos de carbono", actual: dayPerPerson.carbs, target: dayTarget.carbs, unit: "g" },
                  { key: "fat", label: "Grasas", actual: dayPerPerson.fat, target: dayTarget.fat, unit: "g" }
                ] as const
              ).map((macro) => {
                const macroPercentage = Math.round(percentage(macro.actual, macro.target));
                return (
                  <div key={macro.key}>
                    <p>
                      <span>{macro.label}</span>{" "}
                      <span>
                        {formatNumber(macro.actual)} / {formatNumber(macro.target)} {macro.unit} · {macroPercentage}%
                      </span>
                    </p>
                    <div
                      className="macro-bar"
                      role="img"
                      aria-label={`${macro.label}: ${formatNumber(macro.actual)} de ${formatNumber(macro.target)} gramos, ${macroPercentage} por ciento`}
                    >
                      <div className="macro-bar__track">
                        <div className="macro-bar__fill" style={{ width: `${Math.min(macroPercentage, 100)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p>Fibra del día: {formatNumber(dayPerPerson.fiber)}{"\u00A0"}g por persona.</p>
          </div>
        </div>
      </section>

      {/* RESUMEN — coste, presupuesto, energía y cobertura, sin tablas */}
      <section aria-label="Resumen del plan">
        <div className="stat-grid">
        <div className="stat-card stat-card--accent">
          <span className="stat-value">{formatNumber(plan.totalEstimatedCost)}{"\u00A0"}€</span>
          <span className="stat-label">Coste total del mes</span>
          <span className={`badge ${plan.budgetStatus}`}>{budgetStatusLabel[plan.budgetStatus]}</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">{formatNumber(kcalPerPersonPerDay)}</span>
          <span className="stat-label">kcal/día por persona</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">{avgCoverage}%</span>
          <span className="stat-label">Cobertura nutricional media del mes</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">
            {plan.shoppingList.reduce((sum, group) => sum + group.items.length, 0)}
          </span>
          <span className="stat-label">productos en la lista de la compra</span>
        </div>
        </div>
      </section>

      {/* TIRA DE DÍAS — cambiar de día sin salir de la vista */}
      <nav className="day-strip" aria-label="Elegir día del plan">
        {effectiveDays.map((day) => (
          <button
            key={day.day}
            type="button"
            className={`chip ${day.day === selectedDay ? "chip--active" : ""}`}
            onClick={() => {
              setSelectedDay(day.day);
              setSwapTarget(null);
              setSwapMessage("");
            }}
            aria-pressed={day.day === selectedDay}
            aria-label={
              day.day === todayDay
                ? `Ver hoy, día ${day.day}, ${formatLongDate(dateISOForDay(startDate, day.day))}`
                : `Ver día ${day.day}, ${formatLongDate(dateISOForDay(startDate, day.day))}`
            }
          >
            {/* [0026-C-a] Fecha real en cada pastilla: «Hoy» solo en el día
                de hoy; el resto muestra «mar 8 dic», no el número solo. */}
            {day.day === todayDay ? "Hoy" : formatShortDate(dateISOForDay(startDate, day.day))}
          </button>
        ))}
      </nav>

      {/* PLAN DEL DÍA — una tarjeta por comida, con su botón Cambiar */}
      <section aria-labelledby="day-plan-title" aria-live="polite">
        <h2 id="day-plan-title">
          {selectedDay === todayDay
            ? "Tu plan de hoy"
            : `Plan del día ${selectedDay} · ${formatShortDate(dateISOForDay(startDate, selectedDay))}`}
        </h2>
        {hasOverrides ? (
          <p className="notice" role="status">
            Has cambiado recetas a mano: esos cambios se guardan en este navegador y ya están incluidos en la lista
            de la compra.
          </p>
        ) : null}
        {swapMessage ? (
          <p className="notice" role="status" aria-live="polite">
            {swapMessage}
          </p>
        ) : null}

        {/* 4 comidas: rejilla 2x2 (grid-2 existente) para que ninguna quede huérfana en una última fila sola. */}
        <div className="grid-2">
        {dayMeals.map((meal) => {
          const tags = meal.recipe.tags.join(" ").toLowerCase();
          const isVeg = tags.includes("vegano") || tags.includes("vegan") || tags.includes("vegetariano");
          const isGlutenFree = tags.includes("sin gluten") || tags.includes("sin_gluten") || tags.includes("gluten-free");
          const isSwapped = Boolean(overrides[`${currentDay.day}:${meal.mealType}`]);
          // [0024] Día libre: esta comida es comer fuera (receta sintética).
          const isEatOut = isEatOutRecipe(meal.recipe);
          const swapOpen = !isEatOut && swapTarget === meal.mealType;
          const candidates = (allowedByMeal[meal.mealType] ?? []).filter(
            (recipe) => recipe.id !== meal.recipe.id
          );
          // Nombres de ingredientes visibles (máx. 4): se calculan aquí
          // para renderizarlos como .meta-item en vez de unirlos con
          // " · " ([0023], mismo "·" colgando que la línea de metadatos).
          const ingredientNames = meal.scaledIngredients
            .slice(0, 4)
            .map((ing) => foodMap[ing.foodId]?.name)
            .filter((name): name is string => Boolean(name));
          const extraIngredients = meal.scaledIngredients.length - 4;
          return (
            <article key={`${currentDay.day}-${meal.mealType}`} className="meal-card">
              {/* [0026-C-b] Ilustración de plato: la imagen es decorativa
                  (el título está justo debajo, así que alt vacío); la de
                  comer fuera es una bolsa para llevar, no un plato. */}
              <div className="meal-card__media">
                <img
                  src={isEatOut ? getEatOutCardArt(meal.mealType) : getRecipeCardArt(meal.recipe)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="meal-card__body">
                {/* [0023] La pastilla "Airfryer" no salía aquí: los badges
                    se construyen a mano desde booleanos derivados (vegano,
                    sin gluten) y nunca se renderiza recipe.tags, donde vive
                    "airfryer". Recetas sí lo muestra porque renderiza los
                    tags con visibleTags. Se añade una sola vez, si la
                    receta lleva el tag (las 68 lo llevan). */}
                <p>
                  <span className="badge">{mealLabels[meal.mealType]}</span>{" "}
                  {meal.recipe.tags.includes("airfryer") ? <span className="badge">Airfryer</span> : null}{" "}
                  {isVeg ? <span className="badge badge--veg">Vegetariano</span> : null}{" "}
                  {isGlutenFree ? <span className="badge badge--gf">Sin gluten</span> : null}{" "}
                  {isSwapped ? <span className="badge">Cambiada a mano</span> : null}{" "}
                  {isEatOut ? <span className="badge">Comer fuera</span> : null}
                </p>
                <h3>{meal.recipe.title}</h3>
                {/* [0023] Metadatos en .meta-item (nowrap) con el "·" por
                    delante de cada dato salvo el primero: en texto corrido
                    el salto podía caer justo tras un "·" ("15 min · 162
                    kcal ·"). La línea solo parte ENTRE datos. */}
                {/* [0024] Comer fuera: sin minutos ni macros (no se
                    estiman), solo las kcal por persona. */}
                {isEatOut ? (
                  <p>
                    <span className="meta-item">{formatNumber(meal.nutrients.calories / peopleCount)}{"\u00A0"}kcal por persona</span>{" "}
                    <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>Macros no estimados</span>
                  </p>
                ) : (
                  <p>
                    <span className="meta-item">{meal.recipe.preparationMinutes}{"\u00A0"}min</span>{" "}
                    <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(meal.nutrients.calories / peopleCount)}{"\u00A0"}kcal por persona</span>{" "}
                    <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(meal.nutrients.protein / peopleCount)}{"\u00A0"}g de proteína</span>
                  </p>
                )}
                {isEatOut ? (
                  <p>Sin ingredientes del plan: esta comida no se compra.</p>
                ) : (
                  <p>
                    {ingredientNames.map((name, index) => (
                      <Fragment key={`${meal.recipe.id}-${index}`}>
                        {index > 0 ? " " : null}
                        <span className="meta-item">
                          {index > 0 ? <span aria-hidden="true">·{"\u00A0"}</span> : null}
                          {name}
                        </span>
                      </Fragment>
                    ))}
                    {extraIngredients > 0 ? (
                      <>
                        {" "}
                        <span className="meta-item">
                          <span aria-hidden="true">·{"\u00A0"}</span>+{extraIngredients} más
                        </span>
                      </>
                    ) : null}
                  </p>
                )}
                {isEatOut ? (
                  <div className="toolbar">
                    <Link className="btn btn--ghost" to="/calendario">
                      Cambiar o quitar en el calendario
                    </Link>
                  </div>
                ) : (
                  <div className="toolbar">
                    {/* [0013 lote A] «Cambiar» usa btn--secondary (definida en
                        css-fragmento-a.css): caja con borde y contraste
                        suficiente; btn--ghost quedaba en gris muy claro. */}
                    <button
                      className="btn btn--secondary"
                      type="button"
                      onClick={() => setSwapTarget(swapOpen ? null : meal.mealType)}
                      aria-expanded={swapOpen}
                      aria-controls={`swap-${meal.mealType}`}
                    >
                      {swapOpen ? "Cerrar" : "Cambiar"}
                    </button>
                    {isSwapped ? (
                      <button className="btn btn--ghost" type="button" onClick={() => restoreOriginal(meal.mealType)}>
                        Volver a la original
                      </button>
                    ) : null}
                  </div>
                )}

                {swapOpen ? (
                  <div id={`swap-${meal.mealType}`}>
                    <h4>Elige otra receta de {mealLabels[meal.mealType].toLowerCase()}</h4>
                    {candidates.length === 0 ? (
                      <div className="empty-state">
                        <p>No hay más recetas disponibles para este hueco con tus restricciones.</p>
                      </div>
                    ) : (
                      <ul>
                        {candidates.map((candidate) => {
                          const scaled = scaleSwappedIngredients(
                            candidate,
                            plan.input.people,
                            plan.input.restrictions.glutenFree
                          );
                          const nutrients = ingredientsToNutrients(scaled);
                          return (
                            <li key={candidate.id}>
                              <button
                                className="recipe-card"
                                type="button"
                                onClick={() => chooseRecipe(meal.mealType, candidate.id)}
                              >
                                <span>{candidate.title}</span>{" "}
                                <span>
                                  {candidate.preparationMinutes}
                                  {"\u00A0"}min · {formatNumber(nutrients.calories / peopleCount)}
                                  {"\u00A0"}kcal por persona
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
        </div>
      </section>

      {/* COBERTURA DE NUTRIENTES — detalle bajo demanda, no una tabla densa */}
      <section className="section-card" aria-labelledby="coverage-title">
        <h2 id="coverage-title">Cobertura de nutrientes</h2>
        <p>Media del mes: {avgCoverage}% de los objetivos. Vitamina D y B12 vegana quedan bajas por el tope del 25% de los refuerzos: es el comportamiento diseñado, no un error.</p>
        <button
          className="btn btn--ghost"
          type="button"
          onClick={() => setCoverageOpen((open) => !open)}
          aria-expanded={coverageOpen}
          aria-controls="coverage-detail"
        >
          {coverageOpen ? "Ocultar detalle por nutriente" : "Ver detalle por nutriente"}
        </button>
        {coverageOpen ? (
          <div id="coverage-detail">
            {plan.nutrientProgress.map((item) => {
              const itemPercentage = Math.round(item.percentage);
              return (
                <div key={item.nutrient}>
                  <p>
                    <span>{nutrientLabels[item.nutrient]}</span>{" "}
                    <span>
                      {formatNumber(item.actual)} / {formatNumber(item.target)} {nutrientUnits[item.nutrient]} ·{" "}
                      {itemPercentage}%
                    </span>
                  </p>
                  <div
                    className="macro-bar"
                    role="img"
                    aria-label={`${nutrientLabels[item.nutrient]}: ${itemPercentage} por ciento del objetivo mensual`}
                  >
                    <div className="macro-bar__track">
                      <div className="macro-bar__fill" style={{ width: `${Math.min(itemPercentage, 100)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </section>

      {/* ENLACES RÁPIDOS */}
      <nav className="toolbar" aria-label="Ir a otras vistas">
        <Link className="btn btn--ghost" to="/compras">
          Lista de compra · {plan.shoppingList.length} grupos · {formatNumber(plan.totalEstimatedCost)}{"\u00A0"}€
        </Link>
        <Link className="btn btn--ghost" to="/recetas">
          Ver recetas
        </Link>
        <Link className="btn btn--ghost" to="/calendario">
          Calendario semanal
        </Link>
      </nav>

      {/* CONFIGURA TU PLAN — secundario, colapsado por defecto */}
      <section className="form-card" aria-labelledby="config-title">
        <h2 id="config-title">Configura tu plan</h2>
        <button
          className="btn btn--ghost"
          type="button"
          onClick={() => setFormOpen((open) => !open)}
          aria-expanded={formOpen}
          aria-controls="config-form"
        >
          {formOpen ? "Ocultar configuración" : "Cambiar personas, días, presupuesto, alergias o modo de vida"}
        </button>
        {formOpen ? (
          <div id="config-form" className="form-grid">
            <div className="form-group">
              <label htmlFor="form-people">Personas</label>
              <input
                id="form-people"
                type="number"
                min={1}
                max={8}
                value={formState.people}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    people: Math.min(8, Math.max(1, Number(event.target.value) || 1))
                  }))
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="form-days">Días</label>
              <select
                id="form-days"
                value={formState.days}
                onChange={(event) =>
                  setFormState((current) => ({ ...current, days: Number(event.target.value) as 30 | 31 }))
                }
              >
                <option value={30}>30 días</option>
                <option value={31}>31 días</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="form-budget">Presupuesto/persona</label>
              <input
                id="form-budget"
                type="number"
                min={80}
                step={10}
                value={formState.monthlyBudget}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    monthlyBudget: Math.max(80, Number(event.target.value) || 80)
                  }))
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="form-lifestyle">Modo de vida</label>
              <select
                id="form-lifestyle"
                value={formState.lifestyle}
                onChange={(event) =>
                  setFormState((current) => ({ ...current, lifestyle: event.target.value as LifestyleMode }))
                }
              >
                {(Object.keys(LIFESTYLE_MODES) as LifestyleMode[]).map((mode) => (
                  <option key={mode} value={mode} title={LIFESTYLE_MODES[mode].description}>
                    {LIFESTYLE_MODES[mode].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="form-allergies">Alergias</label>
              <input
                id="form-allergies"
                type="text"
                placeholder="gluten, soja..."
                value={allergyInput}
                onChange={(event) => setAllergyInput(event.target.value)}
              />
            </div>

            <div className="toolbar">
              <label className="chip">
                <input
                  type="checkbox"
                  checked={formState.restrictions.vegetarian}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      restrictions: {
                        ...current.restrictions,
                        vegetarian: event.target.checked,
                        vegan: event.target.checked ? current.restrictions.vegan : false
                      }
                    }))
                  }
                />{" "}
                Vegetariano
              </label>

              <label className="chip">
                <input
                  type="checkbox"
                  checked={formState.restrictions.vegan}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      restrictions: {
                        ...current.restrictions,
                        vegan: event.target.checked,
                        vegetarian: event.target.checked ? true : current.restrictions.vegetarian
                      }
                    }))
                  }
                />{" "}
                Vegano
              </label>

              <label className="chip">
                <input
                  type="checkbox"
                  checked={formState.restrictions.glutenFree}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      restrictions: { ...current.restrictions, glutenFree: event.target.checked }
                    }))
                  }
                />{" "}
                Sin gluten
              </label>
            </div>

            {hasUnappliedChanges ? (
              <p className="notice notice--warn" role="status" aria-live="polite">
                Cambios sin aplicar, pulsa Generar nuevo plan
              </p>
            ) : null}
            {error ? (
              <p role="alert">{error}</p>
            ) : null}
            <button className="btn btn--primary" onClick={generatePlan}>
              Generar nuevo plan
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
