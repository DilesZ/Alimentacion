# Documentacion tecnica

## Arquitectura

La solucion se implementa como SPA en React con Vite y TypeScript.

- `src/data/catalog.ts`
  - Define la base local de alimentos.
  - Incluye nutrientes por 100 gramos.
  - Registra supermercados objetivo, seccion, precio, tamano de envase y disponibilidad.
  - Almacena el catalogo de recetas.
- `src/lib/nutrition.ts`
  - Contiene los objetivos diarios base.
  - Agrega nutrientes, escala objetivos y genera porcentajes de cumplimiento.
- `src/lib/generator.ts`
  - Filtra recetas segun restricciones.
  - Escala ingredientes por numero de personas.
  - Aplica refuerzos nutricionales calculados desde el déficit real para acercar la cobertura al 100% sin superar el objetivo.
  - Consolida lista de compra y coste mensual.
- `src/App.tsx`
  - Solo define el enrutado: monta `PlannerProvider`, `BrowserRouter` y las cuatro rutas (`/`, `/recetas`, `/calendario`, `/compras`) dentro de `MainLayout`, con carga diferida de las paginas.
  - No orquesta formularios, calendario, recetas, graficos, validacion ni compra: cada pagina hace lo suyo.

## Algoritmo de generacion

1. Se parte de un objetivo diario de referencia por persona.
2. El sistema filtra recetas incompatibles con vegetarianismo, veganismo, gluten y alergias.
3. Se genera una rotacion mensual de cuatro comidas al dia: desayuno, comida, merienda y cena. La media manana existe como tipo de receta en el catalogo, pero no entra en el plan generado. [0022] Todas las recetas se cocinan en airfryer (cada paso indica temperatura en °C y minutos, en una sola capa y removiendo a mitad) y el desayuno es ligero (~150-200 kcal de media, 184 kcal; antes ~500 kcal): los pesos por franja del presupuesto diario son 7/34/24/35 (desayuno/comida/merienda/cena), derivados de las medias reales del catálogo (184/866/618/887 kcal). [0024] El objetivo diario ya no es un único valor fijo: `generateMonthlyPlan` genera los días en orden y cada día recibe su propio objetivo (`dayTargetCaloriesPerPerson = max(1500, presupuesto restante / días restantes)`), de modo que los días libres se compensan en los días posteriores (ver la sección «Día libre» más abajo). Sin días libres el objetivo es el del modo de vida con una pequeña autocorrección por el redondeo de días anteriores, y las medias medidas no cambian (2151/2380/2690/3070 kcal, 100,0 % en los 4 modos).
4. Cada receta se escala automaticamente por numero de personas.
5. Se recalculan macronutrientes y micronutrientes del dia.
6. Si algún nutriente queda por debajo del 90% de su objetivo mensual, se añade un booster a la comida de cada día ([0022] antes iba al desayuno; con desayunos de ~184 kcal la reserva no cabía en el desayuno, así que se mueve a la comida, la franja mayor, y se descuenta su kcal del presupuesto de comida). [0024] Si ese día la comida es comer fuera, el booster va a la cena; si también la cena es comer fuera, a la merienda; y solo en último caso al desayuno (`boosterTargetMealForDay`). La dosis ya no es un gramaje fijo: se calcula desde el déficit real y los nutrientes por 100 g del catálogo (`nutrientBoosterCandidates` y `calculateBoosterGramsPerPerson` en `src/lib/generator.ts`):
   - déficit diario por persona = (objetivo mensual − total actual) / (días × personas);
   - gramos para cubrir el déficit = déficit diario por persona / (nutriente por 100 g / 100);
   - tope conservador: el booster no aporta en un día más del 25% del objetivo diario por persona de ese nutriente (tope definido desde el propio repo; no hay límites superiores de fuentes externas en el catálogo);
   - dosis = mínimo entre ambos, redondeada hacia abajo a múltiplos de 5 g, y omitida si queda por debajo de 10 g por persona y día (cantidad impracticable);
   - la dosis se escala por personas y, si la comida ya lleva ese alimento, se fusiona en la misma línea (sin duplicar el mismo alimento en un día);
   - cada alimento solo se usa una vez como booster en todo el mes y solo si respeta la dieta y las alergias; cada nutriente tiene una lista de alimentos candidatos en orden de preferencia, todos con ese nutriente en el catálogo (por ejemplo, la vitamina K ya no usa lechuga, que tiene 0 mcg/100 g, sino espinacas o brócoli; la vitamina D vegana usa champiñones UV; la B12 vegana, bebida de soja).
   - topes de energía [0021, subidos en [0022]]: un booster no aporta más de 90 kcal/día por persona (antes 50) y todos juntos no más de 170 kcal/día (antes 100); con 50 el calcio quedaba fuera (leche 200 g = 84 kcal no cabía tras vitamina C + D + E, ~84 kcal/día) y el calcio final era 54 % en Pasivo; con 90/170 cabe y sube al 76 %.
7. Se agregan todos los dias para obtener el informe mensual y la lista de la compra.

## Día libre «Comer fuera» y reequilibrio mensual [0024]

- **Modelo de datos** (`src/types.ts`): `EatOutDay = { day, mealType ("comida" | "cena"), preset, calories }`; presets en `EAT_OUT_PRESETS` (chino 900, burger_king 1100, telepizza 1000 kcal por persona; personalizado con kcal a mano entre 300 y 2500, `EAT_OUT_MIN_KCAL` / `EAT_OUT_MAX_KCAL`). Suelo de reequilibrio `EAT_OUT_REBALANCE_FLOOR_KCAL = 1500` kcal/persona/día. `MonthlyPlan` guarda los días libres saneados (`eatOuts`) y el objetivo de kcal por persona usado cada día (`dailyTargetsPerPerson`, longitud = días del mes).
- **Saneado** (`sanitizeEatOuts` en `src/lib/generator.ts`): fuera de rango (día < 1 o > días del mes), desayuno/merienda y presets desconocidos se descartan; en el mismo hueco día+franja gana el último; las kcal de un preset conocido son las canónicas (se ignoran las guardadas) y las personalizadas se recortan a 300–2500. Se ordena por día, comida antes que cena.
- **Receta sintética** (`buildEatOutRecipe` / `buildEatOutMealEntry`): id `eat-out-<preset>-<día>-<franja>`, título «Burger King (comer fuera)», 0 minutos, sin ingredientes, tag `comer-fuera` y nutrientes con solo kcal (proteína, hidratos, grasas y micros a 0; la UI dice «Macros no estimados»). Al no tener ingredientes, la comida externa no entra en la lista de la compra ni en los boosters.
- **Reequilibrio** (`generateMonthlyPlan`): el objetivo mensual de kcal no cambia. Los días se generan en orden secuencial; el objetivo de cada día es el presupuesto restante dividido entre los días que quedan (incluido el día actual), con suelo de 1500. Después de generar el día se resta su kcal real por persona (recetas + comida externa + reserva de boosters, que es justo lo que los boosters añaden después). Con varios días libres se procesan en orden cronológico, porque cada uno deja el presupuesto restante ya ajustado al siguiente. Si el día libre es más ligero que lo planeado, los días restantes suben (simétrico, sin techo). Si el suelo impide compensar, el mes queda por encima del objetivo y la UI lo muestra.
- **Generador** (`buildDayPlan`): ahora recibe el objetivo de ese día y las comidas fijas (días libres). Las franjas fijas no se descuentan del objetivo — las franjas libres mantienen sus pesos normales —, así que el exceso del día libre es lo que absorben los días posteriores. La enumeración de combinaciones es recursiva solo sobre las franjas libres (`forEachCombination`), así que con un día libre hay menos combinaciones que sin él.
- **Estado** (`src/app/PlannerProvider.tsx`): los días libres viven en el Provider, persistentes en `localStorage` con la clave `alimentacion:eat-out-v1` (misma pauta que los overrides). El plan efectivo (base + días libres + reequilibrio + boosters + overrides) se calcula ahí, así que Inicio, Calendario y Compras ven lo mismo. `applyEatOuts` regenera con el mismo objeto `plan.input`, por eso marcar o quitar un día libre no borra los cambios manuales de receta (solo «Generar nuevo plan» los borra, porque crea un input nuevo).
- **Overrides**: `applyOverridesToDays` ignora los overrides sobre una franja que es comer fuera (un override guardado en ese hueco vuelve a activarse si se quita el día libre).
- **Ejemplo medido** (1 persona, 30 días, Pasivo, objetivo mensual 64500 kcal): cena Burger King 1100 kcal el día 10 → día 10 en 2503 kcal (116,4 %), días 11–30 a una media de 2122 kcal/día (antes 2151), mes en 64501 kcal (100,0 %). Proteína del día 10: 73,7 g de 95 g (77,6 %); cobertura mensual de proteína 111,9 % → 110,2 %. Con tres días libres (chino día 5, Telepizza día 12, Burger King día 20) el mes queda en 100,0 % y la proteína mensual en 99,4 %. Día libre el último día: mes 64881 kcal (100,6 %, te pasas 381 kcal). Cinco cenas personalizadas de 2500 kcal (días 25–29): objetivo del día 30 en el suelo de 1500 y mes en 71680 kcal (111,1 %).
- **Tests** (`test/generator.test.ts`, describe «comer fuera con reequilibrio mensual [0024]», 9 tests): presets y solo-kcal, mes dentro de ±2 % con bajada de objetivo, varios días libres, último día, suelo de 1500, saneado, boosters que cambian a la cena con comida externa, overrides combinados y sin días libres (objetivos = modo).

## Alimentos excluidos del plan (`disallowedFoodIds`)

Revisión 2026-12-08: solo se excluye un alimento con un motivo concreto. Quedan excluidos el salmón (coste: una ración de 200 g, ~3,87 €, rompe por sí sola el tope de 3,5 €/ración) y la levadura nutricional (coste por gramo más alto del catálogo y disponibilidad media). Se eliminaron de la lista aguacate, chía, hummus, quinoa, bebida de soja, tofu y champiñones UV por no tener motivo: son baratos o de precio medio, con disponibilidad alta, y varios son clave en modo vegano (el tofu y la bebida de soja son las principales fuentes veganas de proteína, calcio y B12; los champiñones UV, la única fuente vegana de vitamina D además de la soja fortificada). Las alergias y las dietas ya las filtran `isRecipeAllowed` / `isBoosterFoodAllowed`, así que no hace falta bloquear alimentos por esos motivos.

## Fuentes metodologicas

- Valores diarios de referencia inspirados en guias nutricionales generales para adultos sanos.
- Nutrientes modelados:
  - energia;
  - proteinas;
  - hidratos;
  - grasas;
  - fibra;
  - vitaminas A, B12, C, D, E y K;
  - hierro, calcio, zinc y magnesio.

## APIs utilizadas

En esta version no se consumen APIs externas en tiempo real.

- Motivo:
  - no se integra una API oficial publica y estable de Mercadona o Consum para precios por tienda;
  - la estructura de datos local deja preparado el proyecto para futuras sincronizaciones.

## Despliegue recomendado

- Hosting estatico: Vercel, Netlify, Cloudflare Pages.
- Build: `npm run build`
- Directorio de salida: `dist`

## Extension futura

- Persistencia en base de datos SQL o Firebase.
- Sincronizacion de catalogo desde proveedores o scraping controlado.
- Cuentas de usuario y planes guardados.
- Generacion PDF del informe y la lista de compra.
