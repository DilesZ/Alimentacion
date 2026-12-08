import { useEffect, useMemo, useRef, useState } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { usePlanner } from "../app/PlannerProvider";
import { getAllowedRecipesByMeal } from "../lib/generator";
import { usePersistentState } from "../lib/usePersistentState";
import { foodMap, mealLabels } from "../data/catalog";
import { getPageIllustration } from "../lib/media";
import { addNutrients, emptyNutrients, formatNumber, ingredientsToNutrients, percentage, round } from "../lib/nutrition";
import { MealType, Recipe } from "../types";

const mealIcons: Record<string, string> = {
  desayuno: "🌅",
  comida: "☀️",
  merienda: "🟠",
  cena: "🌙"
};

// Mismo escalado que el generador (src/lib/generator.ts): gramos por persona
// y sustitución sin gluten, para que una receta cambiada a mano tenga los
// mismos nutrientes que si la hubiera elegido el generador.
const scaleSwappedIngredients = (recipe: Recipe, people: number, glutenFree: boolean) =>
  recipe.ingredients.map((ingredient) => {
    let foodId = ingredient.foodId;
    if (glutenFree && foodId === "whole_bread") foodId = "gluten_free_bread";
    if (glutenFree && foodId === "whole_pasta") foodId = "gluten_free_pasta";
    return { ...ingredient, foodId, grams: round(ingredient.grams * people) };
  });

export default function CalendarPage() {
  const { plan } = usePlanner();
  // Cambios manuales: "dia:tipoComida" -> id de la receta elegida a mano.
  // Se guardan en localStorage y sobreviven entre sesiones.
  const [overrides, setOverrides] = usePersistentState<Record<string, string>>("alimentacion:calendar-overrides-v1", {});
  const [weekIndex, setWeekIndex] = usePersistentState<number>("alimentacion:calendar-week-v1", 0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  // Hueco con la lista de recetas elegibles abierta ("Día:tipoComida").
  const [swapTarget, setSwapTarget] = useState<{ day: number; mealType: MealType } | null>(null);

  usePageMeta({
    title: "Calendario | Planificador Nutricional Saludable",
    description: "Planificacion semanal con calendario de comidas.",
    keywords: "calendario de comidas, meal planner, planificacion semanal, menu semanal",
    preloadImage: getPageIllustration("calendario")
  });

  // Al regenerar el plan (nuevo plan.days) los cambios manuales dejan de
  // tener sentido y se limpian. En el primer montaje no se limpia nada,
  // para no borrar los cambios guardados en localStorage.
  const prevPlanDaysRef = useRef(plan.days);
  useEffect(() => {
    if (prevPlanDaysRef.current !== plan.days) {
      prevPlanDaysRef.current = plan.days;
      setWeekIndex(0);
      setOverrides({});
    }
  }, [plan.days, setOverrides, setWeekIndex]);

  const calendarDays = useMemo(() => {
    if (Object.keys(overrides).length === 0) {
      return plan.days;
    }
    const allowedByMeal = getAllowedRecipesByMeal(plan.input);
    return plan.days.map((day) => {
      let changed = false;
      const meals = day.meals.map((meal) => {
        const overrideId = overrides[`${day.day}:${meal.mealType}`];
        if (!overrideId || overrideId === meal.recipe.id) {
          return meal;
        }
        const replacement = allowedByMeal[meal.mealType]?.find((recipe) => recipe.id === overrideId);
        if (!replacement) {
          return meal;
        }
        changed = true;
        const scaledIngredients = scaleSwappedIngredients(replacement, plan.input.people, plan.input.restrictions.glutenFree);
        return {
          ...meal,
          recipe: replacement,
          scaledIngredients,
          nutrients: ingredientsToNutrients(scaledIngredients),
          notes: [`Receta cambiada manualmente. Receta original: ${meal.recipe.title}.`]
        };
      });
      if (!changed) {
        return day;
      }
      return {
        ...day,
        meals,
        totals: meals.reduce((total, meal) => addNutrients(total, meal.nutrients), emptyNutrients())
      };
    });
  }, [overrides, plan.days, plan.input]);

  const weekCount = Math.ceil(calendarDays.length / 7);
  const visibleWeek = useMemo(() => calendarDays.slice(weekIndex * 7, weekIndex * 7 + 7), [calendarDays, weekIndex]);

  const selectedDayData = selectedDay ? calendarDays.find(d => d.day === selectedDay) : null;

  const weekCalories = visibleWeek.reduce((sum, day) => sum + day.totals.calories, 0);
  const weekProtein = visibleWeek.reduce((sum, day) => sum + day.totals.protein, 0);
  // Los totales de la semana son del hogar completo: se dividen por el
  // número de días visibles (la última semana puede tener menos de 7)
  // y por personas, para mostrar kcal/proteína por persona y día.
  const visibleDayCount = Math.max(1, visibleWeek.length);
  const peopleCount = plan.input.people > 0 ? plan.input.people : 1;
  const weekCaloriesPerPersonPerDay = weekCalories / visibleDayCount / peopleCount;
  const weekProteinPerPersonPerDay = weekProtein / visibleDayCount / peopleCount;

  const hasOverrides = Object.keys(overrides).length > 0;

  // Aplica la receta elegida en la lista de "Cambiar receta" para ese
  // hueco. Solo se ofrecen recetas permitidas por las restricciones del
  // plan (mismo filtro que usa el generador); calendarDays ya recalcula
  // ingredientes/nutrientes escalados y el cambio persiste en
  // localStorage a través de `overrides`.
  const chooseRecipe = (day: number, mealType: MealType, recipeId: string) => {
    setOverrides((prev) => ({ ...prev, [`${day}:${mealType}`]: recipeId }));
    setSwapTarget(null);
  };

  const resetOverrides = () => setOverrides({});

  return (
    <div className="page-grid">
      {/* HERO */}
      <section className="hero-section calendar-hero">
        <div className="hero-content">
          <h1>Calendario</h1>
          <p className="hero-subtitle">
            {plan.days.length} días · {weekCount} semanas
          </p>
          <div className="hero-actions no-print">
            <button className="btn btn--primary" type="button" onClick={() => window.print()}>
              <span aria-hidden="true">🖨️</span> Imprimir plan mensual
            </button>
            {hasOverrides && (
              <button className="btn btn--ghost" type="button" onClick={resetOverrides}>
                Restablecer cambios manuales
              </button>
            )}
          </div>
          {hasOverrides && (
            <p className="calendar-note" role="status" aria-live="polite">
              Has cambiado recetas a mano: estos cambios se guardan en este navegador y ya están incluidos en la lista de la compra.
            </p>
          )}
        </div>
      </section>

      {/* SELECCIÓN DE SEMANA */}
      <section className="week-tabs-container">
        <div className="week-nav">
          <button
            className="nav-btn"
            type="button"
            onClick={() => setWeekIndex(v => Math.max(0, v - 1))}
            disabled={weekIndex === 0}
            aria-label="Semana anterior"
          >
            ◀
          </button>

          <div className="week-pills">
            {Array.from({ length: weekCount }, (_, i) => (
              <button
                key={i}
                className={`week-pill ${weekIndex === i ? "active" : ""}`}
                type="button"
                onClick={() => setWeekIndex(i)}
                aria-pressed={weekIndex === i}
                aria-label={`Ver semana ${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            className="nav-btn"
            type="button"
            onClick={() => setWeekIndex(v => Math.min(weekCount - 1, v + 1))}
            disabled={weekIndex === weekCount - 1}
            aria-label="Semana siguiente"
          >
            ▶
          </button>
        </div>
      </section>

      {/* RESUMEN DE LA SEMANA */}
      <section className="week-summary" aria-label="Resumen de la semana visible">
        <div className="summary-card">
          <span className="summary-icon" aria-hidden="true">🔥</span>
          <div className="summary-content">
            <span className="summary-value">{formatNumber(weekCaloriesPerPersonPerDay)}</span>
            <span className="summary-label">kcal/día persona</span>
          </div>
        </div>
        <div className="summary-card">
          <span className="summary-icon" aria-hidden="true">🥩</span>
          <div className="summary-content">
            <span className="summary-value">{formatNumber(weekProteinPerPersonPerDay)}</span>
            <span className="summary-label">g proteína/día persona</span>
          </div>
        </div>
        <div className="summary-card">
          <span className="summary-icon" aria-hidden="true">📅</span>
          <div className="summary-content">
            <span className="summary-value">Semana {weekIndex + 1}</span>
            <span className="summary-label">Días {visibleWeek[0]?.day} - {visibleWeek[visibleWeek.length - 1]?.day}</span>
          </div>
        </div>
      </section>

      {/* TIRA SEMANAL: un día por tarjeta, desplazable en horizontal en móvil */}
      <section className="week-strip" aria-label="Días de la semana visible">
        {visibleWeek.map((day) => {
          const energyPct = percentage(day.totals.calories, plan.dailyTarget.calories);
          const isSelected = selectedDay === day.day;
          // Día activo: el seleccionado; si no hay ninguno, el primer día
          // de la semana visible, para que la tira siempre tenga un día
          // destacado.
          const isToday = isSelected || (selectedDay === null && day.day === visibleWeek[0]?.day);

          return (
            <div
              key={day.day}
              className={`week-day day-card ${isToday ? "week-day--today" : ""} ${isSelected ? "selected" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Día ${day.day}: ver detalle`}
              onClick={() => setSelectedDay(isSelected ? null : day.day)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedDay(isSelected ? null : day.day);
                }
              }}
            >
              <div className="day-header">
                <span className="day-num">Día {day.day}</span>
                <span className={`energy-badge ${energyPct >= 90 ? "good" : energyPct >= 70 ? "ok" : "low"}`}>
                  {Math.round(energyPct)}%
                </span>
              </div>

              <div className="day-meals-compact">
                {day.meals.map((meal) => (
                  <div key={meal.mealType} className="meal-row-compact">
                    <span className="meal-icon" aria-hidden="true">{mealIcons[meal.mealType]}</span>
                    <span className="meal-name" title={meal.recipe.title}>{meal.recipe.title}</span>
                    <span className="meal-cal">{formatNumber(meal.nutrients.calories)}</span>
                  </div>
                ))}
              </div>

              <div className="day-totals">
                <span>
                  <span aria-hidden="true">🔥</span> {formatNumber(day.totals.calories)} kcal
                </span>
                <span>
                  <span aria-hidden="true">🥩</span> {formatNumber(day.totals.protein)}g
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* DETALLE DEL DÍA SELECCIONADO */}
      {selectedDayData && (
        <section className="day-detail panel">
          <div className="panel-header">
            <h2>
              <span aria-hidden="true">📋</span> Detalle del Día {selectedDayData.day}
            </h2>
            <button className="close-btn" type="button" onClick={() => setSelectedDay(null)} aria-label="Cerrar detalle del día">✕</button>
          </div>

          <div className="day-detail-content">
            {selectedDayData.meals.map((meal) => {
              const allowedRecipes = getAllowedRecipesByMeal(plan.input)[meal.mealType] ?? [];
              const isSwapOpen = swapTarget?.day === selectedDayData.day && swapTarget?.mealType === meal.mealType;
              return (
              <div key={meal.mealType} className="detail-meal">
                <div className="detail-meal-header">
                  <span className="detail-meal-icon" aria-hidden="true">{mealIcons[meal.mealType]}</span>
                  <div>
                    <h3>{mealLabels[meal.mealType]}</h3>
                    <span className="detail-time">
                      <span aria-hidden="true">⏱️</span> {meal.recipe.preparationMinutes} min
                    </span>
                  </div>
                </div>

                <h4>{meal.recipe.title}</h4>

                <div className="detail-meal-actions no-print">
                  <button
                    className="swap-btn"
                    type="button"
                    onClick={() => setSwapTarget(isSwapOpen ? null : { day: selectedDayData.day, mealType: meal.mealType })}
                    aria-expanded={isSwapOpen}
                    aria-controls={`swap-options-${selectedDayData.day}-${meal.mealType}`}
                  >
                    <span aria-hidden="true">🔄</span> Cambiar receta
                  </button>
                  {overrides[`${selectedDayData.day}:${meal.mealType}`] ? (
                    <span className="changed-badge">Cambiada por ti</span>
                  ) : null}
                </div>

                {isSwapOpen ? (
                  <div
                    className="swap-options no-print"
                    id={`swap-options-${selectedDayData.day}-${meal.mealType}`}
                    role="group"
                    aria-label={`Recetas disponibles para ${mealLabels[meal.mealType]} del día ${selectedDayData.day}`}
                  >
                    <p className="swap-options-title">
                      Elige una receta ({allowedRecipes.length} disponibles para este hueco):
                    </p>
                    <ul className="swap-options-list">
                      {allowedRecipes.map((option) => {
                        const isCurrent = option.id === meal.recipe.id;
                        const optionNutrients = ingredientsToNutrients(
                          scaleSwappedIngredients(option, plan.input.people, plan.input.restrictions.glutenFree)
                        );
                        return (
                          <li key={option.id}>
                            <button
                              type="button"
                              className="swap-option"
                              disabled={isCurrent}
                              aria-current={isCurrent ? true : undefined}
                              onClick={() => chooseRecipe(selectedDayData.day, meal.mealType, option.id)}
                            >
                              <span className="swap-option-title">{option.title}</span>
                              <span className="swap-option-meta">
                                <span aria-hidden="true">⏱️</span> {option.preparationMinutes} min ·{" "}
                                <span aria-hidden="true">🔥</span> {formatNumber(optionNutrients.calories)} kcal
                              </span>
                              {isCurrent ? <span className="swap-option-current">Receta actual</span> : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <button type="button" className="swap-cancel" onClick={() => setSwapTarget(null)}>
                      Cancelar
                    </button>
                  </div>
                ) : null}

                <div className="detail-nutrients">
                  <span>
                    <span aria-hidden="true">🔥</span> {formatNumber(meal.nutrients.calories)} kcal
                  </span>
                  <span>
                    <span aria-hidden="true">🥩</span> {formatNumber(meal.nutrients.protein)}g
                  </span>
                  <span>
                    <span aria-hidden="true">🥗</span> {formatNumber(meal.nutrients.fiber)}g fibra
                  </span>
                </div>

                <div className="detail-ingredients">
                  <strong>Ingredientes:</strong>
                  <div className="ing-tags">
                    {meal.scaledIngredients.slice(0, 5).map((ing) => (
                      <span key={ing.foodId} className="ing-tag">
                        {foodMap[ing.foodId]?.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VERSIÓN PARA IMPRIMIR (PDF): solo visible en @media print */}
      <section className="print-only" aria-hidden="true">
        <h1>Plan mensual — Planificador Nutricional Saludable</h1>
        <p>
          {plan.days.length} días · {plan.input.people} personas · {formatNumber(plan.input.monthlyBudget)} € por persona y mes
        </p>
        {calendarDays.map((day) => (
          <div key={day.day} className="print-day">
            <h2>Día {day.day} — {formatNumber(day.totals.calories)} kcal</h2>
            <ul>
              {day.meals.map((meal) => (
                <li key={meal.mealType}>
                  {mealLabels[meal.mealType]}: {meal.recipe.title} ({formatNumber(meal.nutrients.calories)} kcal, {meal.recipe.preparationMinutes} min)
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
