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
- **Generador** (`buildDayPlan`): ahora recibe el objetivo de ese día y las comidas fijas (días libres). [0025] **Selección sombra**: la elección conjunta se hace sobre las 4 franjas, incluida la fija, con una receta «sombra» para esa franja que luego se descarta y se sustituye por la comida externa. Antes ([0024]) la enumeración era solo sobre las franjas libres y su objetivo era la suma de SUS presupuestos, lo que encogía las demás comidas del día libre (la comida del día 1 pasaba de Garbanzos 894 kcal a Hamburguesa de lentejas 832 kcal; el día 10 cambiaban desayuno y comida). Con la selección sombra el paisaje de puntuación es exactamente el de un día normal, así que solo cambia la comida sustituida. La receta sombra no consume uso y sus kcal no entran en el total del día. El exceso real del día libre es comer-fuera − receta sustituida y es lo que absorben los días posteriores.
- **Boosters** (`generateMonthlyPlan`): [0025] las fases 1 y 2 de planificación de boosters se hacen siempre sobre el plan base (sin días libres) y la lista y la reserva resultantes se reutilizan para la pasada final con días libres (`buildDays` recibe los días libres como parámetro). Antes ([0024]) las fases se hacían sobre el plan con días libres y la reserva cambiaba (168,4 → 87,8 kcal/día con Burger King el día 10), moviendo la selección de todos los días, incluidos los anteriores al día libre. Sin días libres el camino es byte-idéntico a [0021]–[0024].
- **Estado** (`src/app/PlannerProvider.tsx`): los días libres viven en el Provider, persistentes en `localStorage` con la clave `alimentacion:eat-out-v1` (misma pauta que los overrides). El plan efectivo (base + días libres + reequilibrio + boosters + overrides) se calcula ahí, así que Inicio, Calendario y Compras ven lo mismo. `applyEatOuts` regenera con el mismo objeto `plan.input`, por eso marcar o quitar un día libre no borra los cambios manuales de receta (solo «Generar nuevo plan» los borra, porque crea un input nuevo). Como el generador es determinista, quitar un día libre regenera el plan base exacto, receta a receta.
- **Overrides**: `applyOverridesToDays` ignora los overrides sobre una franja que es comer fuera (un override guardado en ese hueco vuelve a activarse si se quita el día libre).
- **Trazabilidad y restablecer [0025]** (`src/pages/CalendarPage.tsx`): cada día de la tira semanal muestra su propio objetivo reequilibrado («Objetivo 2134 kcal», `.day-strip__target`) cuando difiere del objetivo del modo de vida; el detalle del día ya mostraba su objetivo con «(reequilibrado por comer fuera)». «Restablecer cambios manuales» se activa cuando hay días libres y/o overrides y al pulsarlo quita ambos, dejando el plan exactamente como el base.
- **Ejemplo medido** (1 persona, 30 días, Pasivo, objetivo mensual 64500 kcal; cifras [0025]): cena Burger King 1100 kcal el día 10 → día 10 en 2707 kcal (125,9 %), días 11–30 a una media de 2111 kcal/día (antes 2151), mes en 64501 kcal (100,0 %). Proteína del día 10: 66,6 g de 95 g (70,1 %); cobertura mensual de proteína 111,9 % → 107,4 %. Con tres días libres (chino día 5, Telepizza día 12, Burger King día 20) el mes queda en 100,0 % y la proteína mensual en 104,7 % (calcio 71,5 %). Día libre el último día: mes 65101 kcal (100,9 %, te pasas 601 kcal). Cinco cenas personalizadas de 2500 kcal (días 25–29): objetivo del día 30 en el suelo de 1500 y mes en 72043 kcal (111,7 %). En [0024] el día 10 quedaba en 2503 kcal y el último día en 64881 kcal (100,6 %, 381 kcal de más): la diferencia es el exceso que [0024] absorbía en silencio encogiendo las demás comidas del día libre.
- **Tests** (`test/generator.test.ts`): describe «comer fuera con reequilibrio mensual [0024]» (9 tests): presets y solo-kcal, mes dentro de ±2 % con bajada de objetivo, varios días libres, último día, suelo de 1500, saneado, boosters que cambian a la cena con comida externa, overrides combinados y sin días libres (objetivos = modo). Describe «comer fuera [0025]» (4 tests): quitar el día libre restaura el base exacto día a día, marcar el día libre solo cambia la comida sustituida (con exceso exacto), cada día restante sigue su objetivo reequilibrado dentro de ±5 %, y quitar un día libre de en medio deja el plan con los demás, exacto.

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
