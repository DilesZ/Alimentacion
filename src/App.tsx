import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PlannerProvider } from "./app/PlannerProvider";
import { MainLayout } from "./components/MainLayout";
import { OnboardingGate } from "./components/Onboarding";

const HomePage = lazy(() => import("./pages/HomePage"));
const RecipesPage = lazy(() => import("./pages/RecipesPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const ShoppingPage = lazy(() => import("./pages/ShoppingPage"));

function App() {
  return (
    <PlannerProvider>
      {/* [0030-B1] Puerta del onboarding: en una instalación nueva se
          enseña el onboarding en lugar de las rutas; si ya hay plan, las
          rutas se montan tal cual. Vive dentro del proveedor (el
          onboarding genera el plan con usePlanner) y fuera del router. */}
      <OnboardingGate>
        <BrowserRouter>
          <Suspense fallback={<div className="page-loading">Cargando vista...</div>}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/recetas" element={<RecipesPage />} />
                <Route path="/calendario" element={<CalendarPage />} />
                <Route path="/compras" element={<ShoppingPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </OnboardingGate>
    </PlannerProvider>
  );
}

export default App;
