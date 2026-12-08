import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { budgetStatusLabel, usePlanner } from "../app/PlannerProvider";
import { usePageMeta } from "../app/usePageMeta";
import { foodMap, mealLabels } from "../data/catalog";
import { getPageIllustration } from "../lib/media";
import { formatNumber, nutrientLabels, nutrientUnits } from "../lib/nutrition";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"];

export default function HomePage() {
  const { allergyInput, error, formState, generatePlan, plan, setAllergyInput, setFormState } = usePlanner();
  const [selectedDay, setSelectedDay] = useState(1);

  usePageMeta({
    title: "Inicio | Planificador Nutricional Saludable",
    description: "Resumen nutricional, configuracion del plan mensual y panel principal de planificacion alimentaria saludable.",
    keywords: "planificador nutricional, menu mensual, resumen nutricional, dieta saludable, paiporta",
    preloadImage: getPageIllustration("inicio")
  });

  const currentDay = useMemo(() => plan.days.find((day) => day.day === selectedDay) ?? plan.days[0], [plan, selectedDay]);
  const monthlyPerPerson = plan.input.people > 0 ? plan.totalEstimatedCost / plan.input.people : plan.totalEstimatedCost;
  const avgCoverage = Math.round(plan.nutrientProgress.reduce((sum, item) => sum + Math.min(item.percentage, 100), 0) / plan.nutrientProgress.length);
  // kcal/día por persona: el total mensual es del hogar completo, así que
  // se divide por días y también por personas.
  const peopleCount = plan.input.people > 0 ? plan.input.people : 1;
  const kcalPerPersonPerDay = plan.input.days > 0 ? plan.monthlyTotals.calories / plan.input.days / peopleCount : 0;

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
    parsedAllergies.join(",") !== plan.input.restrictions.allergies.join(",");

  // Si el plan inicial falló (PlannerProvider usa un plan vacío seguro),
  // se muestra el error con opción de reintentar en vez de romperse.
  if (!currentDay) {
    return (
      <div className="page-grid">
        <section className="panel">
          <p className="hero-kicker">Tu plan mensual</p>
          <h1>Tu Plan de Alimentación Mensual</h1>
          <p>No se pudo generar el plan. Revisa la configuración e inténtalo de nuevo.</p>
          {error ? <p className="error-text" role="alert">{error}</p> : null}
          <button className="btn btn--primary" onClick={generatePlan}>
            Reintentar
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="page-grid">
      {/* HERO - Kicker, título, subtítulo con días/personas/€ y acción principal */}
      <section className="hero-section">
        <div className="hero-content">
          <p className="hero-kicker">Tu plan mensual</p>
          <h1>Tu Plan de Alimentación Mensual</h1>
          <p className="hero-subtitle">
            {plan.input.days} días · {plan.input.people} personas · {formatNumber(monthlyPerPerson)}€ por persona
          </p>
        </div>
        <button className="btn btn--primary" onClick={generatePlan}>
          Generar nuevo plan
        </button>
      </section>

      {/* RESUMEN RÁPIDO - Tarjetas de resumen, la del coste destacada */}
      <section className="quick-stats">
        <div className="stat-card stat-card--accent stat-cost">
          <div className="stat-icon" aria-hidden="true">💰</div>
          <div className="stat-info">
            <span className="stat-value">{formatNumber(plan.totalEstimatedCost)}€</span>
            <span className="stat-label">Coste total</span>
          </div>
          <span className={`badge stat-badge ${plan.budgetStatus}`}>{budgetStatusLabel[plan.budgetStatus]}</span>
        </div>

        <div className="stat-card stat-nutrients">
          <div className="stat-icon" aria-hidden="true">📊</div>
          <div className="stat-info">
            <span className="stat-value">{avgCoverage}%</span>
            <span className="stat-label">Cobertura nutricional</span>
          </div>
          <div className="nutrient-bars" aria-hidden="true">
            {plan.nutrientProgress.slice(0, 6).map((item, _idx) => (
              <div key={item.nutrient} className="mini-bar">
                <div
                  className="mini-bar-fill"
                  style={{
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: COLORS[plan.nutrientProgress.indexOf(item) % COLORS.length]
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="stat-card stat-energy">
          <div className="stat-icon" aria-hidden="true">⚡</div>
          <div className="stat-info">
            <span className="stat-value">{formatNumber(kcalPerPersonPerDay)}</span>
            <span className="stat-label">kcal/día persona</span>
          </div>
        </div>

        <div className="stat-card stat-shopping">
          <div className="stat-icon" aria-hidden="true">🛒</div>
          <div className="stat-info">
            <span className="stat-value">{plan.shoppingList.reduce((sum, group) => sum + group.items.length, 0)}</span>
            <span className="stat-label">productos</span>
          </div>
        </div>
      </section>

      {/* FORMULARIO COMPACTO - Mismos ids, etiquetas, htmlFor y aria */}
      <section className="panel compact-form">
        <div className="panel-header">
          <h2>Configura tu plan</h2>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="form-people">Personas</label>
            <input
              id="form-people"
              type="number"
              min={1}
              max={8}
              value={formState.people}
              onChange={(event) => setFormState((current) => ({ ...current, people: Math.min(8, Math.max(1, Number(event.target.value) || 1)) }))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-days">Días</label>
            <select
              id="form-days"
              value={formState.days}
              onChange={(event) => setFormState((current) => ({ ...current, days: Number(event.target.value) as 30 | 31 }))}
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
              onChange={(event) => setFormState((current) => ({ ...current, monthlyBudget: Math.max(80, Number(event.target.value) || 80) }))}
            />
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
        </div>

        <div className="form-row tags-row toolbar">
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={formState.restrictions.vegetarian}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  restrictions: { ...current.restrictions, vegetarian: event.target.checked, vegan: event.target.checked ? current.restrictions.vegan : false }
                }))
              }
            />
            <span aria-hidden="true">🌱</span> Vegetariano
          </label>

          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={formState.restrictions.vegan}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  restrictions: { ...current.restrictions, vegan: event.target.checked, vegetarian: event.target.checked ? true : current.restrictions.vegetarian }
                }))
              }
            />
            <span aria-hidden="true">🌿</span> Vegano
          </label>

          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={formState.restrictions.glutenFree}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  restrictions: { ...current.restrictions, glutenFree: event.target.checked }
                }))
              }
            />
            <span aria-hidden="true">🚫</span> Sin gluten
          </label>
        </div>

        {hasUnappliedChanges ? (
          <p className="unapplied-changes-note" role="status" aria-live="polite">⚠️ Cambios sin aplicar, pulsa Generar nuevo plan</p>
        ) : null}
        {error ? <p className="error-text" role="alert">{error}</p> : null}
      </section>

      {/* VISTA DIARIA PRINCIPAL - Timeline de comidas del día elegido */}
      <section className="day-view">
        <div className="day-header">
          <h2><span aria-hidden="true">📅</span> Día {selectedDay}</h2>
          <div className="day-nav">
            {plan.days.slice(0, 7).map((day) => (
              <button
                key={day.day}
                type="button"
                className={`day-button ${day.day === selectedDay ? "active" : ""}`}
                onClick={() => setSelectedDay(day.day)}
                aria-pressed={day.day === selectedDay}
                aria-label={`Ver día ${day.day}`}
              >
                {day.day}
              </button>
            ))}
          </div>
        </div>

        <div className="day-content" aria-live="polite">
          <div className="meals-timeline">
            {currentDay.meals.map((meal) => (
              <article key={`${currentDay.day}-${meal.mealType}`} className="timeline-meal">
                <div className="meal-time">
                  <span className="meal-type-badge">{mealLabels[meal.mealType]}</span>
                  <span className="meal-time-label">{meal.recipe.preparationMinutes} min</span>
                </div>

                <div className="meal-details">
                  <h3>{meal.recipe.title}</h3>
                  <div className="meal-ingredients">
                    {meal.scaledIngredients.slice(0, 4).map((ing) => (
                      <span key={`${meal.recipe.id}-${ing.foodId}`} className="ingredient-tag">
                        {foodMap[ing.foodId].name}
                      </span>
                    ))}
                    {meal.scaledIngredients.length > 4 && (
                      <span className="ingredient-tag more">+{meal.scaledIngredients.length - 4}</span>
                    )}
                  </div>
                </div>

                <div className="meal-nutrients">
                  <div className="nutrient-pill">
                    <span>{formatNumber(meal.nutrients.calories)}</span>
                    <small>kcal</small>
                  </div>
                  <div className="nutrient-pill">
                    <span>{formatNumber(meal.nutrients.protein)}</span>
                    <small>g prot</small>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="day-summary-compact">
            <div className="summary-item">
              <span className="summary-icon" aria-hidden="true">🔥</span>
              <span className="summary-value">{formatNumber(currentDay.totals.calories)}</span>
              <span className="summary-label">kcal</span>
            </div>
            <div className="summary-item">
              <span className="summary-icon" aria-hidden="true">🥩</span>
              <span className="summary-value">{formatNumber(currentDay.totals.protein)}</span>
              <span className="summary-label">proteína</span>
            </div>
            <div className="summary-item">
              <span className="summary-icon" aria-hidden="true">🥗</span>
              <span className="summary-value">{formatNumber(currentDay.totals.fiber)}</span>
              <span className="summary-label">fibra</span>
            </div>
            <div className="summary-item">
              <span className="summary-icon" aria-hidden="true">💧</span>
              <span className="summary-value">{formatNumber(currentDay.totals.carbs)}</span>
              <span className="summary-label">carbs</span>
            </div>
          </div>
        </div>
      </section>

      {/* COBERTURA DE NUTRIENTES - Barras por nutriente con objetivo mensual */}
      <section className="panel">
        <div className="panel-header">
          <h2><span aria-hidden="true">📈</span> Cobertura de nutrientes</h2>
          <span className="panel-subtitle">Objetivos mensuales</span>
        </div>

        <div className="simple-nutrient-grid">
          {plan.nutrientProgress.map((item) => (
            <div key={item.nutrient} className="nutrient-card">
              <div className="nutrient-header">
                <span className="nutrient-name">{nutrientLabels[item.nutrient]}</span>
                <span className={`nutrient-value ${item.percentage >= 90 ? "good" : item.percentage >= 70 ? "ok" : "low"}`}>
                  {Math.round(item.percentage)}%
                </span>
              </div>
              <div className="nutrient-bar">
                <div
                  className="nutrient-bar-fill"
                  style={{
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: item.percentage >= 90 ? "#10b981" : item.percentage >= 70 ? "#f59e0b" : "#ef4444"
                  }}
                />
              </div>
              <div className="nutrient-detail">
                <span>{formatNumber(item.actual)} / {formatNumber(item.target)} {nutrientUnits[item.nutrient]}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COMPRA Y ENLACES RÁPIDOS */}
      <section className="quick-links">
        <Link to="/compras" className="quick-link-card">
          <span className="link-icon" aria-hidden="true">🛒</span>
          <div className="link-content">
            <strong>Lista de compra</strong>
            <span>{plan.shoppingList.length} grupos · {formatNumber(plan.totalEstimatedCost)}€</span>
          </div>
          <span className="link-arrow" aria-hidden="true">→</span>
        </Link>

        <Link to="/recetas" className="quick-link-card">
          <span className="link-icon" aria-hidden="true">📖</span>
          <div className="link-content">
            <strong>Ver recetas</strong>
            <span>Explora todas las opciones</span>
          </div>
          <span className="link-arrow" aria-hidden="true">→</span>
        </Link>

        <Link to="/calendario" className="quick-link-card">
          <span className="link-icon" aria-hidden="true">📅</span>
          <div className="link-content">
            <strong>Calendario semanal</strong>
            <span>Vista por semanas</span>
          </div>
          <span className="link-arrow" aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
