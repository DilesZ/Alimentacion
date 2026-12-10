import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { budgetStatusLabel, preferenceLabels, preferenceOptions, usePlanner } from "../app/PlannerProvider";
import { usePageMeta } from "../app/usePageMeta";
import { SwapPreviewPanel } from "../components/SwapPreview";
import { mealLabels } from "../data/catalog";
import { applyOverridesToDays, getAllowedRecipesByMeal } from "../lib/generator";
import { buildDayRows } from "../lib/dayRows";
import { watchNutrients } from "../lib/coverage";
import { currentOrNextMeal, DONE_MEALS_STORAGE_KEY, isMealDone, toggleDoneMeal, type DoneMealsMap } from "../lib/nextMeal";
import { regenerateConfirmMessage } from "../lib/regenerate";
import { dayRemaining } from "../lib/remaining";
import { describeSwap, type SwapMealValues } from "../lib/swapPreview";
import { usePersistentState } from "../lib/usePersistentState";
import { recipeDetailUrl } from "../lib/recipeLinks";
import { dateISOForDay, formatLongDate, formatShortDate, previewReanchor, reanchorConfirmMessage, todayISODate } from "../lib/dates";
import { getPageIllustration } from "../lib/media";
import {
  ALGAE_OIL_SUPPLEMENT,
  algaeOilEpaDhaMgPerDay,
  EPA_DHA_ADEQUATE_INTAKE_MG_PER_DAY,
  formatNumber,
  ingredientsToNutrients,
  monthlyCostWithAlgaeOil,
  nutrientLabels,
  nutrientUnits,
  percentage,
  round
} from "../lib/nutrition";
import { LIFESTYLE_MODES, type LifestyleMode, type MealType, type Recipe } from "../types";

// Mismo escalado que el generador y que CalendarPage (src/pages/CalendarPage.tsx):
// gramos por persona, para que una receta cambiada a mano tenga los mismos
// nutrientes que si la hubiera elegido el generador. [0036] Sin sustitución
// sin gluten: era código muerto (ver scaleRecipeIngredients en el
// generador) y "gluten_free_bread" ya no existe en el catálogo.
const scaleSwappedIngredients = (recipe: Recipe, people: number, _glutenFree: boolean) =>
  recipe.ingredients.map((ingredient) => ({ ...ingredient, grams: round(ingredient.grams * people) }));

// Fechas reales [0026-C-a]: el día 1 del plan es startDate y «Hoy» es el
// día real de hoy dentro del ciclo (todayDay), no el día 1. Si el plan
// terminó (todayDay null), se empieza por el último día y se avisa.
export default function HomePage() {
  const {
    allergyInput,
    error,
    formState,
    generatePlan,
    regeneratePreview,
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
  // [0027-A3] El día elegido persiste al navegar (localStorage): antes
  // eran 30 pastillas sin agrupar y la selección se perdía al salir de
  // Inicio. El día guardado se limita al plan actual (si el plan cambia
  // de 31 a 30 días, un día 31 guardado no vale); sin nada guardado, hoy
  // si hoy cae en el ciclo, o el último día si el ciclo terminó. La
  // semana visible se deriva del día elegido (no tiene estado propio):
  // así la tira y el contenido no se pueden desincronizar.
  const [storedDay, setStoredDay] = usePersistentState<number | null>("alimentacion:home-day-v1", null);
  const selectedDay =
    storedDay !== null && storedDay >= 1 && storedDay <= plan.input.days
      ? storedDay
      : (todayDay ?? plan.input.days);
  const weekCount = Math.ceil(plan.input.days / 7);
  const visibleWeekIndex = Math.floor((selectedDay - 1) / 7);
  const chooseDay = (day: number) => {
    setStoredDay(day);
    setSwapTarget(null);
    setSwapMessage("");
    setPreviewCandidate(null);
  };
  // [0030-B5] Esqueleto breve al cambiar de día: el contenido del día
  // es síncrono, así que sin esqueleto el cambio es un salto brusco
  // (las 5 filas aparecen de golpe). 150 ms de esqueleto amortiguan el
  // salto sin hacerse notar como espera. En la primera visita no hay
  // cambio que amortiguar: no se enseña.
  const [dayLoading, setDayLoading] = useState(false);
  const firstDayRef = useRef(true);
  useEffect(() => {
    if (firstDayRef.current) {
      firstDayRef.current = false;
      return;
    }
    setDayLoading(true);
    const timer = window.setTimeout(() => setDayLoading(false), 150);
    return () => window.clearTimeout(timer);
  }, [selectedDay]);
  // [0027-A2] Marcas de «hecha» por comida, por fecha del día (ver
  // src/lib/nextMeal.ts): solo estado local, no tocan el plan.
  const [doneMeals, setDoneMeals] = usePersistentState<DoneMealsMap>(DONE_MEALS_STORAGE_KEY, {});
  const [swapTarget, setSwapTarget] = useState<MealType | null>(null);
  // [0030-B2] Candidata elegida en «Cambiar»: primero se enseña la
  // vista previa del efecto en el día y solo después se confirma. Sin
  // candidata no hay vista previa; al cerrar el panel o cambiar de día
  // se descarta.
  const [previewCandidate, setPreviewCandidate] = useState<Recipe | null>(null);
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
    setStoredDay(1);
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

  // [0027-A1] Lo que queda del día, por persona (solo presentación):
  // el anillo enseña lo restante en grande y lo consumido en pequeño.
  const remaining = dayPerPerson
    ? dayRemaining(
        { calories: dayPerPerson.calories, protein: dayPerPerson.protein, carbs: dayPerPerson.carbs, fat: dayPerPerson.fat },
        { calories: dayTarget.calories, protein: dayTarget.protein, carbs: dayTarget.carbs, fat: dayTarget.fat }
      )
    : null;
  // [0027-A7] Los 3 nutrientes a vigilar este mes (los más bajos entre
  // los que el anillo no enseña): visibles sin desplegar.
  const watchedNutrients = useMemo(() => watchNutrients(plan.nutrientProgress), [plan.nutrientProgress]);
  // [0027-A2] La siguiente comida por hora, solo si el día que se mira
  // es hoy: en otro día no hay «ahora».
  const nowMeal = selectedDay === todayDay ? currentOrNextMeal(new Date()) : null;
  // [0027-A11] Anuncio corto del cambio de día para lectores de
  // pantalla (la sección del plan ya no anuncia su contenido entero).
  const dayAnnouncement = dayPerPerson
    ? `Día ${selectedDay}, ${formatLongDate(dateISOForDay(startDate, selectedDay))}: ${formatNumber(dayPerPerson.calories)} de ${formatNumber(dayTarget.calories)} kilocalorías por persona.`
    : "";

  // [0027-A4] «Generar nuevo plan» pregunta antes si hay cambios
  // manuales o días libres que se perderían; si el formulario no
  // cambió, no se pierde nada y se genera directo.
  const handleGeneratePlan = () => {
    const loss = regeneratePreview();
    if (loss.willLoseAnything && !window.confirm(regenerateConfirmMessage(loss))) return;
    generatePlan();
  };

  // Recetas elegibles para cambiar una comida: las mismas que ofrece
  // CalendarPage (permitidas por las restricciones del plan y conformes
  // al plan: <= 20 min, <= 5 ingredientes, <= 3,5 €/ración).
  const allowedByMeal = useMemo(() => getAllowedRecipesByMeal(plan.input), [plan.input]);

  // [0026-C-d] Filas compactas del día: el modelo de cada fila
  // (src/lib/dayRows.ts) se construye sobre el día efectivo, el mismo
  // que usan el anillo y los totales, así que la fila no puede
  // desincronizarse de ellos.
  const dayRows = useMemo(
    () =>
      currentDay
        ? buildDayRows(currentDay, { people: peopleCount, overrides, allowedByMeal })
        : [],
    [currentDay, peopleCount, overrides, allowedByMeal]
  );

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

  // [0026-C-d] Las comidas del día se leen a través de dayRows
  // (modelo en src/lib/dayRows.ts), no directamente de currentDay.meals.

  return (
    <div className="page">
      {/* HERO — hoy, no el mes: qué día es, para cuántas personas y cuánto cuesta */}
      <section className="page-hero">
        {/* [0026-C-a] Fecha real del día seleccionado: «Hoy · martes, 8 de
            diciembre de 2026». Antes el día 1 era «Hoy» siempre, aunque
            hoy fuera el día 10 del ciclo. [0027-A8] Sin «·» en el texto:
            los datos van en spans y el separador lo pone el CSS. */}
        <p className="hero-kicker">
          <span>{selectedDay === todayDay ? "Hoy" : `Día ${selectedDay}`}</span>
          <span>{formatLongDate(dateISOForDay(startDate, selectedDay))}</span>
          <span>Tu plan mensual</span>
        </p>
        <h1>{selectedDay === todayDay ? "Tu día de hoy" : `Día ${selectedDay} de tu plan`}</h1>
        {/* [0027-A8] Metadatos como flex con gap (ver styles.css): la
            línea parte entre datos, nunca tras un separador. [0027-A5]
            Las preferencias del plan se ven aquí, no solo en el
            formulario. */}
        <p className="meta-line">
          <span>
            {plan.input.days} días
          </span>
          <span>
            {plan.input.people} {plan.input.people === 1 ? "persona" : "personas"}
          </span>
          <span>
            {formatNumber(monthlyPerPerson)}
            {"\u00A0"}€ por persona al mes
          </span>
          <span>{LIFESTYLE_MODES[plan.input.lifestyle ?? "pasivo"].label}</span>
          {plan.input.preferences.map((preference) => (
            <span key={preference}>{preferenceLabels[preference] ?? preference}</span>
          ))}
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
          {/* [0027-A4] Pregunta antes si hay cambios que se perderían. */}
          <button className="btn btn--primary" onClick={handleGeneratePlan}>
            Generar nuevo plan
          </button>
          {/* [0027-A5] La configuración, visible en el hero: antes solo
              estaba al final de la página, colapsada. Abre el formulario
              y baja hasta él. */}
          <button
            className="btn btn--ghost"
            type="button"
            onClick={() => {
              setFormOpen(true);
              document.getElementById("config-title")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Configurar plan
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
                aria-label={
                  remaining && remaining.calories.over
                    ? `Te pasas por ${formatNumber(-remaining.calories.remaining)} kilocalorías: ${formatNumber(dayPerPerson.calories)} de ${formatNumber(dayTarget.calories)} por persona, ${kcalPercentage} por ciento del objetivo del día`
                    : `Te quedan ${formatNumber(remaining?.calories.remaining ?? 0)} kilocalorías de ${formatNumber(dayTarget.calories)} por persona: ${formatNumber(dayPerPerson.calories)} consumidas, ${kcalPercentage} por ciento del objetivo del día`
                }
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
              {/* [0027-A1] El número grande es lo que QUEDA del día (lo
                  que responde «¿puedo comer algo más?»); lo consumido va
                  en pequeño, debajo. Si el día va por encima del
                  objetivo, se dice tal cual, sin color de alarma. El
                  porcentaje y el relleno del anillo no cambian. */}
              <p className="ring__value">
                <strong>
                  {remaining
                    ? remaining.calories.over
                      ? `+${formatNumber(-remaining.calories.remaining)}`
                      : formatNumber(remaining.calories.remaining)
                    : formatNumber(dayPerPerson.calories)}
                </strong>
                <span>{remaining?.calories.over ? "kcal por encima del objetivo" : "kcal te quedan"}</span>
                <span>
                  {formatNumber(dayPerPerson.calories)} / {formatNumber(dayTarget.calories)}{"\u00A0"}kcal
                </span>
                <span>{kcalPercentage}% del objetivo</span>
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
                // [0027-A1] Como en el anillo: lo que queda en primer
                // lugar, lo consumido después.
                const macroRemaining = remaining?.[macro.key];
                return (
                  <div key={macro.key}>
                    <p>
                      <span>{macro.label}</span>{" "}
                      <span className="meta-line meta-line--inline">
                        <span>
                          {macroRemaining
                            ? macroRemaining.over
                              ? `Te pasas por ${formatNumber(-macroRemaining.remaining)} ${macro.unit}`
                              : `Te quedan ${formatNumber(macroRemaining.remaining)} ${macro.unit}`
                            : ""}
                        </span>
                        <span>
                          {formatNumber(macro.actual)} / {formatNumber(macro.target)} {macro.unit}
                        </span>
                        <span>{macroPercentage}%</span>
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

      {/* TIRA DE DÍAS POR SEMANAS — [0027-A3] como en Calendario: antes
          eran 30 pastillas sin agrupar y la selección se perdía al salir
          de Inicio. La semana visible y el día elegido persisten al
          navegar; «Hoy» es un botón fijo que vuelve al día de hoy. */}
      <nav className="day-strip-weeks" aria-label="Elegir día del plan">
        <div className="chip-row" role="group" aria-label="Elegir semana">
          {Array.from({ length: weekCount }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`chip${visibleWeekIndex === index ? " chip--active" : ""}`}
              onClick={() => chooseDay(index * 7 + 1)}
              aria-pressed={visibleWeekIndex === index}
              aria-label={`Ver semana ${index + 1}`}
            >
              Semana {index + 1}
            </button>
          ))}
          {todayDay !== null ? (
            <button className="btn btn--secondary" type="button" onClick={() => chooseDay(todayDay)}>
              Hoy
            </button>
          ) : null}
        </div>
        <div className="day-strip" aria-label="Elegir día de la semana">
          {effectiveDays.slice(visibleWeekIndex * 7, visibleWeekIndex * 7 + 7).map((day) => (
            <button
              key={day.day}
              type="button"
              className={`chip ${day.day === selectedDay ? "chip--active" : ""}`}
              onClick={() => chooseDay(day.day)}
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
        </div>
      </nav>

      {/* PLAN DEL DÍA — [0026-C-d] filas compactas estilo diario
          (MyFitnessPal) en vez de 4 tarjetas grandes: una fila por hueco
          con «nombre · ración · kcal» en primera línea y macros en
          segunda, con la miniatura de la ilustración de [0026-C-b]. El
          anillo y los totales del día no cambian; tampoco el plan. La
          pastilla «Airfryer» no se repite en cada fila (las 68 recetas la
          llevan): va una sola vez en el subtítulo de la sección. Sin el
          glifo «·» entre datos: la separación la hace el CSS (flex con
          gap), así que nada puede quedar colgando al final de línea ni
          encabezando la siguiente (H11). */}
      <section aria-labelledby="day-plan-title">
        <h2 id="day-plan-title">
          {selectedDay === todayDay ? (
            "Tu plan de hoy"
          ) : (
            <span className="meta-line meta-line--inline">
              <span>Plan del día {selectedDay}</span>
              <span>{formatShortDate(dateISOForDay(startDate, selectedDay))}</span>
            </span>
          )}
        </h2>
        {/* [0027-A11] Anuncio corto del cambio de día: la sección ya no
            anuncia su contenido entero (títulos, macros y botones de las
            4 filas). */}
        <p className="visually-hidden" aria-live="polite">
          {dayAnnouncement}
        </p>
        {/* [0027-A2] Qué toca ahora: la siguiente comida por hora, solo
            si el día que se mira es hoy. La fila destacada lleva el
            distintivo «Ahora toca»; después de la cena, el día ha
            terminado. */}
        {selectedDay === todayDay ? (
          nowMeal !== null ? (
            <p className="notice" role="status">
              Ahora toca: {mealLabels[nowMeal].toLowerCase()} —{" "}
              {dayRows.find((row) => row.mealType === nowMeal)?.title ?? ""}.
            </p>
          ) : (
            <p className="notice" role="status">
              El día ha terminado: las 5 comidas ya pasaron.
            </p>
          )
        ) : null}
        <p>Todas se cocinan en airfryer. Pulsa el nombre de una receta para ver su detalle.</p>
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

        {/* [0030-B5] Esqueleto breve al cambiar de día (ver dayLoading):
            las 5 filas aparecen de golpe sin él. */}
        {dayLoading ? (
          <ul className="day-rows" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <li key={index} className="day-row day-row--skeleton">
                <span className="skeleton skeleton--thumb" />
                <span className="skeleton-stack">
                  <span className="skeleton skeleton--line skeleton--line-wide" />
                  <span className="skeleton skeleton--line" />
                </span>
              </li>
            ))}
          </ul>
        ) : (
        <ul className="day-rows">
        {dayRows.map((row) => {
          const swapOpen = !row.isEatOut && swapTarget === row.mealType;
          // [0027-A2] La siguiente comida por hora se destaca en su fila
          // y cada fila se puede marcar como hecha (solo estado local).
          const isNext = nowMeal !== null && row.mealType === nowMeal;
          const dayDateISO = dateISOForDay(startDate, currentDay.day);
          const isDone = isMealDone(doneMeals, dayDateISO, row.mealType);
          const hasBadges =
            row.isVegetarian || row.isGlutenFree || row.isSwapped || row.isEatOut || isNext || isDone;
          const candidates = (allowedByMeal[row.mealType] ?? []).filter(
            (recipe) => recipe.id !== row.recipeId
          );
          const doneButton = (
            <button
              className="btn btn--ghost"
              type="button"
              onClick={() =>
                setDoneMeals((prev) => toggleDoneMeal(prev, dayDateISO, row.mealType))
              }
              aria-pressed={isDone}
            >
              {isDone ? "Quitar marca de hecha" : "Marcar como hecha"}
            </button>
          );
          return (
            <li
              key={`${currentDay.day}-${row.mealType}`}
              className={`day-row${isNext ? " day-row--next" : ""}${isDone ? " day-row--done" : ""}`}
            >
              {/* Miniatura de la ilustración de plato de [0026-C-b]
                  (decorativa: el título está justo al lado, alt vacío);
                  en comer fuera es la bolsa para llevar. */}
              <img
                className="day-row__thumb"
                src={row.art}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
              <div className="day-row__main">
                <p className="day-row__line1">
                  <span className="day-row__slot">{row.slotLabel}</span>{" "}
                  <Link
                    className="day-row__title"
                    to={recipeDetailUrl(row.recipeId)}
                    aria-label={`Ver el detalle de ${row.title}`}
                  >
                    {row.title}
                  </Link>{" "}
                  <span className="day-row__serving">{row.servingLabel}</span>{" "}
                  <span className="day-row__kcal">
                    {formatNumber(row.caloriesPerPerson)}{"\u00A0"}kcal por persona
                  </span>
                </p>
                {row.isEatOut ? (
                  <p className="day-row__line2">
                    {/* [0037] La ventana es del hueco, no de la receta: el
                        día libre también se come a su hora. */}
                    <span>{row.timeWindow}</span>
                    <span>Macros no estimados</span>
                  </p>
                ) : (
                  <p className="day-row__line2">
                    {/* [0037] Ventana horaria del hueco, primera en la
                        línea: «10:30–13:00» en la media mañana y su
                        ventana en cada una de las 5 filas. */}
                    <span>{row.timeWindow}</span>
                    <span>
                      Proteína {formatNumber(row.proteinPerPerson)}{"\u00A0"}g
                    </span>
                    <span>
                      Hidratos {formatNumber(row.carbsPerPerson)}{"\u00A0"}g
                    </span>
                    <span>
                      Grasas {formatNumber(row.fatPerPerson)}{"\u00A0"}g
                    </span>
                    <span>{row.preparationMinutes}{"\u00A0"}min</span>
                  </p>
                )}
                {row.isEatOut ? (
                  <p className="day-row__note">Sin ingredientes del plan: esta comida no se compra.</p>
                ) : null}
                {hasBadges ? (
                  <p className="day-row__badges">
                    {isNext ? <span className="badge">Ahora toca</span> : null}{" "}
                    {isDone ? <span className="badge">Hecha</span> : null}{" "}
                    {row.isVegetarian ? <span className="badge badge--veg">Vegetariano</span> : null}{" "}
                    {row.isGlutenFree ? <span className="badge badge--gf">Sin gluten</span> : null}{" "}
                    {row.isSwapped ? <span className="badge">Cambiada a mano</span> : null}{" "}
                    {row.isEatOut ? <span className="badge">Comer fuera</span> : null}
                  </p>
                ) : null}
                {row.isEatOut ? (
                  <div className="toolbar">
                    <Link className="btn btn--ghost" to="/calendario">
                      Cambiar o quitar en el calendario
                    </Link>
                    {doneButton}
                  </div>
                ) : (
                  <div className="toolbar">
                    {/* [0013 lote A] «Cambiar» usa btn--secondary: caja
                        con borde y contraste suficiente; btn--ghost
                        quedaba en gris muy claro. */}
                    <button
                      className="btn btn--secondary"
                      type="button"
                      onClick={() => {
                        setSwapTarget(swapOpen ? null : row.mealType);
                        setPreviewCandidate(null);
                      }}
                      aria-expanded={swapOpen}
                      aria-controls={`swap-${row.mealType}`}
                    >
                      {swapOpen ? "Cancelar" : "Cambiar"}
                    </button>
                    {row.isSwapped ? (
                      <button className="btn btn--ghost" type="button" onClick={() => restoreOriginal(row.mealType)}>
                        Volver a la original
                      </button>
                    ) : null}
                    {/* Comer fuera se sigue marcando en el Calendario
                        (B3 es nivel B, no esta pieza): desde la fila se
                        llega al mismo sitio que antes. */}
                    {row.canEatOut ? (
                      <Link className="btn btn--ghost" to="/calendario">
                        Comer fuera
                      </Link>
                    ) : null}
                    {doneButton}
                  </div>
                )}

                {swapOpen ? (
                  <div id={`swap-${row.mealType}`}>
                    <h4>Elige otra receta de {mealLabels[row.mealType].toLowerCase()}</h4>
                    {candidates.length === 0 ? (
                      <div className="empty-state">
                        <p>No hay más recetas disponibles para este hueco con tus restricciones.</p>
                      </div>
                    ) : previewCandidate ? (
                      // [0030-B2] Vista previa del efecto en el día antes
                      // de confirmar: el día pasaría de X a Y kcal (y los
                      // macros, el precio y el tiempo). «Cambiar por
                      // esta» aplica el cambio; «Cancelar» cierra el
                      // selector sin cambiar nada [0031].
                      (() => {
                        const currentMeal = currentDay.meals.find((meal) => meal.mealType === row.mealType);
                        const scaled = scaleSwappedIngredients(
                          previewCandidate,
                          plan.input.people,
                          plan.input.restrictions.glutenFree
                        );
                        const candidateNutrients = ingredientsToNutrients(scaled);
                        const currentValues: SwapMealValues = {
                          title: row.title,
                          caloriesPerPerson: row.caloriesPerPerson,
                          proteinPerPerson: row.proteinPerPerson,
                          carbsPerPerson: row.carbsPerPerson,
                          fatPerPerson: row.fatPerPerson,
                          minutes: row.preparationMinutes ?? currentMeal?.recipe.preparationMinutes ?? 0,
                          costPerServing: currentMeal?.recipe.budget.costPerServing ?? 0
                        };
                        const candidateValues: SwapMealValues = {
                          title: previewCandidate.title,
                          caloriesPerPerson: candidateNutrients.calories / peopleCount,
                          proteinPerPerson: candidateNutrients.protein / peopleCount,
                          carbsPerPerson: candidateNutrients.carbs / peopleCount,
                          fatPerPerson: candidateNutrients.fat / peopleCount,
                          minutes: previewCandidate.preparationMinutes,
                          costPerServing: previewCandidate.budget.costPerServing
                        };
                        const preview = describeSwap(
                          {
                            calories: dayPerPerson.calories,
                            protein: dayPerPerson.protein,
                            carbs: dayPerPerson.carbs,
                            fat: dayPerPerson.fat
                          },
                          currentValues,
                          candidateValues,
                          dayTarget.calories
                        );
                        return (
                          <SwapPreviewPanel
                            mealLabel={mealLabels[row.mealType]}
                            current={currentValues}
                            candidate={candidateValues}
                            preview={preview}
                            onConfirm={() => {
                              chooseRecipe(row.mealType, previewCandidate.id);
                              setPreviewCandidate(null);
                            }}
                            onCancel={() => {
                              setPreviewCandidate(null);
                              setSwapTarget(null);
                            }}
                          />
                        );
                      })()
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
                                onClick={() => setPreviewCandidate(candidate)}
                              >
                                <span>{candidate.title}</span>{" "}
                                {/* Sin «·» entre datos (igual que en las
                                    filas): flex con gap, la línea solo
                                    parte entre datos completos. */}
                                <span className="day-row__swap-meta">
                                  <span>
                                    {candidate.preparationMinutes}
                                    {"\u00A0"}min
                                  </span>
                                  <span>
                                    {formatNumber(nutrients.calories / peopleCount)}
                                    {"\u00A0"}kcal por persona
                                  </span>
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
            </li>
          );
        })}
        </ul>
        )}
      </section>

      {/* COBERTURA DE NUTRIENTES — [0027-A7] con contenido real: los 3
          nutrientes a vigilar (los más bajos del mes, sin contar kcal ni
          macros, que ya están en el anillo) visibles sin desplegar, y el
          detalle colapsado debajo, como antes. [0027-A6] Sin jerga: la
          explicación llana de por qué quedan bajos, en vez del «tope del
          25% de los refuerzos». */}
      <section className="section-card" aria-labelledby="coverage-title">
        <h2 id="coverage-title">Cobertura de nutrientes</h2>
        <p>Media del mes: {avgCoverage}% de los objetivos.</p>
        {watchedNutrients.length > 0 ? (
          <p>
            A vigilar este mes:{" "}
            {watchedNutrients.map((item, index) => (
              <span key={item.nutrient}>
                {index > 0 ? ", " : ""}
                {item.label} {item.percentage}%
              </span>
            ))}
            . Son los nutrientes que más cuesta cubrir con este plan.
          </p>
        ) : null}
        <p>
          Los alimentos que añaden vitaminas y minerales tienen un límite por día para no pasarse de kcal, así que
          algunos nutrientes quedan por debajo del objetivo. No es un error: es el equilibrio elegido entre kcal y
          nutrientes.
        </p>
        {/* OMEGA-3 (EPA+DHA) — [0043-L1]: sin pescado la comida no aporta
            EPA+DHA. La línea visible del suplemento diario de aceite de
            algas (cápsulas, no ingrediente: no hay aceite líquido de
            cocina a precio razonable en España). El suplemento va aparte
            de la compra; si compra + suplemento superan el presupuesto
            del modo, se marca como opcional (Muy activo). */}
        <p>
          Omega-3 (EPA+DHA): sin pescado, la comida no aporta EPA+DHA. Una cápsula al día de aceite de algas (
          {ALGAE_OIL_SUPPLEMENT.productName}, {algaeOilEpaDhaMgPerDay()} mg de EPA+DHA) cubre la ingesta
          adecuada de {EPA_DHA_ADEQUATE_INTAKE_MG_PER_DAY} mg/día y cuesta{" "}
          {formatNumber(ALGAE_OIL_SUPPLEMENT.monthlyCostEur)} €/mes por persona, aparte de la compra.
          {monthlyCostWithAlgaeOil(monthlyPerPerson) > plan.input.monthlyBudget
            ? " En este modo la compra + el suplemento superan el presupuesto, así que es opcional."
            : null}
        </p>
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
                    {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
                    <span className="meta-line meta-line--inline">
                      <span>
                        {formatNumber(item.actual)} / {formatNumber(item.target)} {nutrientUnits[item.nutrient]}
                      </span>
                      <span>{itemPercentage}%</span>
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
          {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
          <span className="meta-line meta-line--inline">
            <span>Lista de compra</span>
            <span>{plan.shoppingList.length} grupos</span>
            <span>{formatNumber(plan.totalEstimatedCost)}{"\u00A0"}€</span>
          </span>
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
          {formOpen ? "Ocultar configuración" : "Cambiar personas, días, presupuesto, alergias, modo de vida o preferencias"}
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

            {/* [0027-A5] Preferencias: el generador ya las aceptaba
                (preferredCuisineBonus), pero el formulario no tenía campo
                para cambiarlas. Marcar una hace que el plan prefiera
                recetas que encajen con ella; no cambia nada más. */}
            <fieldset className="form-group">
              <legend>Preferencias</legend>
              <p className="helper-text">El plan prefiere recetas que encajen con lo que marques.</p>
              <div className="chip-row">
                {preferenceOptions.map((option) => (
                  <label key={option} className="chip">
                    <input
                      type="checkbox"
                      checked={formState.preferences.includes(option)}
                      onChange={(event) =>
                        setFormState((current) => ({
                          ...current,
                          preferences: event.target.checked
                            ? [...current.preferences, option]
                            : current.preferences.filter((preference) => preference !== option)
                        }))
                      }
                    />{" "}
                    {preferenceLabels[option] ?? option}
                  </label>
                ))}
              </div>
            </fieldset>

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
            {/* [0027-A4] Pregunta antes si hay cambios que se perderían. */}
            <button className="btn btn--primary" onClick={handleGeneratePlan}>
              Generar nuevo plan
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
