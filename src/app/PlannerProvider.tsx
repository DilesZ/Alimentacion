import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { generateMonthlyPlan, sanitizeEatOuts } from "../lib/generator";
import { buildProgress, defaultDailyTarget, emptyNutrients, multiplyNutrients } from "../lib/nutrition";
import { usePersistentState } from "../lib/usePersistentState";
import { EAT_OUT_STORAGE_KEY, EatOutDay, GeneratorInput, MonthlyPlan } from "../types";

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
  // Días libres [0024]: la lista guardada y la función que la cambia y
  // regenera el plan con el reequilibrio ya aplicado.
  eatOuts: EatOutDay[];
  applyEatOuts: (nextEatOuts: EatOutDay[]) => void;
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
    budgetStatus: "dentro",
    eatOuts: [],
    dailyTargetsPerPerson: []
  };
};

// Días libres guardados [0024]: se leen en localStorage al arrancar para
// que el plan inicial ya los tenga en cuenta. Se sanean con 31 días (el
// máximo del plan): si el plan actual es de 30, generateMonthlyPlan vuelve
// a sanear con sus días. Si la lectura falla, se empieza sin días libres.
const storedEatOuts: EatOutDay[] = (() => {
  try {
    const raw = window.localStorage.getItem(EAT_OUT_STORAGE_KEY);
    return raw ? sanitizeEatOuts(JSON.parse(raw) as EatOutDay[], 31) : [];
  } catch {
    return [];
  }
})();

// La generación inicial se hace una sola vez al importar el módulo y con
// try/catch: si generateMonthlyPlan lanza, se usa el plan vacío y el error
// queda visible en el contexto en vez de romper toda la app.
const initialPlanResult: { plan: MonthlyPlan; error: string } = (() => {
  try {
    return { plan: generateMonthlyPlan(initialInput, storedEatOuts), error: "" };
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
  // Días libres [0024]: persistentes en localStorage y compartidos por
  // Inicio, Calendario y Compras. El plan se regenera con ellos cada vez
  // que cambian (ver applyEatOuts): el reequilibrio vive en el generador,
  // no en cada página, así que las tres vistas ven lo mismo.
  const [eatOuts, setEatOuts] = usePersistentState<EatOutDay[]>(EAT_OUT_STORAGE_KEY, []);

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

      const nextPlan = generateMonthlyPlan(nextInput, eatOuts);
      setPlan(nextPlan);
      setError("");
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "No se pudo generar el plan.");
    }
  };

  // Aplica unos días libres y regenera el plan con el input ACTUAL (no con
  // el formulario, que puede tener cambios sin aplicar): los días libres
  // no tocan personas, días, presupuesto ni modo de vida. Se pasa
  // plan.input tal cual, así que su identidad no cambia y las páginas no
  // limpian los cambios manuales de receta al marcar un día libre (ver
  // CalendarPage/HomePage: solo se limpian al regenerar desde el
  // formulario, que crea un input nuevo).
  const applyEatOuts = (nextEatOuts: EatOutDay[]) => {
    const clean = sanitizeEatOuts(nextEatOuts, plan.input.days);
    setEatOuts(clean);
    try {
      const nextPlan = generateMonthlyPlan(plan.input, clean);
      setPlan(nextPlan);
      setError("");
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "No se pudo aplicar el día libre.");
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
      generatePlan: generatePlanFromState,
      eatOuts,
      applyEatOuts
    }),
    [allergyInput, eatOuts, error, formState, plan]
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
