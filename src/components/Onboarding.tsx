// Onboarding corto de primera visita [0030-B1] (nivel B, propuesta
// [0026] B1, hallazgo G1).
//
// 3 pasos en menos de 1 minuto (personas, modo de vida, presupuesto)
// y el plan se genera con esos valores. Después, «Configura tu plan»
// es el mismo formulario: todo se puede cambiar luego (el pie de cada
// paso lo dice). Se puede saltar: con «Saltar» se usa el plan por
// defecto y no vuelve a aparecer.
//
// Solo se enseña en una instalación nueva (ver shouldShowOnboarding
// en src/lib/onboarding.ts): si ya existe un plan, este componente no
// se monta y el plan actual no se toca. Vive dentro de PlannerProvider
// (usa generatePlanFromInput) y dentro de la puerta OnboardingGate
// (ver App.tsx): la puerta decide si se enseña; aquí solo va el flujo.
import { ReactNode, useState } from "react";
import { usePlanner } from "../app/PlannerProvider";
import { LIFESTYLE_MODES, type LifestyleMode } from "../types";
import {
  buildOnboardingInput,
  markOnboardingSeen,
  shouldShowOnboarding
} from "../lib/onboarding";

const STEP_TITLES = ["¿Cuántas personas comen?", "¿Cómo es tu día a día?", "¿Cuánto presupuesto por persona y mes?"];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { generatePlanFromInput } = usePlanner();
  const [step, setStep] = useState(0);
  const [people, setPeople] = useState(1);
  const [lifestyle, setLifestyle] = useState<LifestyleMode>("pasivo");
  const [budget, setBudget] = useState(250);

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
    onDone();
  };

  const skip = () => {
    try {
      markOnboardingSeen(window.localStorage, "skipped");
    } catch {
      // Sin almacenamiento no se puede recordar el salto.
    }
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
