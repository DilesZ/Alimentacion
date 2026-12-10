import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PlannerProvider } from "./app/PlannerProvider";
import { MainLayout } from "./components/MainLayout";
import { OnboardingGate } from "./components/Onboarding";
import HomePage from "./pages/HomePage";
import RecipesPage from "./pages/RecipesPage";
import CalendarPage from "./pages/CalendarPage";
import ShoppingPage from "./pages/ShoppingPage";

function App() {
  return (
    <PlannerProvider>
      {/* [0030-B1] Puerta del onboarding: en una instalación nueva se
          enseña el onboarding en lugar de las rutas; si ya hay plan, las
          rutas se montan tal cual. Vive dentro del proveedor (el
          onboarding genera el plan con usePlanner) y fuera del router. */}
      <OnboardingGate>
        {/* [0044 línea 3] Las 4 páginas se importan en estático, sin
            carga perezosa por ruta: con la carga perezosa, la primera
            navegación a cada ruta enseñaba un instante el texto de
            carga del fallback, aunque el chunk ya estuviera en caché
            del navegador en visitas posteriores (observación pendiente
            desde la [0037]). La app es pequeña (un solo bundle
            principal) y el ahorro de partirla en 4 chunks no compensa
            ese parpadeo en cada primera visita a una vista. Sin carga
            perezosa no hay fallback que enseñar: navegar es
            instantáneo. */}
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/recetas" element={<RecipesPage />} />
              <Route path="/calendario" element={<CalendarPage />} />
              <Route path="/compras" element={<ShoppingPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </OnboardingGate>
    </PlannerProvider>
  );
}

export default App;
