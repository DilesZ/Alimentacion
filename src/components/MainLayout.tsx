import { useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Inicio", icon: "⌂" },
  { to: "/recetas", label: "Recetas", icon: "✿" },
  { to: "/calendario", label: "Calendario", icon: "▦" },
  { to: "/compras", label: "Compras", icon: "▤" }
];

const breadcrumbMap: Record<string, string> = {
  "": "Inicio",
  recetas: "Recetas",
  calendario: "Calendario",
  compras: "Compras"
};

export function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const crumbs = useMemo(() => {
    const segments = location.pathname.split("/").filter(Boolean);

    if (segments.length === 0) {
      return [{ label: "Inicio", to: "/" }];
    }

    return [{ label: "Inicio", to: "/" }].concat(
      segments.map((segment, index) => ({
        label: breadcrumbMap[segment] ?? segment,
        to: `/${segments.slice(0, index + 1).join("/")}`
      }))
    );
  }, [location.pathname]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            🍃
          </span>
          <span>
            <strong>Planificador Saludable</strong>
            <small>Paiporta · nutrición y compra</small>
          </span>
        </Link>

        <button
          className="hamburger-button"
          type="button"
          aria-label={mobileMenuOpen ? "Cerrar menu principal" : "Abrir menu principal"}
          aria-expanded={mobileMenuOpen}
          aria-controls="main-nav"
          onClick={() => setMobileMenuOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav id="main-nav" aria-label="Navegación principal" className={mobileMenuOpen ? "main-nav nav-open" : "main-nav"}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <div className="page-shell">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          {crumbs.map((crumb, index) => (
            <span key={crumb.to} className="breadcrumb-item">
              {index < crumbs.length - 1 ? <Link to={crumb.to}>{crumb.label}</Link> : <strong>{crumb.label}</strong>}
              {index < crumbs.length - 1 ? (
                <span aria-hidden="true">/</span>
              ) : null}
            </span>
          ))}
        </nav>

        <main key={location.pathname} id="main-content" className="page-transition" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
