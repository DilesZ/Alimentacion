import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { generateMonthlyPlan } from "../lib/generator";
import { buildProgress, defaultDailyTarget, emptyNutrients, multiplyNutrients } from "../lib/nutrition";
import { GeneratorInput, MonthlyPlan } from "../types";

export const initialInput: GeneratorInput = {
  people: 1,
  days: 30,
  monthlyBudget: 250,
  restrictions: {
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    allergies: []
  },
  preferences: ["mediterranea", "rapido"],
  lifestyle: "pasivo"
};

export const preferenceOptions = ["mediterranea", "alto en proteina", "rapido", "vegetal"];

export const budgetStatusLabel: Record<MonthlyPlan["budgetStatus"], string> = {
  dentro: "En presupuesto",
  ajustado: "Muy ajustado",
  excedido: "Sobre presupuesto"
};

type PlannerContextValue = {
  formState: GeneratorInput;
  setFormState: React.Dispatch<React.SetStateAction<GeneratorInput>>;
  allergyInput: string;
  setAllergyInput: React.Dispatch<React.SetStateAction<string>>;
  plan: MonthlyPlan;
  error: string;
  generatePlan: () => void;
};

const PlannerContext = createContext<PlannerContextValue | null>(null);

// Plan vacío seguro: si la generación inicial falla, la app arranca con
// este plan (sin días ni compra) y muestra el error, en vez de quedarse
// en blanco por una excepción sin capturar.
const emptyPlan = (input: GeneratorInput): MonthlyPlan => {
  const dailyTarget = multiplyNutrients(defaultDailyTarget(), input.people);
  const monthlyTarget = multiplyNutrients(dailyTarget, input.days);
  return {
    input,
    days: [],
    dailyTarget,
    monthlyTarget,
    monthlyTotals: emptyNutrients(),
    nutrientProgress: buildProgress(emptyNutrients(), monthlyTarget),
    shoppingList: [],
    weeklyShopping: [],
    totalEstimatedCost: 0,
    budgetStatus: "dentro"
  };
};

// La generación inicial se hace una sola vez al importar el módulo y con
// try/catch: si generateMonthlyPlan lanza, se usa el plan vacío y el error
// queda visible en el contexto en vez de romper toda la app.
const initialPlanResult: { plan: MonthlyPlan; error: string } = (() => {
  try {
    return { plan: generateMonthlyPlan(initialInput), error: "" };
  } catch (generationError) {
    return {
      plan: emptyPlan(initialInput),
      error: generationError instanceof Error ? generationError.message : "No se pudo generar el plan inicial."
    };
  }
})();

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [formState, setFormState] = useState<GeneratorInput>(initialInput);
  const [allergyInput, setAllergyInput] = useState("");
  const [plan, setPlan] = useState<MonthlyPlan>(initialPlanResult.plan);
  const [error, setError] = useState(initialPlanResult.error);

  const generatePlanFromState = () => {
    try {
      const nextInput: GeneratorInput = {
        ...formState,
        restrictions: {
          ...formState.restrictions,
          allergies: allergyInput
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        }
      };

      const nextPlan = generateMonthlyPlan(nextInput);
      setPlan(nextPlan);
      setError("");
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "No se pudo generar el plan.");
    }
  };

  const value = useMemo(
    () => ({
      formState,
      setFormState,
      allergyInput,
      setAllergyInput,
      plan,
      error,
      generatePlan: generatePlanFromState
    }),
    [allergyInput, error, formState, plan]
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = useContext(PlannerContext);

  if (!context) {
    throw new Error("usePlanner debe usarse dentro de PlannerProvider.");
  }

  return context;
}
