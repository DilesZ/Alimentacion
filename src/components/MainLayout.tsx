import { Link, NavLink, Outlet } from "react-router-dom";
import { usePlanner } from "../app/PlannerProvider";
import { formatLongDate } from "../lib/dates";
import { BackupSection } from "./BackupSection";

/**
 * MainLayout [0010] · LOTE A
 *
 * Reescrito desde cero. Sin hamburguesa, sin breadcrumbs, sin hoja cursi:
 * - Escritorio: cabecera superior limpia con marca tipográfica y 4 enlaces.
 * - Móvil (≤ 640 px): la misma navegación como barra inferior fija, con
 *   iconos y etiquetas siempre visibles (patrón Lose It! / Yazio).
 * - Skip link a <main id="main-content">, estado activo con aria-current,
 *   rutas y <Outlet /> sin cambios. No toca generador, datos ni localStorage.
 */

const navItems = [
  { to: "/", label: "Inicio", icon: "⌂" },
  { to: "/recetas", label: "Recetas", icon: "✿" },
  { to: "/calendario", label: "Calendario", icon: "▦" },
  { to: "/compras", label: "Compras", icon: "▤" },
] as const;

export function MainLayout() {
  // [0027-A10] El pie enseña de qué plan se trata (fechas del ciclo):
  // MainLayout vive dentro de PlannerProvider (ver App.tsx), así que
  // puede leer el plan sin prop drilling.
  const { plan, startDate, planEndDate } = usePlanner();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>

      <header className="top-nav">
        <Link className="top-nav__brand" to="/" aria-label="Planificador Saludable — ir a Inicio">
          <span className="top-nav__brand-mark" aria-hidden="true">
            P
          </span>
          <span>
            Planificador Saludable
            <small>Paiporta · nutrición y compra</small>
          </span>
        </Link>

        <nav aria-label="Navegación principal">
          <ul className="top-nav__links">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    isActive ? "top-nav__link top-nav__link--active" : "top-nav__link"
                  }
                >
                  <span className="top-nav__link-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1} className="page">
        <Outlet />
      </main>

      {/* Pie [0026-C-e]: copia de seguridad (exportar/importar) y descargo.
          El pie vive en el layout, así que la copia está en las 4 rutas.
          [0027-A10] Se completa sin duplicar la sección de copia: fecha
          del plan (del día 1 al último día del ciclo) y enlace a la
          configuración en Inicio. */}
      <footer className="app-footer">
        <BackupSection />
        {/* [0027-A8] Sin «·» en el texto: flex con gap. */}
        <p className="app-footer__note meta-line">
          <span>Planificador Saludable</span>
          <span>
            Plan del {formatLongDate(startDate)} al {formatLongDate(planEndDate)}
          </span>
          <span>{plan.input.days} días</span>
        </p>
        <p className="app-footer__note">
          Las kcal y los precios son estimaciones. Tus datos viven solo en este navegador: no hay cuentas ni
          sincronización. <Link to="/">Cambiar la configuración del plan</Link>
        </p>
      </footer>

      <nav className="bottom-nav" aria-label="Navegación principal móvil">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive ? "bottom-nav__link bottom-nav__link--active" : "bottom-nav__link"
            }
          >
            <span className="bottom-nav__link-icon" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
