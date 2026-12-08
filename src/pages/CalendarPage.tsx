import { useEffect, useMemo, useRef, useState } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { usePlanner } from "../app/PlannerProvider";
import { eatOutPresetLabel, getAllowedRecipesByMeal, isEatOutRecipe } from "../lib/generator";
import { usePersistentState } from "../lib/usePersistentState";
import { foodMap, mealLabels } from "../data/catalog";
import { addNutrients, emptyNutrients, formatNumber, ingredientsToNutrients, percentage, round } from "../lib/nutrition";
import { EAT_OUT_MAX_KCAL, EAT_OUT_MIN_KCAL, EAT_OUT_PRESETS, LIFESTYLE_MODES, EatOutMealType, EatOutPresetId, MealType, Recipe } from "../types";

// Mismo escalado que el generador (src/lib/generator.ts): gramos por persona
// y sustitución sin gluten, para que una receta cambiada a mano tenga los
// mismos nutrientes que si la hubiera elegido el generador.
const scaleSwappedIngredients = (recipe: Recipe, people: number, glutenFree: boolean) =>
  recipe.ingredients.map((ingredient) => {
    let foodId = ingredient.foodId;
    if (glutenFree && foodId === "whole_bread") foodId = "gluten_free_bread";
    // [0022] Sin sustitución de pasta: ninguna receta usa pasta y
    // "gluten_free_pasta" no existe en el catálogo.
    return { ...ingredient, foodId, grams: round(ingredient.grams * people) };
  });

export default function CalendarPage() {
  const { plan, eatOuts, applyEatOuts } = usePlanner();
  // Cambios manuales: "dia:tipoComida" -> id de la receta elegida a mano.
  // Se guardan en localStorage y sobreviven entre sesiones.
  const [overrides, setOverrides] = usePersistentState<Record<string, string>>("alimentacion:calendar-overrides-v1", {});
  const [weekIndex, setWeekIndex] = usePersistentState<number>("alimentacion:calendar-week-v1", 0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  // Hueco con la lista de recetas elegibles abierta ("Día:tipoComida").
  const [swapTarget, setSwapTarget] = useState<{ day: number; mealType: MealType } | null>(null);
  // Día libre [0024]: hueco con el formulario "Comer fuera" abierto
  // ("Día:comida/cena"), preset elegido y kcal a mano si es personalizado.
  const [eatOutTarget, setEatOutTarget] = useState<{ day: number; mealType: EatOutMealType } | null>(null);
  const [eatOutPreset, setEatOutPreset] = useState<EatOutPresetId>("burger_king");
  const [eatOutKcal, setEatOutKcal] = useState("1100");

  usePageMeta({
    title: "Calendario | Planificador Nutricional Saludable",
    description: "Planificacion semanal con calendario de comidas.",
    keywords: "calendario de comidas, meal planner, planificacion semanal, menu semanal"
  });

  // Al regenerar el plan DESDE EL FORMULARIO (nuevo plan.input) los
  // cambios manuales dejan de tener sentido y se limpian. En el primer
  // montaje no se limpia nada, para no borrar los cambios guardados en
  // localStorage. [0024] La clave es plan.input, no plan.days: al marcar
  // un día libre el plan se regenera con el MISMO input (ver applyEatOuts
  // en PlannerProvider), así que los cambios manuales se conservan; solo
  // "Generar nuevo plan" crea un input nuevo y los limpia.
  const prevPlanInputRef = useRef(plan.input);
  useEffect(() => {
    if (prevPlanInputRef.current !== plan.input) {
      prevPlanInputRef.current = plan.input;
      setWeekIndex(0);
      setOverrides({});
    }
  }, [plan.input, setOverrides, setWeekIndex]);

  const calendarDays = useMemo(() => {
    if (Object.keys(overrides).length === 0) {
      return plan.days;
    }
    const allowedByMeal = getAllowedRecipesByMeal(plan.input);
    return plan.days.map((day) => {
      let changed = false;
      const meals = day.meals.map((meal) => {
        // [0024] Una comida de comer fuera no se cambia por una receta
        // (igual que en applyOverridesToDays del generador).
        if (isEatOutRecipe(meal.recipe)) {
          return meal;
        }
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

  // Misma lista de recetas elegibles que usa el generador, calculada una
  // sola vez por render en vez de una vez por comida del día.
  const allowedByMeal = useMemo(() => getAllowedRecipesByMeal(plan.input), [plan.input]);

  const weekCount = Math.ceil(calendarDays.length / 7);
  const visibleWeek = useMemo(() => calendarDays.slice(weekIndex * 7, weekIndex * 7 + 7), [calendarDays, weekIndex]);

  // Al cambiar de semana, el día seleccionado vuelve al primero de la
  // semana visible y se cierran la lista de "Cambiar receta" y el
  // formulario de "Comer fuera".
  useEffect(() => {
    setSelectedDay(null);
    setSwapTarget(null);
    setEatOutTarget(null);
  }, [weekIndex]);

  // Siempre hay un día seleccionado: el elegido, o el primero de la
  // semana visible si aún no se ha elegido ninguno.
  const effectiveSelectedDay = selectedDay ?? visibleWeek[0]?.day ?? null;
  const selectedDayData = effectiveSelectedDay ? calendarDays.find((d) => d.day === effectiveSelectedDay) : null;

  const weekCalories = visibleWeek.reduce((sum, day) => sum + day.totals.calories, 0);
  const weekProtein = visibleWeek.reduce((sum, day) => sum + day.totals.protein, 0);
  // Los totales de la semana son del hogar completo: se dividen por el
  // número de días visibles (la última semana puede tener menos de 7)
  // y por personas, para mostrar kcal/proteína por persona y día.
  const visibleDayCount = Math.max(1, visibleWeek.length);
  const peopleCount = plan.input.people > 0 ? plan.input.people : 1;
  const weekCaloriesPerPersonPerDay = weekCalories / visibleDayCount / peopleCount;
  const weekProteinPerPersonPerDay = weekProtein / visibleDayCount / peopleCount;
  // Objetivo del día seleccionado (por hogar): con días libres es el
  // objetivo reequilibrado de ese día, no el del modo de vida (ver
  // plan.dailyTargetsPerPerson). Sin días libres coincide con el del modo.
  const selectedDayTargetHousehold = selectedDayData
    ? (plan.dailyTargetsPerPerson[selectedDayData.day - 1] ?? plan.dailyTarget.calories / peopleCount) * peopleCount
    : plan.dailyTarget.calories;

  const hasOverrides = Object.keys(overrides).length > 0;
  // [0025] El botón "Restablecer" también se activa con días libres:
  // antes solo miraba los overrides, así que con un día libre marcado
  // (o tras quitarlo) no había vía en la UI para forzar la restauración
  // exacta del plan base.
  const hasManualChanges = hasOverrides || eatOuts.length > 0;

  // Aplica la receta elegida en la lista de "Cambiar receta" para ese
  // hueco. Solo se ofrecen recetas permitidas por las restricciones del
  // plan (mismo filtro que usa el generador); calendarDays ya recalcula
  // ingredientes/nutrientes escalados y el cambio persiste en
  // localStorage a través de `overrides`.
  const chooseRecipe = (day: number, mealType: MealType, recipeId: string) => {
    setOverrides((prev) => ({ ...prev, [`${day}:${mealType}`]: recipeId }));
    setSwapTarget(null);
  };

  // [0025] Restablecer lo deja todo como el plan base: quita los
  // overrides Y los días libres. Quitar los días libres regenera el plan
  // base exacto (mismas recetas y kcal día a día, ver generator.ts),
  // incluidos los días 2-7 de la semana 1.
  const resetOverrides = () => {
    setOverrides({});
    if (eatOuts.length > 0) {
      applyEatOuts([]);
    }
  };

  // --- Comer fuera [0024] ---
  // Día libre de un hueco (si lo hay) y guardado/quitado del formulario.
  const eatOutFor = (day: number, mealType: MealType) =>
    eatOuts.find((eatOut) => eatOut.day === day && eatOut.mealType === mealType);

  const openEatOutForm = (day: number, mealType: EatOutMealType) => {
    const current = eatOutFor(day, mealType);
    setEatOutPreset(current?.preset ?? "burger_king");
    setEatOutKcal(String(current?.calories ?? 1100));
    setEatOutTarget({ day, mealType });
    setSwapTarget(null);
  };

  const saveEatOut = () => {
    if (!eatOutTarget) return;
    const calories =
      eatOutPreset === "personalizado"
        ? Math.min(EAT_OUT_MAX_KCAL, Math.max(EAT_OUT_MIN_KCAL, Math.round(Number(eatOutKcal)) || 1100))
        : EAT_OUT_PRESETS[eatOutPreset].calories;
    const next = [
      ...eatOuts.filter((eatOut) => !(eatOut.day === eatOutTarget.day && eatOut.mealType === eatOutTarget.mealType)),
      { day: eatOutTarget.day, mealType: eatOutTarget.mealType, preset: eatOutPreset, calories }
    ];
    applyEatOuts(next);
    setEatOutTarget(null);
  };

  const removeEatOut = (day: number, mealType: EatOutMealType) => {
    applyEatOuts(eatOuts.filter((eatOut) => !(eatOut.day === day && eatOut.mealType === mealType)));
    setEatOutTarget(null);
  };

  // Resumen del reequilibrio [0024] para el aviso del hero: días libres,
  // media del objetivo de los días que quedan tras el primer día libre y
  // exceso mensual por persona (si el suelo de 1500 impidió compensar).
  const rebalanceSummary = useMemo(() => {
    if (eatOuts.length === 0) return null;
    const firstDay = Math.min(...eatOuts.map((eatOut) => eatOut.day));
    const remainingTargets = plan.dailyTargetsPerPerson.slice(firstDay);
    const remainingDays = remainingTargets.length;
    const avgRemainingTarget =
      remainingDays > 0
        ? Math.round(remainingTargets.reduce((sum, target) => sum + target, 0) / remainingDays)
        : null;
    const monthlyExcessPerPerson = Math.round(
      plan.monthlyTotals.calories / peopleCount - plan.monthlyTarget.calories / peopleCount
    );
    return { firstDay, remainingDays, avgRemainingTarget, monthlyExcessPerPerson };
  }, [eatOuts, peopleCount, plan.dailyTargetsPerPerson, plan.monthlyTarget, plan.monthlyTotals]);

  if (calendarDays.length === 0) {
    return (
      <div className="page">
        <section className="page-hero">
          <p className="hero-kicker">Plan mensual</p>
          <h1>Calendario</h1>
          <p>Todavía no hay un plan generado.</p>
        </section>
        <section className="empty-state" aria-live="polite">
          <h2>Sin plan todavía</h2>
          <p>Genera primero tu plan mensual para ver aquí tu calendario semanal.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      {/* HERO: contexto mínimo y las dos acciones del plan. */}
      <section className="page-hero">
        <p className="hero-kicker">Plan mensual</p>
        <h1>Calendario</h1>
        <p>
          {plan.days.length} días · {weekCount} semanas · {LIFESTYLE_MODES[plan.input.lifestyle ?? "pasivo"].label}
        </p>
        <div className="hero-actions">
          <button className="btn btn--primary" type="button" onClick={() => window.print()}>
            Imprimir plan mensual
          </button>
          {/* Botón real y visible: antes .btn--ghost (transparente, sin borde)
              parecía texto gris deshabilitado aunque estuviera activo. */}
          <button className="btn" type="button" onClick={resetOverrides} disabled={!hasManualChanges}>
            Restablecer cambios manuales
          </button>
        </div>
        {hasManualChanges && (
          <p className="notice" role="status" aria-live="polite">
            {hasOverrides
              ? "Has cambiado recetas a mano: estos cambios se guardan en este navegador y ya están incluidos en la lista de la compra."
              : ""}
            {hasOverrides && eatOuts.length > 0 ? " " : ""}
            {eatOuts.length > 0
              ? "Tienes días de comer fuera marcados: al restablecer se quitan y el plan vuelve exactamente al plan base."
              : ""}
          </p>
        )}
        {rebalanceSummary && (
          <p className="notice" role="status" aria-live="polite">
            Comer fuera:{" "}
            {eatOuts
              .map(
                (eatOut) =>
                  `día ${eatOut.day} ${mealLabels[eatOut.mealType].toLowerCase()} · ${eatOutPresetLabel(eatOut)} · ${eatOut.calories} kcal`
              )
              .join("; ")}
            .{" "}
            {rebalanceSummary.remainingDays > 0 && rebalanceSummary.avgRemainingTarget !== null
              ? `Los ${rebalanceSummary.remainingDays} días restantes bajan a una media de ${formatNumber(rebalanceSummary.avgRemainingTarget)} kcal/día por persona para compensar.`
              : "Es el último día del mes: no hay días restantes para compensar."}{" "}
            {rebalanceSummary.monthlyExcessPerPerson > 1
              ? `Aun así, el mes queda ${formatNumber(rebalanceSummary.monthlyExcessPerPerson)} kcal por encima del objetivo por persona (suelo de 1500 kcal/día).`
              : rebalanceSummary.monthlyExcessPerPerson < -1
                ? `El mes queda ${formatNumber(-rebalanceSummary.monthlyExcessPerPerson)} kcal por debajo del objetivo por persona.`
                : "El mes queda en el objetivo."}
          </p>
        )}
      </section>

      {/* RESUMEN DE LA SEMANA: tres cifras, nada más. Yazio: plan semanal estructurado. */}
      <section aria-label="Resumen de la semana visible">
        <div className="stat-grid stat-grid--calendar">
        <div className="stat-card stat-card--accent">
          <span>{formatNumber(weekCaloriesPerPersonPerDay)}</span>
          <span>kcal/día persona</span>
        </div>
        <div className="stat-card">
          <span>{formatNumber(weekProteinPerPersonPerDay)}</span>
          <span>g proteína/día persona</span>
        </div>
        <div className="stat-card">
          <span>Semana {weekIndex + 1}</span>
          <span>
            Días {visibleWeek[0]?.day} - {visibleWeek[visibleWeek.length - 1]?.day}
          </span>
        </div>
        </div>
      </section>

      {/* TIRA SEMANAL: la navegación principal. Siete días, un vistazo por día. */}
      <section className="day-strip" aria-label="Días de la semana visible">
        {visibleWeek.map((day) => {
          // [0024] Cada día se compara con SU objetivo (reequilibrado):
          // tras un día libre los días restantes tienen un objetivo más
          // bajo. Sin días libres coincide con el del modo de vida.
          const dayTargetHousehold =
            (plan.dailyTargetsPerPerson[day.day - 1] ?? plan.dailyTarget.calories / peopleCount) * peopleCount;
          const energyPct = percentage(day.totals.calories, dayTargetHousehold);
          const hasEatOut = eatOuts.some((eatOut) => eatOut.day === day.day);
          // [0025] Trazabilidad del reequilibrio: cada día muestra SU
          // propio objetivo reequilibrado (por persona) cuando difiere
          // del objetivo del modo de vida. Antes solo había una media en
          // el aviso del hero y las casillas no dejaban ver por qué un
          // día bajaba (o no bajaba).
          const modeTargetPerPerson = plan.dailyTarget.calories / peopleCount;
          const dayTargetPerPerson = plan.dailyTargetsPerPerson[day.day - 1] ?? modeTargetPerPerson;
          const showsRebalancedTarget =
            eatOuts.length > 0 && Math.abs(dayTargetPerPerson - modeTargetPerPerson) >= 1;
          const isSelected = effectiveSelectedDay === day.day;
          // "Hoy" marca el primer día de la semana visible: los datos no
          // traen fechas reales, así que es el ancla de la semana.
          const isToday = day.day === visibleWeek[0]?.day;

          return (
            <div
              key={day.day}
              className={`day-strip__day${isSelected ? " day-strip__day--selected" : ""}${isToday ? " day-strip__day--today" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Día ${day.day}: ver detalle, ${formatNumber(day.totals.calories)} kilocalorías, ${Math.round(energyPct)} por ciento del objetivo`}
              onClick={() => setSelectedDay(day.day)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedDay(day.day);
                }
              }}
            >
              <span>Día {day.day}</span>
              <span className="day-strip__kcal">{formatNumber(day.totals.calories)} kcal</span>
              <span>{Math.round(energyPct)}% del objetivo</span>
              {showsRebalancedTarget ? (
                <span className="day-strip__target">Objetivo {formatNumber(Math.round(dayTargetPerPerson))} kcal</span>
              ) : null}
              {hasEatOut ? <span>Comer fuera</span> : null}
            </div>
          );
        })}
      </section>

      {/* NAVEGACIÓN DE SEMANA: secundaria, debajo de la tira. Cada etiqueta
          va DENTRO del mismo botón que su flecha, juntas (antes el texto
          quedaba desplazado respecto a los círculos de semana). Sin clases
          nuevas: el lote A puede apuntar a nav[aria-label="Cambiar de semana"]. */}
      <nav aria-label="Cambiar de semana">
        <button
          className="btn btn--ghost"
          type="button"
          onClick={() => setWeekIndex((v) => Math.max(0, v - 1))}
          disabled={weekIndex === 0}
          aria-label="Semana anterior"
        >
          <span aria-hidden="true">‹</span> Semana anterior
        </button>
        <div role="group" aria-label="Elegir semana">
          {Array.from({ length: weekCount }, (_, i) => (
            <button
              key={i}
              className={`chip${weekIndex === i ? " chip--active" : ""}`}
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
          className="btn btn--ghost"
          type="button"
          onClick={() => setWeekIndex((v) => Math.min(weekCount - 1, v + 1))}
          disabled={weekIndex === weekCount - 1}
          aria-label="Semana siguiente"
        >
          Semana siguiente <span aria-hidden="true">›</span>
        </button>
      </nav>

      {/* DETALLE DEL DÍA: tarjetas de comida claras, título completo. */}
      {selectedDayData && (
        <section className="section-card" aria-live="polite" aria-label={`Detalle del día ${selectedDayData.day}`}>
          <h2>Día {selectedDayData.day}</h2>
          {/* [0023] Igual que la meta de las tarjetas: "·" por delante de
              cada dato en .meta-item (nowrap), para que el salto solo caiga
              entre datos y nunca tras un separador. */}
          <p>
            <span className="meta-item">{formatNumber(selectedDayData.totals.calories)}{"\u00A0"}kcal</span>{" "}
            <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(selectedDayData.totals.protein)}{"\u00A0"}g de proteína</span>
          </p>
          <div className="macro-bar" aria-hidden="true">
            <div className="macro-bar__track">
              <div
                className="macro-bar__fill"
                style={{
                  width: `${Math.min(100, Math.max(0, percentage(selectedDayData.totals.calories, selectedDayTargetHousehold)))}%`
                }}
              />
            </div>
          </div>
          <p>
            {Math.round(percentage(selectedDayData.totals.calories, selectedDayTargetHousehold))}% del objetivo diario de{" "}
            {formatNumber(selectedDayTargetHousehold)}{"\u00A0"}kcal
            {selectedDayTargetHousehold !== plan.dailyTarget.calories
              ? " (reequilibrado por comer fuera)"
              : ""}
          </p>

          <div className="meal-grid">
            {selectedDayData.meals.map((meal) => {
              const allowedRecipes = allowedByMeal[meal.mealType] ?? [];
              const isSwapOpen = swapTarget?.day === selectedDayData.day && swapTarget?.mealType === meal.mealType;
              // [0024] Día libre: esta comida es comer fuera (receta
              // sintética, no del catálogo). Solo comida y cena pueden ser
              // día libre; el formulario se abre para ese hueco.
              const isEatOut = isEatOutRecipe(meal.recipe);
              const canEatOut = meal.mealType === "comida" || meal.mealType === "cena";
              const isEatOutFormOpen =
                eatOutTarget?.day === selectedDayData.day && eatOutTarget?.mealType === meal.mealType;
              // Tarjeta sin media: sin rectángulo gris vacío. La etiqueta de
              // la comida aparece UNA sola vez, como badge dentro del flujo
              // (antes estaba duplicada: en la media y en el badge, igual
              // para Desayuno, Comida, Merienda y Cena).
              return (
                <article key={meal.mealType} className="meal-card">
                  <div className="meal-card__body">
                    {/* [0023] La pastilla "Airfryer" no salía aquí: la
                        tarjeta solo renderiza el badge del tipo de comida
                        y nunca recipe.tags, donde vive "airfryer". Recetas
                        sí lo muestra porque renderiza los tags con
                        visibleTags. Se añade una sola vez, si la receta
                        lleva el tag (las 68 lo llevan); los badges van en
                        un <p> para que queden en línea, como en Inicio. */}
                    <p>
                      <span className="badge">{mealLabels[meal.mealType]}</span>{" "}
                      {meal.recipe.tags.includes("airfryer") ? <span className="badge">Airfryer</span> : null}{" "}
                      {isEatOut ? <span className="badge">Comer fuera</span> : null}
                    </p>
                    <h3>{meal.recipe.title}</h3>
                    {/* [0023] Metadatos en .meta-item (nowrap) con el "·"
                        por delante de cada dato salvo el primero: en texto
                        corrido el salto podía caer justo tras un "·". */}
                    {/* [0024] Comer fuera: sin minutos ni macros (no se
                        estiman), solo las kcal y el aviso. */}
                    {isEatOut ? (
                      <p>
                        <span className="meta-item">{formatNumber(meal.nutrients.calories)}{"\u00A0"}kcal</span>{" "}
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>Macros no estimados</span>
                      </p>
                    ) : (
                      <p>
                        <span className="meta-item">{meal.recipe.preparationMinutes}{"\u00A0"}min</span>{" "}
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(meal.nutrients.calories)}{"\u00A0"}kcal</span>{" "}
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(meal.nutrients.protein)}{"\u00A0"}g de proteína</span>{" "}
                        <span className="meta-item"><span aria-hidden="true">·{"\u00A0"}</span>{formatNumber(meal.nutrients.fiber)}{"\u00A0"}g de fibra</span>
                      </p>
                    )}
                    {isEatOut ? (
                      <p>Sin ingredientes del plan: esta comida no se compra.</p>
                    ) : (
                      <p>
                        Ingredientes:{" "}
                        {meal.scaledIngredients.slice(0, 5).map((ing) => foodMap[ing.foodId]?.name).join(", ")}
                      </p>
                    )}

                    <div>
                      {/* [0013 lote C] Antes `btn btn--ghost`: fondo y borde
                          transparentes, se veía solo como texto verde sin
                          caja. `btn--secondary` la define el lote A en su
                          fragmento CSS; aquí solo se usa la clase. Si el
                          lote A no la definiera, `.btn` base seguiría dando
                          caja (borde + fondo), nunca texto suelto. */}
                      {isEatOut ? (
                        <>
                          <button
                            className="btn btn--secondary"
                            type="button"
                            onClick={() => openEatOutForm(selectedDayData.day, meal.mealType as EatOutMealType)}
                            aria-expanded={isEatOutFormOpen}
                            aria-controls={`eat-out-form-${selectedDayData.day}-${meal.mealType}`}
                          >
                            Cambiar comer fuera
                          </button>{" "}
                          <button
                            className="btn btn--ghost"
                            type="button"
                            onClick={() => removeEatOut(selectedDayData.day, meal.mealType as EatOutMealType)}
                          >
                            Quitar comer fuera
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn btn--secondary"
                            type="button"
                            onClick={() => setSwapTarget(isSwapOpen ? null : { day: selectedDayData.day, mealType: meal.mealType })}
                            aria-expanded={isSwapOpen}
                            aria-controls={`swap-options-${selectedDayData.day}-${meal.mealType}`}
                          >
                            Cambiar receta
                          </button>
                          {overrides[`${selectedDayData.day}:${meal.mealType}`] ? (
                            <span className="badge">Cambiada por ti</span>
                          ) : null}{" "}
                          {canEatOut ? (
                            <button
                              className="btn btn--ghost"
                              type="button"
                              onClick={() => openEatOutForm(selectedDayData.day, meal.mealType as EatOutMealType)}
                            >
                              Comer fuera
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>

                    {/* [0024] Formulario "Comer fuera": sitio con sus kcal
                        puestas (o kcal a mano) y aviso de que los macros no
                        se estiman. Al guardar, el plan se regenera con el
                        reequilibrio ya aplicado. */}
                    {isEatOutFormOpen ? (
                      <div
                        id={`eat-out-form-${selectedDayData.day}-${meal.mealType}`}
                        role="group"
                        aria-label={`Comer fuera en ${mealLabels[meal.mealType].toLowerCase()} del día ${selectedDayData.day}`}
                      >
                        <p>
                          La comida del plan se sustituye por comer fuera y los días restantes se reequilibran para
                          compensar. Macros no estimados: solo se cuentan las kcal.
                        </p>
                        <div className="form-group">
                          <label htmlFor={`eat-out-preset-${selectedDayData.day}-${meal.mealType}`}>Sitio</label>
                          <select
                            id={`eat-out-preset-${selectedDayData.day}-${meal.mealType}`}
                            value={eatOutPreset}
                            onChange={(event) => setEatOutPreset(event.target.value as EatOutPresetId)}
                          >
                            <option value="chino">Chino · 900 kcal</option>
                            <option value="burger_king">Burger King · 1100 kcal</option>
                            <option value="telepizza">Telepizza · 1000 kcal</option>
                            <option value="personalizado">Personalizado · kcal a mano</option>
                          </select>
                        </div>
                        {eatOutPreset === "personalizado" ? (
                          <div className="form-group">
                            <label htmlFor={`eat-out-kcal-${selectedDayData.day}-${meal.mealType}`}>
                              Kcal por persona ({EAT_OUT_MIN_KCAL}–{EAT_OUT_MAX_KCAL})
                            </label>
                            <input
                              id={`eat-out-kcal-${selectedDayData.day}-${meal.mealType}`}
                              type="number"
                              min={EAT_OUT_MIN_KCAL}
                              max={EAT_OUT_MAX_KCAL}
                              value={eatOutKcal}
                              onChange={(event) => setEatOutKcal(event.target.value)}
                            />
                          </div>
                        ) : null}
                        <button type="button" className="btn btn--primary" onClick={saveEatOut}>
                          Guardar comer fuera
                        </button>{" "}
                        <button type="button" className="btn btn--ghost" onClick={() => setEatOutTarget(null)}>
                          Cancelar
                        </button>
                      </div>
                    ) : null}

                    {isSwapOpen ? (
                      <div
                        id={`swap-options-${selectedDayData.day}-${meal.mealType}`}
                        role="group"
                        aria-label={`Recetas disponibles para ${mealLabels[meal.mealType]} del día ${selectedDayData.day}`}
                      >
                        <p>Elige una receta ({allowedRecipes.length} disponibles para este hueco):</p>
                        <ul>
                          {allowedRecipes.map((option) => {
                            const isCurrent = option.id === meal.recipe.id;
                            const optionNutrients = ingredientsToNutrients(
                              scaleSwappedIngredients(option, plan.input.people, plan.input.restrictions.glutenFree)
                            );
                            return (
                              <li key={option.id}>
                                <button
                                  type="button"
                                  className="btn"
                                  disabled={isCurrent}
                                  aria-current={isCurrent ? true : undefined}
                                  onClick={() => chooseRecipe(selectedDayData.day, meal.mealType, option.id)}
                                >
                                  {option.title} · {option.preparationMinutes}
                                  {"\u00A0"}min · {formatNumber(optionNutrients.calories)}
                                  {"\u00A0"}kcal
                                  {isCurrent ? " · Receta actual" : ""}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <button type="button" className="btn btn--ghost" onClick={() => setSwapTarget(null)}>
                          Cancelar
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* VERSIÓN PARA IMPRIMIR (PDF): solo visible en @media print */}
      <section className="print-only" aria-hidden="true">
        <h1>Plan mensual — Planificador Nutricional Saludable</h1>
        <p>
          {plan.days.length} días · {plan.input.people} personas · {formatNumber(plan.input.monthlyBudget)}{"\u00A0"}€ por persona y mes
        </p>
        {calendarDays.map((day) => (
          <div key={day.day}>
            <h2>
              Día {day.day} — {formatNumber(day.totals.calories)}{"\u00A0"}kcal
            </h2>
            <ul>
              {day.meals.map((meal) => (
                <li key={meal.mealType}>
                  {mealLabels[meal.mealType]}: {meal.recipe.title} ({formatNumber(meal.nutrients.calories)}{"\u00A0"}kcal,{" "}
                  {meal.recipe.preparationMinutes}{"\u00A0"}min)
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
