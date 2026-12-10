import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import {
  OVERRIDES_STORAGE_KEY,
  PLAN_INPUT_STORAGE_KEY,
  PLAN_START_STORAGE_KEY,
  sanitizeGeneratorInput
} from "../lib/backup";
import { generateMonthlyPlan, sameGeneratorInput, sanitizeEatOuts } from "../lib/generator";
import { describeRegenerateLoss, type RegenerateLoss } from "../lib/regenerate";
import {
  planEndISODate,
  remapEatOutsByDate,
  remapOverridesByDate,
  resolveAnchor,
  todayDayNumber,
  todayISODate,
  type OverridesMap
} from "../lib/dates";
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

// Etiquetas visibles de las preferencias [0027-A5]: el generador ya las
// acepta como texto libre (preferredCuisineBonus), pero el formulario no
// tenía campo para cambiarlas. Las claves internas no se muestran.
export const preferenceLabels: Record<string, string> = {
  mediterranea: "Mediterránea",
  "alto en proteina": "Alto en proteína",
  rapido: "Rápido",
  vegetal: "Vegetal"
};

// Claves de localStorage del estado del usuario (viven en src/lib/backup.ts,
// única fuente de verdad; aquí se reexportan para no romper importadores).
// Fechas reales [0026-C-a]: el día 1 del plan es esta fecha (ISO local).
// Se guarda en localStorage; la primera vez (o si el valor guardado es
// inválido o futuro, p. ej. planes creados antes de C-a, que no tenían
// anclaje) es hoy. Regenerar el plan NO mueve nunca el anclaje; solo lo
// mueve la acción explícita «Empezar el plan hoy» (ver reanchorToToday).
// Cambios manuales de receta [0026-C-a]: antes vivían en HomePage y
// CalendarPage (misma clave, dos usePersistentState); ahora son del
// proveedor para que el re-anclaje pueda reasignarlos por fecha junto a
// los días libres y para que regenerar sin cambios no los borre.
export { OVERRIDES_STORAGE_KEY, PLAN_START_STORAGE_KEY };

export const budgetStatusLabel: Record<MonthlyPlan["budgetStatus"], string> = {
  dentro: "En presupuesto",
  ajustado: "Muy ajustado",
  excedido: "Sobre presupuesto"
};

export interface ReanchorSummary {
  moved: boolean;
  newStartDate: string;
  keptEatOuts: number;
  droppedEatOuts: number;
  keptOverrides: number;
  droppedOverrides: number;
}

type PlannerContextValue = {
  formState: GeneratorInput;
  setFormState: React.Dispatch<React.SetStateAction<GeneratorInput>>;
  allergyInput: string;
  setAllergyInput: React.Dispatch<React.SetStateAction<string>>;
  plan: MonthlyPlan;
  error: string;
  generatePlan: () => void;
  // [0030-B1] Generar el plan con una configuración dada (la del
  // onboarding): igual que generatePlan, pero sin pasar por el
  // formulario. También sincroniza el formulario con esa configuración,
  // para que «Configura tu plan» enseñe los valores elegidos y no los
  // de por defecto. El anclaje de fechas no se mueve.
  generatePlanFromInput: (input: GeneratorInput) => void;
  // [0027-A4] Qué se perdería al pulsar «Generar nuevo plan» con el
  // formulario actual (ver src/lib/regenerate.ts): la página pregunta
  // antes de generar si hay algo que perder. No genera nada por sí
  // misma; solo describe la pérdida.
  regeneratePreview: () => RegenerateLoss;
  // Días libres [0024]: la lista guardada y la función que la cambia y
  // regenera el plan con el reequilibrio ya aplicado.
  eatOuts: EatOutDay[];
  applyEatOuts: (nextEatOuts: EatOutDay[]) => void;
  // Fechas reales [0026-C-a]: anclaje del día 1, día de hoy dentro del
  // plan (null si hoy está fuera del ciclo) y fecha del último día.
  startDate: string;
  todayDay: number | null;
  planEndDate: string;
  planEnded: boolean;
  // Cambios manuales de receta («día:tipoComida» -> id de receta),
  // compartidos por Inicio, Calendario y Compras.
  overrides: OverridesMap;
  setOverrides: React.Dispatch<React.SetStateAction<OverridesMap>>;
  // Mueve el anclaje a hoy (acción explícita del usuario): los días
  // libres y los cambios manuales se reasignan POR FECHA y se devuelve
  // cuántos se conservaron y cuántos se perdieron por quedar fuera del
  // nuevo ciclo. La página que llama muestra el diálogo de confirmación
  // y el resultado; aquí solo se aplica.
  reanchorToToday: () => ReanchorSummary;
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

// Configuración del plan guardada [0026-C-e]: hasta ahora el formulario
// siempre arrancaba con los valores por defecto (1 persona, 30 días,
// 250 €, Pasivo) y la configuración generada se perdía al recargar. Desde
// esta pieza, «Generar nuevo plan» guarda su configuración y el arranque
// la reutiliza (saneada; si no hay ninguna guardada, los valores por
// defecto de siempre). Sin esto, restaurar una copia no sería exacta ni
// duradera: al recargar, el plan volvería a los valores por defecto.
const storedInput: GeneratorInput = (() => {
  try {
    const raw = window.localStorage.getItem(PLAN_INPUT_STORAGE_KEY);
    return raw ? sanitizeGeneratorInput(JSON.parse(raw) as unknown, initialInput) : initialInput;
  } catch {
    return initialInput;
  }
})();

// Anclaje guardado [0026-C-a]: se resuelve al arrancar (guardado válido y
// no futuro, o hoy) y se escribe de vuelta si el valor guardado no era
// válido, para que la próxima lectura ya lo encuentre resuelto.
// [0043] En instalación nueva (sin valor guardado) NO se escribe nada:
// escribir el anclaje por defecto crearía una clave de plan antes de que
// OnboardingGate pregunte (el import del módulo corre antes que el
// primer render) y shouldShowOnboarding creería que ya hay plan, así
// que el onboarding no aparecería nunca. Solo se reescribe cuando había
// un valor guardado que no era válido.
const initialStartDate: string = (() => {
  try {
    const raw = window.localStorage.getItem(PLAN_START_STORAGE_KEY);
    const resolved = resolveAnchor(raw, todayISODate());
    // [0044-L1] El valor guardado es JSON (`"2026-12-08"` con comillas):
    // se compara con la forma canónica JSON.stringify(resolved), no con
    // la fecha pelada, para no reescribir el anclaje en cada carga. Solo
    // se normaliza cuando el valor guardado no es ya el canónico (p. ej.
    // un valor legado sin comillas o uno inválido que resuelve a hoy).
    if (raw !== null && raw !== JSON.stringify(resolved)) {
      window.localStorage.setItem(PLAN_START_STORAGE_KEY, JSON.stringify(resolved));
    }
    return resolved;
  } catch {
    return todayISODate();
  }
})();

// La generación inicial se hace una sola vez al importar el módulo y con
// try/catch: si generateMonthlyPlan lanza, se usa el plan vacío y el error
// queda visible en el contexto en vez de romper toda la app. Usa la
// configuración guardada [0026-C-e], no los valores por defecto.
const initialPlanResult: { plan: MonthlyPlan; error: string } = (() => {
  try {
    return { plan: generateMonthlyPlan(storedInput, storedEatOuts), error: "" };
  } catch (generationError) {
    return {
      plan: emptyPlan(storedInput),
      error: generationError instanceof Error ? generationError.message : "No se pudo generar el plan inicial."
    };
  }
})();

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [formState, setFormState] = useState<GeneratorInput>(storedInput);
  const [allergyInput, setAllergyInput] = useState("");
  const [plan, setPlan] = useState<MonthlyPlan>(initialPlanResult.plan);
  const [error, setError] = useState(initialPlanResult.error);
  // Días libres [0024]: persistentes en localStorage y compartidos por
  // Inicio, Calendario y Compras. El plan se regenera con ellos cada vez
  // que cambian (ver applyEatOuts): el reequilibrio vive en el generador,
  // no en cada página, así que las tres vistas ven lo mismo.
  const [eatOuts, setEatOuts] = usePersistentState<EatOutDay[]>(EAT_OUT_STORAGE_KEY, []);
  // Fechas reales [0026-C-a]: el día 1 es startDate. Nunca cambia al
  // regenerar; solo reanchorToToday lo mueve, con confirmación del usuario.
  const [startDate, setStartDate] = usePersistentState<string>(PLAN_START_STORAGE_KEY, initialStartDate);
  // Cambios manuales [0026-C-a]: misma clave que antes, ahora en el
  // proveedor (ver comentario en OVERRIDES_STORAGE_KEY).
  const [overrides, setOverrides] = usePersistentState<OverridesMap>(OVERRIDES_STORAGE_KEY, {});

  // Día de hoy dentro del ciclo (1..plan.input.days) o null si hoy está
  // fuera de él. Se calcula en cada render con la fecha local: al pasar
  // de día, «Hoy» avanza solo, sin tocar el plan ni el anclaje.
  const todayDay = useMemo(
    () => todayDayNumber(startDate, plan.input.days, todayISODate()),
    [startDate, plan.input.days]
  );
  const planEndDate = useMemo(() => planEndISODate(startDate, plan.input.days), [startDate, plan.input.days]);
  const planEnded = todayDay === null && todayISODate() > planEndDate;

  // [0030-B1] Generar el plan con una configuración dada. Es el cuerpo
  // que antes vivía dentro de generatePlanFromState: el onboarding lo
  // usa con sus respuestas (sin pasar por el formulario) y «Generar
  // nuevo plan» lo usa con el formulario. En ambos casos:
  // [0026-C-a] Regenerar NUNCA mueve el anclaje: el ciclo sigue
  // empezando el mismo día. Y los cambios manuales solo se limpian si
  // la configuración CAMBIÓ de verdad (comparación por contenido, no
  // por identidad de objeto): antes, regenerar con el formulario sin
  // cambios creaba un input nuevo y las páginas borraban los cambios
  // en silencio (hallazgo H4). Los días libres se conservan siempre:
  // ya se pasan a generateMonthlyPlan, como en applyEatOuts.
  const generatePlanFromInput = (nextInput: GeneratorInput) => {
    try {
      const inputChanged = !sameGeneratorInput(nextInput, plan.input);
      const nextPlan = generateMonthlyPlan(nextInput, eatOuts);
      setPlan(nextPlan);
      setFormState(nextInput);
      // [0026-C-e] La configuración generada se guarda: es la que el
      // arranque reutiliza (y la que exporta la copia de seguridad).
      try {
        window.localStorage.setItem(PLAN_INPUT_STORAGE_KEY, JSON.stringify(nextInput));
      } catch {
        // Almacenamiento no disponible: el plan en memoria sigue valiendo.
      }
      if (inputChanged) {
        setOverrides({});
      }
      setError("");
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "No se pudo generar el plan.");
    }
  };

  const generatePlanFromState = () => {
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
    generatePlanFromInput(nextInput);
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

  // [0027-A4] Vista previa de la pérdida al regenerar, con el
  // formulario actual (mismo nextInput que construiría generatePlan):
  // si el formulario no cambió, no se pierde nada; si cambió, los
  // cambios manuales se pierden, y si el plan nuevo tiene menos días,
  // los días libres que caen fuera también. La página que llama decide
  // si pregunta; aquí no se genera ni se borra nada.
  const regeneratePreview = (): RegenerateLoss => {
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
    return describeRegenerateLoss(nextInput, plan.input, overrides, eatOuts);
  };

  // [0026-C-a] Mueve el anclaje a hoy. Los días libres y los cambios
  // manuales se reasignan POR FECHA (conservan su fecha, no su número de
  // día): lo que cae dentro del nuevo ciclo se queda, lo que queda fuera
  // se descarta. El plan solo se regenera si los días libres cambiaron
  // (los overrides los aplican las páginas sobre plan.days). La
  // confirmación del usuario y el aviso del resultado son de la página
  // que llama: aquí solo se aplica el cambio y se devuelve el resumen.
  const reanchorToToday = (): ReanchorSummary => {
    const today = todayISODate();
    if (today === startDate) {
      return {
        moved: false,
        newStartDate: today,
        keptEatOuts: eatOuts.length,
        droppedEatOuts: 0,
        keptOverrides: Object.keys(overrides).length,
        droppedOverrides: 0
      };
    }
    const eat = remapEatOutsByDate(eatOuts, startDate, today, plan.input.days);
    const ovr = remapOverridesByDate(overrides, startDate, today, plan.input.days);
    setStartDate(today);
    setEatOuts(eat.kept);
    setOverrides(ovr.kept);
    const eatOutsChanged =
      eat.kept.length !== eatOuts.length ||
      eat.kept.some((kept, index) => kept.day !== eatOuts[index]?.day);
    if (eatOutsChanged) {
      try {
        setPlan(generateMonthlyPlan(plan.input, eat.kept));
        setError("");
      } catch (generationError) {
        setError(generationError instanceof Error ? generationError.message : "No se pudo mover el plan a hoy.");
      }
    }
    return {
      moved: true,
      newStartDate: today,
      keptEatOuts: eat.kept.length,
      droppedEatOuts: eat.dropped.length,
      keptOverrides: Object.keys(ovr.kept).length,
      droppedOverrides: Object.keys(ovr.dropped).length
    };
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
      generatePlanFromInput,
      regeneratePreview,
      eatOuts,
      applyEatOuts,
      startDate,
      todayDay,
      planEndDate,
      planEnded,
      overrides,
      setOverrides,
      reanchorToToday
    }),
    [allergyInput, eatOuts, error, formState, overrides, plan, planEndDate, planEnded, startDate, todayDay]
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
