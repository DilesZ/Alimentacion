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
- `src/lib/dates.ts` [0026-C-a]
  - Funciones puras de fechas en hora local: anclaje del día 1, fecha de cada día del plan, «Hoy» dentro del ciclo, formatos en español y reasignación por fecha de días libres y cambios manuales al mover el anclaje. No toca el generador.
- `src/app/PlannerProvider.tsx`
  - Además del plan y los días libres, guarda el anclaje de fechas (`startDate`, clave `alimentacion:plan-start-v1`) y los cambios manuales de receta (clave `alimentacion:calendar-overrides-v1`), y ofrece `reanchorToToday` para mover el anclaje a hoy con reasignación por fecha.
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

## Fechas reales del plan [0026-C-a]

- **Modelo** (`src/lib/dates.ts`): el plan es un ciclo de N días (30 o 31) que empieza en una fecha real, el anclaje (`startDate`, ISO `YYYY-MM-DD` en hora local). El día N es `startDate + (N-1)` días. Todo lo demás (días libres, cambios manuales, compra) sigue claveado por número de día; las fechas solo se derivan del anclaje, así que el generador de menús no se toca y las recetas y kcal por día son exactamente las mismas. Las fechas ISO se interpretan siempre en hora local (`new Date(y, m-1, d)`), nunca UTC: `new Date("2026-12-08")` se interpretaría en UTC y desplazaría el día en zonas UTC+X.
- **Anclaje** (`src/app/PlannerProvider.tsx`, clave `alimentacion:plan-start-v1`): la primera vez que se abre la app (o si el valor guardado es inválido o futuro) el anclaje es hoy y se guarda (`resolveAnchor`). Los planes creados antes de C-a no tenían anclaje: su día 1 se ancla a la primera apertura tras C-a; el contenido no se mueve, solo se le ponen fechas empezando hoy.
- **«Hoy» avanza solo**: `todayDayNumber(startDate, días, hoy)` es el día de hoy dentro del ciclo (1..N) o null si hoy está fuera de él. Al abrir el Calendario se aterriza en la semana de hoy y el día seleccionado por defecto es hoy si cae en la semana visible; en Inicio el día seleccionado por defecto es hoy (o el último día si el plan terminó). Si hoy pasó del último día, el plan está terminado (`planEnded`) y la UI lo dice con la fecha de fin.
- **Regenerar no mueve el anclaje ni borra sin cambios**: `generatePlan` compara el formulario con el plan actual por contenido (`sameGeneratorInput` en `src/lib/generator.ts`, añadido solo como export nuevo) y solo limpia los cambios manuales si el contenido cambió de verdad; antes comparaba por identidad de objeto y regenerar con el formulario sin cambios borraba los cambios en silencio (hallazgo H4 de la auditoría [0026]). Los días libres se conservan siempre al regenerar. El anclaje no cambia nunca al regenerar, con o sin cambios.
- **Re-anclaje** (`reanchorToToday` en el proveedor): solo con aceptación explícita del usuario (diálogo `window.confirm` con lo que se conserva y lo que se pierde, y aviso del resultado en la página). Los días libres y los cambios manuales se reasignan POR FECHA (`remapEatOutsByDate` / `remapOverridesByDate`): un día libre del 17 dic sigue siendo el 17 dic aunque pase del día 10 al día 5 del ciclo; lo anterior a hoy queda fuera del ciclo nuevo y se descarta. El plan solo se regenera si los días libres cambiaron (los overrides los aplican las páginas sobre `plan.days`). Los overrides se centralizaron en el proveedor para poder reasignarlos (misma clave de `localStorage`, así que los guardados sobreviven).
- **Formatos**: `formatShortDate` («mar 8 dic», Intl es-ES sin la coma), `formatLongDate` («martes, 8 de diciembre de 2026»), `formatWeekRange` («8–14 dic», «31 dic–6 ene» si cruza de mes).
- **Medido** (anclaje martes 8 dic 2026, 30 días, fin miércoles 6 ene 2027; cifras en `~/workspace/alimentacion-0026-c-a/medidas-0026-c-a.txt`): sin días libres el plan no se mueve respecto a [0025] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos). Re-anclaje con Burger King día 10 (17 dic) del 8 al 13 dic: el día libre pasa al día 5 (17 dic, misma fecha) y el mes pasa de 64501 a 64506 kcal (100,0 % en ambos: +5 kcal porque el reequilibrio depende de la posición del día libre). Burger King día 1 (8 dic) al re-anclar al 13 dic se pierde (su fecha queda fuera del ciclo nuevo).
- **Tests** (`test/dates.test.ts`, 19 tests; `scripts/run-tests.mjs` ahora recorre todos los `test/*.test.ts`): fechas ISO en hora local (incluido el 29 de febrero bisiesto), anclaje y avance de «Hoy», formatos en español, reasignación por fecha (días libres y overrides, claves mal formadas) y escenario completo de re-anclaje con el mes en el objetivo. Los 76 tests del generador siguen en verde sin tocar: el generador no depende de fechas.

## Ilustraciones de plato por receta [0026-C-b]

- **Modelo** (`src/lib/recipeArt.ts`): `getRecipeCardArt(recipe)` y `getEatOutCardArt(mealType)` son funciones puras y deterministas que devuelven un data URI `data:image/svg+xml` (16/9, viewBox 800×450): un plato blanco (círculo r=148 con aro r=132) sobre el degradado del color del hueco (misma paleta que `buildRecipeCardSvg` en `src/data/catalog.ts`; si cambia una, cambia la otra), con un pictograma simple del ingrediente principal y tenedor y cuchillo decorativos a los lados. Sin texto dentro de la imagen y sin emoji. Caché en módulo por `recipe.id` / `eat-out:<hueco>`: la misma receta genera la misma ilustración en Inicio, Calendario y Recetas sin re-codificar el SVG en cada render.
- **Pictograma** (`getRecipeArtPictogram`, `recipePictogramForFood`): el pictograma se elige por el primer ingrediente de la receta (`recipe.ingredients[0].foodId`). Hay 17 pictogramas para los 18 ingredientes principales reales (pollo comparte pavo; pescado comparte salmón): tostada, huevo, garbanzos, boniato, pollo, tofu, manzana, plátano, lentejas, patata, pescado, sardinas, avena, pizza, brócoli, hummus, calabaza; el genérico (ensalada) solo es fallback para ingredientes sin pictograma o recetas sin ingredientes (hoy 0 de 68 lo usan). Ojo: el pictograma sigue al ingrediente principal, no al título: «Tostada en airfryer con huevo y tomate» lleva tostada (su primer ingrediente es `whole_bread`).
- **Comer fuera**: la receta sintética (`eat-out-…`, no está en el catálogo) lleva `getEatOutCardArt` (bolsa de comida para llevar sobre el degradado del hueco), porque el plato no es uno concreto. Es distinta en comida y cena (distinto degradado) y distinta de cualquier receta.
- **Renderizado** (Inicio, Calendario, Recetas): la imagen va en `.meal-card__media` / `.recipe-card__media` (reglas CSS desde [0011]: 16/9, `object-fit: cover`, la zona no existe si no hay `<img>` dentro, así que nunca queda un rectángulo gris vacío) con `loading="lazy"` y `decoding="async"`; el detalle de Recetas la lleva como hero (`.recipe-detail__media`, regla nueva en `src/styles.css`). Es decorativa: `alt=""` y `aria-hidden="true"` (el título está justo debajo; ponerlo como alt lo repetiría en el lector de pantalla). Las listas para elegir otra receta (Inicio y Calendario) siguen siendo solo texto a propósito: con una imagen por candidata dejarían de ser escaneables.
- **Fotos: decisión y trabajo futuro**: se investigó antes de decidir (búsquedas 2026-12-08). Fotos CC en Wikimedia Commons solo para platos genéricos: tortilla de patatas (Juan Emilio Prades Bel CC BY 4.0; Bea.miau CC0; Tamorlan CC BY 3.0), hummus (Houmous.jpg, Hummus_from_The_Nile.jpg) y sardinas asadas / espeto (Sardines_03_beach_Torre_del_Mar.JPG). Ninguna se parece al plato concreto en airfryer, y para «Garbanzos crujientes en airfryer» (8 recetas con garbanzos como ingrediente principal) no hay ninguna foto CC, solo fotos con copyright de blogs y Cookpad. Candidatas si algún día se curan fotos (con licencia y atribución por foto): `dinner-tortilla-patata`, `dinner-omelette`, `breakfast-tortilla` (tortilla), `snack-hummus-verdura` (hummus), `dinner-sardinas` (sardinas). No hotlinking a CDNs ajenos (se rompe) ni Unsplash Source (discontinuado): cualquier foto debe servirse en `public/` desde el build. La galería por pasos y el vídeo del catálogo (`recipe.gallery`, `recipe.video`) siguen sin usarse en la UI: es C-c.
- **Medido** (cifras en `~/workspace/alimentacion-0026-c-b/medidas-0026-c-b.txt`): 68/68 con ilustración, 0 URLs externas, determinista; peso por ilustración 2786–3336 B (media 3006 B), 199,6 KiB las 68 juntas en memoria; chunk servido `recipeArt` 9,04 KB (2,64 KB gzip). Sin días libres el plan no se mueve respecto a [0026-C-a] (Pasivo 2150,7 kcal, 206,03 €).
- **Tests** (`test/recipeArt.test.ts`, 5 tests): las 68 tienen data URI SVG sin URLs externas (el xmlns lleva `http://www.w3.org/2000/svg` y se quita antes de comprobarlo), con los colores de su hueco y el plato dibujado; determinismo; cada receta usa pictograma propio (ninguna en genérico, ≥14 distintos); comer fuera con ilustración propia y distinta; robustez (sin ingredientes o con ingrediente desconocido → genérico sin romper).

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
