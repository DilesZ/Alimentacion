import { useMemo } from "react";
import { usePageMeta } from "../app/usePageMeta";
import { usePlanner } from "../app/PlannerProvider";
import { usePersistentState } from "../lib/usePersistentState";
import { applyOverridesToDays, buildShoppingFromDays } from "../lib/generator";
import { getPageIllustration } from "../lib/media";
import { formatNumber } from "../lib/nutrition";

type CartState = Record<string, number>;

export default function ShoppingPage() {
  const { plan } = usePlanner();
  // El carrito y la semana elegida se guardan en localStorage y sobreviven entre sesiones.
  const [cart, setCart] = usePersistentState<CartState>("alimentacion:cart-v1", {});
  const [selectedWeek, setSelectedWeek] = usePersistentState<number>("alimentacion:shopping-week-v1", 1);
  // Cambios manuales del calendario (misma clave que CalendarPage):
  // la compra se deriva de los días efectivos, no del plan original.
  const [overrides] = usePersistentState<Record<string, string>>("alimentacion:calendar-overrides-v1", {});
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

  return (
    <div className="page-grid">
      {/* HERO - Totales del mes y acciones de imprimir / vaciar carrito */}
      <section className="hero-section shopping-hero">
        <div className="hero-content">
          <p className="hero-kicker">Compra mensual</p>
          <h1>Lista de Compras</h1>
          <p className="hero-subtitle">
            {flatItems.length} productos · {formatNumber(effectiveShopping.totalEstimatedCost)}€ total mes
          </p>
          {hasOverrides && (
            <p className="calendar-note"><span aria-hidden="true">✏️</span> La lista incluye tus cambios manuales del calendario</p>
          )}
          <div className="hero-actions no-print toolbar">
            <button className="btn btn--primary" type="button" onClick={() => window.print()}>
              <span aria-hidden="true">🖨️</span> Imprimir lista de la compra
            </button>
            {totalSelected > 0 && (
              <button className="btn btn--ghost" type="button" onClick={() => setCart({})}>
                Vaciar carrito
              </button>
            )}
          </div>
        </div>
      </section>

      {/* RESUMEN RÁPIDO - Total estimado, por persona y estado de presupuesto */}
      <section className="quick-stats">
        <div className="stat-card stat-card--accent stat-cost">
          <div className="stat-icon" aria-hidden="true">💰</div>
          <div className="stat-info">
            <span className="stat-value">{formatNumber(effectiveShopping.totalEstimatedCost)}€</span>
            <span className="stat-label">Total mes</span>
          </div>
        </div>
        <div className="stat-card stat-perperson">
          <div className="stat-icon" aria-hidden="true">👤</div>
          <div className="stat-info">
            <span className="stat-value">{formatNumber(perPersonTotal)}€</span>
            <span className="stat-label">Por persona</span>
          </div>
          <span className={`badge stat-badge ${budgetOk ? "dentro" : "ajustado"}`}>
            {budgetOk ? "✅ Dentro" : "⚠️ Ajustado"}
          </span>
        </div>
        <div className="stat-card stat-products">
          <div className="stat-icon" aria-hidden="true">📦</div>
          <div className="stat-info">
            <span className="stat-value">{effectiveShopping.shoppingList.length}</span>
            <span className="stat-label">grupos</span>
          </div>
        </div>
        <div className="stat-card stat-weeks">
          <div className="stat-icon" aria-hidden="true">📅</div>
          <div className="stat-info">
            <span className="stat-value">{effectiveShopping.weeklyShopping.length}</span>
            <span className="stat-label">semanas</span>
          </div>
        </div>
      </section>

      {/* SELECTOR DE SEMANA */}
      <section className="week-selector panel">
        <div className="week-tabs toolbar">
          {effectiveShopping.weeklyShopping.map((week) => (
            <button
              key={week.week}
              className={`week-tab ${selectedWeek === week.week ? "active" : ""}`}
              onClick={() => setSelectedWeek(week.week)}
            >
              <span className="week-num">Semana {week.week}</span>
              <span className="week-cost">{formatNumber(week.estimatedCost)}€</span>
            </button>
          ))}
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <div className="shopping-content">
        {/* LISTA DE COMPRA POR SECCIONES */}
        <section className="shopping-list panel">
          <h2><span aria-hidden="true">🛒</span> Lista de compra - Semana {selectedWeek}</h2>

          {currentWeek ? (
            <>
              <p className="calendar-note">
                Esta es la lista semanal de la semana {selectedWeek} ({formatNumber(currentWeek.estimatedCost)}€). El total mensual ({formatNumber(effectiveShopping.totalEstimatedCost)}€) es la compra de todo el mes calculada de una vez. La suma de las semanas puede superar el total mensual porque cada semana redondea los envases al alza por separado, mientras que el total mensual redondea una sola vez sobre todo el mes.
              </p>
              {currentWeek.shoppingList.map((group) => (
                <article key={`${group.chain}-${group.section}`} className="section-card shopping-section">
                  <div className="section-header">
                    <span className="section-chain"><span aria-hidden="true">{group.chain === "Mercadona" ? "🏪" : "🏬"}</span> {group.chain}</span>
                    <span className="section-name">{group.section}</span>
                  </div>

                  <div className="section-items">
                    {group.items.map((item) => {
                      const productUrl = item.url
                        ? item.url
                        : (item.chain === "Mercadona"
                          ? `https://tienda.mercadona.es/search?term=${encodeURIComponent(item.productName)}`
                          : `https://www.consum.es/search?q=${encodeURIComponent(item.productName)}`);

                      return (
                        <div key={item.foodId} className="shopping-item">
                          <div className="item-info">
                            <a
                              href={productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="item-name item-link"
                            >
                              {item.productName} ↗
                            </a>
                            <span className="item-details">
                              {formatNumber(item.gramsNeeded)}g · {item.packsNeeded} {item.packsNeeded === 1 ? "envase" : "envases"} · {formatNumber(item.estimatedCost)}€
                            </span>
                            <span className="item-details">
                              Disponibilidad: {item.availability === "alta" ? "Alta" : "Media"}
                            </span>
                            {item.alternatives.length > 0 ? (
                              <span className="item-details">Alternativas: {item.alternatives.join(", ")}</span>
                            ) : null}
                          </div>
                          <div className="item-controls">
                            <button
                              className="qty-btn"
                              onClick={() => updateCart(item, -1)}
                              disabled={(cart[item.foodId] ?? 0) === 0}
                            >
                              −
                            </button>
                            <span className="qty-value">{cart[item.foodId] ?? 0}</span>
                            <button
                              className="qty-btn"
                              onClick={() => updateCart(item, 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </>
          ) : (
            <div className="empty-state">
              <p>No hay lista de compra disponible para esta semana.</p>
            </div>
          )}
        </section>

        {/* RESUMEN LATERAL - Carrito persistente y presupuesto */}
        <aside className="shopping-summary panel">
          <h3><span aria-hidden="true">📋</span> Resumen</h3>

          <div className="summary-stats">
            <div className="summary-stat">
              <span className="summary-label">Productos seleccionados</span>
              <span className="summary-value">{totalSelected}</span>
            </div>
            <div className="summary-stat highlight">
              <span className="summary-label">Total seleccionado</span>
              <span className="summary-value">{formatNumber(cartTotal)}€</span>
            </div>
          </div>

          {cartItems.length > 0 && (
            <div className="cart-items-list">
              <h4>En tu carrito:</h4>
              {cartItems.map((item) => (
                <div key={item.foodId} className="cart-item-line">
                  <span>{item.productName}</span>
                  <span className="cart-qty">x{item.selectedPacks}</span>
                  <span className="cart-price">{formatNumber(item.selectedPacks * (item.estimatedCost / item.packsNeeded))}€</span>
                </div>
              ))}
            </div>
          )}

          <div className="budget-indicator">
            <div className="budget-bar">
              <div
                className="budget-fill"
                style={{ width: `${Math.min((perPersonTotal / monthlyBudget) * 100, 100)}%` }}
              />
            </div>
            <span className="budget-text">
              {formatNumber(perPersonTotal)}€ / {formatNumber(monthlyBudget)}€ objetivo por persona
            </span>
          </div>
        </aside>
      </div>

      {/* VERSIÓN PARA IMPRIMIR (PDF): solo visible en @media print */}
      <section className="print-only" aria-hidden="true">
        <h1>Lista de la compra mensual — Planificador Nutricional Saludable</h1>
        <p>
          {flatItems.length} productos · {formatNumber(effectiveShopping.totalEstimatedCost)}€ total estimado · {plan.input.people} personas
        </p>
        {effectiveShopping.shoppingList.map((group) => (
          <div key={`${group.chain}-${group.section}`} className="print-group">
            <h2>
              {group.chain} · {group.section}
            </h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.foodId}>
                  {item.productName} — {formatNumber(item.gramsNeeded)}g · {item.packsNeeded}{" "}
                  {item.packsNeeded === 1 ? "envase" : "envases"} · {formatNumber(item.estimatedCost)}€
                </li>
              ))}
            </ul>
          </div>
        ))}
        {cartItems.length > 0 && (
          <div className="print-cart">
            <h2>
              Tu carrito seleccionado ({formatNumber(cartTotal)}€)
            </h2>
            <ul>
              {cartItems.map((item) => (
                <li key={item.foodId}>
                  {item.productName} x{item.selectedPacks} —{" "}
                  {formatNumber(item.selectedPacks * (item.estimatedCost / item.packsNeeded))}€
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
