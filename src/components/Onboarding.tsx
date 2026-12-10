// BORRADOR [0044-L2] — src/components/Onboarding.tsx completo (se aplica cuando la base esté confirmada).
// Cambios respecto a la [0043]:
// - El paso y las respuestas se restauran del progreso guardado y se persisten en cada cambio
//   (incluido el montaje): una recarga a mitad del flujo reanuda en el mismo paso con los datos.
// - Al terminar o saltar se borra el progreso, además de marcar «done»/«skipped».
// Sin tocar nada más: ni la puerta, ni el generador, ni el anclaje.
import { ReactNode, useEffect, useState } from "react";
import { usePlanner } from "../app/PlannerProvider";
import { LIFESTYLE_MODES, type LifestyleMode } from "../types";
import {
  buildOnboardingInput,
  clearOnboardingProgress,
  markOnboardingSeen,
  ONBOARDING_DEFAULTS,
  readOnboardingProgress,
  shouldShowOnboarding,
  writeOnboardingProgress
} from "../lib/onboarding";

const STEP_TITLES = ["¿Cuántas personas comen?", "¿Cómo es tu día a día?", "¿Cuánto presupuesto por persona y mes?"];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { generatePlanFromInput } = usePlanner();
  // [0044-L2] El flujo sobrevive a una recarga: el paso y las respuestas
  // se restauran del progreso guardado (o de los valores por defecto en
  // la primera visita) y se persisten en cada cambio, incluido el
  // montaje, para que una recarga sin haber tocado nada también reanude.
  // Antes vivían solo en `useState` y la recarga los perdía (y la
  // puerta ya no enseñaba el onboarding: ver shouldShowOnboarding).
  const [initialProgress] = useState(() => {
    try {
      return readOnboardingProgress(window.localStorage);
    } catch {
      return null;
    }
  });
  const [step, setStep] = useState(initialProgress?.step ?? 0);
  const [people, setPeople] = useState(initialProgress?.people ?? ONBOARDING_DEFAULTS.people);
  const [lifestyle, setLifestyle] = useState<LifestyleMode>(
    initialProgress?.lifestyle ?? ONBOARDING_DEFAULTS.lifestyle
  );
  const [budget, setBudget] = useState(initialProgress?.monthlyBudget ?? ONBOARDING_DEFAULTS.monthlyBudget);

  useEffect(() => {
    writeOnboardingProgress(window.localStorage, { step, people, lifestyle, monthlyBudget: budget });
  }, [step, people, lifestyle, budget]);

  const finish = () => {
    const input = buildOnboardingInput({ people, lifestyle, monthlyBudget: budget });
    generatePlanFromInput(input);
    try {
      markOnboardingSeen(window.localStorage, "done");
    } catch {
      // Sin almacenamiento el plan ya se generó en memoria: la puerta
      // volvería a enseñar el onboarding en la próxima visita, pero el
      // plan seguiría siendo el elegido.
    }
    clearOnboardingProgress(window.localStorage);
    onDone();
  };

  const skip = () => {
    try {
      markOnboardingSeen(window.localStorage, "skipped");
    } catch {
      // Sin almacenamiento no se puede recordar el salto.
    }
    clearOnboardingProgress(window.localStorage);
    onDone();
  };

  return (
    <div className="page">
      <section className="section-card onboarding" aria-labelledby="onboarding-title">
        <p className="hero-kicker">
          <span>Empezamos tu plan</span>
          <span>
            Paso {step + 1} de 3
          </span>
        </p>
        <h1 id="onboarding-title">{STEP_TITLES[step]}</h1>
        <p>
          Tres preguntas y tu plan mensual estará listo. Puedes cambiarlo luego en Configura tu plan.
        </p>

        {step === 0 ? (
          <div className="chip-row" role="group" aria-label="Número de personas">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
              <button
                key={count}
                type="button"
                className={`chip${people === count ? " chip--active" : ""}`}
                aria-pressed={people === count}
                onClick={() => setPeople(count)}
              >
                {count} {count === 1 ? "persona" : "personas"}
              </button>
            ))}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="onboarding__options" role="group" aria-label="Modo de vida">
            {(Object.keys(LIFESTYLE_MODES) as LifestyleMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`onboarding__option${lifestyle === mode ? " onboarding__option--active" : ""}`}
                aria-pressed={lifestyle === mode}
                onClick={() => setLifestyle(mode)}
              >
                <span>{LIFESTYLE_MODES[mode].label}</span>
                <span>{LIFESTYLE_MODES[mode].description}</span>
              </button>
            ))}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="form-group">
            <label htmlFor="onboarding-budget">Presupuesto por persona y mes (€)</label>
            <input
              id="onboarding-budget"
              type="number"
              min={80}
              step={10}
              value={budget}
              onChange={(event) => setBudget(Math.max(80, Number(event.target.value) || 80))}
            />
            <p className="helper-text">Es el presupuesto que usa el plan para elegir recetas. 250 € es el valor por defecto.</p>
          </div>
        ) : null}

        <div className="toolbar">
          {step > 0 ? (
            <button className="btn" type="button" onClick={() => setStep(step - 1)}>
              Atrás
            </button>
          ) : null}
          {step < 2 ? (
            <button className="btn btn--primary" type="button" onClick={() => setStep(step + 1)}>
              Continuar
            </button>
          ) : (
            <button className="btn btn--primary" type="button" onClick={finish}>
              Crear mi plan
            </button>
          )}
          <button className="btn btn--ghost" type="button" onClick={skip}>
            Saltar
          </button>
        </div>
      </section>
    </div>
  );
}

// Puerta del onboarding: solo lo enseña en una instalación nueva (ver
// shouldShowOnboarding). En cualquier otro caso renderiza los hijos tal
// cual, sin tocar nada. Vive dentro de PlannerProvider (Onboarding usa
// usePlanner), así que en App.tsx va dentro del proveedor y fuera del
// router: el router solo se monta cuando hay plan que enseñar.
export function OnboardingGate({ children }: { children: ReactNode }) {
  const [show, setShow] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined" && shouldShowOnboarding(window.localStorage);
    } catch {
      return false;
    }
  });
  if (!show) return <>{children}</>;
  return <Onboarding onDone={() => setShow(false)} />;
}
