import { useMemo } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { usePlanner } from "../app/PlannerProvider";
import { usePersistentState } from "../lib/usePersistentState";
import { applyOverridesToDays, buildShoppingFromDays } from "../lib/generator";
import { formatWeekRange } from "../lib/dates";
import { getPageIllustration } from "../lib/media";
import { formatNumber } from "../lib/nutrition";

type CartState = Record<string, number>;

export default function ShoppingPage() {
  // [0026-C-a] Los cambios manuales viven en el proveedor (misma clave de
  // localStorage que antes) y startDate es el día 1 del plan: las semanas
  // de la compra muestran su rango de fechas reales.
  const { plan, startDate, overrides } = usePlanner();
  // El carrito y la semana elegida se guardan en localStorage y sobreviven entre sesiones.
  const [cart, setCart] = usePersistentState<CartState>("alimentacion:cart-v1", {});
  const [selectedWeek, setSelectedWeek] = usePersistentState<number>("alimentacion:shopping-week-v1", 1);
  // La compra se deriva de los días efectivos (con los cambios manuales),
  // no del plan original.
  const hasOverrides = Object.keys(overrides).length > 0;

  usePageMeta({
    title: "Compras | Planificador Nutricional Saludable",
    description: "Lista de la compra del plan mensual organizada por secciones y supermercados.",
    keywords: "lista de la compra, compra mensual, mercadona, consum, alimentacion saludable",
    preloadImage: getPageIllustration("compras")
  });

  const effectiveDays = useMemo(
    () => applyOverridesToDays(plan.days, overrides, plan.input),
    [overrides, plan.days, plan.input]
  );
  const effectiveShopping = useMemo(() => buildShoppingFromDays(effectiveDays), [effectiveDays]);

  const flatItems = useMemo(
    () =>
      effectiveShopping.shoppingList.flatMap((group) =>
        group.items.map((item) => ({
          ...item,
          groupLabel: `${group.chain} · ${group.section}`
        }))
      ),
    [effectiveShopping.shoppingList]
  );

  const cartItems = useMemo(
    () =>
      flatItems
        .filter((item) => (cart[item.foodId] ?? 0) > 0)
        .map((item) => ({
          ...item,
          selectedPacks: cart[item.foodId]
        })),
    [cart, flatItems]
  );

  const cartTotal = cartItems.reduce((sum, item) => sum + item.selectedPacks * (item.estimatedCost / item.packsNeeded), 0);
  const perPersonTotal = plan.input.people > 0 ? effectiveShopping.totalEstimatedCost / plan.input.people : effectiveShopping.totalEstimatedCost;
  // El presupuesto es el del plan (por persona y mes), no un valor fijo.
  const monthlyBudget = plan.input.monthlyBudget > 0 ? plan.input.monthlyBudget : 250;
  const budgetOk = perPersonTotal <= monthlyBudget;

  const currentWeek = effectiveShopping.weeklyShopping.find(w => w.week === selectedWeek) || effectiveShopping.weeklyShopping[0];

  const updateCart = (item: { foodId: string; estimatedCost: number; packsNeeded: number }, delta: number) => {
    setCart((current) => {
      const nextValue = Math.max(0, (current[item.foodId] ?? 0) + delta);
      return { ...current, [item.foodId]: nextValue };
    });
  };

  // Solo cuentan los productos que siguen en la lista actual: si un cambio
  // manual del calendario sacó un alimento de la lista, su carrito guardado
  // ya no suma al total seleccionado.
  const totalSelected = cartItems.reduce((sum, item) => sum + item.selectedPacks, 0);
  const budgetPercentage = Math.round((perPersonTotal / monthlyBudget) * 100);

  return (
    <div className="page">
      {/* HERO — qué hay que comprar este mes y cuánto cuesta */}
      <section className="page-hero">
        <p className="hero-kicker">Compra mensual</p>
        <h1>Lista de Compras</h1>
        {/* [0027-A8] Metadatos como flex con gap: la línea parte entre
            datos, nunca tras un separador. */}
        <p className="meta-line">
          <span>{flatItems.length} productos</span>
          <span>
            {formatNumber(effectiveShopping.totalEstimatedCost)} € total mes
          </span>
          <span>
            {plan.input.people} {plan.input.people === 1 ? "persona" : "personas"}
          </span>
        </p>
        {hasOverrides ? (
          <p className="notice" role="status" aria-live="polite">
            La lista incluye tus cambios manuales del calendario.
          </p>
        ) : null}
        {plan.eatOuts.length > 0 ? (
          <p className="notice" role="status" aria-live="polite">
            La lista no incluye las comidas fuera de casa ({plan.eatOuts.length}{" "}
            {plan.eatOuts.length === 1 ? "día libre" : "días libres"}).
          </p>
        ) : null}
        <div className="toolbar">
          <button className="btn btn--primary" type="button" onClick={() => window.print()}>
            Imprimir lista de la compra
          </button>
          {totalSelected > 0 ? (
            <button className="btn btn--ghost" type="button" onClick={() => setCart({})}>
              Vaciar carrito
            </button>
          ) : null}
        </div>
      </section>

      {/* TOTALES — 4 tarjetas, sin tablas */}
      {/* [0016 LOTE A] stat-grid--shopping: en móvil (≤640 px) las 4 tarjetas
          van en rejilla compacta 2×2 (ver styles.css al final) en vez de una
          por fila a todo ancho. Sin cambiar datos, textos ni orden. */}
      <section aria-label="Totales de la compra">
        <div className="stat-grid stat-grid--shopping">
        <div className="stat-card stat-card--accent">
          <span className="stat-value">{formatNumber(effectiveShopping.totalEstimatedCost)} €</span>
          <span className="stat-label">Total mes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatNumber(perPersonTotal)} €</span>
          <span className="stat-label">Por persona</span>
          <span className="badge">{budgetOk ? "En presupuesto" : "Sobre presupuesto"}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{flatItems.length}</span>
          <span className="stat-label">productos</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{effectiveShopping.weeklyShopping.length}</span>
          <span className="stat-label">semanas</span>
        </div>
        </div>
      </section>

      {/* RESUMEN DEL CARRITO (ARRIBA) — el panel completo sigue abajo; este
          resumen con totales y ancla hace el carrito descubrible sin bajar
          toda la lista. Sin lógica nueva: reutiliza totalSelected y cartTotal. */}
      <section className="section-card" aria-label="Resumen del carrito">
        <div className="cart-summary" aria-live="polite">
          <span>
            {totalSelected} {totalSelected === 1 ? "producto" : "productos"} en tu carrito
          </span>
          <span>{formatNumber(cartTotal)} € seleccionado</span>
        </div>
        <div className="toolbar">
          <a className="btn btn--primary" href="#cart-summary">
            Ver tu carrito
          </a>
          {totalSelected > 0 ? (
            <button className="btn btn--ghost" type="button" onClick={() => setCart({})}>
              Vaciar carrito
            </button>
          ) : null}
        </div>
      </section>

      {/* SELECTOR DE SEMANA — una semana a la vista, el resto bajo demanda */}
      <section aria-label="Elegir semana">
        <div className="toolbar" role="group" aria-label="Semana de la compra">
          {effectiveShopping.weeklyShopping.map((week) => (
            <button
              key={week.week}
              type="button"
              className={`chip ${selectedWeek === week.week ? "chip--active" : ""}`}
              onClick={() => setSelectedWeek(week.week)}
              aria-pressed={selectedWeek === week.week}
              aria-label={`Ver semana ${week.week}, ${formatWeekRange(startDate, week.startDay, week.endDay)}, ${formatNumber(week.estimatedCost)} euros`}
            >
              {/* [0027-A8] Sin «·» en el texto. */}
              <span className="meta-line meta-line--inline">
                <span>Semana {week.week}</span>
                <span>{formatWeekRange(startDate, week.startDay, week.endDay)}</span>
                <span>{formatNumber(week.estimatedCost)} €</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {currentWeek ? (
        <section className="week-list" aria-labelledby="week-list-title" aria-live="polite">
          <h2 id="week-list-title">
            {/* [0027-A8] Sin «·» en el texto. */}
            <span className="meta-line meta-line--inline">
              <span>Lista de compra — Semana {selectedWeek}</span>
              <span>{formatWeekRange(startDate, currentWeek.startDay, currentWeek.endDay)}</span>
            </span>
          </h2>
          <p className="notice">
            Esta es la lista semanal de la semana {selectedWeek} ({formatNumber(currentWeek.estimatedCost)} €). El
            total mensual ({formatNumber(effectiveShopping.totalEstimatedCost)} €) es la compra de todo el mes
            calculada de una vez. La suma de las semanas puede superar el total mensual porque cada semana redondea
            los envases al alza por separado, mientras que el total mensual redondea una sola vez sobre todo el mes.
          </p>
          {currentWeek.reuseHighlights.length > 0 ? (
            <p>
              Para reutilizar esta semana: {currentWeek.reuseHighlights.join(", ").toLowerCase()}.
            </p>
          ) : null}

          {currentWeek.shoppingList.map((group) => (
            <article key={`${group.chain}-${group.section}`} className="section-card">
              <h3>
                <span className="badge" aria-hidden="true">
                  {group.section.charAt(0).toUpperCase()}
                </span>{" "}
                {/* [0027-A8] Sin «·» en el texto. */}
                <span className="meta-line meta-line--inline">
                  <span>{group.chain}</span>
                  <span>{group.section}</span>
                </span>
              </h3>
              <div>
                {group.items.map((item) => {
                  const productUrl = item.url
                    ? item.url
                    : (item.chain === "Mercadona"
                      ? `https://tienda.mercadona.es/search?term=${encodeURIComponent(item.productName)}`
                      : `https://www.consum.es/search?q=${encodeURIComponent(item.productName)}`);
                  const qty = cart[item.foodId] ?? 0;

                  return (
                    // [0013 lote C] `cart-row--selected` (qty > 0) marca de
                    // forma visible que el producto ya está en el carrito;
                    // `cart-row__title` / `cart-row__detail` dan jerarquía
                    // nombre/detalle sin cambiar ningún dato ni texto.
                    // [0014 lote A] La fila se reestructura sin tocar datos,
                    // textos, lógica ni aria: `cart-row__side` agrupa precio
                    // + stepper a la derecha y `cart-row__details` lleva
                    // disponibilidad/alternativas a ancho completo.
                    <div key={item.foodId} className={`cart-row${qty > 0 ? " cart-row--selected" : ""}`}>
                      <div className="cart-row__name">
                        <a className="cart-row__title" href={productUrl} target="_blank" rel="noopener noreferrer">
                          {item.productName}
                        </a>
                        {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
                        <small className="cart-row__detail meta-line meta-line--inline">
                          <span>{formatNumber(item.gramsNeeded)} g</span>
                          <span>
                            {item.packsNeeded}{" "}
                            {item.packsNeeded === 1 ? "envase" : "envases"}
                          </span>
                        </small>
                      </div>
                      <div className="cart-row__side">
                        <span className="cart-row__price">{formatNumber(item.estimatedCost)} €</span>
                        <div className="cart-row__qty" role="group" aria-label={`Cantidad de ${item.productName} en el carrito`}>
                          <button
                            className="cart-row__qty-btn"
                            type="button"
                            onClick={() => updateCart(item, -1)}
                            disabled={qty === 0}
                            aria-label={`Quitar un envase de ${item.productName}`}
                          >
                            −
                          </button>
                          {/* [0027-A11] El valor se anuncia al cambiar:
                              antes el aria-live estaba solo en el resumen
                              del carrito, lejos del control. */}
                          <span className="cart-row__qty-value" aria-live="polite" aria-label={`${qty} ${qty === 1 ? "envase" : "envases"} seleccionados`}>{qty}</span>
                          <button
                            className="cart-row__qty-btn"
                            type="button"
                            onClick={() => updateCart(item, 1)}
                            aria-label={`Añadir un envase de ${item.productName}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="cart-row__details">
                        <small className="cart-row__detail">Disponibilidad: {item.availability === "alta" ? "Alta" : "Media"}</small>
                        {item.alternatives.length > 0 ? (
                          <small className="cart-row__detail">Alternativas: {item.alternatives.join(", ")}</small>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="empty-state">
          <p>No hay lista de compra disponible para esta semana.</p>
        </div>
      )}

      {/* RESUMEN DEL CARRITO — lo seleccionado y el presupuesto */}
      <aside id="cart-summary" className="section-card" aria-labelledby="cart-summary-title">
        <h2 id="cart-summary-title">Tu carrito</h2>
        <p>
          Productos seleccionados: <strong>{totalSelected}</strong>
        </p>
        <p>
          Total seleccionado: <strong>{formatNumber(cartTotal)} €</strong>
        </p>

        {cartItems.length > 0 ? (
          <div>
            <h3>En tu carrito:</h3>
            {cartItems.map((item) => (
              <div key={item.foodId} className="cart-row">
                <span className="cart-row__name">{item.productName}</span>
                <span className="cart-row__qty">x{item.selectedPacks}</span>
                <span className="cart-row__price">
                  {formatNumber(item.selectedPacks * (item.estimatedCost / item.packsNeeded))} €
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Aún no has añadido nada al carrito. Usa los botones + de cada producto para ir marcando la compra.</p>
          </div>
        )}

        {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
        <p className="meta-line">
          <span>
            {formatNumber(perPersonTotal)} € / {formatNumber(monthlyBudget)} € objetivo por persona
          </span>
          <span>{budgetPercentage}%</span>
        </p>
        <div
          className="macro-bar"
          role="img"
          aria-label={`Presupuesto por persona: ${formatNumber(perPersonTotal)} de ${formatNumber(monthlyBudget)} euros, ${budgetPercentage} por ciento`}
        >
          <div className="macro-bar__track">
            <div className="macro-bar__fill" style={{ width: `${Math.min(budgetPercentage, 100)}%` }} />
          </div>
        </div>
        {budgetOk ? null : (
          <p className="notice notice--warn" role="status">
            La compra por persona supera el presupuesto del plan ({formatNumber(monthlyBudget)} €).
          </p>
        )}
      </aside>

      {/* VERSIÓN PARA IMPRIMIR (PDF): solo visible en @media print */}
      <section className="print-only" aria-hidden="true">
        <h1>Lista de la compra mensual — Planificador Nutricional Saludable</h1>
        {/* [0027-A8] Sin «·» en el texto. */}
        <p className="meta-line">
          <span>{flatItems.length} productos</span>
          <span>{formatNumber(effectiveShopping.totalEstimatedCost)} € total estimado</span>
          <span>{plan.input.people} personas</span>
        </p>
        {effectiveShopping.shoppingList.map((group) => (
          <div key={`${group.chain}-${group.section}`}>
            <h2>
              {/* [0027-A8] Sin «·» en el texto. */}
              <span className="meta-line meta-line--inline">
                <span>{group.chain}</span>
                <span>{group.section}</span>
              </span>
            </h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.foodId}>
                  <span className="meta-line meta-line--inline">
                    <span>{item.productName}</span>
                    <span>{formatNumber(item.gramsNeeded)} g</span>
                    <span>
                      {item.packsNeeded}{" "}
                      {item.packsNeeded === 1 ? "envase" : "envases"}
                    </span>
                    <span>{formatNumber(item.estimatedCost)} €</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {cartItems.length > 0 && (
          <div>
            <h2>
              Tu carrito seleccionado ({formatNumber(cartTotal)} €)
            </h2>
            <ul>
              {cartItems.map((item) => (
                <li key={item.foodId}>
                  {item.productName} x{item.selectedPacks} —{" "}
                  {formatNumber(item.selectedPacks * (item.estimatedCost / item.packsNeeded))} €
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
