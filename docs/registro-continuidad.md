# Registro de continuidad del proyecto

Bitacora exhaustiva para continuar el trabajo usando solo el repositorio y esta documentacion. Este archivo complementa a [README.md](../README.md) y [CHANGELOG.md](../CHANGELOG.md).

## Instrucciones de uso

1. Leer primero `README.md` para conocer el estado general.
2. Revisar `CHANGELOG.md` para ubicar la ultima entrada numerada.
3. Abrir este archivo y continuar desde la entrada mas reciente.
4. Para cualquier cambio futuro, anadir una nueva entrada secuencial con el mismo formato.

## Plantilla obligatoria para futuras entradas

### [NNNN] YYYY-MM-DD HH:MM:SS +/-ZZ:ZZ - tipo: resumen breve

#### Contexto previo

Describir el estado exacto antes del cambio.

#### Cambios realizados

- Archivo: ``ruta/al/archivo``
- Lineas afectadas: `X-Y` o `1-fin`
- Tipo de cambio: alta, edicion, borrado, renombre o reestructuracion
- Detalle tecnico: que se modifico exactamente

#### Razones del cambio

- Motivo funcional, tecnico u operativo.

#### Problemas resueltos

- Incidencias, riesgos o bloqueos mitigados.

#### Decisiones tecnicas tomadas

- Decisiones de arquitectura, formato, datos o flujo de trabajo.

#### Dependencias anadidas o eliminadas

- Listar paquetes o indicar `ninguna`.

#### Configuraciones alteradas

- Listar archivos de configuracion o indicar `ninguna`.

#### Proximos pasos pendientes

- Trabajo recomendado para la siguiente sesion.

#### Estado del proyecto

- Estado funcional y operativo al cerrar la entrada.

---

## [0032] 2026-12-09 - fix: el botón Atrás en Recetas vuelve a la receta anterior (el clic en una tarjeta crea entrada de historial con push)

### Contexto previo

La [0031] quedó en main (head `c7d5ea98`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (221 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó el enlace profundo al cargar y al recargar (breakfast-yogurt abre «Huevo en molde en airfryer con tomate y leche»), el cambio de receta al pulsar tarjeta (detalle y URL cambian a breakfast-avena) y que «Cancelar» cierra el selector completo sin tocar el plan, pero dejó 1 defecto: el botón Atrás del navegador NO vuelve a la receta anterior — en una prueba salió de la web y en otra se quedó en la avena. David aprobó corregirlo como [0032] el 2026-12-09 a las 11:59 CET. Base: main HEAD `c7d5ea98` ([0031]).

### Cambios realizados

- Archivo: `src/lib/recipeLinks.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `reconcileRecipeSelection` gana la acción `{ action: "push-url"; id }` y el parámetro opcional `userPicked` (por defecto false). Decisión: si la URL cambió por navegación, manda la URL (`select`) aunque `userPicked` sea true; si no, y la URL no refleja la selección, manda el estado: `push-url` solo si el cambio lo originó un clic del usuario en una tarjeta distinta (`userPicked` true) y la URL trae un id válido (`urlId` no null); en los demás casos (montaje, cambio de filtro, corrección de un id desconocido o ausente) es `write-url` con replace. Si coinciden, nada. Sin `userPicked` la decisión es la de antes (compatibilidad).

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: ref nuevo `pushHistoryRef`, marcado en el `onClick` de la tarjeta solo si la receta pulsada es distinta de la seleccionada (`if (recipe.id !== selectedRecipeId)`), y consumido y limpiado al principio de cada pasada del efecto de reconciliación (`const userPicked = pushHistoryRef.current; pushHistoryRef.current = false;`). La rama `push-url` escribe con `setSearchParams({ [RECIPE_DETAIL_PARAM]: decision.id }, { replace: false })` (push explícito; react-router empuja por defecto) y actualiza `lastUrlIdRef` con el id, como la rama `write-url`. Sin más cambios en el efecto: la rama `select` (navegación por historial) no se toca.

- Archivo: `test/recipeLinks.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 7 tests nuevos en el describe «reconcileRecipeSelection [0032]: push frente a replace» (clic en tarjeta distinta → push-url; montaje sin parámetro → write-url; cambio de filtro → write-url; navegación por historial con clic previo → select; misma receta clicada → none; id desconocido con clic previo → write-url; sin userPicked → write-url, compatibilidad).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0032] en los 5 docs con la causa raíz; la técnica actualiza el párrafo del enlace profundo (push frente a replace); el manual aclara en el panel lateral que al pulsar una tarjeta Atrás vuelve a la receta anterior; el README actualiza la línea de validación a 228 tests.

### Razones del cambio

- El enlace profundo es la forma de compartir una receta y de volver a ella: si el clic no crea entrada de historial, Atrás no tiene a dónde volver y sale de la web (o no hace nada), así que la navegación entre recetas era de un solo sentido. Con push, cada receta pulsada es un paso atrás recuperable, como en cualquier web.
- La distinción push/replace vive en la misma función pura de la [0031] (probada sin DOM): el clic crea historial, la sincronización no, y la navegación por historial manda sobre ambos, sin bucles ni entradas duplicadas.

### Problemas resueltos

- Botón Atrás del navegador que no volvía a la receta anterior en `/recetas` (el clic escribía la URL con replace y no creaba entrada de historial).

### Decisiones tecnicas tomadas

- `userPicked` es opcional y por defecto false: los usos que no distinguen el origen siguen escribiendo con replace, como antes de la [0032].
- Corregir una URL sin id válido (desconocido o ausente) siempre es replace, aunque haya clic previo: si fuera push, Atrás volvería a una URL inválida que solo se corregiría de nuevo.
- Pulsar la misma receta no crea entrada (el ref solo se marca si es otra receta) y el ref se limpia en cada pasada del efecto, así que un clic no puede convertir en push una escritura posterior por montaje o por filtro.
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar ni el anillo (el «100% del objetivo» recortado por abajo sigue fuera, como estaba previsto).
- La vista móvil sigue sin verificarse (ventana fija en 1920 px); la comprobación visual en escritorio queda para después de la subida (yogurt → avena → Atrás → yogurt → Adelante → avena, recarga en avena).

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Verificación visual tras la subida (historial en Recetas).
- El onboarding en instalación nueva, los esqueletos en Inicio y la descarga .csv siguen sin verificar visualmente (falta de contexto separado / ventana fija en 1920 px).

### Estado del proyecto

- Pieza [0032] lista en local, pendiente de subir con la aprobación de David. El plan no se mueve respecto a [0031] (Pasivo 2150,7 kcal, 206,03 €). Tests 228/228 en verde (221 + 7 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0032/medidas-0032.txt`.

---

## [0033] 2026-12-09 - fix: el «100% del objetivo» ya no se corta por el anillo y la pastilla del hero separa la fecha de «Tu plan mensual»

### Contexto previo

La [0032] quedó en main (head `b49cde26`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (228 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó la secuencia completa del historial, sin regresiones y con el plan sin moverse, pero dejó 2 defectos menores: el texto «100% del objetivo» dentro del anillo queda pegado al borde inferior del círculo y se ve cortado por el trazo (ya observado en la comprobación de [0029]), y la pastilla superior del hero de Inicio se lee junta («HOY MIÉRCOLES, 9 DE DICIEMBRE DE 2026 TU PLAN MENSUAL», sin separador visible entre la fecha y «TU PLAN MENSUAL»). David pidió seguir el 2026-12-09 a las 12:19 CET. Base: main HEAD `b49cde26` ([0032]).

### Cambios realizados

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: anillo de `--ring-size: 180px` a `192px` (y de `160px` a `180px` en el `@media (max-width: 640px)`), con el comentario del `@media` actualizado. Tipografía del valor ajustada: `.ring__value` con `line-height: 1,1` (antes 1,15), `strong` con `font-size: 1,7rem` (antes 1,9rem), `span` con `0,8rem` (antes 0,85rem) y `span:last-child` con `0,78rem`. Causa raíz: el bloque de texto tiene 4 líneas (~86px de alto en una caja de 124px de ancho) y el círculo interior del trazo (radio 77 en viewBox 200, trazo 14) solo dejaba ~62px de alto a ese ancho con el anillo de 180px, así que las esquinas de la última línea caían sobre el trazo. Con el modelo conservador (0,5em por carácter), la esquina más alejada queda a 68,2px del centro: 5,7px dentro del trazo en escritorio y 1,1px en móvil. El texto y el cálculo del anillo no cambian.

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: regla nueva `.page-hero .hero-kicker > span:last-child` con `border-left: 1px solid var(--color-border-strong)` y `padding-left: 8px`. Causa raíz: los 3 spans del hero de Inicio llevaban el mismo estilo y solo los separaba el gap de 6px, así que la fecha y la etiqueta parecían una sola frase. El separador es el borde de la propia span, así que viaja pegado a la etiqueta y nunca puede quedar suelto al principio de una línea (lección de [0028]: nada de `::before` con «·»). El ámbito `.page-hero` deja fuera la pastilla de Onboarding (dentro de `.section-card.onboarding`) y las pastillas de texto plano de Calendario, Recetas y Compras no tienen spans.

- Archivo: `test/ringHero.test.ts`
- Tipo de cambio: nuevo
- Detalle tecnico: 7 tests nuevos en dos describes. «ring [0033]»: el anillo es 192px en escritorio y 180px en móvil; la tipografía es más compacta (número ≤ 1,75rem, líneas ≤ 0,8rem, última más pequeña, interlineado ≤ 1,1); la geometría del bloque (valores leídos del CSS real, líneas reales del día 1 Pasivo por encima del objetivo, modelo de 0,5em por carácter con greedy por palabras) deja las esquinas dentro del trazo en los dos tamaños con ≥ 1px de margen; el texto del anillo no cambia. «hero kicker [0033]»: la regla de la divisoria existe con `border-left` y `padding-left`, aparece una sola vez y con ámbito `.page-hero`, no hay `::before` con «·» en el kicker y el hero de Inicio sigue teniendo sus 3 datos con la etiqueta al final.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0033] en los 5 docs con la causa raíz; la técnica anota la corrección en los párrafos A1 (anillo) y A8 (pastilla del hero); el manual aclara que el texto del anillo cabe con margen y que la pastilla separa la fecha de la etiqueta; el README actualiza la línea de validación a 235 tests.

## [0047] 2026-12-10 - Buscador: sopa y fruta, y ALA de vegetariano-Muy activo (pendiente de aprobación de subida)

### Contexto previo

La [0046] quedó en main (head `2696f15b`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 17:35 CET (311 tests). Quedaban dos cabos de la misma pieza: los huecos del buscador de la misma clase que «ensalada» («sopa» → 0 con 2 slugs, «fruta» → 0 con 7 slugs), dejados fuera del encargo en la [0046], y el ALA de vegetariano-Muy activo en 1,64 g/día, exactamente en el suelo de 1,6 y mínimo de los 16 modos/variantes. David eligió esta dirección el 2026-12-10 a las 17:40 CET («Mejor buscador y ALA»). Base: main HEAD `2696f15b` ([0046]). Trabajo en dos líneas paralelas en `~/workspace/alimentacion-0047/line1/` (buscador) y `line2/` (ALA), integradas en `work/`; el `diff` de `work/` contra la base es exactamente 6 archivos (1 creado, 5 modificados) y las medidas reproducidas byte a byte sobre la copia integrada. Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Cambios realizados

- Archivo: `src/lib/recipeSearch.ts`
- Tipo de cambio: edicion
- Detalle tecnico: una línea funcional: `LEGACY_SLUG_WORDS = ["ensalada", "fruta", "guiso", "menestra", "sopa"]`, más comentario de cabecera y documentación completa de la auditoría (qué entra, qué queda fuera y por qué). Sonda antes de tocar nada: «sopa» vive en 2 slugs (`lunch-sopa-fideos` → «Huevos en molde en airfryer con patata y tomate», falso positivo heredado; `dinner-sopa` → «Calabaza y zanahoria en airfryer con garbanzos y champiñones», la sopa con champiñones UV de la [0045]); «fruta» vive en 7 slugs (`breakfast-fruta`, `breakfast-bol-fruta`, `breakfast-quinoa-fruta`, `snack-fruta`, `snack-fruta-chocolate`, `snack-yogur-fruta` — tostada sin fruta, falso positivo heredado — y `snack-fruta-seca`, frutos secos, defendible); 5 de 7 son fruta de verdad. Auditoría completa: 73 palabras distintas en los ids, 36 huérfanas; se añaden 2 más con el mismo criterio: «guiso» (1, `lunch-guiso-lentejas` → «Lentejas en airfryer con boniato») y «menestra» (1, `lunch-menestra` → «Verduras en airfryer con garbanzos»). Quedan fuera: prefijos de tipo de comida (`breakfast`, `lunch`, `dinner`, `snack`, `merienda`); conceptos falsos (`arroz`, `pasta`, `pizza`, `carbonara`, `quinoa`, `batido`, `barrita`, `galletas`, `crema`, `cereales`, `fideos`, `pisto`, `panqueques`, `yogur`/`yogurt`); ambiguas (`wrap`, `frito`); adjetivos/técnica (`blanco`, `rapido`, `seca`, `plancha`); en inglés (`milk`, `omelette`); plurales de conceptos ya indexados (`patatas`); vetadas por decisión (`pescado`, `sardinas`). La decisión de la [0046] sigue en pie: NO se indexa el id entero. Sin tocar catálogo, generador ni persistencia.

- Archivo: `test/recipeSearch.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 5 tests nuevos en `describe("recipeMatchesSearch: huecos de la [0047-L1]")`: ids exactos de «sopa» (2) y «fruta» (7), «guiso»/«menestra» (1 cada uno), 28 términos vetados que siguen en 0 (incluidos `arroz`, `pasta`, `pizza`, `wrap`, `breakfast`, `lunch`, `dinner`, `snack`) y pines de que los 14 conteos de la [0046] no se mueven.

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: un solo cambio: `dinner-garbanzos-boniato-lentejas` gana 10 g de lino molido como 5.º ingrediente + paso «Espolvorea el lino molido por encima.» (precedente [0043-L1]). Por ración: 820,4 → 873,8 kcal (+53,4), ALA 0,08 → 2,36 g (+2,28), proteína 39,0 → 40,8 g (+1,83), coste 1,04 → 1,12 €. Es la cena más servida en vegetariano-Muy activo (x7/mes antes, x8 después). El hueco lo admite: presupuesto de cena en Muy activo 890,3 kcal, la desviación baja de 69,9 a 16,5 kcal. Puerta activo/muy_activo: Pasivo y Poco activo no se mueven. No se toca `disallowedFoodIds`, ni boosters, ni persistencia, onboarding, pictogramas ni CSS.

- Archivo: `test/generator.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: ancla del techo vegano en muy_activo 3634,4 → 3687,8 kcal/día (la cena con lino pasa a ser el máximo del hueco).

- Archivo: `test/omega3.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: la receta entra en el test de lino (5 ingredientes, 10 g, ALA 2,36, paso de una acción); test nuevo «vegetariano-Muy activo ALA ≥ 1,8 g/día» (medido 2,17); el test «comida + suplemento entra en 250 €/mes salvo en Muy activo» cambia de signo: base-Muy activo 236,86 + 13,01 = 249,87 €, dentro de 250 € por 0,13 €, con ancla adicional (> 245 €) para que no se esconda lo ajustado del margen.

- Archivo: `docs/manual-usuario.md`
- Tipo de cambio: edicion
- Detalle tecnico: «cenas de hasta 859 kcal» → 874 (la cifra ya estaba desactualizada desde la [0040]).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0047] en los 4 docs, con la tabla del buscador, la tabla antes/después de los 16 modos/variantes y los límites honestos (suplemento de algas en base-Muy activo por 0,13 €, hueco de plurales).

- No se toca: boosters, generador, pesos, topes, persistencia, onboarding, pictogramas ni CSS.

Medidas en `~/workspace/alimentacion-0047/medidas-0047.txt` (con `medidas-0047.ts`, copia de `medidas-0046.ts`; reproducidas byte a byte sobre la copia integrada con esbuild + node, `diff` limpio contra `line2/medidas-0047-despues.txt`). Buscador: sopa 0 → 2, fruta 0 → 7, guiso 0 → 1, menestra 0 → 1; ensalada 4, vegana 52, vegetariana 43, platano 11, sin gluten 65, tofu 27, pescado/sardinas/atún 0, vacía 118, sin cambios. ALA: los 16 modos/variantes en 30/30 días; vegetariano–Muy activo 1,64 → 2,17 g/día; ALA mínimo de los 16 ahora 2,17 g/día; proteína sin bajar de objetivo en ningún modo; costes ≤250 € (máximo vegano–Muy activo 241,04 €); Pasivo sin moverse (vitC 129,17 %, vitD 62,89 %, zinc 87,52 %). Día 1 de base–Pasivo en 2129 kcal redondeado. Escenario BK día 1 restaura exacto; BK día 10: mes 64508 (100 %), día 10 en 2574 kcal. Topes: máx. 873,8 kcal, 3,13 €, 770 g por ración. 118 recetas, fáciles 118/118. EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Tests 317/317 en verde (311 + 5 nuevos de búsqueda + 1 nuevo de ALA) y build OK (bundle único `index-B4uMh5ti.js`, 379,12 kB, gzip 102,22 kB; CSS `index-DcbGrJ0D.css`, mismo hash que [0040]/[0041]/[0042]/[0043]/[0044]/[0045]/[0046], sin cambios de CSS). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4181, `verify-0047.cjs`, `capturas-0047/`): 86/86 en verde en escritorio 1920 y iPhone 13 390 (onboarding en instalación limpia y sin reaparecer tras recargar, anillo 2129/2150, 198 €, 5 comidas con horario, buscador con los 17 términos, detalle de la cena del ALA por enlace profundo con 874 kcal / 40,8 g / paso del lino, vista previa, modo cocina paso 1, Compras 31 productos, sin desbordamiento horizontal). Incidencias de la verificación (ninguna es defecto de la app): la fuente Inter de Google Fonts falla con `ERR_TUNNEL_CONNECTION_FAILED` por el proxy de salida de la VM en el entorno local (preexistente, con fallback a sans del sistema); una captura móvil de la línea 2 salió en blanco por un bloqueo de Playwright al capturar (el DOM verificaba bien y la repetición capturó el detalle correcto). Contrapartidas y límites honestos: el suplemento de algas en base-Muy activo entra en 250 € por 0,13 € (249,87 €) y cualquier cambio futuro puede devolverlo por encima; en las variantes de Muy activo sigue sin entrar (vegano 254,05 €; vegetariano 251,93 €); el ALA de vegetariano-Muy activo (2,17) sigue siendo el mínimo de los 16; hueco general de plurales («patatas» 0 aunque «patata» 37) — arreglarlo es stemming/plurales, otra pieza. Falsos positivos heredados del slug, asumidos como en «ensalada»: «sopa» devuelve «Huevos en molde…» (1 de 2) y «fruta» devuelve la tostada de `snack-yogur-fruta` (1 de 7); quitarlos exigiría retitular esas recetas o vetar por id, decisión de catálogo, no del buscador.

## [0046] 2026-12-10 - Buscador por título y márgenes de proteína (pendiente de aprobación de subida)

### Contexto previo

La [0045] quedó en main (head `261305c9`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 16:18 CET (295 tests). Quedaban dos cabos: la observación menor de la comprobación visual de la [0045] (el buscador de Recetas filtra por ingrediente: «tofu» da 5 resultados con chip, pero «ensalada» y «vegana» dan 0 pese a existir una ensalada en la lista) y los márgenes de proteína justos que dejó la [0045] (vegetariano–Pasivo 95,4/95 g, vegano–Pasivo 95,8/95 g). David aprobó la pieza el 2026-12-10 a las 16:37 CET («Sí, [0046] buscador y proteína»). Base: main HEAD `261305c9` ([0045]). Trabajo en dos líneas paralelas en `~/workspace/alimentacion-0046/line1/` (buscador) y `line2/` (proteína), integradas en `work/`; el `diff` de `work/` contra la base es exactamente 5 archivos (2 creados, 3 modificados) y las medidas reproducidas byte a byte sobre la copia integrada. Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Cambios realizados

- Archivo: `src/lib/recipeSearch.ts`
- Tipo de cambio: creacion
- Detalle tecnico: toda la lógica de búsqueda, pura y testeable. `normalizeSearchText` (minúsculas, NFD sin tildes, `_`/`-` como espacios), `tagSearchForms` (cada etiqueta genera sus formas de género y número: vegano → vegana/veganos/veganas; `sin_gluten` → «sin gluten»), `recipeSearchHaystack` y `recipeMatchesSearch` (misma semántica de subcadena de antes; búsqueda vacía = todas). Lista explícita `LEGACY_SLUG_WORDS = ["ensalada"]` con el porqué en el comentario: NO se indexa el id entero (probado: «pollo» 13 → 14 por `lunch-pasta-pollo`; «pescado» y «sardinas» volverían a dar resultados; «arroz»/«pasta»/«quinoa»/«pizza» devolverían platos que ya no son eso).

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: solo el import y el cuerpo del filtro, que ahora delega en `recipeMatchesSearch` (diff mínimo verificado contra main). Sin tocar catálogo, generador, persistencia, onboarding, pictogramas ni CSS.

- Archivo: `test/recipeSearch.test.ts`
- Tipo de cambio: creacion
- Detalle tecnico: 16 tests (casos observados: «ensalada» ≥1, «vegana» ≥1, «tofu», «tortilla»/«patata»/«garbanzos» sin moverse, «pollo» sigue en 13 sin `lunch-pasta-pollo`; normalización: «platano» = «plátano», «sin gluten» = 65, mayúsculas, «pescado» en 0; bordes: vacía 118, sin resultados 0). En la integración, los anclajes de «tofu» pasaron de 22 a 27: la L2 añade tofu 50 g a 5 recetas, así que el valor integrado correcto es 27 (en la base el buscador no lo mueve: 22 → 22).

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 5 recetas con tofu 50 g (ver CHANGELOG para la tabla completa): `breakfast-batido-soja` garbanzos 100 → 60 g + tofu 50 g (173 → 179,4 kcal, 9,4 → 14,4 g); `snack-yogurt` garbanzos 150 → 100 g + tofu 50 g (334,4 → 324,4 kcal, 13,4 → 17,6 g); `dinner-ensalada-vegana` lino 10 g → tofu 50 g (606 → 624,6 kcal, 23,7 → 30,5 g); `dinner-garbanzos-espinacas` tomate 150 g → tofu 50 g, lino 10 g intacto (530,8 → 575,8 kcal, 23,8 → 31,1 g); `dinner-omelette` mantequilla 10 g → tofu 50 g (383,9 → 384,2 kcal, 19,7 → 28,2 g — el informe de la línea decía 28,3 por redondeo; el valor calculado es 28,23 g y el detalle lo muestra como 28,2). Todas ≤5 ingredientes, pasos de una acción. Callejón sin salida: la levadura nutricional hizo desaparecer las 4 recetas del plan (`disallowedFoodIds` la bloquea a propósito) — revertido, no se levanta el bloqueo.

- Archivo: `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: anclaje del día 1 de base–Pasivo 2157 → 2129 (2128,8 sin redondear; días 1–7: 2129/2161/2152/2155/2139/2144/2156; media mensual 2150,4 sin moverse) + comentario [0046-L2].

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0046] en los 4 docs, con la tabla del buscador, la tabla antes/después de los 16 modos/variantes y las correcciones de integración (tofu 22 → 27, omelette 28,3 → 28,2, Compras 29 → 31).

- No se toca: boosters, generador, pesos, topes, persistencia, onboarding, pictogramas ni CSS.

Medidas en `~/workspace/alimentacion-0046/medidas-0046.txt` (con `medidas-0046.ts`, copia de `medidas-0045.ts`; reproducidas byte a byte sobre la copia integrada con esbuild + node, `diff` limpio contra `line2/medidas-0046.txt`). Los 16 modos/variantes en 30/30 días; vegetariano–Pasivo 95,4 → 99,9 g (+4,9) y vegano–Pasivo 95,8 → 99,3 g (+4,3); Pasivo 2150,4 kcal (100 %, 30/30), 198,21 €, proteína 102,0/95 g, ALA 2,59 g/día, vitC 129,2 %, vitD 62,9 %, zinc 87,5 %. ALA ≥1,6 g/día en todos (mínimo vegetariano–Muy activo 1,64 g, igual que en [0045]). Costes ≤250 € (máximo vegano–Muy activo 246,49 €, margen 3,51 €). Día 1 de base–Pasivo 2157 → 2129 kcal redondeado. Escenario BK día 1 restaura exacto; BK día 10: mes 64508 (100 %), día 10 en 2574 kcal. Topes sin cambio: máx. 872,8 kcal, 3,13 €, 770 g por ración. 118 recetas, fáciles 118/118. EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Tests 311/311 en verde (295 + 16 nuevos de búsqueda) y build OK (bundle único `index-DVCpgg_X.js`, 379,03 kB, gzip 102,19 kB; CSS `index-DcbGrJ0D.css`, mismo hash que [0040]/[0041]/[0042]/[0043]/[0044]/[0045], sin cambios de CSS). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4179, `verify-0046.cjs`, `capturas-0046/informe-0046.json`): 68/68 en verde en escritorio 1920 y iPhone 13 390 (onboarding en instalación limpia y sin aparecer con plan guardado, anillo 2129/2150, 198 €, 5 comidas con horario, buscador con los 9 términos, las 5 recetas retocadas por enlace profundo con sus kcal/proteína, vista previa «Cambiar» con «Cancelar», modo cocina paso 1, tachado 0/31 → 1/31 → 0/31, exportar, copia de seguridad, sin desbordamiento horizontal). Incidencias de la verificación (ninguna es defecto de la app): la primera pasada dio 6 fallos — 2 por el coste («198 €» con espacio de no separación en la UI, el script buscaba espacio normal), 2 por la proteína del omelette (el informe L2 decía 28,3; el valor calculado es 28,23 g y el detalle muestra 28,2) y 2 por Compras (0/29 → 0/31: la lista semanal pasa de 29 a 31 productos por el re-picking de la L2, verificado también en el build de la línea 2 con preview en 4180); corregido el script, 68/68. El script de auditoría móvil (`mobile-audit-local.js`) escribe siempre en `~/workspace/verificacion-movil/informe-movil-0038.json` con nombre fijo: la pasada de la línea 1 lo reescribió (como ya pasó en la [0045]); el informe original en vivo de la [0038] sigue aparte como `informe-movil-0038-live.json` y la verificación integrada comprueba el overflow por `scrollWidth` sin re-ejecutar ese script. Contrapartidas y límites honestos: vegetariano–Muy activo ALA = 1,64 g/día, exactamente en el suelo de 1,6, igual que en [0045] (no se tocó: pieza de proteína, no de ALA); vegano–Muy activo 246,49 € (margen 3,51 € hasta 250 €); los márgenes dependen del re-picking del optimizador (caótico ante cambios pequeños de kcal): las cifras valen para esta combinación exacta de 5 recetas; si otra pieza toca estas recetas, hay que re-medir. Aviso honesto del buscador: las 4 recetas que devuelve «ensalada» son 2 de pollo y 2 de garbanzos; ninguna se titula «ensalada» — es lo mejor sin tocar el catálogo.

## [0045] 2026-12-10 - Nutrición: vegano-Poco activo y nutrientes a vigilar

### Contexto previo

La [0044] quedó en main (head `20429a98`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 14:25 CET (295 tests). Quedaban tres cabos documentados como «para pieza propia»: vegano–Poco activo en 27/30 días ±5 % (los días 19–20 se quedaban cortos y el día 30 absorbía el déficit acumulado), vitamina C en Pasivo en 77,3 %, vitamina D en 46–57 % en todos los modos y zinc en Pasivo en 82,7 %. Auditoría diagnóstica completa en `~/workspace/alimentacion-0045/auditoria-0045.md` (451 líneas, sondas `sonda-0045*.ts` y validación en `medidas-e2-validacion.txt` contra la copia `/tmp/val0045-e2`). Base: main HEAD `20429a98` ([0044]). Trabajo en `~/workspace/alimentacion-0045/work/`; las 4 ediciones se aplicaron a mano en `work/` (la copia de validación se usó solo como referencia; el `diff` de `work/src/data/catalog.ts` contra ella es idéntico salvo un comentario explicativo propio). Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: (1) `dinner-ensalada-vegana`: se quita el tomate (6 → 5 ingredientes) y vuelve al plan; título «Garbanzos en airfryer con calabaza y zanahoria». Se quita el tomate y no el lino (menor pérdida de kcal, conserva el ALA). 624 → 606 kcal, coste 1,21 → 1,02 €. Sin cambio en los pasos. (2) Cena nueva `dinner-tofu-garbanzos` al final del array `recipes` (garbanzos 150 g, tofu 150 g, boniato 150 g, aceite 10 g; pasos plantilla estándar de cesta, 3 precalentar + 16 cocinar): 679,4 kcal, proteína 41,7 g, calcio 598,5 mg, coste 1,87 €, 4 ing, 19 min. Título final «Tofu en airfryer con garbanzos y boniato»: el primer título propuesto («Verduras en airfryer con garbanzos») duplicaba a `lunch-menestra` y se corrigió (lo detectó el test de títulos únicos en la validación). (3) `dinner-sopa`: lentejas 50 g → champiñones UV 100 g; título «Calabaza y zanahoria en airfryer con garbanzos y champiñones»; paso 3 «Ponlas con los garbanzos y los champiñones.». 610,6 → 574,6 kcal, vitD 0 → 10 mcg/ración, coste 1,02 → 1,66 €. (4) `dinner-garbanzos-espinacas`: espinacas 100 g → brócoli 100 g; título «Garbanzos en airfryer con brócoli y tomate» (ID conservado, precedente [0036]). 519,8 → 530,8 kcal, vitC 49 → 110 mg/ración, coste 1,23 → 1,09 €. Lino 10 g, 5 ingredientes y el paso «Espolvorea el lino molido por encima.» INTACTOS (lo exige `test/omega3.test.ts`).

- Archivo: `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: anclaje del día 1 de base–Pasivo 2172 → 2157 (2156,55 sin redondear; días 1–7: 2157/2156/2162/2119/2137/2148/2151; media mensual 2150,4 sin moverse).

- Archivo: `test/generator.test.ts`, `test/recipeArt.test.ts`, `test/recipeMedia.test.ts`, `test/stepGallery.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: conteo de recetas 117 → 118 (títulos de test incluidos; en `generator.test.ts` también el comentario del catálogo y la nota de la cena nueva [0045]).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0045] en los 4 docs, con la tabla antes/después de los 16 modos/variantes y los límites honestos (vitD techo ~65 %, zinc Pasivo 85,5 %, vitC resuelta, B12 vegana fuera de alcance).

- No se toca: edición 5 opcional (lunch-huevos-patatas + champiñones UV: dejaría la proteína de vegetariano–Pasivo en 95,03/95 g, margen inaceptable), boosters, generador, pesos, topes, persistencia, onboarding, pictogramas ni CSS.

Medidas en `~/workspace/alimentacion-0045/medidas-0045.txt` (con `medidas-0045.ts`, copia de `medidas-0044.ts` con vitC por modo/variante y denominadores dinámicos `recipes.length` en facilidad; `diff` contra `medidas-e2-validacion.txt` solo muestra la columna vitC nueva y los denominadores 118/118 — todos los demás números idénticos a la validación). Los 16 modos/variantes en 30/30 días (vegano–Poco 27/30 → 30/30, proteína 105,8 → 108,8 g, ALA 2,43 → 3,01; sin-gluten–Poco 29/30 → 30/30); Pasivo vitC 77,3 → 122,0 %, vitD 55,6 → 61,8 %, zinc 82,7 → 85,5 %, coste 184,04 → 192,31 €. Proteína sin bajar de objetivo en ningún modo (mínimos: vegetariano–Pasivo 95,4/95 g, vegano–Pasivo 95,8/95 g, vegano–Poco 108,8/105 g). ALA ≥1,6 g/día en todos (mínimo vegetariano–Muy activo 1,64 g). Costes ≤245 € (máximo vegano–Muy activo 244,39 €). Base–Muy activo y sin-gluten–Muy activo no se mueven en absoluto. Día 1 de base–Pasivo 2172 → 2157 kcal redondeado. Boosters: vegano–Poco idénticos (93,2 kcal/día); en Pasivo bajan solos 210,6 → 199,4 kcal/día (la leche del booster se autoajusta al subir el calcio de las recetas). 118 recetas, todas ≤6 ingredientes, ≤25 min, pasos de una sola acción (fáciles 118/118). EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Las 3 variantes vegetarianas no impresas por el script (poco/activo/muy_activo) se verificaron con sonda aparte (`sonda-0045-veg.ts`, salida en `sonda-0045-veg-out.txt`) y coinciden con la auditoría §4.1. Tests 295/295 en verde (sin tests nuevos: solo los 6 anclajes actualizados) y build OK (bundle único `index-CyTxetNM.js`, 378,24 kB, gzip 101,77 kB; CSS `index-DcbGrJ0D.css`, mismo hash que [0044], sin cambios de CSS). Verificación visual en local (build de `work/` + `vite preview` puerto 4176, `verify-0045.cjs`, `capturas-0045/informe-0045.json`): 42/42 en verde en escritorio 1920 y iPhone 13 390 (onboarding en instalación limpia y sin aparecer con plan guardado, anillo 2157/2150, 192 €, 5 comidas con horario, las 4 recetas por enlace profundo, lista con 118 recetas, vista previa «Cambiar» con «Cancelar», modo cocina hasta el paso 2 en la receta nueva, tachado 0/29 → 1/29 → 0/29, exportar .txt/.csv, copia de seguridad, sin desbordamiento horizontal). Incidencia del script: la primera pasada dio 2 fallos porque buscaba «Cambiar» en el detalle de la biblioteca, donde no existe (el selector vive en la fila del día en Inicio); corregido el script, 42/42. Auditoría móvil con `~/workspace/verificacion-movil/mobile-audit-local.js` (informe copiado a `capturas-0045/informe-movil-0045.json`): sin desbordamiento de página a 390 ni a 886 px (scrollWidth == innerWidth en Inicio, Calendario y Recetas; los elementos «overflowing» son chips dentro de tiras con desplazamiento horizontal propio, por diseño; el único recorte es el párrafo `visually-hidden` de accesibilidad). El día 1 sirve la cena retocada (`dinner-ensalada-vegana`, 606 kcal) y el Calendario muestra el día 4 en 2119 kcal, como miden los datos. Contrapartidas y límites honestos: vitD techo ~65 % con comida de verdad (62 % con este paquete; el 90 % exigiría ~16 raciones/mes de champiñones UV y no existe en este catálogo sin pescado ni suplemento de D); zinc Pasivo 85,5 % (el 90 % no se alcanza con retoques pequeños: forzar garbanzos rompió vegano–Pasivo a 24/30 en la simulación f1); vitC resuelta (Pasivo 122,0 %); B12 vegana 39–54 % fuera de alcance (la única fuente es la bebida de soja fortificada y su booster ya está al máximo práctico).

## [0044] 2026-12-10 - Persistencia del anclaje y del onboarding

### Contexto previo

La [0043] quedó en main (head `ff92ac75`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 12:05 CET (273 tests). Quedaban dos cabos documentados como «para pieza propia»: el anclaje guardado se reescribe a hoy en cada carga para usuarios con plan (el valor guardado es JSON con comillas y `resolveAnchor` lo rechaza con `isValidISODate`, así que resuelve a hoy y lo sobrescribe; el anclaje no persiste entre días) y recargar a mitad del onboarding lo hace desaparecer (los efectos de `usePersistentState` persisten valores por defecto en el primer montaje). A eso se sumaban la nota menor de la comprobación visual de la [0043] (la «Tortilla pequeña de patata» usa el pictograma de plato con huevo, no una patata explícita) y dos observaciones pendientes desde la [0037] (el botón de cierre de «Cambiar» dice «Cerrar» en vez de «Cancelar»; «Cargando vista…» breve al navegar). David aprobó la pieza el 2026-12-10 a las 13:12 CET («Sí, [0044] persistencia»). Base: main HEAD `ff92ac75` ([0043]). Trabajo en tres líneas paralelas en `~/workspace/alimentacion-0044/line1/` (anclaje), `line2/` (onboarding) y `line3/` (tortilla y pulido), integradas en `work/`; los scripts de verificación de cada línea se reutilizaron contra el build integrado (`verify-0044-line1-integrado.cjs`, `verify-0044-line2-integrado.cjs`, `verify-0044-line3-integrado.cjs`, más `verify-0044-humo.cjs`).

### Cambios realizados

- Archivo: `src/lib/dates.ts`
- Tipo de cambio: edicion
- Detalle tecnico: CAUSA RAÍZ del anclaje que no persiste (preexistente; documentada como cabo en la [0043]). Dos defectos encadenados: (1) escritura con comillas — `usePersistentState.ts:8-25` lee con `JSON.parse` y escribe con `JSON.stringify`, y `backup.ts:370` (`writeBackupToStorage`) también escribe `JSON.stringify(data.startDate)`; la clave `alimentacion:plan-start-v1` (`backup.ts:54`) contiene por tanto `"2026-12-09"` con comillas. (2) Lectura sin desenvolver — `resolveAnchor` (`dates.ts:131` en base) hacía `isValidISODate(stored)` sobre el valor crudo; la regex de `isValidISODate` (`dates.ts:33`, `^(\d{4})-(\d{2})-(\d{2})$`) rechaza las comillas → todo anclaje guardado se consideraba inválido → fallback a hoy. Arreglo: nueva `unwrapStoredISODate` (desenvuelve el JSON con `JSON.parse` si hay comillas; el valor legado sin comillas sigue valiendo) y `resolveAnchor` la usa antes de validar.

- Archivo: `src/app/PlannerProvider.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: (3) reescritura en cada carga — el IIFE `initialStartDate` (`PlannerProvider.tsx:184` en base) comparaba `raw !== resolved`: el valor crudo con comillas (`"2026-12-09"`) contra la fecha pelada (`2026-12-09`), siempre distintos → `setItem(PLAN_START_STORAGE_KEY, JSON.stringify(hoy))` en cada carga. Arreglo: la comparación pasa a `raw !== JSON.stringify(resolved)`; con el valor ya canónico no se reescribe nada; solo se normaliza un legado sin comillas o un inválido que resuelve a hoy. El `usePersistentState` de `PlannerProvider.tsx:225` no es el culpable: lee con `JSON.parse` y habría conservado el valor si el IIFE no lo hubiera pisado antes. Sin tocar el arreglo de la [0043] (no escribir el anclaje en instalación nueva).

- Archivo: `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: test nuevo `resolveAnchor [0044-L1]` con 8 aserciones: JSON de ayer/hoy, al día siguiente, futuro entrecomillado → hoy, inválido entrecomillado → hoy, basura entrecomillada, `""`, comilla sin cerrar → hoy.

- Archivo: `src/lib/onboarding.ts`
- Tipo de cambio: edicion
- Detalle tecnico: CAUSA RAÍZ de la desaparición del onboarding al recargar (preexistente; documentada como cabo en la [0043]). Dos mitades: (1) la puerta creía que ya había plan — `OnboardingGate` (`src/components/Onboarding.tsx:146-155`) decide en el inicializador de `useState`, durante el primer render; en la primera carga eso ocurre antes de que corran los efectos, por eso la [0043] verificó 18/18 en instalación limpia y descartó los efectos como causa. Pero en una recarga las claves ya existen desde la sesión anterior, y `shouldShowOnboarding` (`onboarding.ts:41-55` antes del arreglo) devolvía `false` si existía cualquiera de `PLAN_EXISTENCE_KEYS`. Los tres `usePersistentState` de `PlannerProvider` (`PlannerProvider.tsx:217,220,223`) escriben sus valores por defecto en el primer montaje mediante el efecto de `usePersistentState.ts:15-21` (`setItem` incondicional en cada montaje): días libres `[]`, anclaje y cambios `{}`. Es decir: abrir la app una vez crea tres «claves de plan» antes de que el usuario haya hecho nada, y al recargar la puerta las interpreta como plan guardado. Arreglo: `PLAN_START_STORAGE_KEY` sale de `PLAN_EXISTENCE_KEYS` (el anclaje lo escribe abrir la app una vez, así que su mera existencia no prueba ningún plan; un plan real siempre trae `PLAN_INPUT`, que se escribe al generar y al restaurar) y `shouldShowOnboarding` se reordena: (a) `done`/`skipped` → no; (b) `PLAN_INPUT` presente → no (cubre el cierre del navegador entre generar el plan y marcar `done`); (c) progreso a mitad de flujo presente → sí (manda sobre las claves de estado); (d) `EAT_OUT`/`OVERRIDES`/`CART` solo si tienen contenido real → no; (e) si no, sí. Nuevo `hasMeaningfulPlanValue()`: `[]`, `{}` y `null` no son contenido; array/objeto con elementos sí; valor ilegible se trata como plan por prudencia. Nuevo progreso con clave propia `alimentacion:onboarding-progress-v1`: `readOnboardingProgress()` (sanea: paso entero 0-2 o `null`; respuestas saneadas con `buildOnboardingInput`), `writeOnboardingProgress()`, `clearOnboardingProgress()`.

- Archivo: `src/components/Onboarding.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: el paso y las respuestas se restauran del progreso guardado (o de `ONBOARDING_DEFAULTS` en primera visita) y se persisten con un `useEffect` en cada cambio, incluido el montaje (así una recarga sin haber tocado nada también reanuda). `finish()` y `skip()` borran el progreso además de marcar `done`/`skipped`. La puerta no cambia. No tocado a propósito: `usePersistentState` sigue escribiendo en el primer montaje (cambiarlo globalmente habría alterado el anclaje —línea 1— y el resto de la app); el arreglo vive en la lógica del onboarding, que es donde estaba la interpretación errónea. Matiz documentado en el código: un usuario heredado que solo tenga anclaje + `[]`/`{}` vacíos y nunca haya generado plan vería el onboarding una vez; saltarlo no toca nada y completarlo con los valores por defecto regenera el mismo plan que ya ve.

- Archivo: `test/onboarding-reload.test.ts`
- Tipo de cambio: nuevo
- Detalle tecnico: 16 tests [0044-L2]. Recarga con solo los valores por defecto del primer montaje → aparece; progreso guardado → aparece y se lee con mismo paso/datos; completar/saltar → progreso borrado y no reaparece; plan guardado con progreso residual → no aparece; días libres/cambios/carrito con contenido → no aparece; progreso inválido o con paso fuera de rango → se ignora; respuestas inválidas → se sanean sin perder el paso; tests unitarios de `hasMeaningfulPlanValue` (incluido: el anclaje solo ya no cuenta).

- Archivo: `test/onboarding.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 2 tests actualizados, misma semántica corregida: «con cualquiera de las claves de estado con contenido» usa ahora valores con contenido por clave (`plan-input: {}`, `eat-out: [{...}]`, `overrides: {"1:desayuno":...}`, `cart: {"pan":1}`) y el del carrito pasa de `"{}"` a `'{"pan":1}'`. Antes codificaban la semántica errónea (`"{}"` = plan).

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: variante nueva `tortilla-patata` (tipo `RecipePictogram`, `recipeArt.ts:57`): tortilla redonda dorada con tres dados de patata pálidos a la vista y manchas de dorado (marcador único `#e6a817`), distinguible del huevo frito y de la patata sola. `isTortillaDePatata(title, foodIds)` (`recipeArt.ts:130`): título con «tortilla» y `potato` en ingredientes; la «Mini tortilla de huevo» (sin patata) se queda con el huevo frito. Override en `getRecipeCardPictogram` (`recipeArt.ts:134`, mismo patrón que las tostadas de la [0043]). `getStepArt` acepta un 4.º parámetro opcional `pictogram` (`recipeArt.ts:296` aprox.). Cubertería de la [0042] intacta (test (f) en verde); pictogramas de la [0043] intactos (tests (g) y (h) en verde). Sin texto en el pictograma.

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `buildGallery` pasa `"tortilla-patata"` para las 4 recetas de tortilla de patata (`catalog.ts:11,534-544`), así que el modo cocina enseña la misma tortilla (su media es la galería, no la tarjeta). Sin este cambio el modo cocina habría seguido con el huevo frito. No se tocan datos del catálogo (ingredientes, cantidades, pasos, precios): solo el pictograma.

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: el botón de cierre de la vista previa de «Cambiar» pasa de «Cerrar» a «Cancelar» (`HomePage.tsx:729`: `{swapOpen ? "Cerrar" : "Cambiar"}` → `{swapOpen ? "Cancelar" : "Cambiar"}`). Era la única ocurrencia de «Cerrar» en `src/` (verificado por grep). El panel de vista previa (`SwapPreview.tsx:65`) y todo el flujo de Calendario ya decían «Cancelar», así que no había ningún otro «Cerrar» que cambiar en ese flujo. `BackupSection` también dice «Cancelar» y es otro flujo; no se tocó.

- Archivo: `src/App.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: «Cargando vista…» — causa en `App.tsx:21` (base): las 4 páginas se cargaban con `React.lazy` y el `Suspense` enseñaba su fallback («Cargando vista...») en la primera navegación a cada ruta, hasta que llegaba el chunk. No era el esqueleto de 150 ms de `HomePage`/`CalendarPage` (eso amortigua el cambio de día/semana, es otra cosa y se queda como está). Arreglo: `App.tsx` reescrito con imports estáticos de las 4 páginas, sin `lazy` ni `Suspense`. Sin carga perezosa no hay fallback que enseñar. Coste: un solo bundle principal de 377,69 kB (gzip 101,73 kB) en vez de 4 chunks; para una app de este tamaño el parpadeo no compensaba el ahorro. La regla `.page-loading` queda sin uso en CSS (inofensiva, no se tocó).

- Archivo: `test/recipeArt.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: test nuevo (i) [0044-L3]: las 4 tortillas → `tortilla-patata` en tarjeta y en galería paso 1; `breakfast-panqueques` sigue en `huevo`; `lunch-pasta-brocoli` sigue en `patata`; el pictograma base por ingrediente no cambia.

- Archivo: `test/swapCancel.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: test nuevo [0044-L3]: el toggle dice «Cancelar» al abrir y no queda ningún `"Cerrar"` en `HomePage.tsx`.

- Archivo: `test/appLoading.test.ts`
- Tipo de cambio: nuevo
- Detalle tecnico: 3 tests [0044-L3]: sin `lazy(`/`Suspense`/«Cargando vista» en `App.tsx`, las 4 páginas importadas en estático y montadas en sus rutas, y ningún archivo de `src/` con ese texto. Incidencia durante la línea 3: una pasada dio 2 fallos en el propio test (el comentario nuevo de `App.tsx` contenía literalmente «Suspense» y «Cargando vista...», que el test prohíbe) y `recipeArt.test.ts` no empaquetó (al añadir el test (i) se perdió el cierre del test (h)); ambas eran errores del test/comentario, no del código: reescrito el comentario sin esas palabras y restaurado el cierre.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0044] en los 4 docs (esta pieza); la técnica añade la sección [0044]; el README actualiza la línea de validación a 295 tests (22 nuevos: 1 de anclaje, 16 de recarga del onboarding, 1 de tortilla, 1 de «Cancelar», 3 de carga estática).

### Medido

Medidas en `~/workspace/alimentacion-0044/medidas-0044.txt` (con `medidas-0044.ts`, copia de `medidas-0043.ts` adaptada a `work/`; `diff` limpio contra `medidas-0043.txt`, byte a byte idénticas). El plan NO se mueve: Pasivo 2150,4 kcal (100 %, 30/30 días), 184,04 €, proteína 100,9/95 g, ALA 2,03 g/día; Poco activo 2379,9 kcal (100 %, 30/30), 201,92 €, proteína 116,8/105 g, ALA 2,46; Activo 2690,0 kcal (100 %, 30/30), 200,58 €, proteína 122,3/119 g, ALA 2,65; Muy activo 3069,4 kcal (100 %, 30/30), 239,57 €, proteína 147,2/136 g, ALA 2,01. Vegano-Pasivo 2151,2 kcal (100 %, 30/30), 149,78 €, proteína 96,8/95 g, ALA 2,42; vegano-Poco activo 2380,0 kcal (100 %, 27/30 días ±5 %, 30/30 ±15 %), 171,54 €, proteína 105,8/105 g, ALA 2,43; vegano-Activo 2689,8 kcal, 200,14 €, proteína 133,0/119 g, ALA 2,52; vegano-Muy activo 3068,9 kcal, 244,99 €, proteína 159,6/136 g, ALA 1,89. Sin-gluten-Pasivo 2150,2 kcal (100 %, 30/30), 176,45 €, proteína 107,9/95 g, ALA 1,47 → 1,95; sin-gluten-Poco activo 2380,1 kcal (29/30 ±5 %), 200,58 €, proteína 121,1/105 g, ALA 2,82; sin-gluten-Activo 2690,2 kcal, 202,30 €, proteína 126,8/119 g, ALA 2,88; sin-gluten-Muy activo 3068,5 kcal, 235,88 €, proteína 150,8/136 g, ALA 2,24. Vegetariano-Pasivo 2150,2 kcal, 172,50 €, proteína 95,6/95 g, ALA 2,04. EPA+DHA sin suplemento 0 en todos; con suplemento 375 mg/día (≥250). Día 1 en 2172 kcal redondeado (101 %). Máx. por ración sin cambio: 872,8 kcal, 3,13 €, 770 g. Facilidad 117/117. Tests 295/295 en verde (273 + 22) y build OK (bundle único `index-DMPAtUqJ.js`, 377,69 kB, gzip 101,73 kB; CSS con el mismo hash que [0040]/[0041]/[0042]/[0043], sin cambios de CSS). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4175): línea 1, 10/10 PASS (`verify-0044-line1-integrado.cjs`, `verify-0044-line1-integrado.json`); línea 2, 24/24 (`verify-0044-line2-integrado.cjs`, `capturas-0044/line2/informe-0044-line2-integrado.json`); línea 3, 19 comprobaciones por perfil en verde, escritorio 1920 y iPhone 13 390 (`verify-0044-line3-integrado.cjs`, `capturas-0044/line3/informe.json`); humo integrado 24/24 (`verify-0044-humo.cjs`, `capturas-0044/humo/informe-humo.json`: línea omega-3 visible, anillo 2172/2150, 184 €, modo cocina hasta el paso 2, tachado 0/29 → 1/29 → 0/29, exportar y copia de seguridad presentes, sin desbordamiento horizontal en 390 px). Incidencias de integración: (1) el agente de la línea 1 falló por un problema del runtime («restart drain in progress; rejecting new submission») y no se pudo reanudar (estado terminal); un agente de relevo partió de sus avances (node_modules instalado, build hecho, 3 archivos ya modificados) y verificó el arreglo como completo y correcto sin tocar código fuente. (2) El script de la línea 1 fallaba en el build integrado porque asumía la puerta antigua (anclaje ⇒ sin onboarding): con la lógica de la línea 2 aparece el onboarding y hay que saltarlo para generar el plan anclado — se adaptó el script (`verify-0044-line1-integrado.cjs`), no la app; las 10 comprobaciones pasaron tras el cambio. (3) El humo integrado dio 2 falsos negativos en su primera pasada (el script pulsaba un DIV en vez del checkbox de tachado y buscaba las etiquetas de exportar con el texto antiguo «Descargar…» en vez de «Exportar lista…»); corregido el script, 24/24. (4) Los previews de las líneas 1 y 3 quedaron corriendo en los puertos 4174 y 4173 durante la integración; se pararon antes de la verificación integrada (puerto 4175). Contrapartidas: ninguna en el plan; el bundle único crece a 377,69 kB (gzip 101,73 kB) y la regla `.page-loading` queda sin uso en CSS. El anclaje de la línea 1 no toca la [0043] (no escribir el anclaje en instalación nueva) y el progreso del onboarding no interfiere con el plan guardado.

## [0043] 2026-12-10 - Omega-3, pictogramas y onboarding

### Contexto previo

La [0042] quedó en main (head `1ab7b452`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 10:59 CET (260 tests). Quedaban tres cabos: el omega-3 (EPA+DHA 0 en todos los modos porque David no come pescado, decisión firme desde el 2026-12-09; ALA por debajo del AI EFSA de 1,6 g/día en vegano-Pasivo 1,15 y sin-gluten-Pasivo 1,47 —contrapartida documentada en la [0041]—), los 5 pictogramas flojos desde la auditoría [0026] (boniato abstracto, patata con huevo y queso ambigua, pavo poco identificable, cuenco del desayuno muy mínimo, misma tostada para recetas distintas) y el onboarding de 3 pasos ([0030]) que nunca se había visto en instalación limpia (ni en escritorio ni en móvil, en las auditorías con contexto limpio). David aprobó las tres líneas juntas el 2026-12-10 a las 11:04 CET («Adelante con las 3»). Base: main HEAD `1ab7b452` ([0042]). Trabajo en tres líneas paralelas en `~/workspace/alimentacion-0043/line1/` (omega-3), `line2/` (pictogramas) y `line3/` (onboarding), integradas en `work/`; la línea visible del suplemento y la precisión «lino molido» se completaron en la integración.

### Cambios realizados

- Archivo: `src/lib/nutrition.ts`
- Tipo de cambio: edicion
- Detalle tecnico: sección omega-3 [0043-L1]. `ALA_PER_100G` (USDA, ya usado en las medidas de la [0041]: lino 22,8, chía 17,8, nueces 9,1, aceite de oliva 0,76), `alaInGrams()`, AI de ALA (1,6 g/día) y EPA+DHA (250 mg/día). `ALGAE_OIL_SUPPLEMENT` (Omegor Veg, Uga Nutraceuticals, verificado el 2026-12-10 en Farmacia Barata: 1 cáps/día, 250 mg DHA + 125 mg EPA, 26,02 € / 60 cáps, 13,01 €/mes) y `ALGAE_OIL_ALTERNATIVE` (IVB Vegan Omega 3+ Duplo, 12,30 €/mes, 750 mg/día). `algaeOilEpaDhaMgPerDay()` y `monthlyCostWithAlgaeOil()`: el suplemento se suma aparte, no entra en `totalEstimatedCost` ni es ingrediente de ninguna receta. Investigación (búsquedas web 2026-12-10): el aceite de algas en España es en cápsulas blandas de *Schizochytrium sp.*; no hay aceite líquido de cocina a precio razonable; Mercadona no consta (su omega-3 es de pescado); se compra en farmacia/parafarmacia online o herbolario. Otras opciones verificadas: Osavi Omega-3 Vegan 250 mg DHA 10,98 €/mes (solo DHA), Lamberts 24,93 €/mes, Biogena DHA vegano 250 19,95 €/mes (solo DHA).

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: ALA recuperado con lino en dos recetas de garbanzos muy servidas en vegano/sin-gluten. `lunch-garbanzos-tomate`: zanahoria 100 g → lino 10 g (+12,4 kcal, +0,93 g proteína/ración). `dinner-garbanzos-espinacas`: cebolla 50 g → lino 10 g (+33,4 kcal, +1,28 g proteína/ración; la ración se acerca a su presupuesto de cena). Se sustituye un ingrediente menor, no se añade un 6.º (`isRecipePlanCompliant` exige ≤5 y la receta saldría del plan). Paso nuevo «Espolvorea el lino molido por encima.»; en la integración se precisa «molido» también en `lunch-lentejas` y `dinner-lentejas-patata-bacon` (el lino entero se absorbe mal y no aporta el ALA medido). Descartes medidos: no tocar `snack-yogurt` (la sonda 2 mide que costaría 0,64 g/día de proteína en vegano-Poco activo y 0,53 en vegetariano-Pasivo); no mover la chía de `snack-yogurt` a `snack-barrita-leche` (lección [0041]: 5,8 g/día de proteína). Diagnóstico por sonda: en vegano-Pasivo solo 3 recetas aportaban ALA (snack-barrita, breakfast-bol-fruta, lunch-ensalada-garbanzos); el resto ~0,08 g (aceite).

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: línea visible del suplemento en Inicio, bajo «Cobertura de nutrientes» (integración): «Omega-3 (EPA+DHA): sin pescado, la comida no aporta EPA+DHA. Una cápsula al día de aceite de algas (Omegor Veg Omega 3 Vegetal, 375 mg de EPA+DHA) cubre la ingesta adecuada de 250 mg/día y cuesta 13 €/mes por persona, aparte de la compra.» Si `monthlyCostWithAlgaeOil(monthlyPerPerson) > plan.input.monthlyBudget`, añade «En este modo la compra + el suplemento superan el presupuesto, así que es opcional.» (Muy activo). Los valores salen de los helpers de `nutrition.ts`, no de literales.

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: los 5 pictogramas flojos se redibujan manteniendo el estilo SVG determinista. Boniato (8 recetas, p. ej. `breakfast-quinoa-fruta`): antes 3 rectángulos girados; ahora tubérculo entero alargado (piel pardo-anaranjada `#b45309`, brillo y ojos) + mitad cortada con pulpa naranja en anillos (`#ea580c` / `#fb923c` / `#fdba74`). Patata (5 recetas, p. ej. `lunch-pasta-brocoli`): antes 3 círculos amarillos que se leían como huevos o bolas de queso; ahora dos patatas enteras ovaladas (piel `#d9a441`/`#e0b45c`, ojos oscuros) + cuña con pulpa pálida (`#fde68a`). Pollo (11 recetas, p. ej. `lunch-arroz-pollo`): antes elipse lisa con dos bolitas; ahora muslo asado (carne dorada con brillo y 3 marcas de plancha) + hueso claro con dos nudillos. No hay pavo en el catálogo (`turkey` cae en el genérico, test (e) existente). Avena / cuenco (5 recetas, p. ej. `breakfast-avena`): antes media elipse mínima con 3 bolitas; ahora cuenco terracota entero con superficie de avena (copos, rodaja de plátano, arándanos) + cuchara por la derecha. Tostada (16 recetas encabezadas por `whole_bread`): nueva `getRecipeCardPictogram(recipe)`, que distingue la cobertura por el 2.º ingrediente (y el 3.º cuando el 2.º es mantequilla, caso `snack-tostada-mermelada`): 8 variantes —plátano (3 rodajas), huevo (frito encima), queso (fundido con gotas), jamón (loncha doblada), mermelada, tomate (2 rodajas), pollo (2 tiras) y chocolate (con hilo dorado)—; la tostada sola (mantequilla) sigue como variante. `getRecipeArtPictogram` y `getStepArt` no cambian: la galería de pasos sigue con la tostada base y distingue por el número. Sin texto en ningún pictograma. Plato (x 252–548) y cubertería CUTLERY intactos: el test (f) de la [0042] sigue en verde.

- Archivo: `src/app/PlannerProvider.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: CAUSA RAÍZ del onboarding invisible (preexistente desde [0030]): el IIFE `initialStartDate` se ejecuta al importar el módulo, antes del primer render y por tanto antes de que `OnboardingGate` pregunte. En instalación limpia `localStorage.getItem(PLAN_START_STORAGE_KEY)` es `null`, `resolveAnchor(null, hoy)` devuelve hoy, y como `raw !== resolved` (`null !== "2026-12-10"`) escribía `alimentacion:plan-start-v1`; esa clave está en `PLAN_EXISTENCE_KEYS`, así que `shouldShowOnboarding` devolvía `false` siempre. Reproducido con test temporal antes del arreglo (claves `[]` y puerta `true` antes del import; clave escrita y puerta `false` después). Descartado: los efectos de `usePersistentState` escriben las claves por defecto después del primer commit, cuando la puerta ya decidió; el resto de IIFEs del módulo solo leen. Arreglo mínimo, una condición: `if (raw !== resolved)` → `if (raw !== null && raw !== resolved)`. En instalación nueva no se escribe nada; la reescritura del anclaje inválido/futuro en usuarios con plan se conserva exactamente igual. Sin tocar valores por defecto, catálogo, generador ni docs.

- Archivo: `test/omega3.test.ts`
- Tipo de cambio: nuevo
- Detalle tecnico: 9 tests [0043-L1]. ALA ≥1,6 g/día en todos los modos y variantes (13 planes generados una sola vez); proteína de vegano-Poco activo y vegetariano-Pasivo por encima del objetivo; aceite de algas no es ingrediente de ninguna receta; suplemento de referencia ≥250 mg EPA+DHA con 1 cápsula (375 mg) y 13,01 €/mes; alternativa IVB también cubre y es más barata; comida + suplemento ≤250 € salvo Muy activo (anclado como >250 €, para que no se esconda el desvío); la línea del suplemento es visible en Inicio y se marca opcional si supera el presupuesto (vigilancia en el código, convención de `test/flowUi.test.ts`: menciona «Omega-3 (EPA+DHA)», usa `ALGAE_OIL_SUPPLEMENT.productName` y `algaeOilEpaDhaMgPerDay()`, y la condición `monthlyCostWithAlgaeOil(monthlyPerPerson) > plan.input.monthlyBudget`).

- Archivo: `test/recipeArt.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 2 tests nuevos [0043-L2], total 8/8 en verde. Test (g): las 16 tostadas dan 8 pictogramas de cobertura distintos (con el reparto esperado por receta). Test (h): boniato, patata, pollo y avena llevan sus marcas identificadoras y son distintos entre sí. El test (f) de la [0042] no se debilita.

- Archivo: `test/onboarding.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: test de regresión del orden de inicialización [0043-L3]: importar `PlannerProvider` con almacenamiento vacío no crea ninguna clave de `PLAN_EXISTENCE_KEYS` y `shouldShowOnboarding` sigue devolviendo `true`.

- Archivo: `test/onboarding-startup.test.ts`
- Tipo de cambio: nuevo
- Detalle tecnico: un anclaje futuro guardado se sigue resolviendo a hoy y reescribiendo (el comportamiento para usuarios con plan no cambia).

- Archivo: `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: anclaje del día 1 actualizado 2150 → 2172 kcal (convención de [0040]/[0041] en el mismo test): el generador re-pickea al añadir el lino; la media mensual no se mueve (2150,4 kcal, 100 %).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0043] en los 4 docs (esta pieza); la técnica añade la sección [0043]; el README actualiza la línea de validación a 273 tests (13 nuevos: 9 de omega-3, 2 de pictogramas, 2 de onboarding).

### Medido

Medidas en `~/workspace/alimentacion-0043/medidas-0043.txt` (con `medidas-0043.ts`, copia de `medidas-0041.ts` adaptada a `work/`; byte a byte idénticas a las de la línea 1). Pasivo 2150,4 kcal (100 %, 30/30 días), 184,04 € (antes 188,44 €, −4,40 € por re-picking), proteína 100,9/95 g, ALA 2,03 g/día (antes 1,65); Poco activo 2379,9 kcal (100 %, 30/30), 201,92 €, proteína 116,8/105 g, ALA 2,46; Activo 2690,0 kcal (100 %, 30/30), 200,58 €, proteína 122,3/119 g, ALA 2,65; Muy activo 3069,4 kcal (100 %, 30/30), 239,57 €, proteína 147,2/136 g, ALA 2,01. Vegano-Pasivo 2151,2 kcal (100 %, 30/30), 149,78 €, proteína 96,8/95 g, ALA 1,15 → 2,42; vegano-Poco activo 2380,0 kcal (100 %, 27/30 días ±5 %, 30/30 ±15 %), 171,54 €, proteína 105,8/105 g, ALA 2,43; vegano-Activo 2689,8 kcal, 200,14 €, proteína 133,0/119 g, ALA 2,52; vegano-Muy activo 3068,9 kcal, 244,99 €, proteína 159,6/136 g, ALA 1,89. Sin-gluten-Pasivo 2150,2 kcal (100 %, 30/30), 176,45 €, proteína 107,9/95 g, ALA 1,47 → 1,95; sin-gluten-Poco activo 2380,1 kcal (29/30 ±5 %), 200,58 €, proteína 121,1/105 g, ALA 2,82; sin-gluten-Activo 2690,2 kcal, 202,30 €, proteína 126,8/119 g, ALA 2,88; sin-gluten-Muy activo 3068,5 kcal, 235,88 €, proteína 150,8/136 g, ALA 2,24. Vegetariano-Pasivo 2150,2 kcal, 172,50 €, proteína 95,6/95 g, ALA 2,04. EPA+DHA sin suplemento 0 en todos; con suplemento 375 mg/día (≥250). Comida + suplemento: Pasivo 197,05 €, Poco activo 214,93 €, Activo 213,59 € (dentro de 250 €); Muy activo 252,58 € y vegano-Muy activo 258,00 € fuera (suplemento opcional). Vitamina A no sufre por quitar la zanahoria (Pasivo 167 %, vegano-Pasivo 296 %). Facilidad intacta: 117/117 fáciles, 0 pasos multi-acción, 0 tiempos incoherentes, 0 cantidades no redondas. BK día 1 sigue restaurando exacto. Tests 273/273 en verde (260 + 13) y build OK (bundle `index-D8MIpK2D.js`, CSS con el mismo hash que [0040]/[0041]/[0042], sin cambios de CSS). Verificación visual en local (build integrado + `vite preview` puerto 4175, `~/workspace/alimentacion-0043/verify-0043.cjs`, 26/28 en verde; los 2 fallos son falsos negativos del propio script, que buscaba «2150/2150» en el anillo cuando el día 1 muestra 2172/2150, 101 %): onboarding visible en instalación limpia en escritorio 1920 y móvil 390 (sin desbordamiento), completado en móvil (2 personas, Activo, 300 € → plan generado) y «Saltar», línea omega-3 visible en Inicio, 6 detalles de pictogramas cargados en ambos viewports, Recetas con 117 recetas, 390 exactos en móvil (barra inferior con los 4 botones). Capturas en `~/workspace/alimentacion-0043/capturas-0043/`; verificación de la línea 3 (18/18) en `~/workspace/alimentacion-0043/line3/capturas/` y de la línea 2 (37 capturas) en `~/workspace/alimentacion-0043/line2/capturas/`. Contrapartidas: suplemento fuera de presupuesto en Muy activo y vegano-Muy activo; vegano-Poco activo baja de 29/30 a 27/30 días en ±5 % (media 100 %, 30/30 en ±15 %); Pasivo −4,40 € y −1,4 g/día de proteína por el re-picking (sigue +5,9 g sobre objetivo). Fuera de alcance, para pieza propia: (1) el anclaje guardado se reescribe a hoy en cada carga para usuarios con plan (el valor guardado es JSON con comillas y `resolveAnchor` lo rechaza con `isValidISODate`, así que resuelve a hoy y lo sobrescribe; el anclaje no persiste entre días); (2) recargar a mitad del onboarding lo hace desaparecer (los efectos de `usePersistentState` persisten días libres/anclaje/cambios por defecto en el primer montaje). Incidencia de entorno en la línea 2: el primer `vite preview` falló por puerto ocupado (4173, preview de la línea 3) y las primeras capturas mostraban el arte antiguo; se detectó por el hash del bundle y se repitió toda la verificación contra su propio preview (4174).

## [0042] 2026-12-10 - Icono de las tarjetas de comida sin recortar

### Contexto previo

La [0041] quedó en main (head `78e59714`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 10:20 CET (259 tests). La comprobación visual encontró un defecto menor: el cuadrado-icono de color de cada tarjeta de comida en Inicio aparecía recortado por el borde izquierdo de la tarjeta. David aprobó investigarlo y arreglarlo el 2026-12-10 a las 10:31 CET («Si»). Base: main HEAD `78e59714` ([0041]).

### Cambios realizados

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: CAUSA RAÍZ (preexistente, no de la [0041]): la [0041] NO tocó CSS (mismo hash que la [0040]) y su diff de `recipeArt.ts` son solo dos comentarios (118 → 117). La tarjeta NO recorta la miniatura: medida en local con Playwright (repro `~/workspace/alimentacion-0042/repro-0042.js`), la miniatura está entera dentro de la tarjeta (13 px de margen en escritorio, 11 px en móvil, `insideRow=true` en las 5 filas de Inicio). Lo que se veía era el arte: `buildPlateSvg` dibuja tenedor y cuchillo decorativos en los bordes del lienzo 800×450 (tenedor x 162–189, cuchillo x 604–630, constante `CUTLERY`, líneas ~120–142), y la miniatura de Inicio es cuadrada (56 px en escritorio, 48 px en móvil) con `object-fit: cover`, que recorta el lienzo a la franja central x ∈ [175, 625] y parte la cubertería por la mitad, dejando una franja blanca (75 % opacidad) en los bordes verticales de la miniatura a media altura (y ≈ 24–44 de 56). La captura de la auditoría móvil de la [0038] (`~/workspace/verificacion-movil/iphone13-inicio-filas.png`, 2026-12-09 23:40 CET, commit `0ff1c8db`) ya muestra la misma franja en las tres miniaturas visibles: el arte y el CSS de la miniatura datan de [0026-C-b] (2026-12-08). En las vistas 16:9 (galería de pasos, detalle, Calendario) no hay recorte y la cubertería se veía entera. ARREGLO: la cubertería se mueve hacia dentro de la ventana del recorte cuadrado, sin tocar el plato (círculo blanco r=148 en cx 400 → x 252–548) ni el CSS ni las tarjetas: tenedor +48 px en x (dientes x=210/220/230, base x=210 w=27, mango x=217 w=13; borde derecho 237, 15 px libre del plato) y cuchillo −41 px en x (hoja desplazada, mango x=570 w=13; borde derecho 589). En 16:9 la cubertería queda ~48 px más cerca del plato y la composición se conserva. El círculo decorativo inferior izquierdo (cx 110, r 80, 10 % opacidad) deja solo una franja de ~1,9 px en la esquina redondeada y se deja como está (cambio mínimo; no es el defecto denunciado). El comentario de `CUTLERY` documenta la ventana [175, 625] y el motivo. La misma plantilla alimenta el arte de tarjeta, el de paso (`getStepArt`) y el de comer fuera; la pastilla de paso (cx 94, cy 82) y el texto de comer fuera (x 336–464) no se ven afectados. Verificación visual en local (build de main + vite preview, capturas antes/después en `~/workspace/alimentacion-0042/capturas-0042/`): las 5 filas a 1920 px y a 390 px (iPhone 13) muestran el tenedor y el cuchillo enteros dentro de la miniatura, sin franja blanca en ningún borde; el detalle 16:9 y la galería de pasos mantienen la cubertería entera junto al plato; panel lateral, vista previa de «Cambiar», modo cocina, tachado, exportar y copia de seguridad sin regresiones (cubiertos por los tests y comprobados visualmente con `~/workspace/alimentacion-0042/verifica-detalle-0042.js`). Medidas en `~/workspace/alimentacion-0042/medidas-0042.txt` (con `medidas-0042.ts`, copia de `medidas-0041.ts`).

- Archivo: `test/recipeArt.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: test (f) [0042]: para las 117 recetas y las 2 ilustraciones de comer fuera, todos los `rect` y puntos de `path` de los dos grupos de cubertería quedan dentro de la ventana [175, 625], y las posiciones antiguas (x=162, x=611) ya no aparecen en el SVG. Total: 260/260 en verde (259 + el nuevo). Build OK.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0042] en los 4 docs con la causa raíz (preexistente, con la evidencia: diff de la [0041], geometría del recorte, captura de la [0038]), el arreglo y las medidas (plan sin moverse, `diff` limpio contra `medidas-0041.txt`); la técnica añade la sección [0042]; el README actualiza la línea de validación a 260 tests con el test (f).

## [0041] 2026-12-10 - Sin recetas duplicadas y vegano-Pasivo en objetivo de proteína

### Contexto previo

La [0040] quedó en main (head `5bc20c04`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan cumplía en los 4 modos (Pasivo 2149,9 kcal, 100 %, 30/30 días, 183,39 €; Poco activo 2379 kcal, 100 %, 30/30, 201,53 €; Activo 2690 kcal, 100 %, 30/30, 204,88 €; Muy activo 3070,1 kcal, 100 %, 30/30, 235,52 €), pero quedaban tres cabos: la auditoría de la [0040] dejó sin tocar las recetas casi duplicadas (3 pares con el mismo conjunto de alimentos), la comprobación visual encontró pasos que aún unían dos verbos con «y» (p. ej. «Corta la patata en láminas finas y caliéntalos 8 minutos…»), y el vegano-Pasivo seguía por debajo de su objetivo de proteína (91,1/95 g). David aprobó el alcance completo el 2026-12-10 a las 09:25 CET («Sí, completa»). Base: main HEAD `5bc20c04` ([0040]).

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: DEDUP: `snack-garbanzos-aceite` se elimina (duplicado exacto de `snack-yogurt` en el mismo hueco media_manana: garbanzos 150 g + aceite 10 g); `snack-yogurt` queda como única receta (se conservan sus mejores pasos: menciona el aceite, «Ponlos»). `snack-barrita-leche` (merienda) se queda: distinto hueco, 14d vegano-Pasivo y 20d singluten-Pasivo, mismo patrón que los demás pares entre huecos de la [0039]. La pareja de cenas de tofu-boniato NO se fusiona (712,4 vs 804,4 kcal; garbanzos 100 vs 200 g, tofu 200 vs 150 g; sonda: quitar la de 712 kcal baja el vegano-Muy de 30/30 a 29/30 días ±5 %). La pareja de manzanas se queda (huecos distintos, 150 vs 200 g, ambas usadas). 118 → 117 recetas. PASOS: se parten los 174 pasos con «y» + verbo y los 13 con coma + verbo (misma lista de verbos que `auditoria-0041.ts`); 724 → 905 pasos (media 6,1 → 7,7, máx 8 → 10). Excepciones: «Escurre y seca los garbanzos.» → «Escurre los garbanzos.» + «Sécalos bien.»; «Pon el pan… y reparte…» → segunda parte reescrita con la cesta; los pasos que empiezan por «Al …» no se parten por la coma. «Ponlo» → «Ponlos» en 34 recetas (garbanzos y fruta asada); quedan 28 «Ponlo» fuera del alcance. PROTEÍNA: primera tanda mal medida y revertida (chía en `snack-yogurt` 334 → 383 kcal, uso 20d → 3d; almendras 20 → 30 g en `snack-fruta-seca`, ~548 kcal, uso 11d → 0d; vegano-Pasivo 91,1 → 85,3 g/día). Refuerzos finales: `dinner-sopa` + lentejas 50 g (552,6 → 610,6 kcal; paso «Ponlas con los garbanzos y las lentejas.») y garbanzos 180 → 200 g; `snack-barrita-leche` garbanzos 150 → 200 g (334,4 → 416,4 kcal); `snack-barrita` y `breakfast-soja-cacao` plátano 150 → 100 g + bebida de soja 100 → 200 g (kcal neutro); `snack-hummus-verdura` + garbanzos 100 g y paso «Escurre los garbanzos.» (240 → 446,7 kcal). ALA: intento de mover la chía a `snack-barrita-leche` probado y revertido (98,6 → 92,8 g/día de proteína); el ALA vegano-Pasivo queda en 1,15 g/día (antes 2,23) y el singluten-Pasivo en 1,47 (antes 1,81), por debajo del AI 1,6: contrapartida documentada. Transformación reproducible con `~/workspace/alimentacion-0041/transform-0041.py` (dedup + partido de pasos + «Ponlo» + primeros refuerzos), `transform-0041b.py` (reversiones), `transform-0041c.py` (refuerzos finales), `transform-0041d.py` y `transform-0041d-revert.py` (intento de ALA y reversión); sonda rápida `~/workspace/alimentacion-0041/sonda-proteina.ts` (solo Pasivo base y vegano-Pasivo con uso por receta, ~1 s); auditoría `auditoria-0041.ts` y medidas `medidas-0041.ts` (con sección de proteína por comida en vegano-Pasivo y recuento de pasos con «y»).

- Archivo: `test/generator.test.ts`, `test/recipeArt.test.ts`, `test/recipeMedia.test.ts`, `test/stepGallery.test.ts`, `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `generator.test.ts`: 118 → 117 recetas (también en el comentario del catálogo: 68 → 67 base + 50 densas); la lista cerrada de verbos de preparación/servir se amplía con Pon, Ponlo, Ponla, Córtalo, Sécalos, Sécalas, Sirve, Sírvelo, Forma, Monta, Aplasta y Caliéntalos (todos verbos de preparación o de servir; Caliéntalos es el ablandado previo en microondas de [0036] ahora como paso propio); el comentario de `snack-yogurt` pasa de «la ración pequeña de media mañana» a «la fusión [0041] de los dos garbanzos crujientes de media mañana». Los otros tres: 118 → 117 recetas (`stepGallery`: pasos 5-10, media 7,7; los pasos 7-10 usan la pastilla). `dates.test.ts`: el día 1 pasa de 2148 a 2150 kcal redondeado (2150,5 sin redondear; sube 2,4 kcal por el re-picking tras la fusión y los refuerzos; la media mensual no se mueve, 2150,1 kcal, 100,0 %, 30/30 días ±5 %).

- Archivo: `src/lib/recipeArt.ts`, `src/lib/recipeLinks.ts`, `src/pages/CalendarPage.tsx`, `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: comentarios con «118 tarjetas/recetas» actualizados a 117.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0041] en los 5 docs con las decisiones por pareja (con el efecto medido en variedad y en el plan), los pasos con «y» antes/después, la proteína vegano-Pasivo antes/después y cómo se consiguió, y la contrapartida del ALA; la técnica añade la sección [0041] (dedup, partido de pasos, lección del generador, ALA); el manual actualiza los conteos (117 recetas, 905 pasos, pasos 7-10 con pastilla); el README actualiza la línea de validación a 259 tests con los anclajes [0041].

## [0040] 2026-12-10 - Recetas más fáciles y realistas: cada paso una sola acción, tiempos que cuadran, cantidades redondas y proteína repartida

### Contexto previo

La [0039] quedó en main (head `d319cc49`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan cumplía en los 4 modos (Pasivo 2149,4 kcal, 100 %, 30/30 días, 187,62 €; Poco activo 2371,4 kcal, 99,6 %, 27/30, 208,17 €; Activo 2689,9 kcal, 100 %, 30/30, 203,52 €; Muy activo 3069,6 kcal, 100 %, 30/30, 227,77 €), pero la auditoría de facilidad/realismo de las 118 recetas encontró 6 defectos: 202 pasos multi-acción en 111 recetas, tiempos de preparación incoherentes en 96 recetas, 46 cantidades no redondas, «comprueba que cuaje» en 10 recetas sin huevo, lenguaje vago en 1 receta y la proteína concentrada en comida y cena (desayuno 8,2 g y media mañana 10,9 g de media). David pidió seguir mejorando el 2026-12-10 a las 08:07 CET («trata de conseguir que las recetas sean fáciles y realistas») y a las 08:24 CET ordenó aplicar a la dieta la edición 2 de la investigación diaria (proteínas). Base: main HEAD `d319cc49` ([0039]).

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: los 202 pasos multi-acción se parten por «;» y por frase (472 → 724 pasos; media 4 → 6,1, máx 4 → 8). `preparationMinutes` = suma de los minutos citados en los pasos; cambia en 98 recetas (media 14,9 → 16 min, máx 20 → 25 min). 46 redondeos al múltiplo de 10 más cercano (aceite/mantequilla 15 g → 10 g y 5 g → 10 g; frutos secos y semillas 15 g → 20 g; pollo/tofu/zanahoria al múltiplo más cercano). «Cuaje» sin huevo corregido en 10 recetas con su criterio propio (avena: firme y superficie dorada; tofu: dorado y caliente por dentro; garbanzos con tomate: bien caliente y salsa burbujeante), todos terminados en «…antes de sacar de la airfryer.». «Un poco de agua» → «50 ml de agua» en `breakfast-avena-platano`. Proteína: 17 ingredientes añadidos (leche o bebida de soja 100 g en vaso en desayunos, medias mañanas y meriendas sin fuente clara; tofu 50 g o garbanzos 100 g como parte del plato en 3 medias mañanas/meriendas) y 4 ajustes de cantidad (plátano 150 → 100 g en cereales, manzana 100 → 80 g en el bol de fruta, boniato 200 → 150 g en la chía con soja); solo 3 títulos cambian (`snack-chia-soja`, `snack-boniato-almendras`, `snack-fruta-seca`). ALA: chía de vuelta a 20 g en `breakfast-bol-fruta` (plátano 80 → 60 g) y lino 10 g en `lunch-lentejas` (paso «Espolvorea el lino por encima.»). Seis pasos que eran dos acciones unidas por «y» se parten en dos; los pasos de mitad de cocción/comprobación y el pan se reescriben para mencionar la airfryer. Transformación reproducible con `~/workspace/alimentacion-0040/transform-0040.py` (restaura el catálogo desde `catalog-0040-antes.ts` y re-aplica todo).

- Archivo: `src/lib/generator.ts`
- Tipo de cambio: edicion
- Detalle tecnico: el tope de tiempo de `isRecipePlanCompliant` sube de 20 a 25 min con comentario [0040] (máximo honesto; sin ese cambio 13 recetas quedarían fuera del plan). Sin cambios en pesos por franja, topes de boosters, días libres ni reequilibrio.

- Archivo: `test/generator.test.ts`, `test/stepGallery.test.ts`, `test/dates.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `generator.test.ts`: el techo vegano-Muy baja de 3662,6 a 3634,4 kcal/día (el aceite 15 → 10 g quita 45 kcal a las dos cenas veganas más energéticas; el máximo de cena pasa a ser `dinner-garbanzos-boniato-lentejas`, 820,4; sigue por encima de 3070 con margen); el test «todos los pasos mencionan la airfryer» permite pasos de preparación/servir con una lista cerrada de verbos (Corta, Escurre, Espolvorea, Añade, Mézclalos, Mézclalas, Pela, Sírvela, Ponlos, Ponlas) porque no cocinan nada; la regla [0022] sigue protegida por el tag, el paso con °C y el test que prohíbe sartén/horno/hervir/cocer. `stepGallery.test.ts`: galería = mín(pasos, 6) imágenes (677 en total) e imágenes distintas = nº de imágenes de la galería; el bucle de `getStepArt` llega al paso 6. `dates.test.ts`: el día 1 pasa de 2149 a 2148 kcal redondeado (2148,1 sin redondear; baja 0,8 kcal por el re-picking tras el arreglo del ALA).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0040] en los 5 docs con la causa raíz y las medidas; la técnica añade la sección [0040] (criterio fácil nuevo, tope de tiempo 20 → 25, proteína por comida, ALA); el manual actualiza el conteo de pasos (472 → 724, con miniatura hasta el paso 6) y aclara que cada paso es una sola acción y que el tiempo es la suma de los minutos de los pasos; el README actualiza la línea de validación a 259 tests con los anclajes [0040].

## [0039] 2026-12-10 - Activo y Muy activo llegan a su objetivo con recetas densas por modo (sin sexta ingesta, sin ayuno)

### Contexto previo

La [0038] quedó en main (head `3d3a9c6c`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan en Pasivo (2149,4 kcal, 100 %, 30/30 días, 187,62 €) y Poco activo (2371,4 kcal, 99,6 %, 27/30, 208,17 €) cumplía el objetivo, pero Activo (2451 kcal, 91,1 %, 7/30) y Muy activo (2451 kcal, 79,8 %, 0/30) no llegaban: el techo del catálogo realista de [0036] era 2647,4 kcal/día en recetas (máx. por hueco 237,6 + 290,2 + 814 + 571,2 + 734,4) + 220 de boosters = 2867,4, el 93,4 % de 3070, así que Muy activo era matemáticamente imposible. David eligió arreglarlo el 2026-12-10 a las 06:59 CET y rechazó la sexta ingesta a las 07:14 CET («Sexta ingesta?? No»), pidiendo investigar antes sobre el ayuno y los beneficios de la autofagia; a las 07:16 CET ordenó aplicar lo descubierto a toda la dieta («Si, aplica lo que descubras a toda nuestra dieta»). Base: main HEAD `3d3a9c6c` ([0038]).

### Cambios realizados

- Archivo: `src/types.ts`
- Tipo de cambio: edicion
- Detalle tecnico: campo opcional `lifestyles?: LifestyleMode[]` en `Recipe` (puerta por modo): una receta con puerta solo se sirve a los modos listados; sin puerta, a todos. Es el mismo mecanismo que las restricciones de dieta, pero por modo de vida.

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 50 recetas densas nuevas (68 → 118 recetas), todas con tag «alta-energia», 9.º parámetro del helper `recipe()` con `["activo", "muy_activo"]`, ≤5 ingredientes, ≤20 min, dentro de los topes de porción de [0036], sin pescado, sin harina, pasos por tipo. Primera oleada (35): 7 desayunos (272-382 kcal), 7 medias mañanas (334-514 kcal), 3 comidas (689-841 kcal), 7 meriendas (563-637 kcal), 11 cenas (757-859 kcal). Segunda oleada (15): 2 desayunos veganos de tofu (391-402 kcal: `breakfast-tofu-tomate`, `breakfast-tofu-espinacas-tomate`), 2 desayunos sin gluten de huevo con patata/boniato y queso (417-435 kcal: `breakfast-tortilla-queso`, `breakfast-huevo-boniato-queso`), 3 comidas veganas (735-873 kcal), 3 cenas veganas (786-825 kcal), 2 desayunos de tofu con patata/boniato (530-548 kcal: `breakfast-tofu-patata`, `breakfast-tofu-boniato`), 2 medias mañanas veganas de legumbres con boniato (492-588 kcal: `snack-garbanzos-boniato-aceite`, `snack-lentejas-boniato-aceite`) y 1 merienda vegana (804 kcal: `snack-garbanzos-tofu-boniato`). Correcciones del catálogo: `breakfast-avena-platano` pasa de tag «vegano» a «vegetariano» (la avena no lleva el tag vegano en el catálogo de alimentos, decisión [0023], y el filtro vegano mira los alimentos, no la pastilla: nunca se servía a veganos y la pastilla mentía); `snack-tostada-huevo-queso` era copia exacta de la base `snack-galletas-leche` (ahora con tomate 80 g y aceite 10 g, «Tostada en airfryer con huevo, queso y tomate», 514 kcal); `snack-boniato-almendras` repetía el título de la base `snack-fruta-seca` (ahora «Boniato en dados en airfryer con almendras y aceite»); `snack-patata-huevo-queso` repetía el de la base `lunch-pasta-brocoli` (ahora «Patata en airfryer con huevo, queso y aceite»). El test de títulos no había llegado a ver los dos últimos duplicados porque se paraba en el primero.

- Archivo: `src/lib/generator.ts`
- Tipo de cambio: edicion
- Detalle tecnico: filtro de la puerta por modo en `getAllowedRecipesByMeal`: las recetas con `lifestyles` solo entran si el modo del input está en la lista. La biblioteca de Recetas sigue mostrando las 118 recetas: el filtro solo afecta a la generación y a los cambios manuales. Sin cambios en pesos por franja, topes de boosters, días libres ni reequilibrio.

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: pictograma «bacon» nuevo (miembro del tipo `RecipePictogram`, entrada en `FOOD_PICTOGRAM` y SVG de dos tiras en `PICTOGRAMS`): `dinner-bacon-huevo-patata` lo encabeza y caía en el genérico, que el test prohíbe. Son 17 pictogramas en el tipo (16 propios + genérico) y 15 propios en uso; «pizza» es un resto de [0026] sin uso desde que `lunch-pizza` cambió de concepto en [0036] (ningún alimento apunta a él). Corrección de comentarios con «68 tarjetas/recetas» a 118 (también en `src/lib/recipeLinks.ts`, `src/pages/CalendarPage.tsx` y `src/pages/RecipesPage.tsx`).

- Archivo: `test/generator.test.ts`, `test/realism.test.ts`, `test/recipeArt.test.ts`, `test/recipeMedia.test.ts`, `test/stepGallery.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `generator.test.ts`: los 4 modos anclan ahora el objetivo ±5 % (antes Activo 89-93 % y Muy 78-82 %); el techo vegano se mide con lifestyle muy_activo (3662,6 kcal/día: 548,4 + 588,4 + 872,8 + 804,4 + 848,6) y no con pasivo (2579,4); el test vegano cubre los 4 modos (antes solo 3); el sin-gluten cubre los 4 modos (antes activo 89-94 % y muy 79-83 %); el test de desayunos ≤250 kcal se acota a los 14 base y ancla 13 densos con puerta activo/muy_activo; 68 → 118 recetas. `realism.test.ts`: el ancla sube de ≤820 kcal/≤3 € a ≤880 kcal/≤3,2 € (la ración más energética es una comida vegana de 690 g; los topes duros de [0036], 900 kcal y 3,5 €/ración, NO cambian). Los otros tres: 68 → 118 recetas (y 17 pictogramas en arte).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0039] en los 5 docs con la causa raíz y las medidas; la técnica añade la sección [0039] (puerta por modo, techos nuevos, investigación de ayuno/autofagia y su aplicación, corrección del dato de pictogramas de la sección C-b); el manual actualiza los modos de vida (recetas densas solo en Activo/Muy activo) y los conteos 68 → 118 (472 pasos); el README actualiza la línea de validación a 259 tests.

- Archivo (fuera del repo): `~/workspace/goals/alimentaci-n-nutrition-planner-improvement/hidden_files/dietas-investigacion/base-conocimiento.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada fechada 2026-12-10 «Ayuno y autofagia» (extra, no sustituye ningún tema del temario rotativo): hallazgos, limitaciones, implicación para el plan y fuentes (Singh y Sargeant 2026, Espinoza 2026, Cochrane 2026, Harvard/BMJ 2025, Mayo Clinic, Sutton 2018, Blake 2025, Blazey 2023, NICE NG246, OMS, Lin 2024, Senderovich 2023, AHA 2024, Areta 2013). Informe completo en `~/workspace/research_notes/ayuno-autofagia-20261210-0614/report.md`.

### Razones del cambio

- Investigación antes de decidir: David pidió investigar el ayuno y la autofagia antes de arreglar Activo/Muy activo, y la investigación dice que no hay un número de horas probado en humanos para activar la autofagia (Singh y Sargeant 2026), que comer 5 veces al día no está demostrado que la impida y que el ayuno intermitente pierde peso más o menos igual que comer menos todos los días (Cochrane 2026, Harvard/BMJ 2025). Una ventana de 8-10 h es compatible en principio con 2690-3070 kcal/día (Blake et al. 2025: ~3090 kcal en 8 h, 8 semanas, n=17), pero con menos volumen de entrenamiento y menos energía subjetiva. Por eso la pieza NO impone ninguna ventana de ayuno ni añade una sexta ingesta (que David rechazó y que no cabe en el día: solo quedaría 23:00–23:30, y comer tan tarde contradice el posicionamiento de salud).
- Recetas densas con puerta por modo, no subir los topes ni cambiar los pesos: el problema era el techo del catálogo, no el ajuste del generador. Subir los topes de porción habría roto el realismo de [0036]; cambiar los pesos por franja habría movido Pasivo y Poco activo, que ya cumplen. La puerta deja Pasivo y Poco activo byte a byte idénticos y abre el rung alto solo donde hace falta.
- Dos oleadas porque la primera dejó dos cabos medidos, no escondidos: vegano-Muy 95,9 % (19/30) y sin-gluten-Muy 98,7 % (26/30). La segunda oleada ataca los huecos más bajos de cada uno (desayuno vegano, máx. 402 kcal; media mañana vegana, máx. 424 kcal; desayuno sin gluten, máx. 272 kcal) y los cierra a 100 % (30/30).
- La avena no es vegana en este catálogo por decisión documentada ([0023], comentario en `snack-barrita`): el filtro vegano comprueba los tags de los alimentos, no los de la receta, así que corregir la pastilla de `breakfast-avena-platano` no cambia ningún plan, solo deja de mentir. Las veganas densas de desayuno son de tofu por eso.
- El ancla de realismo sube con justificación, no por comodidad: 872,8 kcal es una comida vegana de 690 g dentro de los topes de porción (tofu 200 + patata 200 + garbanzos 200 + tomate 80 + aceite 10) y 3,13 € sigue siendo la cena de pollo con boniato y huevo de [0036]; los topes duros (900 kcal, 3,5 €) no se tocan, así que el test sigue cazando raciones desproporcionadas.

### Problemas resueltos

- Activo no llegaba al objetivo (2451 kcal, 91,1 %, 7/30 días): ahora 2689,9 kcal (100,0 %, 30/30), 203,52 €.
- Muy activo no llegaba al objetivo (2451 kcal, 79,8 %, 0/30 días; matemáticamente imposible con el techo de [0036]): ahora 3069,6 kcal (100,0 %, 30/30), 227,77 €.
- Vegano-Muy activo (89 %, 1/30) y sin-gluten-Muy activo (94,9 %, 13/30) quedaban cortos: ahora 3070 kcal (100 %, 30/30), 235,15 € y 3069,8 kcal (100 %, 30/30), 231,88 €.
- Tres títulos duplicados en el catálogo (el test solo veía el primero) y una pastilla «vegano» engañosa en `breakfast-avena-platano`.
- `dinner-bacon-huevo-patata` caía en el pictograma genérico por falta de pictograma de bacon.

### Decisiones tecnicas tomadas

- La puerta por modo es un campo opcional en `Recipe`, no un filtro nuevo en la UI: no hay selector de «recetas densas» ni pastilla nueva en la biblioteca; el tag «alta-energia» ya existe y marca las 50. La biblioteca muestra las 118 recetas a todos los modos; la puerta solo gobierna qué se sirve.
- Las recetas densas usan los alimentos más baratos por kcal (legumbres, patata, boniato, huevo, aceite, tofu): el coste sube poco (Activo 203,52 € frente a 224,67 € en [0036] con el plan corto; Muy activo 227,77 €) y queda dentro de los 250 €.
- La ración más energética (872,8 kcal) y la merienda vegana de 804 kcal son comidas grandes, no snacks: se sirven solo en Activo/Muy activo, donde el presupuesto por hueco las admite (comida 890 kcal y merienda 614 kcal en Muy activo). En Pasivo/Poco activo nunca aparecen.
- EPA+DHA sigue en 0 en todos los modos (sin pescado ni aceite de algas): la [0039] no lo toca; la decisión del aceite de algas sigue pendiente de David.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Aprobación de subida de David (el plan SE MUEVE en Activo y Muy activo: es el objetivo de la pieza; Pasivo y Poco activo byte a byte idénticos).
- Verificación tras la subida: archivos servidos con el catálogo nuevo (118 recetas, chunk de Inicio con las densas) y comprobación visual en escritorio sin regresiones (5 filas con horario, anillo 2149/2150 kcal, 188 €, cero pescado, porciones realistas).
- Decisión pendiente de David: aceite de algas para EPA+DHA (0 en todos los modos sin pescado).
- El onboarding en instalación nueva sigue sin verse en móvil (no apareció en contexto limpio ni en las auditorías).

### Estado del proyecto

- Pieza [0039] lista en local, pendiente de subir con la aprobación de David. El plan SE MUEVE respecto a [0038] (es el objetivo): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €, byte a byte idéntico; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €, idéntico; Activo 2689,9 kcal (100,0 %, 30/30), 203,52 €, proteína 121,3/119 g; Muy activo 3069,6 kcal (100,0 %, 30/30), 227,77 €, proteína 145,5/136 g; vegano-Activo 2690 kcal (100 %, 30/30), 199,70 €; vegano-Muy activo 3070 kcal (100 %, 30/30), 235,15 €, proteína 157,8/136 g; sin-gluten-Activo 2690 kcal (100 %, 30/30), 200,28 €; sin-gluten-Muy activo 3069,8 kcal (100 %, 30/30), 231,88 €, proteína 150,1/136 g; vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin-gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. ALA: Pasivo 1,61 g/día, Activo 1,71, Muy activo 1,45; EPA+DHA 0 en todos. Máx. por ración: 872,8 kcal, 3,13 €, 770 g. BK día 1 intacto (día 1 en 2650 kcal) y al quitarlo el mes vuelve exacto día a día. Tests 259/259 en verde y build OK. Medidas en `~/workspace/alimentacion-0039/medidas-0039.txt`.

---

## [0038] 2026-12-09 - corrección: la vista móvil a 390 px ya cabe (barra inferior, pie y héroe del Calendario)

### Contexto previo

La [0037] quedó en main (head `0ff1c8db`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (253 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó las 5 filas con su horario, el anillo 2149/2150 kcal (100 %), 188 € y el plan sin moverse, sin regresiones. La vista móvil seguía sin verificar: el navegador en la nube tiene la ventana fija en 1920 px y no se puede redimensionar. David preguntó el 2026-12-09 a las 23:15 CET por qué no se podía comprobar y pidió buscar una manera: se instaló Playwright con emulación de dispositivo (`~/workspace/verificacion-movil/`, script `mobile-audit.js` reutilizable). La primera auditoría móvil (2026-12-09, 23:40 CET, emulación iPhone 13 a 390×844, commit `0ff1c8db`, informe en `~/workspace/verificacion-movil/informe-movil.json`) encontró 3 defectos reales a 390 px: la barra inferior perdía «Compras» (fuera de la pantalla, no se podía pulsar), el pie de página desbordaba y cortaba el texto de la copia de seguridad a mitad de palabra, y el héroe del Calendario cortaba la fecha y el botón «Restablecer cambios». A 886 px estaba limpio, sin desbordamiento, y las 5 filas con horario se veían perfectas a 390 px. El onboarding en instalación nueva no apareció en contexto limpio y sigue sin verse en móvil. David aprobó arreglar los 3 defectos el 2026-12-09 a las 23:45 CET («Sí, arregla el móvil»). Base: main HEAD `0ff1c8db` ([0037]).

### Cambios realizados

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: sección [0038] al final del archivo (gana por cascada y por especificidad a `.meta-line > *`). Dos excepciones con ámbito: `.app-footer__note.meta-line > span { white-space: normal; }` (la nota del pie: «Plan del miércoles, 9 de diciembre de 2026 al jueves, 7 de enero de 2027») y `.page-hero .meta-line > span { white-space: normal; }` (la fecha del héroe del Calendario y, de paso, los héroes de Inicio, Recetas y Compras, donde los datos son cortos y no parten en la práctica). La regla base `.meta-line > * { white-space: nowrap; }` sigue para los datos cortos. Defensa: `.app-footer > * { min-width: 0; }` y `.page-hero > * { min-width: 0; }`: los hijos del pie y del héroe pueden encoger por debajo de su min-content (el texto envuelve dentro); un contenido largo futuro no vuelve a ensanchar la página. No recorta nada: solo deja que el texto parta. La barra inferior no se toca (era víctima, no culpable): sigue fija a todo el ancho con sus 4 botones solo en móvil (≤640 px). Las tiras de días/chips (day-strip) no se tocan (desplazables por diseño) y el `<p class="visually-hidden">` tampoco (solo lectores de pantalla, falso positivo de la auditoría).

- Archivo: `test/mobileOverflow.test.ts`
- Tipo de cambio: creacion
- Detalle tecnico: 6 tests nuevos en el describe `mobileOverflow [0038]` (patrón de `metaLine.test.ts`: asserts sobre el texto del CSS y del marcado, sin DOM): las dos excepciones existen con `white-space: normal`; la regla base `.meta-line > *` con nowrap sigue; la barra inferior sigue oculta en escritorio, aparece como grid en ≤640 px, reparte 4 columnas `repeat(4, minmax(0, 1fr))` y está fijada con left: 0; right: 0; las acciones de copia envuelven (`flex-wrap: wrap`) y sus botones se estiran a lo ancho en móvil (`flex: 1 1 auto`); el marcado sigue poniendo la nota del pie (`app-footer__note meta-line` en `MainLayout.tsx`) y la fecha del héroe (`Del {formatLongDate(startDate)} al {formatLongDate(planEndDate)}` en `CalendarPage.tsx`) en `.meta-line`, para que la excepción CSS tenga a quién aplicarse.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0038] en los 5 docs con la causa raíz; la técnica añade la sección [0038] (y deja constancia de que la vista móvil ya se verifica con Playwright); el manual añade la sección «En el móvil» (barra inferior con 4 botones, fecha que parte en dos líneas, botones de copia que se apilan, tiras que se desplazan de lado a propósito); el README actualiza la línea de validación a 259 tests.

### Razones del cambio

- Causa raíz, no síntoma: los 3 defectos tenían la misma causa (dos frases largas en un span con nowrap que ensanchaban toda la página y expandían el viewport de layout). Arreglar solo la barra (por ejemplo, con un ancho fijo) habría dejado el pie y el héroe cortados; arreglar solo el pie habría dejado el Calendario en 546 px. Las dos excepciones con ámbito corrigen los 3 a la vez.
- No quitar el nowrap de `.meta-line`: la regla existe para que los datos cortos no se partan a mitad ([0027-A8]); quitarla haría que «Pasivo / Sedentario» o «30 días» pudieran romperse. La excepción solo cubre las dos frases que son texto corrido, no datos.
- No tocar la barra inferior: es `position: fixed; left: 0; right: 0` con 4 columnas iguales; con el viewport ya a 390 px mide 390 px y sus 4 botones caben (medido: Compras 289–382). Cambiarla sería tocar lo que funciona.
- No tocar las tiras de días/chips: su desplazamiento horizontal es el diseño elegido (Yazio: una fila, un día protagonista); sus hijos fuera del viewport no son desbordamiento, son contenido desplazable. La auditoría los lista como «overflowing» porque mide rectángulos, no intención.
- Verificación con la misma herramienta que encontró los defectos: `~/workspace/verificacion-movil/mobile-audit-local.js` (copia de `mobile-audit.js` contra el build local en `http://127.0.0.1:4173`, sin proxy: el proxy local solo hace falta para salir a internet) + `verify-0038.js` (medición dirigida de los 3 defectos: rectángulos de los 4 botones, scrollWidth/clientWidth de las notas del pie, rectángulos de la fecha y del botón «Restablecer»). Capturas en `~/workspace/verificacion-movil/local-iphone13-*.png` (reproducen el defecto en la base: 492 px en Inicio/Recetas, 532 px en Calendario; en local la fuente de Google no carga y la tipografía de reserva es algo más estrecha que en vivo: 504/546 px).

### Problemas resueltos

- La barra inferior perdía «Compras» a 390 px: fuera de la pantalla, no se podía pulsar.
- El pie de página desbordaba a 504 px en Inicio y Recetas: el texto de la copia de seguridad se cortaba a mitad de palabra y el botón «Copiar…» quedaba cortado.
- El héroe del Calendario no cabía a 546 px: la fecha se cortaba y el botón «Restablecer cambios manuales» quedaba cortado.

### Decisiones tecnicas tomadas

- Excepciones con ámbito en CSS, sin tocar el marcado: las dos frases siguen en `.meta-line` (el patrón de datos con gap) y solo su `white-space` cambia a `normal`. Si mañana una frase larga aparece en otro `.meta-line` del pie o de un héroe, la misma regla la cubre; si aparece fuera de esos dos ámbitos, la auditoría la cazará y habrá que ampliar el ámbito, no quitar el nowrap.
- Defensa `min-width: 0` en los hijos del pie y del héroe: estándar para que un grid/flex hijo pueda encoger; aquí solo afecta a texto que envuelve, no a botones ni tarjetas.
- La verificación móvil queda como herramienta reutilizable (`~/workspace/verificacion-movil/`): la auditoría se re-ejecuta contra el build local antes de subir y, tras la subida, contra la web en vivo (con el proxy local en marcha).

### Dependencias anadidas o eliminadas

- Ninguna en la app. En `~/workspace/verificacion-movil/` (fuera del repo): Playwright + Chrome for Testing 159, instalados para la auditoría móvil; no forman parte de la app ni del envío.

### Configuraciones alteradas

- Ninguna. Incidencia de entorno: `node_modules` de `work/` no existía (se eliminó al copiar la base de la [0037] sin `node_modules`/`dist`); reparado con `npm ci` (mismas versiones del lockfile, sin dependencias nuevas). El primer intento de verificar la base contra main falló por el formato de `get_file_contents` (el contenido va en `content[1].resource.text`, no en `content[0].text`); reintentado con el decodificador correcto: los 6 archivos tocados son idénticos a main `0ff1c8db`.

### Proximos pasos pendientes

- Aprobación de subida de David (pieza pequeña, el plan NO se mueve).
- Verificación tras la subida: archivos servidos con el CSS nuevo y auditoría móvil contra la web en vivo (390 px exactos en Inicio, Calendario y Recetas; 886 px limpios), más comprobación visual en escritorio sin regresiones.
- El onboarding en instalación nueva sigue sin verse en móvil (no apareció en contexto limpio ni en la auditoría original ni en la de [0038]).

### Estado del proyecto

- Pieza [0038] lista en local, pendiente de subir con la aprobación de David. El plan NO se mueve respecto a [0037] (es el objetivo: solo presentación): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €; Activo 2451 kcal (91,1 %, 7/30); Muy activo 2451 kcal (79,8 %, 0/30); vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. BK día 1 intacto (día 1 en 2650 kcal) y al quitarlo el mes vuelve exacto día a día. Tests 259/259 en verde (253 + 6 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0038/medidas-0038.txt`. Auditoría móvil: 390 px exactos en Inicio, Calendario y Recetas; 886 px exactos a 886; barra inferior con sus 4 botones visibles (Compras 289–382); pie sin texto cortado; fecha del héroe completa y «Restablecer cambios manuales» visible.

---

## [0037] 2026-12-09 - corrección: el horario de cada comida se ve en su fila de Inicio

### Contexto previo

La [0036] quedó en main (head `25c7b375`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (250 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó lo esencial (5 comidas en Inicio y Calendario, anillo 2149/2150 kcal, 100 %, 188 €, pan con tomate sin harina, porciones realistas, cero pescado en las 68 recetas, sin regresiones en vista previa, modo cocina, tachado, exportar y copia de seguridad) con un solo defecto menor: el horario 10:30–13:00 de la media mañana NO se veía en su tarjeta de Inicio (solo «12 min»); no había tooltip al pasar el ratón sobre «MEDIA MAÑANA» ni aparecía al expandir «Configura tu plan». La lógica de «Ahora toca» sí usaba esa ventana (`nextMeal.ts`, `media_manana` startHour 10.5), pero no se mostraba escrita en ningún sitio. David aprobó arreglarlo el 2026-12-09 a las 22:30 CET («Arregla»). Base: main HEAD `25c7b375` ([0036]).

### Cambios realizados

- Archivo: `src/lib/nextMeal.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `formatHour` (hora decimal → «7:00» / «10:30»: parte entera y minutos redondeados, «00» en horas enteras) y `mealTimeWindow` (hueco → «10:30–13:00») derivados de `MEAL_WINDOWS`, única fuente de verdad: si la ventana cambia, la fila cambia con ella, sin duplicar las horas en otro sitio. Ventanas: desayuno 7:00–10:30, media mañana 10:30–13:00, comida 13:00–16:00, merienda 17:00–19:30, cena 20:00–23:00.

- Archivo: `src/lib/dayRows.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `DayRow` gana el campo `timeWindow: string`, calculado en `buildDayRows` con `mealTimeWindow(meal.mealType)` (import desde `./nextMeal`; sin ciclo: `nextMeal.ts` solo importa tipos de `../types`). Comentario de cabecera actualizado: la segunda línea lleva ventana, proteína, hidratos, grasas y minutos; también en comer fuera (la ventana es del hueco, no de la receta).

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: la ventana se renderiza como primer `<span>` de `day-row__line2` en las dos ramas: normal (antes de proteína/hidratos/grasas/min) y comer fuera (antes de «Macros no estimados»). Un span corto más en un flex con wrap y gap: no cambia el CSS ni rompe el diseño compacto de las 5 filas.

- Archivo: `test/nextMeal.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 2 tests nuevos en el describe `mealTimeWindow [0037]`: las 5 ventanas son las documentadas en `MEAL_WINDOWS` (exactas) y `formatHour` en horas enteras y medias.

- Archivo: `test/dayRows.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 1 test nuevo `(a2)`: cada fila lleva su ventana horaria, también la de comer fuera (filas del día 1 base con las 5 ventanas; cena Burger King del día 1 del plan BK: `isEatOut` y `timeWindow` «20:00–23:00»).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0037] en los 5 docs con la causa raíz; la técnica añade la sección [0037]; el manual añade la ventana a la segunda línea de la fila y a la fila de comer fuera; el README actualiza la línea de validación a 253 tests. Corrección de un dato del registro [0036]: su entrada listaba las ventanas de merienda/cena como 16:00–19:30 / 19:30–23:00, pero el código (`MEAL_WINDOWS`, sin tocar desde [0027]) tiene 17:00–19:30 / 20:00–23:00; manda el código y así queda registrado aquí.

### Razones del cambio

- La ventana existía solo en la lógica («Ahora toca») y no en la presentación: el usuario veía «12 min» en la media mañana sin saber a qué hora iba.
- Horario en las 5 filas, no solo en la media mañana: antes del cambio ninguna fila mostraba horario (verificado en las filas de Inicio y en las tarjetas de Calendario); ponerlo solo en la media mañana sería una excepción sin motivo visible en 5 filas simétricas. Las 5 ventanas ya existen y ya gobiernan «Ahora toca» para las 5, así que mostrarlas explica por qué toca cada comida.
- Calendario no se toca: sus tarjetas son otro layout (propia `meta-line`) y el defecto reportado era solo de Inicio; el cambio queda mínimo y acotado a lo reportado.

### Problemas resueltos

- El horario de la media mañana (10:30–13:00) no se veía en Inicio.
- Ninguna fila mostraba a qué hora iba cada comida, aunque las ventanas ya gobernaban «Ahora toca».

### Decisiones tecnicas tomadas

- Una sola fuente de verdad: `MEAL_WINDOWS` en `nextMeal.ts`. `mealTimeWindow` deriva de ahí; no se duplican las horas en `dayRows.ts` ni en `HomePage.tsx`.
- La ventana va primera en la segunda línea (antes que proteína/hidratos/grasas/minutos): es el «cuándo» y los demás son el «qué»; en comer fuera va antes de «Macros no estimados» por la misma razón (la ventana es del hueco, no de la receta).
- Sin cambios de CSS: `day-row__line2` ya es flex con wrap y gap, y cada dato va en un `<span>` con `white-space: nowrap`, así que la ventana no puede partirse ni colgar (mismo patrón que el resto de la línea, sin glifo «·» en el texto).

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna. Incidencia de entorno: `node_modules` de `work/` no existía (se eliminó al copiar la base de la [0036] sin `node_modules`/`dist`); reparado con `npm ci` (mismas versiones del lockfile, sin dependencias nuevas).

### Proximos pasos pendientes

- Aprobación de subida de David (pieza pequeña, el plan NO se mueve).
- Verificación visual tras la subida (la media mañana muestra «10:30–13:00» en Inicio; las 5 filas con su ventana; sin regresiones).
- El onboarding en instalación nueva y la vista móvil siguen sin verificar visualmente (falta de contexto separado / ventana fija en 1920 px).

### Estado del proyecto

- Pieza [0037] lista en local, pendiente de subir con la aprobación de David. El plan NO se mueve respecto a [0036] (es el objetivo: solo presentación): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €; Activo 2451 kcal (91,1 %, 7/30); Muy activo 2451 kcal (79,8 %, 0/30); vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. BK día 1 intacto (día 1 en 2650 kcal) y al quitarlo el mes vuelve exacto día a día. Tests 253/253 en verde (250 + 3 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0037/medidas-0037.txt`.

---

## [0036] 2026-12-09 - realismo de recetas + sin pescado + omega-3 vegetal (media mañana activa)

### Contexto previo

La [0034] quedó en main (head `4c959633`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (241 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó lo esencial (números grandes y legibles en cada paso, sin microtexto, modo cocina legible) sin regresiones y con el plan sin moverse (Pasivo 2150,7 kcal, 206,03 €), pero dejó el matiz conocido de que la ilustración del plato es la misma en los 4 pasos y el modo cocina vive dentro del panel lateral (~300 px), no a pantalla completa. David decidió dejarlo así el 2026-12-09 a las 19:13 CET ([0035] descartado; no insistir). Ese mismo día pidió revisar el realismo de las recetas (20:33 CET): no va a hacer una tostada con harina, aceite, etc. (fabricar en casa básicos que se compran hechos); quiere recetas realistas, con ingredientes comprados hechos y pasos normales en airfryer. La auditoría de las 68 recetas (`~/workspace/goals/alimentaci-n-nutrition-planner-improvement/hidden_files/dietas-investigacion/auditoria-recetas-realismo-2026-12-09.md`) encontró que la tostada existe (`lunch-pizza`, masa de 264 g de harina) y que el problema es sistémico: porciones infladas (patata/boniato ≥390 g en 21 recetas, 520 g en 7; huevo ≥200 g en 7; legumbres ≥300 g en 9; pan 100-188 g por ración; meriendas de 700-833 kcal), pasos plantilla idénticos en las 68 («precalienta 3 min», «en una sola capa y con un poco de aceite», «a mitad, remueve o da la vuelta», «saca y sirve»), «da la vuelta» imposible en las 15 recetas de molde, «en una sola capa» imposible con 800-1.060 g, 13 alimentos muertos y ~20 IDs heredados engañosos. Además pidió desarrollar el tema del pescado y el mercurio (20:27 CET): la auditoría con el generador real mostró que el plan no tiene problema de mercurio (17,4 µg/semana, 15-22 % de la IST EFSA) pero sí poco pescado (1,63 raciones/semana) y omega-3 justo (264 mg/día, casi todo de las sardinas). David dijo el 2026-12-09 a las 20:43 CET que no va a comer pescado y aprobó aplicar la pieza grande sin pescado. La propuesta de pescado (añadir salmón y caballa, tope de mercurio semanal, renombrar «pescado blanco» a «merluza») queda cancelada; no se implementa. Base: main HEAD `4c959633` ([0034]).

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: fase 1 (catálogo, 1710 → 1559 líneas). Pasos reescritos por tipo en las 68 recetas (cesta suelta / molde / tostada con cobertura / sándwich / pizza); todos mencionan «airfryer» (lo exige un test de [0022]); regla de dos tandas por encima de 500 g (17 recetas de cesta); sin «da la vuelta» en moldes, sin «en una sola capa» con 800-1.060 g y sin «con un poco de aceite» cuando el aceite ya va medido en gramos. Porciones realistas en las 47 recetas de la auditoría (mismos IDs y huecos): topes patata/boniato 200 g, huevo 100 g (2 huevos), legumbres 200 g, pan 60 g en tostadas/sándwich (80 g como plato), hummus 80 g, queso 40-60 g. Medias por hueco tras el catálogo: desayuno 189,4 / media mañana 237,6 / comida 572,4 / merienda 392,8 / cena 567,9 kcal; día tipo con 5 huecos 1960,1 kcal. Ninguna receta por encima de 900 kcal (máx. 814, `lunch-pasta-tomate`) ni de 3,5 €/ración; gramos máx. 780 g (antes 1060). Concepto: `lunch-pizza` → «Pan con tomate y queso gratinado en airfryer» (pan 80 g + tomate + queso 40 g, 387 kcal); `lunch-wrap` → «Sándwich caliente en airfryer de pollo y queso»; `lunch-pollo-arroz-rapido` → «Pollo troceado en airfryer con patata y zanahoria» (pollo 150 g; el título de la auditoría duplicaba el de `dinner-pollo-asado`); `lunch-pasta-tomate` + zanahoria 120 g (estaba en título y pasos pero no en ingredientes; el título ya era de pollo en [0034], ID heredado engañoso que se conserva). Arreglos de texto: `breakfast-tortilla` (patata 4 min de microondas previo, sin dar la vuelta), `breakfast-avena` (soja 100 → 150 g + lino 10 g, sin remover ni dar la vuelta), `snack-tostada-mermelada` (paso 2 reescrito), `lunch-lentejas` (aplastar con tenedor, sin batidora). Sin pescado: `lunch-sopa-fideos` → «Huevos en molde en airfryer con patata y tomate» (403 kcal); `dinner-pescado` → «Pollo en airfryer con patata y tomate» (517 kcal); `dinner-sardinas` → «Huevos en molde en airfryer con patata y espinacas» (473 kcal); mismos IDs, sin referencias a pescado en el catálogo. Omega-3 vegetal en 8 recetas (ALA por ración 1,4-3,6 g: chía 20 g en `breakfast-bol-fruta`, chía 15 g en `snack-chia-soja` y `snack-barrita`, lino 10 g en `breakfast-avena`, `lunch-tofu-verduras` y `dinner-ensalada-vegana`, nueces 15 g en `lunch-ensalada-garbanzos` y `snack-fruta-seca`); una ración cubre la ingesta adecuada EFSA de ALA (1,6 g/día hombres, 1,1 g/día mujeres). **EPA+DHA del plan ≈ 0 mg/día** (antes 264 mg/día, casi todo de las sardinas); `NutrientSet` no tiene campo de omega-3/ALA, así que el ALA no queda registrado en los datos del catálogo (se mide fuera, con valores USDA). Alimentos nuevos: nueces peladas Hacendado 200 g, 2,25 € (verificado) y semillas de lino dorado Hacendado 150 g, 1,19 € (verificado); precios de Consum aproximados, no verificados. Alimentos: 54 → 39 (17 eliminados: los 13 muertos + salmón, pescado, sardinas, harina, pavo). `gluten_free_bread` se eliminó en la fase 2 (ver `generator.ts`). `nutritional_yeast` se conserva (sin uso, bloqueada a propósito en `disallowedFoodIds`). El recorte opcional de `dinner-ensalada-vegana` no se aplicó en la fase 1 (la auditoría lo marcaba «si se quiere»); el arreglo final de sus garbanzos 240 → 200 g se hizo en el cierre (ver `realism.test.ts`).

- Archivo: `src/lib/generator.ts`
- Tipo de cambio: edicion
- Detalle tecnico: fase 2. Media mañana activa: `mealOrder` ahora es `["desayuno", "media_manana", "comida", "merienda", "cena"]`. Pesos rederivados de las medias reales del catálogo permitido (base): desayuno 189,4 / media mañana 237,6 / comida 563,5 / merienda 392,8 / cena 558,6 kcal (suma 1941,9) → **0,10 / 0,12 / 0,29 / 0,20 / 0,29** (suma 1,00). La merienda queda como segunda comida pequeña con su peso rederivado (0,20, antes 0,24); no hizo falta cambiarlo. Con los pesos viejos ([0022]: 0,07/0/0,34/0,24/0,35) la cena de Poco activo pedía 833 kcal y ninguna cena llega a 735. Topes de boosters subidos: por booster 90 → 120 kcal/día, total 170 → 220, por nutriente 25 % → 30 % (`BOOSTER_MAX_DAILY_SHARE = 0.30`). Medido en Pasivo, los boosters reales son huevo 20 g + naranja 35 g + champiñones UV 45 g + almendras 15 g = 141,8 kcal/día (en Activo: huevo 65 g + champiñones 45 g + almendras 15 g = 189,7). La leche (máx. 250 g) no llega a añadirse en Pasivo: el total se agota antes y 105 kcal más lo superarían; el calcio sube solo al 61 % (vía naranja y almendras). Pan sin gluten eliminado: la sustitución `whole_bread → gluten_free_bread` era código muerto en los 3 sitios (generador, `HomePage` y `CalendarPage` `scaleSwappedIngredients`): toda receta con pan queda excluida en modo sin gluten por el alérgeno «gluten» (`isRecipeAllowed`), así que nunca se disparaba. Se quitó la sustitución en los 3 sitios, se eliminó el alimento `gluten_free_bread` del catálogo y su referencia en `whole_bread.alternativeIds`. El modo sin gluten funciona (10/4/17/6/8 recetas permitidas por franja). Candidatos de booster muertos: `sardines` ya no existe en el catálogo; se quitó de vitamina D, B12 y calcio; la vitamina D gana la bebida de soja fortificada (1,2 mcg/100 g). Quedan champiñones UV + huevo + soja como únicas fuentes de vitamina D. `disallowedFoodIds` pierde el salmón (ya no existe en el catálogo; queda solo `nutritional_yeast`). Optimización obligada de la búsqueda: con 5 huecos las combinaciones/día pasan de ~48.000 a ~240.000; se reescribió la enumeración con puntuación incremental precalculada por franja y poda exacta branch-and-bound (todos los términos son ≥ 0, así que podar no cambia el resultado). La generación de un plan pasó a ~1 s; la suite completa tarda ~70 s. Experimentos probados y revertidos para llegar a los modos altos: penalización por uso 50 → 25 (Activo 92,4 % pero media mañana en 2 recetas distintas de 5; vegano merienda/cena en 1 receta), peso del coste 100 → 50 (Activo 90,7 %, coste 230 €, cena vegana en 1 receta), topes de boosters (Activo 91,1 %, el que se quedó). Forzarlo rompe la variedad o el realismo.

- Archivo: `src/lib/nextMeal.ts`
- Tipo de cambio: edicion
- Detalle tecnico: ventana de media mañana 10:30–13:00 (antes a las 11:00 «tocaba» la comida). Desayuno 7:00–10:30, media mañana 10:30–13:00, comida 13:00–16:00, merienda 16:00–19:30, cena 19:30–23:00.

- Archivo: `src/lib/dayRows.ts`
- Tipo de cambio: edicion
- Detalle tecnico: solo comentario (5 huecos).

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: «El día ha terminado: las 5 comidas ya pasaron» y eliminación de la sustitución muerta de pan sin gluten en `scaleSwappedIngredients`.

- Archivo: `src/pages/CalendarPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: eliminación de la sustitución muerta de pan sin gluten en `scaleSwappedIngredients`.

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: limpieza de claves muertas del mapa de pictogramas por alimento: `fish`, `salmon`, `sardines`, `flour`, `turkey` y `gluten_free_bread` (alimentos eliminados del catálogo en esta pieza). Un id desconocido cae en el pictograma genérico, como antes. También se eliminan de la biblioteca los pictogramas «pescado» y «sardinas» (tipo y SVG) y se corrige el comentario del mapa (14 ingredientes que encabezan recetas, no 18).

- Archivo: `test/realism.test.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: 9 tests nuevos: porciones dentro de topes (patata/boniato ≤200 g, huevo ≤100 g, legumbres ≤200 g, pan ≤80 g, hummus ≤80 g, queso ≤60 g); ninguna receta con harina/masa desde cero; ninguna receta de pescado (ni en título ni en ingredientes, con la lista de IDs de pescado); ningún paso con «da la vuelta» en moldes; media mañana con peso > 0; ninguna receta >900 kcal ni >3,5 €/ración; sin pan sin gluten en el catálogo. El test de topes falló al principio por `dinner-ensalada-vegana` (garbanzos 240 g, 40 g por encima del tope de legumbres): era la única receta fuera de tope de las 68. Se corrigió en el cierre con 1 línea (garbanzos 240 → 200 g; la cena baja ~66 kcal, de ~690 a ~624) y se re-midió todo: el plan no se mueve (Pasivo sigue en 2149,4 kcal, 187,62 €) y el máximo de gramos por ración baja de 780 g a 770 g (`lunch-quinoa-verduras`).

- Archivo: `test/generator.test.ts`, `test/dates.test.ts`, `test/dayRows.test.ts`, `test/nextMeal.test.ts`, `test/recipeArt.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: constantes actualizadas a valores medidos (no inventados): `generator.test.ts` (5 huecos, rangos de Activo/Muy activo, topes 220, día 1, comer fuera), `dates.test.ts` (día 1: 2158 → 2149 kcal), `dayRows.test.ts` (5 filas), `nextMeal.test.ts` (11:00 → media mañana), `recipeArt.test.ts` (los alimentos eliminados —pavo, salmón, pescado— ya no tienen pictograma propio y caen en el genérico).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0036] en los 5 docs con la causa raíz; la técnica actualiza el algoritmo (5 comidas, pesos 10/12/29/20/29, topes de boosters 120/220/30 %, búsqueda branch-and-bound), la sección de alimentos excluidos (el salmón ya no existe en el catálogo; queda solo la levadura nutricional) y añade la sección [0036]; el manual pasa a 5 comidas por día, añade la ventana de media mañana (10:30–13:00) y la nota de sin pescado / omega-3 vegetal (ALA, no EPA+DHA); el README actualiza la línea de validación a 250 tests y las 5 comidas.

### Razones del cambio

- Las porciones sostenían el plan a base de cantidades que nadie cocina: 520 g de patata o 5-6 huevos en una cena no son una ración. Recortarlas baja la media de comida de 866 a 564 kcal y la de cena de 887 a 566; sin activar la media mañana el plan se quedaba ~450 kcal corto, así que el realismo obligaba a activar la media mañana (sus 5 recetas existían pero nunca se servían) y a rederivar los pesos del generador.
- David no come pescado: las 3 recetas de pescado se sustituyen en el mismo hueco y rango de kcal, y el omega-3 pasa a fuentes vegetales (nueces, lino, chía) con honestidad en la medición: ALA sí, EPA+DHA no. El aceite de algas es la única vía a EPA+DHA sin pescado y queda pendiente de su decisión; no se añade sin preguntar.
- Los topes de boosters suben porque con porciones realistas el catálogo ya no llega a los modos altos por recetas solas: el techo de recetas es 2647,4 kcal/día y con 220 de boosters 2867,4, el 93,4 % de 3070 (Muy activo es matemáticamente imposible con este catálogo).

### Problemas resueltos

- Porciones irreales en 47 de 68 recetas (topes por ingrediente, con test de regresión).
- Pasos plantilla idénticos en las 68 recetas, con instrucciones imposibles en moldes y con cargas grandes.
- La «tostada con harina y aceite» (`lunch-pizza`, masa de 264 g de harina) y las otras 3 recetas de concepto; la zanahoria fantasma de `lunch-pasta-tomate`.
- Las 3 recetas de pescado eliminadas y sustituidas; 13 alimentos muertos eliminados; títulos engañosos corregidos sin cambiar IDs (referenciados en datos guardados del usuario).
- La media mañana con peso 0: sus 5 recetas no se servían nunca.
- La sustitución muerta de pan sin gluten (código muerto en 3 sitios) y las claves muertas del mapa de pictogramas.

### Decisiones tecnicas tomadas

- La merienda queda como segunda comida pequeña con su peso rederivado (0,20, antes 0,24): no hizo falta cambiarlo por el reequilibrio; la media real (392,8 kcal) ya lo fija.
- Los IDs de receta no cambian aunque el título sí: están referenciados en datos guardados (overrides, días libres, localStorage). Ningún renombre de ID fue necesario.
- El ALA se mide fuera del catálogo (valores USDA) porque `NutrientSet` no tiene campo de omega-3/ALA; añadir el campo habría tocado el modelo de datos y todos los alimentos. Si en el futuro se añade, la medición pasa a ser interna.
- La poda branch-and-bound es exacta (todos los términos ≥ 0): no cambia el resultado respecto a la enumeración completa, solo la velocidad.
- Activo y Muy activo no llegan: se documenta como limitación conocida con números (techo 2867,4 kcal/día) en vez de forzar la variedad o inflar porciones. El remedio real son recetas más energéticas dentro de los topes (o una 6ª ingesta), decisión de catálogo.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna. Incidencia de entorno: `node_modules` de `work/` estaba incompleto (a `react-router-dom`, `react-router`, `@remix-run/router` y `vite` les faltaba `dist/`; el build fallaba antes de los cambios). Reparado con `npm ci` (mismas versiones del lockfile, sin dependencias nuevas).

### Proximos pasos pendientes

- Aprobación de subida de David (pieza grande, el plan se mueve: Pasivo −18,41 € y media mañana nueva; Activo/Muy activo no llegan — decisión sobre recetas más energéticas o 6ª ingesta).
- Decisión pendiente: aceite de algas (o suplementos) para el EPA+DHA sin pescado.
- Verificación visual tras la subida (5 filas por día, media mañana en Inicio y Calendario, «Ahora toca» a las 11:00).
- El onboarding en instalación nueva y la vista móvil siguen sin verificar visualmente (falta de contexto separado / ventana fija en 1920 px).

### Estado del proyecto

- Pieza [0036] lista en local, pendiente de subir con la aprobación de David. El plan SE MUEVE respecto a [0034] (es el objetivo): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €; Activo 2451 kcal (91,1 %, 7/30), 224,67 €; Muy activo 2451 kcal (79,8 %, 0/30), 224,67 €; vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €. BK día 1 intacto (día 1 en 2650 kcal) y al quitarlo el mes vuelve exacto día a día. Tests 250/250 en verde (241 + 9 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0036/medidas-0036.txt`.

---

## [0034] 2026-12-09 - fix: las miniaturas de paso se distinguen y se leen (número grande, sin microtexto; modo cocina a ancho completo)

### Contexto previo

La [0033] quedó en main (head `67544f01`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (235 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó los 2 arreglos (texto del anillo dentro del círculo con margen y divisoria en la pastilla del hero) sin regresiones y con el plan sin moverse, pero dejó 1 observación menor: la miniatura ilustrativa del paso en modo cocina se ve muy pequeña y su texto no se lee (las miniaturas de paso son genéricas e idénticas, defecto conocido de la C-c). David pidió seguir el 2026-12-09 a las 12:34 CET. Base: main HEAD `67544f01` ([0033]).

### Cambios realizados

- Archivo: `src/lib/recipeArt.ts`
- Tipo de cambio: edicion
- Detalle tecnico: nuevo `getStepArt(mealType, firstFoodId, stepNumber)` (exportado): la misma ilustración de plato que la tarjeta (`buildPlateSvg` con el pictograma del ingrediente principal) con el número de paso grande en una pastilla (círculo blanco de r=56 en (94,82) con el dígito en el color del hueco, fuente 76) y sin texto del paso. `buildPlateSvg` gana un parámetro opcional `extra` (por defecto vacío) que se inserta antes de `</svg>`; las tarjetas no cambian. Causa raíz: la galería de la C-c dibujaba el título y el texto del paso en fuente 30 sobre un lienzo de 1280 px (`buildRecipeCardSvg`), que a 112 px de ancho se volvía microtexto ilegible (~2,6 px) e idéntico en los 4 pasos. El número es lo que distingue cada paso a simple vista; la ilustración del plato es la misma en los 4 porque es el mismo plato.

- Archivo: `src/data/catalog.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `buildGallery` ahora construye cada imagen con `getStepArt(mealType, primer ingrediente, nº de paso)` en vez de `buildRecipeCardSvg(title, "Paso N: <texto>", mealType)`; el texto del paso ya no entra en la imagen (ya está en el detalle, junto a la miniatura). La firma gana `firstFoodId` (del `recipe()` factory, `ingredients[0]?.[0] ?? ""`). `buildRecipeCardSvg` sigue usándose para la imagen de fallback del vídeo. Sin cambios en `id`, `title` ni `alt` de la galería ni en su cobertura (máx. 6 pasos).

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: cada `<li>` de Preparación envuelve la miniatura en `.recipe-step__media-wrap` con el número de paso en HTML (`.recipe-step__number`, `aria-hidden="true"`: la lista ordenada ya anuncia la posición del paso). Sin imagen (pasos más allá de 6, hoy ninguno: las 68 recetas tienen 4 pasos), el número va solo (`.recipe-step__number--solo`). Comentarios actualizados (galería C-c y modo cocina B6).

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: el tamaño de la miniatura lo lleva ahora el envoltorio (`.recipe-step__media-wrap`: `flex: 0 0 112px; width: 112px`; la imagen pasa a `width: 100%`), no la imagen; en móvil ≤640 px el envoltorio va a ancho completo (máx. 320 px), como antes la imagen. Nueva `.recipe-step__number`: círculo blanco de 26 px con el dígito en `var(--color-accent-deep)`, en la esquina superior izquierda de la miniatura. `.cook-mode__media` pasa de solo `max-width: 320px` a `width: 100%; max-width: 360px`: antes heredaba los 112 px de `.recipe-step__media` y la ilustración del modo cocina se veía diminuta. Causa raíz del modo cocina: la regla solo fijaba el máximo, no el ancho.

- Archivo: `test/stepGallery.test.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: 6 tests nuevos en dos describes. «miniaturas de paso [0034]»: las 68 recetas tienen galería con una imagen por paso y el único texto de cada imagen es su número, en fuente ≥ 40 (decodificando el data URI); las 4 imágenes de una receta son distintas; `getStepArt` usa el pictograma del ingrediente principal y el número, sin URLs externas. «presentación de las miniaturas de paso [0034]»: el detalle envuelve la miniatura y muestra el número en HTML (estático, patrón de `metaLine.test.ts`); `.cook-mode__media` fija `width: 100%` y `max-width: 360px`; la pastilla `.recipe-step__number` existe y es un círculo posicionado sobre la miniatura.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0034] en los 5 docs con la causa raíz; la técnica corrige el párrafo de la galería C-c (ahora plato + número, sin texto del paso), sus medidas (peso por imagen 3288–3838 B, media 3508 B, 931,9 KiB las 272 juntas) y el párrafo B6 (modo cocina a ancho completo); el manual aclara que cada paso se distingue por su número y que el modo cocina enseña la ilustración a ancho completo; el README actualiza la línea de validación a 241 tests.

### Razones del cambio

- Las 4 miniaturas de un mismo detalle eran indistinguibles: el mismo degradado con el mismo texto diminuto. El número grande (en la imagen y en HTML) es la marca que distingue cada paso sin inventar imágenes nuevas ni fotos externas.
- En modo cocina la ilustración no solo llevaba microtexto: además se veía a 112 px por heredar el ancho de la miniatura. El arreglo es CSS (el ancho lo lleva el envoltorio), no un cambio de componente.

### Problemas resueltos

- Miniaturas de paso genéricas e idénticas con microtexto ilegible (defecto conocido de la C-c).
- Ilustración del modo cocina diminuta (112 px) con texto ilegible.

### Decisiones tecnicas tomadas

- El número distingue los pasos; el pictograma del plato es el mismo en los 4 porque es el mismo plato (no se inventan 4 pictogramas distintos por receta).
- El número va en dos sitios a propósito: en la imagen (pastilla SVG, visible aunque el CSS falle) y en HTML (legible a tamaño real y visible aunque la imagen no cargue).
- El peso por imagen sube de 1950–2004 B a 3288–3838 B (media 3508 B, 931,9 KiB las 272 juntas en el catálogo): el pictograma del plato pesa más que la tarjeta de texto. En el DOM siguen estando solo las ≤4 del detalle abierto, y el bundle principal crece ~9 KB (gzip similar). Se documenta como contrapartida aceptada.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Verificación visual tras la subida (miniaturas de paso distinguibles en el detalle y en modo cocina).
- El onboarding en instalación nueva y la vista móvil siguen sin verificar visualmente (falta de contexto separado / ventana fija en 1920 px).

### Estado del proyecto

- Pieza [0034] lista en local, pendiente de subir con la aprobación de David. El plan no se mueve respecto a [0033] (Pasivo 2150,7 kcal, 206,03 €). Tests 241/241 en verde (235 + 6 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0034/medidas-0034.txt`.

---

## [0031] 2026-12-09 - fix: el enlace profundo ?receta= sigue a la URL también después del montaje; «Cancelar» en la vista previa cierra el selector

### Contexto previo

El nivel B quedó en main (head `cdf20677`, UN solo envío grande por espejo) y en vivo el 2026-12-09 ([0030], 207 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó casi todo (sin onboarding con el plan actual; vista previa con la diferencia completa y cancelación segura; panel lateral; modo cocina; tachado; esqueletos en Calendario; exportación .txt con contenido verificado), pero dejó 2 defectos: (1) el enlace profundo `?receta=` no funciona al cargar/recargar — abrir `/recetas?receta=breakfast-yogurt` abría el detalle de breakfast-milk aunque la URL dijera breakfast-yogurt (regresión de la C-d, donde funcionaba); (2) «Cancelar» en la vista previa no cierra el selector, vuelve a la lista de candidatas y hay que pulsar «Cerrar» aparte. David aprobó corregirlos como [0031] el 2026-12-09 a las 11:41 CET. Base: main HEAD `cdf20677` ([0030]).

### Cambios realizados

- Archivo: `src/lib/recipeLinks.ts`
- Tipo de cambio: edicion
- Detalle tecnico: `reconcileRecipeSelection({ urlId, lastUrlId, urlParam, selectedId })` pura, con `RecipeSelectionReconciliation` (`{ action: "select"; id }` / `{ action: "write-url"; id }` / `{ action: "none" }`): si el id válido de la URL difiere del último visto, manda la URL (select); si no, y la URL no refleja la selección, manda el estado (write-url); si coinciden, nada. Un id desconocido o ausente (urlId null) no cambia la selección: la URL se corrige con la receta elegida, como antes.

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: el efecto de sincronización URL↔estado (antes solo estado→URL) ahora aplica `reconcileRecipeSelection` con `lastUrlIdRef` (inicializado con el id del enlace profundo). Al navegar dentro de la SPA a otro `?receta=` (Atrás/Adelante, o un enlace desde Inicio estando ya en `/recetas`), el detalle sigue a la URL; en móvil baja hasta él (`userPickedRef`), como al entrar con enlace profundo (C-d). La URL solo se escribe con `replace` cuando difiere, para no entrar en bucle ni ensuciar el historial.

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: el `onCancel` del `SwapPreviewPanel` ahora limpia la vista previa y cierra el selector (`setPreviewCandidate(null)` + `setSwapTarget(null)`), igual que «Cerrar». Comentario actualizado.

- Archivo: `src/pages/CalendarPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: el `onCancel` del `SwapPreviewPanel` ahora limpia la vista previa y cierra el selector (`setPreviewCandidate(null)` + `setSwapTarget(null)`). El «Cancelar» de debajo del selector se oculta mientras se ve la vista previa (`{previewCandidate ? null : (...)}`): su propio «Cancelar» ya cierra el selector y no se duplica. Comentario actualizado.

- Archivo: `test/recipeLinks.test.ts`, `test/swapCancel.test.ts` (nuevos)
- Tipo de cambio: creacion
- Detalle tecnico: 14 tests nuevos (11 + 3). `recipeLinks.test.ts`: `recipeDetailIdFromSearchParams` (válido, desconocido, ausente) y `reconcileRecipeSelection` (montaje sin cambios, navegación SPA a otro `?receta=`, Atrás, clic en tarjeta, cambio de filtro, id desconocido, sin parámetro, sin cambios). `swapCancel.test.ts`: vigila en el código (patrón de `metaLine.test.ts`) que el `onCancel` del panel en Inicio y Calendario cierra el selector y que el «Cancelar» de debajo no se duplica en Calendario.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0031] en los 5 docs con la causa raíz de cada defecto; la técnica corrige el párrafo del enlace profundo (ahora reconciliación en los dos sentidos) y el de B2 («Cancelar» cierra el selector); el manual aclara en «Cambiar receta» que «Cancelar» cierra el selector sin cambiar nada.

### Razones del cambio

- El enlace profundo es la forma de compartir una receta y de volver a ella desde Inicio: si la página ya estaba montada, la URL dejaba de mandar y el detalle mentía respecto a la dirección. La reconciliación en un solo efecto deja una única fuente de verdad por caso (navegación → URL; clic/filtro → estado) sin bucles.
- «Cancelar» que no cancela de verdad obligaba a un segundo clic («Cerrar») para salir del cambio: ahora un solo gesto sale del selector sin cambiar nada, como espera quien lo pulsa.

### Problemas resueltos

- Enlace profundo `?receta=` ignorado al navegar dentro de la SPA con la página ya montada (y la URL reescrita con la selección vieja).
- «Cancelar» en la vista previa que solo volvía a la lista de candidatas.

### Decisiones tecnicas tomadas

- La decisión de reconciliar es una función pura en `src/lib/recipeLinks.ts` (probada sin DOM) en lugar de lógica repartida en efectos: el efecto solo la aplica y actualiza el ref.
- No se toca el montaje inicial (ya funcionaba: el estado inicial se lee de la URL) ni el comportamiento con id desconocido o ausente (se abre la primera receta y la URL se corrige, como en la C-d).
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar ni el anillo (el «100% del objetivo» recortado por abajo sigue fuera, como estaba previsto).
- La vista móvil sigue sin verificarse (ventana fija en 1920 px); la comprobación visual en escritorio queda para después de la subida (enlace profundo al cargar/recargar y al navegar dentro de la SPA, «Cancelar» cerrando el selector).

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Verificación visual tras la subida (enlace profundo y «Cancelar»).
- El onboarding en instalación nueva, los esqueletos en Inicio y la descarga .csv siguen sin verificar visualmente (falta de contexto separado / ventana fija en 1920 px).

### Estado del proyecto

- Pieza [0031] lista en local, pendiente de subir con la aprobación de David. El plan no se mueve respecto a [0030] (Pasivo 2150,7 kcal, 206,03 €). Tests 221/221 en verde (207 + 14 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0031/medidas-0031.txt`.

---

## [0030] 2026-12-09 - feat: nivel B, flujo (onboarding, cambiar con vista previa, panel lateral de Recetas, tachado en Compras, esqueletos, modo cocina, exportar)

### Contexto previo

El nivel A quedó completo y verificado en vivo el 2026-12-09 ([0027] pulido, [0028] corrección del «·» y las píldoras, [0029] botón «Generar nuevo plan»; head de main `81a23c95`, 174 tests). David pidió seguir el 2026-12-09 a las 11:15 CET; el siguiente paso recomendado en la propuesta [0026] es el nivel B: el flujo de uso diario (B1–B7), sin tocar el generador, las recetas, los precios, los modos de vida ni los días libres. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `81a23c95` ([0029]).

### Cambios realizados

- Archivo: `src/lib/onboarding.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: `ONBOARDING_STORAGE_KEY = "alimentacion:onboarding-v1"`; `shouldShowOnboarding(storage)` (verdadero solo si no hay clave de onboarding «done»/«skipped» y no existe ninguna de las 5 claves de plan: `plan-input-v1`, `plan-start-v1`, `eat-out-v1`, `calendar-overrides-v1`, `cart-v1`); `markOnboardingSeen`; `buildOnboardingInput` (personas 1–8, presupuesto mínimo 80 €, 30 días, sin restricciones, preferencias `["mediterranea","rapido"]`).

- Archivo: `src/lib/swapPreview.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: `describeSwap(dayBefore, current, candidate, dayTargetCalories)` (día después = día antes − comida actual + candidata, por persona; deltas de kcal/macros/minutos/precio por ración; porcentajes del objetivo antes/después) y `formatDelta` (con signo).

- Archivo: `src/lib/checkedItems.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: `CHECKED_STORAGE_KEY = "alimentacion:checked-v1"`; `isChecked` / `toggleChecked` / `checkedCount` / `resetChecked` / `sanitizeChecked` (mapa `foodId -> true`, solo se guardan los marcados).

- Archivo: `src/lib/shoppingExport.ts` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: `buildShoppingText` (lista mensual con grupos, cantidades y precios, total, cabecera con fechas, personas y días), `buildShoppingCsv` (separador `;`, coma decimal, entrecomillado de campos con `;`/comillas/salto), `shoppingExportFileName` (`lista-compra-AAAA-MM-DD.txt/.csv`), `downloadText` (mismo patrón que `downloadBackupText`).

- Archivo: `src/components/Onboarding.tsx` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: flujo de 3 pasos con chips 1–8 personas, 4 modos de vida con descripción, presupuesto; botones Atrás/Continuar/«Crear mi plan»/«Saltar»; `OnboardingGate`, puerta que solo monta el onboarding en instalación nueva.

- Archivo: `src/components/SwapPreview.tsx` (nuevo)
- Tipo de cambio: creacion
- Detalle tecnico: `SwapPreviewPanel` («El día pasaría de X a Y kcal (P% → Q% del objetivo)», lista de deltas, «Cambiar por esta» / «Cancelar»).

- Archivo: `src/app/PlannerProvider.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: `generatePlanFromInput(input)` en el contexto, extraída de `generatePlanFromState` (genera el plan, sincroniza `formState`, guarda `PLAN_INPUT_STORAGE_KEY`, limpia overrides solo si la configuración cambió por contenido; el anclaje no se mueve). `generatePlanFromState` ahora delega en ella; el plan inicial al importar el módulo no cambia.

- Archivo: `src/App.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: rutas envueltas en `<OnboardingGate>` dentro de `PlannerProvider` y fuera del router.

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: B2 (estado `previewCandidate`, clic en candidata abre la vista previa con `describeSwap` usando `dayPerPerson` y `dayTarget`; confirmar aplica `chooseRecipe`, cancelar vuelve a la lista; la vista previa se descarta al cerrar el panel o cambiar de día) y B5 (esqueleto de 150 ms al cambiar `selectedDay`, saltando el primer montaje, con `dayLoading` + `firstDayRef` + `setTimeout`).

- Archivo: `src/pages/CalendarPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: B2 (misma vista previa en el panel de cambio del detalle del día, con totales por persona derivados de `selectedDayData.totals` y `selectedDayTargetHousehold`) y B5 (esqueleto de 150 ms al cambiar `weekIndex`: 7 chips esqueleto en la tira y bloque esqueleto en el detalle).

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: B3 (layout `.recipes-layout` envolviendo lista + detalle; detalle con clase `recipe-detail`; `scrollIntoView` ahora solo si `matchMedia("(max-width: 900px)")`) y B6 (estados `cookMode`/`cookStep`, reseteo al cambiar de receta, botón «Modo cocina», vista de pasos uno a uno con contador, imagen del paso, texto grande, línea de minutos totales y kcal, botones Anterior/Siguiente/Salir).

- Archivo: `src/pages/ShoppingPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: B4 (estado `checked` en `CHECKED_STORAGE_KEY` con `checkedClean` saneado; casilla al inicio de cada fila de la semana visible con `cart-row--done`; recuento «X de Y comprados esta semana» y botón «Restablecer comprados») y B7 (botones «Exportar lista (.txt)» / «(.csv)» con `handleExport`, texto de ayuda «No es una copia de seguridad del plan» y aviso de descarga con `role="status"`).

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: sección [0030] al final (gana por cascada): `.onboarding` / `.onboarding__options` / `.onboarding__option` (+ `--active`); `.swap-preview` / `.swap-preview__diff`; `.recipes-layout` + `.recipe-detail` sticky en ≥901 px; `.cart-row__check` (22 px, `accent-color`) y atenuado de precio/detalles en `.cart-row--done`; `.skeleton` con shimmer y `prefers-reduced-motion` (+ `--thumb`, `--line`, `--block`, `--chip`, `.skeleton-stack`); `.cook-mode__counter` / `.cook-mode__media` / `.cook-mode__step` (1.4 rem).

- Archivo: `test/onboarding.test.ts`, `test/swapPreview.test.ts`, `test/checkedItems.test.ts`, `test/shoppingExport.test.ts`, `test/flowUi.test.ts` (nuevos)
- Tipo de cambio: creacion
- Detalle tecnico: 33 tests nuevos (10 + 6 + 5 + 6 + 6). `flowUi.test.ts` vigila marcado y CSS sin DOM (patrón de `metaLine.test.ts`): panel lateral en escritorio y apilado en móvil, casilla de comprado, esqueletos con `prefers-reduced-motion`, modo cocina, puerta de onboarding, exportar sin tocar la copia.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0030] en los 5 docs con cada cambio B1–B7, qué problema resuelve y qué se deja para después; la técnica añade la sección del nivel B; el README resume B1–B7 en un punto; el manual añade el onboarding en «Pasos de uso», la vista previa en «Cambiar receta», el panel lateral y el modo cocina en «Galería por pasos y vídeo», los esqueletos en «Lo que queda del día» y la sección nueva «Compras: marcar comprados y exportar la lista».

### Razones del cambio

- B1: la primera apertura de una instalación nueva mostraba directamente el plan por defecto (1 persona, Pasivo, 250 €) sin preguntar nada; el asistente de 3 pasos recoge lo esencial antes de generar y deja claro que se puede cambiar luego.
- B2: «Cambiar» sustituía la receta a ciegas: la vista previa enseña cuánto se mueve el día antes de confirmar, y coordinar con A4 (no se pierden los demás cambios) era la fricción que quedaba del cambio manual.
- B3: en escritorio el detalle quedaba debajo de las 68 tarjetas y había que bajar toda la página; el panel lateral lo deja al lado, sin tocar el móvil.
- B4: al comprar no había forma de marcar lo ya cogido sin tocar el carrito (que es otra cosa: cantidades para el total). El tachado es solo una marca visual con su propio estado.
- B5: al cambiar de día o de semana el contenido saltaba de golpe; el esqueleto breve suaviza la transición sin tocar los datos.
- B6: cocinar con la receta abierta obligaba a desplazarse entre pasos; el modo cocina enseña un paso a la vez en grande.
- B7: la lista de la compra no se podía sacar de la app salvo imprimiendo o con la copia de seguridad (que es el estado, no la lista); el exportar .txt/.csv es la forma gratuita de llevarla fuera.

### Problemas resueltos

- Primera apertura sin preguntar (B1), cambio de receta a ciegas (B2), detalle de Recetas debajo de 68 tarjetas en escritorio (B3), sin marca de «comprado» en Compras (B4), salto brusco al cambiar de día/semana (B5), cocinar con pasos pequeños y juntos (B6), lista de la compra sin exportar (B7).

### Decisiones tecnicas tomadas

- El onboarding no retrasa la generación inicial del plan (ocurre al importar el módulo, comportamiento existente); la puerta solo decide qué se enseña.
- El tachado no entra en el backup v1 (no se rompe el formato) y es global por producto entre semanas.
- La exportación es la lista mensual completa (no la semana visible) y no incluye tachado ni carrito.
- La temperatura en modo cocina viene del texto del paso (no hay campo estructurado de temperatura en el catálogo).
- El esqueleto B5 usa un retardo artificial de 150 ms (contrapartida documentada).
- El panel lateral usa breakpoint 900 px; no se ordenan las candidatas por cercanía en kcal ni se añade búsqueda en la lista de cambio (no exigido en el encargo de la [0030]).
- El anillo de [0027-A1] no se toca: el texto «100% del objetivo» pegado al borde inferior del círculo queda fuera de la [0030] como estaba previsto.
- La vista móvil sigue sin verificarse (ventana fija en 1920 px): el comportamiento móvil se deja como estaba (detalle bajo la lista, `scrollIntoView` solo en ≤900 px) y se documenta.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Dos claves nuevas de localStorage, documentadas: `alimentacion:onboarding-v1` (B1) y `alimentacion:checked-v1` (B4). Ninguna clave existente cambia de formato.

### Proximos pasos pendientes

- Subir la [0030] en un solo envío (una tarjeta) cuando David lo apruebe, verificar despliegue y archivos servidos (incluidos los chunks lazy: `SwapPreview`, `RecipesPage`, `ShoppingPage`, `CalendarPage`, `HomePage`), y hacer la comprobación visual en escritorio (onboarding en instalación nueva —probar en una ventana con localStorage vacío—, vista previa al cambiar, panel lateral, tachado, esqueletos, modo cocina, exportar).
- Después de validar la [0030], quedan pendientes los defectos antiguos sin corregir (miniaturas de paso de C-c idénticas y genéricas con microtexto ilegible; pictogramas de C-b mejorables; desayunos de 220–233 kcal en la biblioteca aunque el plan los sirve en ~150–200) y la vista móvil sin verificar.

### Estado del proyecto

- La [0030] está lista en local, probada y medida, sin subir. El plan no se mueve respecto a [0029].

---

## [0029] 2026-12-09 - fix: el botón «Generar nuevo plan» de «Configura tu plan» ya no se estira a lo alto de su celda

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la subida de la [0028] (head de main `d29235be`, 173 tests) confirmó el arreglo del «·» en las 4 rutas y las píldoras de preferencias a tamaño normal, pero dejó 1 defecto: el botón «Generar nuevo plan» seguía desproporcionado, un bloque verde muy alto que abarcaba la altura de las dos filas de campos. La [0028] le había puesto `justify-self: start` (`.form-grid > .btn`), que corrigió su ancho pero no su altura. David aprobó corregirlo como [0029] el 2026-12-09 a las 11:02 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `d29235be` ([0028]).

### Cambios realizados

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: la regla `.form-grid > .btn` gana `align-self: start` junto al `justify-self: start` de la [0028], con comentario [0029] con la causa raíz. El botón mide su contenido también en vertical (`min-height: 44px` de `.btn`) y se alinea arriba de su celda.

- Archivo: `test/configForm.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: 1 test nuevo: `.form-grid > .btn` con `align-self: start` y `.btn` con su `min-height: 44px`. Total del archivo: 5 tests.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0029] con la causa raíz, el diseño elegido y las medidas; la técnica añade la sección de la [0029] y anota en la de la [0028] que el `justify-self` solo corrigió el ancho; el README dice ahora que el botón mide su contenido en las dos direcciones; el manual corrige de paso la etiqueta del paso 8 («Generar plan» → «Generar nuevo plan», que es el texto real del botón).

### Razones del cambio

- `justify-self` solo fija el eje horizontal: en vertical el ítem de grid sigue con `align-self: stretch` (el valor por defecto), así que el botón se estiraba a lo alto de su fila, que la marca el ítem más alto de esa fila (el fieldset de preferencias, con leyenda, texto de ayuda y dos filas de píldoras). Por eso tras la [0028] el botón seguía viéndose como un bloque verde muy alto que abarcaba la altura de las dos filas de campos (comprobación visual de [0028] a 1920 px).

### Problemas resueltos

- El botón «Generar nuevo plan» desproporcionado en alto en «Configura tu plan».

### Decisiones tecnicas tomadas

- El arreglo es solo CSS (`align-self: start` en la misma regla que ya llevaba el `justify-self`): no se toca el marcado del formulario, ni el ancho del botón, ni su texto ni su comportamiento, ni las píldoras de preferencias (ya están bien) ni las líneas de metadatos (ya están bien).
- `align-self: start` (arriba de la celda) en vez de `center`: el botón queda alineado con la parte superior de su fila, como un botón de formulario normal, en vez de flotar centrado junto a campos altos.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subir la [0029] en un solo envío (una tarjeta) cuando David lo apruebe, verificar despliegue y archivos servidos (el CSS servido debe llevar `align-self: start` en `.form-grid > .btn`), y hacer la comprobación visual en escritorio (panel «Configura tu plan»: botón «Generar nuevo plan» a tamaño normal).
- Después de validar la [0029], el nivel B (flujo) sigue pendiente.

### Estado del proyecto

- La [0029] está lista en local, probada y medida, sin subir. El plan no se mueve respecto a [0028].

---

## [0028] 2026-12-09 - fix: el «·» ya no encabeza la segunda línea en los heroes y las tarjetas de Recetas; las píldoras de preferencias de «Configura tu plan» vuelven a tamaño normal

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la subida de la [0027] (head de main `75ef17c8`, 168 tests) confirmó casi todo el nivel A, pero dejó 2 defectos: (1) el «·» seguía encabezando la segunda línea en el hero de Inicio («· Mediterránea · Rápido»), en las tarjetas de Recetas («· 0,42 € por porción») y en el hero de Calendario («· Hoy es el día 1»); (2) en el panel «Configura tu plan» las 4 píldoras de preferencias se veían enormes, solapadas y con las etiquetas cortadas («Rá…», «Veg…»), con el botón «Generar nuevo plan» desproporcionado. David aprobó corregirlos como [0028] el 2026-12-09 a las 10:48 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `75ef17c8` ([0027]).

### Cambios realizados

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: Defecto 1: se quitan las dos reglas `::before` con `content: "·\00A0"` (`.meta-line > * + *::before` y `.hero-kicker > * + *::before`) y se actualizan sus comentarios. La separación de las líneas de metadatos la hace solo el `gap` (10 px en `.meta-line`, 6 px en `.hero-kicker`), como ya hacían las filas de Inicio. Defecto 2: la regla de tamaño de los campos del formulario excluye casillas y radios (`.form-group input:not([type="checkbox"]):not([type="radio"])`, igual en `.field input`); y `.form-grid > .btn { justify-self: start; }` para que el botón «Generar nuevo plan» mida su contenido en vez de estirarse a toda su celda de rejilla.

- Archivo: `test/metaLine.test.ts`
- Tipo de cambio: edicion
- Detalle tecnico: el test que exigía el `::before` con «·» ahora exige lo contrario (que no exista en `.meta-line` ni en `.hero-kicker`) y se añade un test que prohíbe cualquier `::before` con «·» en el CSS. Total del archivo: 4 tests.

- Archivo: `test/configForm.test.ts` (nuevo)
- Tipo de cambio: alta
- Detalle tecnico: 4 tests nuevos: la regla de tamaño del formulario excluye casillas y radios; `.form-grid > .btn` con `justify-self: start`; preferencias y restricciones comparten la misma píldora (`.chip`); `.chip` no fija ancho ni recorta el texto.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: entrada [0028] con las dos causas raíz, el diseño elegido y las medidas; la técnica corrige el párrafo A8 y añade la sección de la [0028]; el README dice ahora que las líneas de metadatos se separan solo con el espacio del CSS, sin glifo «·».

### Razones del cambio

- Defecto 1: el separador `::before` con «·» de la A8 viajaba pegado al dato siguiente, así que al partir la línea el «·» encabezaba la segunda. La A8 lo puso «solo entre elementos» creyendo que eso bastaba, pero en CSS no hay forma de que un separador pegado a un dato desaparezca justo cuando ese dato abre una línea nueva: la única separación que no cuelga es el `gap`.
- Defecto 2: la regla `.form-group input` (width 100%, min-height 44 px, padding) alcanzaba a los checkbox dentro de las etiquetas `.chip` del fieldset de preferencias (el fieldset lleva clase `form-group`) y la casilla se hinchaba hasta hacer la píldora enorme. Las píldoras de restricciones no lo sufrían porque están en la `.toolbar`, fuera de cualquier `.form-group`. El botón se estiraba porque es hijo directo de la rejilla `.form-grid`.

### Problemas resueltos

- El «·» encabezando la segunda línea en los heroes de Inicio y Calendario y en las tarjetas de Recetas.
- Las píldoras de preferencias enormes, solapadas y con etiquetas cortadas en «Configura tu plan», y el botón «Generar nuevo plan» desproporcionado.

### Decisiones tecnicas tomadas

- Las líneas de metadatos pierden el glifo «·» entre datos y quedan separadas solo por el espacio del gap. Es un cambio visible (las líneas ya no llevan «·» entre datos), aceptado como contrapartida de que ninguna línea pueda empezar ni terminar con un separador suelto; es el mismo patrón que ya usan las filas de Inicio y que David ya vio en vivo.
- El arreglo es solo CSS: no se toca el marcado de las páginas (los spans de `.meta-line` y `.hero-kicker` siguen igual) ni el formulario (el fieldset y las etiquetas `.chip` siguen igual).
- El «·» que queda en el código es solo prosa de avisos, etiquetas de `<option>` y el `groupLabel` de Compras (que se calcula pero no se renderiza): se revisaron y se dejan como están.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subir la [0028] en un solo envío (una tarjeta) cuando David lo apruebe, verificar despliegue y archivos servidos, y hacer la comprobación visual en escritorio (heroes, tarjetas de Recetas, panel «Configura tu plan»).
- Después de validar la [0028], el nivel B (flujo) sigue pendiente.

### Estado del proyecto

- La [0028] está lista en local, probada y medida, sin subir. El plan no se mueve respecto a [0027].

---

## [0027] 2026-12-09 - feat: nivel A, pulido de intuición y profesionalidad (anillo con lo que queda, «qué toca ahora», tira por semanas, confirmación al regenerar, preferencias, cobertura con contenido, «·» definitivo, huecos de escritorio, pie y accesibilidad)

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, nivel A) propone el pulido tras completar el nivel C en vivo (C-a fechas reales, C-b ilustraciones, C-c galería por pasos, C-d filas compactas, C-e copia de seguridad; head de main `0d926cff`, 130 tests). David pidió el 2026-12-09 a las 10:16 CET «Continua» tras completar el nivel C; el nivel A es el siguiente paso recomendado en la propuesta y el nivel B queda para después de validar A. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `0d926cff` ([0026-C-e]).

### Cambios realizados

- Archivo: `src/lib/remaining.ts` (nuevo)
- Tipo de cambio: alta
- Detalle tecnico: A1. `remainingOf(actual, target)` → `{ actual, target, remaining, percentage, over }` con el restante redondeado a entero; `dayRemaining` para kcal y los 3 macros. Solo presentación: ningún cálculo del plan cambia.

- Archivo: `src/lib/nextMeal.ts` (nuevo)
- Tipo de cambio: alta
- Detalle tecnico: A2. `MEAL_WINDOWS` (desayuno 7:00–10:30, comida 13:00–16:00, merienda 17:00–19:30, cena 20:00–23:00) y `currentOrNextMeal(now)` → primera ventana que aún no ha terminado, o `null` después de la cena. Marca de «hecha»: `DoneMealsMap` (fecha ISO → huecos hechos), clave `alimentacion:meals-done-v1`, con `toggleDoneMeal`/`isMealDone` puros. No cambia el plan.

- Archivo: `src/lib/regenerate.ts` (nuevo)
- Tipo de cambio: alta
- Detalle tecnico: A4. `describeRegenerateLoss(nextInput, currentInput, overrides, eatOuts)` → `{ inputChanged, lostOverrides, lostEatOuts, lostEatOutDays, willLoseAnything }` y `regenerateConfirmMessage(loss)`. Si el formulario no cambió, no se pierde nada; si cambió, se pierden los cambios manuales; si el plan nuevo tiene menos días, se pierden los días libres que caen fuera.

- Archivo: `src/lib/coverage.ts` (nuevo)
- Tipo de cambio: alta
- Detalle tecnico: A7. `watchNutrients(progress, 3)` → los 3 más bajos entre fibra y micronutrientes (excluye kcal/proteína/hidratos/grasas, ya visibles en el anillo), ordenados de menor a mayor, con etiqueta y unidad.

- Archivo: `src/app/PlannerProvider.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A4/A5. `preferenceLabels` (Mediterránea / Alto en proteína / Rápido / Vegetal) junto a `preferenceOptions`; `regeneratePreview()` en el contexto (mismo `nextInput` que construiría `generatePlan`, sin generar nada). El generador no se toca.

- Archivo: `src/pages/HomePage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A1 (anillo con lo que queda en grande y lo consumido en pequeño; macros con «Te quedan X g» primero), A2 (aviso «Ahora toca», fila `.day-row--next`, botón «Marcar como hecha» por fila, distintivo «Hecha»), A3 (tira por semanas con botón fijo «Hoy»; día elegido persistente en `alimentacion:home-day-v1`, semana visible derivada del día), A4 (`handleGeneratePlan` con confirmación en hero y formulario), A5 (fieldset de preferencias en el formulario, botón «Configurar plan» en el hero, preferencias visibles en la línea de metadatos del hero), A7 (3 nutrientes a vigilar visibles + explicación llana), A8 (todas las líneas de metadatos a `.meta-line`), A11 (región en vivo corta y oculta para el cambio de día; se quita el `aria-live` de la sección del plan).

- Archivo: `src/pages/CalendarPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A11 (días de la tira como `<button type="button">` reales, sin `role="button"` ni `onKeyDown` a mano), A8 (metadatos del hero, estadísticas de semana, detalle del día, tarjetas y lista de «Cambiar receta» a `.meta-line`; también la versión para imprimir), A6 (aviso de reequilibrio con tono neutro).

- Archivo: `src/pages/ShoppingPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A8 (hero, pastillas de semana, título de la lista semanal, grupos, detalle de gramos/envases, resumen de presupuesto y versión para imprimir a `.meta-line`), A11 (el valor del stepper lleva `aria-live="polite"`).

- Archivo: `src/pages/RecipesPage.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A8 (hero, metadatos de la tarjeta y cantidades de ingredientes a `.meta-line`).

- Archivo: `src/components/MainLayout.tsx`
- Tipo de cambio: edicion
- Detalle tecnico: A10. El pie enseña las fechas del plan («Plan del … al … · N días») y un enlace «Cambiar la configuración del plan» a Inicio. La sección de copia de seguridad no se toca.

- Archivo: `src/lib/media.ts`
- Tipo de cambio: edicion
- Detalle tecnico: A6. Subtítulos sin jerga ni textos falsos: Calendario («Reorganiza tus comidas con arrastrar y soltar» → «Tu semana, día a día, con el detalle de cada comida») y Compras («Carrito, secciones y checkout del plan mensual» → «Tu lista por tienda y sección, con el carrito para marcar lo comprado»).

- Archivo: `src/styles.css`
- Tipo de cambio: edicion
- Detalle tecnico: A8 (`.meta-line` con separador `::before` solo entre elementos y `.meta-line--inline`; `.meta-item` eliminado; la pastilla del hero envuelve con el mismo separador; `.cart-row__detail.meta-line` en flex), A11 (`.visually-hidden`; `button.day-strip__day { font: inherit; cursor: pointer; }`), A3 (`.day-strip-weeks`), A2 (`.day-row--next`, `.day-row--done`), A9 (detalle del Calendario 2×2 fijo en escritorio ≥641 px; detalles de Compras en línea en escritorio), A5 (fieldset del formulario sin borde). Fragmento [0027] al final del archivo, como siempre.

- Archivo: `test/remaining.test.ts`, `test/nextMeal.test.ts`, `test/regenerate.test.ts`, `test/coverage.test.ts`, `test/preferences.test.ts`, `test/metaLine.test.ts` (nuevos)
- Tipo de cambio: alta
- Detalle tecnico: 38 tests nuevos (6 + 11 + 7 + 4 + 7 + 3). Total 168 tests en verde (130 + 38).

- Archivos: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Tipo de cambio: edicion
- Detalle tecnico: cada cambio A1–A11 con qué problema resuelve y qué se deja para el nivel B.

### Razones del cambio

- Motivo funcional: la propuesta [0026] nivel A es el pulido recomendado tras el nivel C; David lo pidió continuar tras completarlo.
- Motivo tecnico: H1 (había que restar para saber si se puede comer algo), H3 (30 pastillas sin agrupar, selección que se pierde), H4 (botón trampa que borra cambios en silencio), H5/H6 (preferencias sin campo, configuración enterrada), H7 (cobertura vacía, texto con jerga), H11 («·» colgando), H12 (textos falsos), A1/A4/A5 (accesibilidad), G2 (sin pie ni descargo).

### Problemas resueltos

- El anillo enseñaba lo consumido en grande; ahora enseña lo que queda.
- No existía el concepto de siguiente comida ni de marca de «hecha».
- La tira de 30 días no agrupaba por semanas y la selección se perdía al navegar.
- «Generar nuevo plan» borraba los cambios manuales en silencio si el formulario había cambiado.
- Las preferencias no se podían cambiar en la interfaz aunque el generador las aceptara.
- La cobertura era una media con un texto técnico incomprensible.
- El «·» seguía encabezando la segunda línea de metadatos en varias vistas.
- El detalle del Calendario dejaba la 4.ª tarjeta huérfana en escritorio; las filas de Compras apilaban disponibilidad y alternativas a ancho completo.
- El pie no decía de qué plan se trataba ni enlazaba a la configuración.
- Los días del Calendario no eran botones reales; el cambio de día de Inicio no se anunciaba bien; el valor del stepper de Compras no se anunciaba.

### Decisiones tecnicas tomadas

- A1: el restante se redondea a entero en el modelo (la UI enseña cifras enteras; «7,85 kcal» sería una precisión falsa para un plan estimado).
- A2: ventanas horarias fijas (desayuno 7:00–10:30, comida 13:00–16:00, merienda 17:00–19:30, cena 20:00–23:00); la marca de «hecha» es por fecha ISO, no por número de día, para que no se arrastre si el plan se mueve.
- A3: elegir una semana selecciona su primer día (mismo comportamiento que el Calendario).
- A4: la confirmación vive en la UI (`window.confirm`, mismo patrón que el re-anclaje); la pérdida se calcula en puro y se prueba sin navegador. El «Reintentar» del estado vacío no pregunta (no hay plan que perder).
- A6: tono neutro en el aviso de reequilibrio y en el anillo por encima del objetivo (sin rojo ni culpa).
- A8: el separador lo pone el CSS (`::before` solo entre elementos); quedan «·» solo en las etiquetas de `<option>` (un option no admite marcado) y en la prosa de los avisos. El test de regresión es estático sobre el código (sin DOM en los tests).
- A9: el detalle de Recetas como columna lateral NO se hace en esta pieza: con 68 tarjetas y un detalle largo exigiría rediseñar el flujo de la página; es B4 (nivel B) y queda documentado, no forzado.
- A10: el pie usa las fechas del plan (del día 1 al último día), no una versión de la app: es lo que identifica el plan que se está viendo.
- A11: el cambio de día se anuncia con una región en vivo corta y oculta; se quita el `aria-live` de la sección del plan para no anunciar su contenido entero (4 filas con títulos, macros y botones).

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Subir [0027] a main cuando David apruebe (envíos agrupados propuestos: 5, ver CHANGELOG).
- Comprobación visual en escritorio (1920 px) tras la subida, como siempre; la vista móvil sigue sin verificar (ventana fija en 1920 px).
- Nivel B (flujo) después de validar A: onboarding, cambiar con vista previa, panel lateral de Recetas (B4, incluye el detalle como columna lateral que A9 deja fuera), tachado en Compras, esqueletos, modo cocina, exportar.

### Estado del proyecto

- Estado funcional: trabajo listo en local (`~/workspace/alimentacion-0027/`), sin subir a GitHub ni a Vercel. Tests 168/168 en verde y build OK. Medidas en `~/workspace/alimentacion-0027/medidas-0027.txt`: el plan no se mueve respecto a [0026-C-e] (Pasivo 2150,7 kcal, 206,03 €); BK día 1 intacto y restauración exacta; día 1 Pasivo: quedan −8 kcal, proteína +7 g, hidratos −41 g, grasas +8 g; nutrientes a vigilar: Vitamina D 39%, Calcio 73%, Vitamina E 75%.

---

## [0026-C-e] 2026-12-09 - feat: copia de seguridad (exportar/importar, versión gratuita) (nivel C, pieza C-e de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, pieza C-e y B8) propone cuentas y sincronización entre dispositivos. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main (HEAD `640951da`) y en vivo, la C-c (galería por pasos y vídeo) y la C-d (filas compactas) están listas en local pendientes de subir cuando David dé los permisos (dijo el 2026-12-09 a las 00:29 CET que va a dormir y que mañana dará permisos para subir todos seguidos), y esta es la quinta y última pieza, C-e. Base: main HEAD `640951da` ([0026-C-b], 100 tests) MÁS la C-c (105 tests) y la C-d (116 tests) aplicadas encima (verificadas por md5: los stage de C-c y C-d coinciden con `~/workspace/alimentacion-0026-c-d/work/`, que es la base fusionada). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 130/130 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 de galería/vídeo + 11 de filas + 14 nuevos de copia de seguridad), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-e/medidas-0026-c-e.txt` (entrada `medidas-ce.ts`, esbuild + node) y tests en `~/workspace/alimentacion-0026-c-e/work/test/backup.test.ts`.

### Cambios realizados

- Archivo: `src/lib/backup.ts`
- Lineas afectadas: archivo nuevo completo (~430 líneas, con comentarios [0026-C-e])
- Tipo de cambio: creacion
- Detalle tecnico: formato JSON con `app: "alimentacion-saludable-paiporta"`, `formatVersion: 1`, `exportedAt` (ISO con hora) y `data` con 7 campos (`input`, `startDate`, `eatOuts`, `overrides`, `cart`, `calendarWeek` 0..4, `shoppingWeek` 1..5). `buildBackup` sanea al construir; `serializeBackup` (JSON con 2 espacios); `backupFileName` (`alimentacion-copia-seguridad-AAAA-MM-DD.json`); `summarizeBackup` (personas, días, presupuesto, modo con `LIFESTYLE_MODES`, fecha larga con `formatLongDate`, días libres, cambios, carrito con productos y envases, avisos de descartes). `parseBackup` valida ENTERO antes de tocar nada (JSON, `app`, `formatVersion` exactamente 1 — una mayor se rechaza como «más nueva que la de esta app» —, `startDate` ISO válida con `isValidISODate`) y sanea lo demás: `sanitizeGeneratorInput` (personas 1..12, días solo 30 o 31 — los únicos del plan —, presupuesto 0..10000 con 2 decimales, restricciones booleanas, alergias recortadas/dedupicadas/máx. 20, preferencias filtradas a las 4 conocidas, modo de vida de la lista; lo inválido cae al valor de reserva), `sanitizeOverrides` (clave `día:tipoComida` con día 1..días y receta que existe en el catálogo), `sanitizeCart` (alimento que existe en `foodMap`, envases enteros > 0; los 0 se quitan sin contar), `sanitizeEatOuts` reutilizada; lo descartado se cuenta en `DroppedCounts`. `parseBackup` no toca ningún almacenamiento (hay test que lo comprueba). `writeBackupToStorage` escribe las 7 claves; `readStoredExtras` lee carrito y semanas del almacenamiento (tolerante: claves rotas o fuera de rango → valores por defecto). `downloadBackupText` (Blob + `URL.createObjectURL`), `copyBackupText` (`navigator.clipboard` con fallback a textarea + `execCommand("copy")`). Aviso de restauración en sessionStorage (`alimentacion:backup-restored-v1`, se lee y se borra, una sola vez). Las 7 claves de localStorage viven aquí como única fuente de verdad (`PLAN_INPUT_STORAGE_KEY` nueva, `PLAN_START_STORAGE_KEY` y `OVERRIDES_STORAGE_KEY` mudadas desde PlannerProvider). `DEFAULT_BACKUP_INPUT` es espejo de `initialInput` en PlannerProvider (1 persona, 30 días, 250 €, Pasivo, mediterránea/rápido, sin restricciones).

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: imports y constantes de claves (ahora importadas de `backup.ts` y reexportadas); `storedInput` nuevo (lectura al arrancar, saneada); `initialPlanResult` y `emptyPlan` usan `storedInput`; `formState` inicial es `storedInput`; `generatePlanFromState` guarda `nextInput` en `PLAN_INPUT_STORAGE_KEY` al generar.
- Tipo de cambio: edicion
- Detalle tecnico: configuración persistente [0026-C-e]. Hasta ahora el formulario siempre arrancaba con los valores por defecto y la configuración generada se perdía al recargar; desde esta pieza, «Generar nuevo plan» guarda su configuración y el arranque la reutiliza. Sin esta clave, restaurar una copia no sería exacta ni duradera (al recargar, el plan volvería a los valores por defecto). Cambio de comportamiento pequeño y documentado en README, manual y CHANGELOG. Las claves de anclaje y cambios se mueven a `backup.ts` sin cambiar su valor, así que los datos guardados sobreviven.

- Archivo: `src/components/BackupSection.tsx`
- Lineas afectadas: archivo nuevo completo (~190 líneas, con comentarios [0026-C-e])
- Tipo de cambio: creacion
- Detalle tecnico: sección del pie. Exportar: construye la copia con el estado actual (plan, anclaje, días libres y cambios del proveedor; carrito y semanas leídos del almacenamiento) y descarga el JSON o lo copia al portapapeles, con mensaje de estado (nombre del archivo, días libres y cambios incluidos). Importar: input de archivo `.json` oculto abierto por el botón «Importar copia…» (se resetea su valor para poder elegir el mismo archivo otra vez); al elegirlo se valida y, si vale, se muestra la vista previa con el resumen y la advertencia de sobrescritura y los botones «Restaurar esta copia» / «Cancelar»; solo al confirmar se escribe y se recarga la página (`window.location.reload()`). Si no vale, error claro con `role="alert"`. Aviso de restauración leído al montar (sessionStorage) con botón «Entendido». Mensajes con `aria-live="polite"`.

- Archivo: `src/components/MainLayout.tsx`
- Lineas afectadas: import de `BackupSection`; `<footer className="app-footer">` entre `<main>` y la navegación móvil, con la sección y una línea de descargo («Las kcal y los precios son estimaciones. Tus datos viven solo en este navegador: no hay cuentas ni sincronización.»).
- Tipo de cambio: edicion
- Detalle tecnico: el pie vive en el layout, así que la copia está en las 4 rutas. `MainLayout` ya está dentro de `PlannerProvider` (ver `App.tsx`), así que la sección puede usar `usePlanner`.

- Archivo: `src/styles.css`
- Lineas afectadas: bloque nuevo al final (`[0026-C-e] Pie de página y copia de seguridad`)
- Tipo de cambio: edicion
- Detalle tecnico: `.app-footer` (margin-top auto para quedar abajo en páginas cortas, dentro del flex de `.app-shell`), `.app-footer__note`, `.backup-section__actions` (flex con wrap), `.backup-section__summary` (lista del resumen), `.backup-section__file-input` (input oculto, 1×1 px); en móvil ≤640 px los botones ocupan todo el ancho. La tarjeta reutiliza `.section-card`, `.btn` y `.notice` (con `.notice--bad` y `.notice--warn`).

- Archivo: `test/backup.test.ts`
- Lineas afectadas: archivo nuevo completo (14 tests, con comentarios [0026-C-e])
- Tipo de cambio: creacion
- Detalle tecnico: ida y vuelta exacta; leer una copia sucia descarta y cuenta (2 días libres, 3 cambios, 2 productos); validar no escribe nada (el almacenamiento falso no cambia); 11 casos de rechazo (vacío, no JSON, no objeto, otra app, sin app, versión nueva/vieja, sin versión, sin data, fecha no ISO o imposible); saneado de configuración (recortes y valores por defecto; días solo 30/31), de cambios (día 31 sí, 32 no) y de carrito (2.9 → 2, 0 se quita, negativos y desconocidos se cuentan); resumen con y sin contenido (sin avisos inventados); escribir y releer las 7 claves; lectura de extras tolerante; aviso de restauración de una sola vez; nombre de archivo con fecha; copia vacía sin avisos. Nota: `buildBackup` ya sanea, así que lo que descarta `parseBackup` se prueba leyendo el JSON sucio directamente, no el que escribió `buildBackup` (eso pilló un test mal escrito en el primer intento).

- Archivos: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`
- Tipo de cambio: edicion
- Detalle tecnico: README (2 viñetas: copia de seguridad y configuración persistente); manual (sección «Copia de seguridad»: qué se guarda, descargar/copiar/importar, vista previa, rechazo, descartes, configuración que sobrevive a la recarga); técnica (sección «Copia de seguridad (exportar/importar) [0026-C-e]» con formato, validación, restauración, claves, decisión de no-cuentas y medidas); CHANGELOG (entrada [0026-C-e] con decisión, diseño y medidas).

### Razones del cambio

- Los datos del usuario viven solo en localStorage sin ninguna copia: si borra los datos del navegador, pierde plan, días libres, cambios manuales y carrito sin aviso ni forma de recuperarlos (hallazgos C5/G7 de la auditoría [0026]).
- Cuentas y sincronización con backend resolverían eso, pero exigen backend, costes y privacidad y rompen la regla permanente de cero costes; la copia de seguridad es la alternativa gratuita que la propuesta ya contemplaba (B8/C-e).

### Problemas resueltos

- No había ninguna forma de guardar ni de recuperar los datos del usuario fuera del navegador.
- La configuración del plan generado se perdía al recargar (el proveedor siempre arrancaba con los valores por defecto); ahora sobrevive, y sin ese cambio la restauración no sería exacta.

### Decisiones tecnicas tomadas

- Cuentas y sincronización con backend quedan FUERA (decisión cerrada en el encargo): solo exportar/importar, sin backend, sin cuentas, sin servicios externos, sin costes. El pie lo dice tal cual.
- Formato JSON versionado con validación atómica: un archivo inválido o de otra versión se rechaza entero, nunca se aplica a medias; lo que ya no existe se descarta y se cuenta, no se rechaza todo el archivo por un dato viejo.
- Restaurar = escribir las 7 claves + recargar: un solo camino de lectura para todas las vistas (incluidas las que guardan su estado en su propio componente), en vez de repartir setters por el árbol. La recarga pierde la posición de scroll; es aceptable para una acción poco frecuente y se documenta.
- La configuración del plan se guarda al generar (`alimentacion:plan-input-v1`): es un cambio de comportamiento deliberado (recargar ya no resetea la configuración), necesario para que la restauración sea duradera.
- Las 7 claves de localStorage viven en `src/lib/backup.ts` como única fuente de verdad; las dos que vivían en PlannerProvider se mudaron sin cambiar su valor.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subir la C-c, la C-d y esta C-e en ese orden cuando David dé los permisos (dijo que mañana dará permisos para subir todos seguidos). El `upload.py` de esta pieza (BASE `640951da`) debe rebasarse sobre la cabeza real de main tras la C-d antes de ejecutarlo (ver su cabecera): esta pieza toca `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md` y `docs/registro-continuidad.md`, que la C-c y la C-d también tocan, así que hay que comprobar que stage/ sigue aplicando limpio; los archivos de código (`backup.ts`, `PlannerProvider.tsx`, `MainLayout.tsx`, `BackupSection.tsx`, `styles.css`, `backup.test.ts`) no los toca ni la C-c ni la C-d.
- Comprobación visual tras la subida, en escritorio 1920 px: pie de página visible en las 4 rutas con la sección de copia, descargar el JSON y comprobar su contenido, importar una copia con vista previa y confirmar, rechazar un archivo inválido, y sin regresiones (filas de Inicio, galería, ilustraciones, fechas, día libre).
- La vista móvil (~886 px) sigue sin verificarse en este chat (ventana fija en 1920 px).

### Estado del proyecto

- Existe una primera version funcional del planificador nutricional, con fechas reales, ilustraciones de plato, galería por pasos, filas compactas en Inicio y copia de seguridad (exportar/importar) lista en local pendiente de subir.
- El sistema opera completamente con datos locales, sin cuentas ni backend.
- La base del producto queda lista para mantenimiento y evolucion posterior.

---

## [0026-C-d] 2026-12-09 - feat: filas compactas del día en Inicio (nivel C, pieza C-d de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, §2.1 «Diario por huecos de comida» y pieza C-d) propone compactar las 4 tarjetas grandes de Inicio en filas estilo MyFitnessPal. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main (HEAD `640951da`) y en vivo, la C-c (galería por pasos y vídeo) está lista en local pendiente de subir, y esta es la cuarta pieza, C-d. Base: main HEAD `640951da` ([0026-C-b], 100 tests) MÁS la C-c aplicada encima (105 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 116/116 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 de galería/vídeo + 11 nuevos de filas), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-d/medidas-0026-c-d.txt` (entrada `medidas-cd.ts`, esbuild + node) y tests en `~/workspace/alimentacion-0026-c-d/work/test/dayRows.test.ts`.

### Cambios realizados

- Archivo: `src/lib/dayRows.ts`
- Lineas afectadas: archivo nuevo completo (~90 líneas, con comentarios [0026-C-d])
- Tipo de cambio: creacion
- Detalle tecnico: `buildDayRows(día, { people, overrides, allowedByMeal })` devuelve una fila por hueco (desayuno, comida, merienda, cena) con `mealType`, `slotLabel`, `recipeId`, `title`, `servings` / `servingLabel` («1 ración» / «N raciones»), kcal y macros por persona (nutrientes del hogar / personas), `preparationMinutes` (`null` en comer fuera), `isEatOut`, `isSwapped`, `isVegetarian`, `isGlutenFree`, `art` (mismo data URI que la tarjeta), `canEatOut` (solo comida/cena), `swapCandidateIds` y `swapAvailable`. Se construye sobre el día efectivo (`applyOverridesToDays`), el mismo que usan el anillo y los totales. Ninguna cadena del modelo lleva el glifo «·».

- Archivo: `src/lib/recipeLinks.ts`
- Lineas afectadas: archivo nuevo completo (~30 líneas, con comentarios [0026-C-d])
- Tipo de cambio: creacion
- Detalle tecnico: `RECIPE_DETAIL_PARAM = "receta"`, `recipeDetailUrl(id)` → `/recetas?receta=<id>` (con `encodeURIComponent`) y `recipeDetailIdFromSearchParams(params, validIds)` → id válido o `null` (sin importar el catálogo: recibe los ids válidos).

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: imports (sale `foodMap`, `Fragment`, `isEatOutRecipe`, `getEatOutCardArt`/`getRecipeCardArt`; entran `buildDayRows`, `recipeDetailUrl`); `dayRows` con `useMemo` sobre el día efectivo; sección «Plan del día» completa (rejilla 2×2 de `.meal-card` → `<ul className="day-rows">`); subtítulo «Todas se cocinan en airfryer. Pulsa el nombre de una receta para ver su detalle.»
- Tipo de cambio: edicion
- Detalle tecnico: cada fila es `<li className="day-row">` con miniatura `<img className="day-row__thumb">` (decorativa, `alt=""`, `aria-hidden`, `loading="lazy"`), primera línea (etiqueta del hueco, título como `<Link>` al detalle con `aria-label="Ver el detalle de …"`, ración, kcal a la derecha), segunda línea de macros (o «Macros no estimados» en comer fuera), nota «Sin ingredientes del plan» en comer fuera, distintivos solo si aplican (el `<p>` no se renderiza si no hay ninguno) y acciones: «Cambiar» (mismo panel de candidatas que la tarjeta, con `aria-expanded`/`aria-controls`), «Volver a la original» si está cambiada, enlace «Comer fuera» al Calendario en comida/cena no libres, enlace «Cambiar o quitar en el calendario» en comer fuera. Los metadatos de cada candidata son dos spans con flex y gap, sin «·». El resto de la página no se toca (hero, anillo, resumen, tira de días, cobertura, configuración).

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: import de `useSearchParams` y de `recipeLinks`; `deepLinkedId` y `selectedRecipeId` inicial; `userPickedRef` inicial; efecto de sincronización de la URL
- Tipo de cambio: edicion
- Detalle tecnico: al montar se lee `?receta=` (id desconocido → primera receta, como antes); si viene por enlace, `userPickedRef` empieza a true y el efecto existente baja al detalle; un efecto nuevo escribe `?receta=<id>` con `replace: true` solo cuando difiere de la URL (sin bucle). La URL sigue a la receta elegida también al pulsar tarjetas o filtrar.

- Archivo: `src/styles.css`
- Lineas afectadas: bloque nuevo `[0026-C-d]` al final del archivo (clases `.day-row*`); bloque `@media (max-width: 640px)` al final del bloque
- Tipo de cambio: edicion
- Detalle tecnico: `.day-rows` (rejilla, gap 12 px), `.day-row` (flex, miniatura + contenido, borde, radio y sombra de tarjeta), `.day-row__thumb` (56×56, `object-fit: cover`), `.day-row__main` (rejilla, gap 4 px), `.day-row__line1` (flex wrap, gap 4px 10px; etiqueta en versales gris, título en negrita, ración gris nowrap, kcal `margin-left: auto` 800 nowrap), `.day-row__line2` (flex wrap, gap 4px 14px, gris, spans nowrap), `.day-row__badges`, `.day-row__swap-meta` (flex wrap, gap 4px 10px, spans nowrap) y el panel de cambio dentro de la fila. En móvil ≤640 px: miniatura 48 px, padding 10 px. `.meal-card` no se toca (el Calendario la sigue usando).

- Archivo: `test/dayRows.test.ts`
- Lineas afectadas: archivo nuevo completo (11 tests, 2 describes)
- Tipo de cambio: creacion
- Detalle tecnico: (a) 4 filas en orden desayuno/comida/merienda/cena con sus etiquetas; (b) cada fila con la misma receta, kcal, macros, minutos y raciones que la tarjeta y la misma miniatura; (c) la suma de las 4 filas es el total del día los 30 días (tolerancia 0,01 por el polvo de coma flotante al sumar divisiones: 2157.8500000000004 frente a 2157.85); (d) con 2 personas las cifras por persona son la mitad; (e) cambiar receta desde la fila (cambia, marca «Cambiada a mano», candidatas sin la actual y permitidas, resto de filas intactas); (f) comer fuera Burger King día 1 (1100 kcal, macros 0, sin minutos, resto intacto); (g) «1 ración» y plural, 68/68 recetas de 1 ración; (h) cadenas del modelo sin «·»; (i) miniaturas SVG en línea sin URLs externas; (j)(k) enlace profundo de ida y vuelta e id desconocido/vacío/ausente ignorado. El plan se genera una sola vez por archivo (base y con Burger King) para no multiplicar el coste de generación.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (ilustración de Inicio como miniatura de fila, validación 105 → 116 tests, punto [0026-C-d] nuevo), `CHANGELOG.md` (entrada [0026-C-d] con diseño, medidas y trade-offs), `docs/manual-usuario.md` (sección «El día en filas compactas»), `docs/tecnica.md` (sección «Filas compactas del día en Inicio», con el enlace profundo y la decisión sobre el «·»), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: las cifras [0026-C-b]/[0026-C-c] no cambian: sin días libres el plan es idéntico.

### Razones del cambio

- El diario por huecos es el patrón de la categoría (MyFitnessPal, Yazio, Lose It!): la vista principal se lee de un vistazo — qué toca, cuántas kcal, qué macros — sin bajar por 4 tarjetas grandes con foto 16/9 cada una. Es el cambio de layout mayor de la serie C y por eso va en pieza propia, tras A+B y tras fechas (C-a), fotos (C-b) y galería (C-c).
- La fila no pierde información: el modelo puro existe para poder probarlo (misma receta, mismas kcal, mismos macros, 30/30 días) en vez de fiarse del ojo. Lo único que sale de Inicio son los ingredientes (a un clic en el detalle) y la pastilla «Airfryer» repetida (una vez en el encabezado).
- Sin «·»: el defecto H11 llevaba tres correcciones ([0022] nowrap, [0023] separador por delante) y seguía pudiendo colgar. La solución en su causa es no usar un glifo separador donde la línea puede partir: flex con gap y datos nowrap. En las filas no hay nada que pueda colgar porque no hay separador.
- El enlace profundo `?receta=` existe porque «ver el detalle» desde Inicio no existía como acción: el detalle solo se alcanzaba buscando la receta entre las 68 tarjetas. La URL que sigue a la selección lo hace compartible y resistente a recargas.

### Problemas resueltos

- Inicio mostraba el día en 4 tarjetas grandes 2×2 que ocupaban toda la pantalla para 4 datos por comida. Ahora son 4 filas compactas con miniatura, título, ración, kcal y macros.
- El «·» de los metadatos ya no puede quedar colgando ni encabezando línea en las filas de Inicio (ni en el panel «Cambiar»): no hay glifo «·» entre datos. Las demás vistas conservan su `.meta-item` preexistente; el Calendario no se toca.
- El detalle de una receta no era alcanzable desde Inicio: ahora el título de cada fila enlaza a `/recetas?receta=<id>` y Recetas baja al detalle al entrar por enlace.

### Decisiones tecnicas tomadas

- **Miniatura de 56 px, mismo arte de [0026-C-b]**: reutilizar el data URI evita bytes nuevos, URLs externas y trabajo de diseño; a 56 px el pictograma se sigue entendiendo. En móvil baja a 48 px.
- **Sin ingredientes en la fila**: la fila compacta no admite una tercera línea de ingredientes sin dejar de ser compacta. Se documenta en el manual («Lo que no se ve en la fila») para no sorprender.
- **Sin pastilla «Airfryer» por fila**: repetir 4 veces un dato igual en las 68 recetas es ruido; va una vez en el encabezado de la sección. En Calendario y Recetas sigue por tarjeta.
- **«Comer fuera» sigue marcándose en el Calendario**: es B3 (nivel B), no esta pieza. El enlace desde la fila es el mismo destino que ya tenía la tarjeta de comer fuera; el flujo y el reequilibrio no cambian.
- **«Qué toca ahora» no se añade**: es A2 del nivel A, fuera de esta pieza a propósito.
- **No se toca nada más**: generador, catálogo, precios, modos de vida, días libres con fechas reales ([0026-C-a]), ilustraciones ([0026-C-b]), galería y vídeo ([0026-C-c]), presets y suelo 1500 quedan como están. El Calendario conserva sus tarjetas `.meal-card` intactas.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: 4 filas con miniatura, título, ración y kcal; macros en segunda línea; cambiar receta y comer fuera desde las filas; detalle alcanzable con `?receta=`; sin «·» suelto; sin desbordamiento ni texto cortado; y sin regresiones (plan, fechas reales [0026-C-a], ilustraciones [0026-C-b], galería [0026-C-c], día libre con reequilibrio). La hace el agente principal tras la aprobación de subida de David. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px). La comprobación visual en este subagente no fue posible (sin navegador en vivo).
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.
- Siguiente pieza del nivel C: C-e (cuentas/sincronización, no recomendada: rompe cero costes). Trabajo futuro aparte: si David echa en falta la pastilla «Airfryer» por fila o los ingredientes en la fila, ambas son una línea cada una; y el `.meta-item` con «·» de Calendario/Recetas sigue pendiente de la misma corrección en su causa (A8).

### Estado del proyecto

- La [0026-C-d] está preparada en local (`~/workspace/alimentacion-0026-c-d/work/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 116/116 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 de galería/vídeo + 11 nuevos de filas), `npm run build` OK. Medidas: sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos); escenario visual [0025] (Burger King día 1) intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131, al quitarlo base exacto; filas 120 (4/día × 30 días) con misma receta, kcal y macros que las entradas del día 30/30 días; «Cambiar» disponible en las 4 filas 30/30 días; miniaturas 68/68 SVG en línea sin URLs externas; enlace profundo de ida y vuelta OK.
- Base de esta pieza: main HEAD `640951da` ([0026-C-b]) MÁS la C-c aplicada encima (la C-c aún no está en main: su `stage/` está en `~/workspace/alimentacion-0026-c-c/stage/` y su `upload.py` debe ejecutarse antes que el de esta pieza; el `upload.py` de la C-d lleva `BASE=640951da` pero debe rebasarse sobre la cabeza real de main — tras la C-c — antes de ejecutar).

---

## [0026-C-c] 2026-12-09 - feat: galería por pasos y vídeo en el detalle de receta (nivel C, pieza C-c de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo H10 y §2.3 punto 3) encontró que el catálogo ya construía `recipe.gallery` (un SVG por paso) y `recipe.video` (con `youtubeVideoId`) y ninguna página los renderizaba. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main (HEAD `640951da`) y en vivo, y esta es la tercera pieza, C-c. Base: main HEAD `640951da` ([0026-C-b], 100 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 105/105 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 nuevos de galería/vídeo), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-c/medidas-0026-c-c.txt` (entrada `medidas-cc.ts`, esbuild + node) y tests en `~/workspace/alimentacion-0026-c-c/work-main/test/recipeMedia.test.ts`.

### Cambios realizados

- Archivo: `src/lib/recipeMedia.ts`
- Lineas afectadas: archivo nuevo completo (~50 líneas, con comentarios [0026-C-c])
- Tipo de cambio: creacion
- Detalle tecnico: `VERIFIED_VIDEO_IDS` (vacío a propósito, ver Razones), `getVerifiedVideoId(recipe, allowlist = VERIFIED_VIDEO_IDS)` (devuelve el ID solo si tiene formato válido de 11 caracteres y está en la lista; la lista como parámetro existe para probar el camino positivo con una lista ficticia sin tocar la real) y `youtubePrivacyEmbedUrl(videoId)` (`https://www.youtube-nocookie.com/embed/<id>?rel=0`: privacidad mejorada, sin autoplay).

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `recipeVideoIds` (se elimina la única entrada)
- Tipo de cambio: edicion
- Detalle tecnico: se elimina `"snack-yogurt": "o3SxDMZTuKs"`; la lista queda vacía con el comentario de la verificación (yt-dlp, 2026-12-09, vídeo privado). El resto del catálogo no se toca: `buildGallery` y `buildVideoConfig` siguen igual.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: import de `recipeMedia`; estado `videoOpen` y refs `detailRef` / `userPickedRef`; efecto de desplazamiento al detalle; `verifiedVideoId`; miniatura de galería en cada paso de Preparación; bloque de vídeo condicional
- Tipo de cambio: edicion
- Detalle tecnico: cada `<li>` de Preparación es ahora `<li className="recipe-step">` con su `<img className="recipe-step__media">` de `selectedRecipe.gallery[index]` (alt del catálogo, `loading="lazy"`, `decoding="async"`); si un paso no tuviera imagen (receta de más de 6 pasos, hoy ninguna), sale solo el texto. El bloque de vídeo solo se renderiza si `verifiedVideoId` existe (hoy nunca): portada con `video.fallbackImage` y botón «Ver vídeo» que pone `videoOpen` a true y carga el `<iframe>` (youtube-nocookie, `allowFullScreen`, `loading="lazy"`, sin autoplay); al cambiar de receta `videoOpen` vuelve a false. El detalle lleva `id="recipe-detail"` y ref; al pulsar una tarjeta se marca `userPickedRef` y un efecto hace `scrollIntoView({ behavior: "smooth", block: "start" })` solo en ese caso (al entrar o filtrar no se desplaza nada).

- Archivo: `src/styles.css`
- Lineas afectadas: reglas nuevas `.recipe-steps` / `.recipe-step` / `.recipe-step__media` tras `.recipe-detail__media img`; reglas nuevas `.recipe-video__player` / `.recipe-video__cover`; bloque `@media (max-width: 640px)` al final del archivo
- Tipo de cambio: edicion
- Detalle tecnico: pasos en rejilla con separación de 16 px; cada paso en fila con miniatura fija de 112×63 (`flex: 0 0 112px`, `aspect-ratio: 16 / 9`, `border-radius: var(--radius-sm)`); en móvil ≤640 px la miniatura va encima del texto a ancho completo (máx. 320 px). El reproductor es 16/9 a ancho completo; la portada es un botón con la etiqueta «Ver vídeo» centrada (fondo negro semitransparente, pastilla redondeada).

- Archivo: `test/recipeMedia.test.ts`
- Lineas afectadas: archivo nuevo completo (5 tests, 2 describes)
- Tipo de cambio: creacion
- Detalle tecnico: (a) 68 recetas con galería de una imagen por paso (máx. 6), data URI SVG, alt con el número de paso y sin URLs externas; (b) pasos sin imagen solo si la receta pasa de 6 pasos; (c) 0 vídeos verificados, ningún `youtubeVideoId` en el catálogo (incluido el ID privado eliminado) y `VERIFIED_VIDEO_IDS` vacío; (d) `getVerifiedVideoId` con lista ficticia, ID de otra receta y formatos inválidos; (e) URL de incrustación youtube-nocookie sin autoplay.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (validación 100 → 105 tests, punto [0026-C-c] nuevo, corrección de la línea «validación cliente de disponibilidad de video YouTube», que describía algo que la app no hacía), `CHANGELOG.md` (entrada [0026-C-c] con decisión, diseño, medidas y trade-offs), `docs/manual-usuario.md` (sección «Galería por pasos y vídeo»), `docs/tecnica.md` (sección «Galería por pasos y vídeo en el detalle», con el método de verificación del ID), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: las cifras [0026-C-b] no cambian: sin días libres el plan es idéntico.

### Razones del cambio

- La galería por pasos ya existía en el catálogo y no se veía en ningún sitio: cada paso tenía su imagen construida y guardada en memoria sin que ninguna página la pidiera. Renderizarla en el detalle es aprovechar trabajo ya hecho, sin tocar el generador ni las recetas.
- El vídeo solo si está verificado: el único ID del catálogo era un vídeo privado. Incrustarlo habría dejado un reproductor que no reproduce nada (o un error de YouTube) en la receta de garbanzos, justo la más repetida del catálogo. Se verificó antes de decidir (oEmbed 403, noembed 403, miniatura bloqueada, búsqueda web sin resultados y yt-dlp con dos clientes dando «Private video», con un vídeo público de control que sí resolvió). La lista de verificados vacía es la decisión documentada, no un olvido: cuando se verifique un vídeo público y adecuado, el código para mostrarlo ya existe.
- El detalle alcanzable: en la comprobación visual de la C-b se vio que al pulsar una tarjeta la vista no bajaba al detalle. Como esta pieza toca el detalle, se arregla aquí con un desplazamiento suave solo al elegir (no al entrar ni al filtrar, para no robar el control al usuario). El panel lateral queda para B4.
- Vídeo perezoso (click-to-load, youtube-nocookie, sin autoplay): la app no debe pedir nada a YouTube hasta que el usuario quiera ver el vídeo, ni dejar cookies de seguimiento antes de reproducir. Es el patrón de privacidad mínimo para contenido externo.

### Problemas resueltos

- La galería por pasos y el vídeo del catálogo no se renderizaban en ninguna vista (hallazgo H10 / §2.3 punto 3 de la auditoría [0026]). Ahora la galería se ve en el detalle de cada receta (68/68) y el vídeo tiene su puerta de verificación (0 verificados hoy, sin reproductores rotos).
- El detalle de Recetas no era alcanzable al pulsar una tarjeta: la vista se quedaba arriba, tras las 68 tarjetas. Ahora se desplaza hasta el detalle al elegir.
- El `youtubeVideoId` privado del catálogo era una trampa: cualquier código futuro que lo leyera directamente habría incrustado un vídeo que no se puede ver. Ya no existe en el catálogo y la única puerta (`getVerifiedVideoId`) exige lista de verificados.

### Decisiones tecnicas tomadas

- **No hay vídeo en ninguna receta**: contrapartida honesta de no incrustar un vídeo privado. Se documenta tal cual en el manual («de momento ninguna receta tiene vídeo») para no prometer lo que no hay.
- **La galería no son fotos ni ilustraciones nuevas**: reutiliza los SVG del catálogo (título + texto del paso sobre degradado). Como miniatura de 112 px el texto no se lee, pero el texto del paso está justo al lado; la imagen es apoyo visual, no información.
- **Sin cambio de peso en el bundle de datos**: la galería ya se generaba al importar el catálogo (272 data URIs, 526,0 KiB en memoria); esta pieza solo la renderiza, y en el DOM solo están las ≤6 del detalle abierto (~12 KB).
- **No se toca nada más**: generador, recetas, precios, modos de vida, días libres con fechas reales ([0026-C-a]), ilustraciones ([0026-C-b]), presets y suelo 1500 quedan como están.

### Dependencias anadidas o eliminadas

- ninguna. (yt-dlp solo se usó en local para verificar el ID, descargado como binario en /tmp; no es dependencia del proyecto.)

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: miniatura en cada paso del detalle de Recetas, detalle alcanzable al pulsar una tarjeta (la vista baja hasta él), sin vídeo roto ni botón de vídeo, sin desbordamiento ni texto cortado, y sin regresiones (plan, fechas reales [0026-C-a], ilustraciones [0026-C-b], día libre con reequilibrio). La hace el agente principal tras la aprobación de subida de David. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.
- Siguientes piezas del nivel C, una a una: C-d (filas compactas en Inicio), C-e (cuentas/sincronización, no recomendada: rompe cero costes). Trabajo futuro aparte: verificar un vídeo público y adecuado para alguna receta (añadir su ID al catálogo Y a `VERIFIED_VIDEO_IDS`, y actualizar el test que espera 0 verificados); curar fotos CC para las candidatas (`dinner-tortilla-patata`, `dinner-omelette`, `breakfast-tortilla`, `snack-hummus-verdura`, `dinner-sardinas`) con licencia y atribución por foto, servidas en `public/`.

### Estado del proyecto

- La [0026-C-c] está preparada en local (`~/workspace/alimentacion-0026-c-c/work-main/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 105/105 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 de galería/vídeo), `npm run build` OK. Medidas: sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos); escenario visual [0025] (Burger King día 1) intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131, al quitarlo base exacto; galería 68/68, 272 pasos, 272 imágenes, 0 pasos sin imagen, 0 URLs externas, 1950–2004 B por imagen (media 1980 B), 526,0 KiB las 272 juntas en el catálogo; vídeos verificados 0/68.

---

## [0026-C-b] 2026-12-08 - feat: ilustraciones de plato por receta (nivel C, pieza C-b de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo H10 y §2.3) encontró que ninguna tarjeta mostraba imagen de plato: `src/lib/media.ts` (`getRecipeIllustration`) y `src/data/catalog.ts` (`buildRecipeCardSvg`, `gallery`, `video`) ya generaban ilustraciones SVG por receta, pero ninguna página las renderizaba. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); la C-a (fechas reales) ya está en main (HEAD `78e44ee4`) y en vivo, y esta es la segunda pieza, C-b. Base: main HEAD `78e44ee4` ([0026-C-a], 95 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 100/100 en verde (76 del generador + 19 de fechas + 5 nuevos de ilustraciones), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-b/medidas-0026-c-b.txt` (entrada `medidas-cb.ts`, esbuild + node) y tests en `~/workspace/alimentacion-0026-c-b/work/test/recipeArt.test.ts`.

### Cambios realizados

- Archivo: `src/lib/recipeArt.ts`
- Lineas afectadas: archivo nuevo completo (~230 líneas, con comentarios [0026-C-b])
- Tipo de cambio: creacion
- Detalle tecnico: `getRecipeCardArt(recipe)` y `getEatOutCardArt(mealType)` devuelven un data URI `data:image/svg+xml` (16/9, viewBox 800×450): plato blanco (círculo r=148 con aro r=132 y sombra) sobre el degradado del color del hueco (paleta `PALETTE`, misma que `buildRecipeCardSvg` en `catalog.ts`), pictograma del ingrediente principal dentro del plato y tenedor y cuchillo decorativos a los lados. `getRecipeArtPictogram` / `recipePictogramForFood` eligen el pictograma por el primer ingrediente (`recipe.ingredients[0].foodId`): 17 pictogramas (`PICTOGRAMS`) para los 18 ingredientes principales reales (pollo comparte pavo, pescado comparte salmón), más `generico` (ensalada) como fallback. `EAT_OUT_MARKUP` es una bolsa de comida para llevar. Caché en módulo por `recipe.id` / `eat-out:<hueco>`. Sin texto dentro de la imagen, sin emoji, sin URLs externas, sin `Date` ni `Math.random`: pura y determinista.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: import de `recipeArt` y `<div className="meal-card__media">` con `<img>` como primer hijo de cada `meal-card`
- Tipo de cambio: edicion
- Detalle tecnico: la imagen es `isEatOut ? getEatOutCardArt(meal.mealType) : getRecipeCardArt(meal.recipe)`, con `alt=""`, `aria-hidden="true"`, `loading="lazy"` y `decoding="async"`. Decorativa: el título está justo debajo, así que ponerlo como alt lo repetiría en el lector de pantalla. La lista de candidatas para cambiar receta (botones `.recipe-card` sin `__body`) sigue siendo solo texto a propósito (ver Decisiones).

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: import de `recipeArt` y `<div className="meal-card__media">` con `<img>` como primer hijo de cada `meal-card` del detalle del día
- Tipo de cambio: edicion
- Detalle tecnico: igual que en Inicio (comer fuera con bolsa para llevar, resto con su plato). La lista de candidatas para cambiar receta (botones `.btn`) sigue siendo solo texto, como en Inicio. La versión para imprimir no lleva imágenes (solo listas de texto): no se toca.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: import de `recipeArt`; `<span className="recipe-card__media">` con `<img>` como primer hijo de cada tarjeta de la biblioteca; `<div className="recipe-detail__media">` con `<img>` presidiendo el detalle de la receta elegida
- Tipo de cambio: edicion
- Detalle tecnico: el `<span>` es hijo flex de `.recipe-card` (display flex en columna), así que el `width: 100%` de `.recipe-card__media` aplica aunque sea un span (un `<div>` dentro de un `<button>` no sería HTML válido). La imagen del detalle no lleva `loading="lazy"` (el usuario acaba de pedir verla); las de las tarjetas sí. Se sustituye el comentario «Tarjeta sin media» por el de la ilustración.

- Archivo: `src/styles.css`
- Lineas afectadas: regla nueva `.recipe-detail__media` (y su `img`) tras `.meal-card__media img, .recipe-card__media img`
- Tipo de cambio: edicion
- Detalle tecnico: `margin-bottom: 16px`; la imagen, 100 % de ancho, 16/9, `object-fit: cover`, `display: block`, con `border-radius: var(--radius-md)`. Las reglas de `.meal-card__media` / `.recipe-card__media` ya existían desde [0011] y no se tocan (la zona no existe si no hay `<img>` dentro, así que nunca queda un rectángulo gris vacío).

- Archivo: `test/recipeArt.test.ts`
- Lineas afectadas: archivo nuevo completo (5 tests, 1 describe)
- Tipo de cambio: creacion
- Detalle tecnico: (a) las 68 recetas tienen data URI SVG sin URLs externas (el xmlns lleva `http://www.w3.org/2000/svg` y se quita antes de comprobarlo, si no el test falla por el propio namespace), sin `<image>` ni `<text>`, con los colores de su hueco y el plato dibujado; (b) determinismo (misma receta, mismo data URI; comer fuera igual); (c) cada receta usa pictograma propio (ninguna en genérico, ≥14 distintos); (d) comer fuera con ilustración propia, distinta en comida y cena y distinta de cualquier receta; (e) robustez (receta sin ingredientes o con ingrediente desconocido → genérico sin romper; alias pavo→pollo, salmón→pescado). Un test falló primero por mi culpa (el xmlns contiene «http://») y se corrigió el test, no el código.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (validación 95 → 100 tests, punto [0026-C-b] nuevo, ilustración en «Qué hace la app hoy»), `CHANGELOG.md` (entrada [0026-C-b] con decisión, diseño, medidas y trade-offs), `docs/manual-usuario.md` (sección «Ilustraciones de plato»), `docs/tecnica.md` (sección «Ilustraciones de plato por receta», con la decisión de fotos y la lista de candidatas futuras), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: las cifras [0026-C-a] no cambian: sin días libres el plan es idéntico.

### Razones del cambio

- Las tarjetas eran un muro de texto: sin ninguna imagen, Inicio, Calendario y Recetas no se distinguían visualmente y la app parecía escueta en escritorio (es lo que David ya juzgó en [0013]/[0014]). La ilustración rompe el muro y da identidad sin tocar el generador ni las recetas.
- Ilustración SVG y no foto: se investigó antes de decidir (búsquedas 2026-12-08). Fotos CC en Commons solo para platos genéricos (tortilla de patatas, hummus, sardinas) y ninguna se parece al plato concreto en airfryer; para «Garbanzos crujientes en airfryer» (8 recetas con garbanzos como principal) no hay ninguna foto CC, solo fotos con copyright de blogs y Cookpad. Curar 68 fotos es muchas horas y no cabe en esta pieza; una mezcla (foto en 5, SVG en 63) quedaría incoherente y las fotos mostrarían platos que no son los de la receta. La ilustración cubre las 68 por igual, con cero costes y cero red.
- El pictograma sigue al ingrediente principal (primer ingrediente), no al título: es un dato del catálogo, no una interpretación del texto, así que es estable aunque se renombre una receta (como pasó en [0023] con 4 títulos).
- Comer fuera con bolsa y no con plato: el plato de fuera no es uno concreto (chino, Burger King, Telepizza o personalizado); dibujar uno concreto sería mentir. La bolsa lo dice sin fingir.
- Imagen decorativa con `alt=""`: el título está justo debajo en la tarjeta; ponerlo como alt lo repetiría en el lector de pantalla. Es el patrón accesible correcto para una imagen redundante, no un descuido.

### Problemas resueltos

- Ninguna tarjeta mostraba imagen de plato (hallazgo H10 de la auditoría [0026]). Ahora las 68 recetas tienen ilustración en Inicio, Calendario, Recetas y en el detalle de Recetas.
- `getRecipeIllustration` (media.ts) y `buildRecipeCardSvg` (catalog.ts) existían y no se usaban en ninguna vista. La ilustración de tarjeta vive ahora en `recipeArt.ts`; la de página (`getPageIllustration`, usada como preload) y la galería por pasos siguen como estaban: la galería es C-c.
- Las tarjetas de Inicio y Calendario no tenían zona de imagen (el CSS de [0011] la soportaba pero las páginas no la renderizaban). Ahora la usan.

### Decisiones tecnicas tomadas

- **No son fotos**: la contrapartida honesta de cero costes y cobertura total. Se documenta tal cual en el manual («Son ilustraciones, no fotos») para no vender un dibujo como foto.
- **Las listas para elegir otra receta siguen siendo solo texto**: con una imagen 16/9 por candidata la lista se haría larguísima y dejaría de ser escaneable (el hallazgo H8 ya se quejaba de lo larga que es). Es una decisión consciente, no un olvido: si algún día se quiere imagen ahí, que sea una miniatura, no la 16/9.
- **Las 68 ilustraciones en Recetas suman ~200 KB de data URIs en el DOM**: aceptable (cadenas en memoria, sin peticiones de red) y con `loading="lazy"` el navegador no las pinta hasta que entran en vista. El chunk servido solo crece 9 KB (2,6 KB gzip).
- **No se toca nada más**: generador, recetas, precios, modos de vida, días libres con fechas reales ([0026-C-a]), presets y suelo 1500 quedan como están.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: ilustración en las tarjetas de Inicio, Calendario y Recetas (plato con su pictograma y color de hueco), hero en el detalle de Recetas, bolsa para llevar en un día libre, sin desbordamiento ni texto cortado, y sin regresiones (plan, fechas reales [0026-C-a], día libre con reequilibrio). La hace el agente principal tras la aprobación de subida de David. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px). Nota: en este trabajo no se pudo previsualizar el SVG como imagen (no hay conversor SVG→PNG en el entorno); la verificación visual tras la subida es la que confirma que los pictogramas se ven como se diseñaron.
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.
- Siguientes piezas del nivel C, una a una: C-c (galería/vídeo), C-d (filas compactas en Inicio), C-e (cuentas/sincronización, no recomendada: rompe cero costes). Trabajo futuro aparte: curar fotos CC para las candidatas (`dinner-tortilla-patata`, `dinner-omelette`, `breakfast-tortilla`, `snack-hummus-verdura`, `dinner-sardinas`) con licencia y atribución por foto, servidas en `public/`.

### Estado del proyecto

- La [0026-C-b] está preparada en local (`~/workspace/alimentacion-0026-c-b/work/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 100/100 en verde (76 del generador + 19 de fechas + 5 de ilustraciones), `npm run build` OK. Medidas: sin días libres el plan no se mueve respecto a [0026-C-a] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos); escenario visual [0025] (Burger King día 1) intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131, al quitarlo base exacto; ilustraciones 68/68, 0 URLs externas, deterministas, 2786–3336 B cada una (media 3006 B, 199,6 KiB las 68), 17 pictogramas distintos, 0 en genérico; comer fuera con ilustración propia (2910 B en comida y cena, distintas entre sí y de cualquier receta).

---

## [0026-C-a] 2026-12-08 - feat: fechas reales en el Calendario (nivel C, pieza C-a de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo C1, severidad alta) encontró que el «Calendario» no tenía fechas: el día 1 era «Hoy» solo en la semana 1 y al pasar a la semana 2 «Hoy» era el día 8; no había mes, ni día de la semana, ni forma de saber qué día real era cada casilla. Un usuario que abre un calendario espera fechas. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); esta es la primera pieza, C-a. Base: main HEAD `ee4a30ce` ([0025], 76 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 95/95 en verde (76 del generador + 19 nuevos de fechas), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-a/medidas-0026-c-a.txt` (entrada `medidas-ca.ts`, esbuild + node) y tests en `~/workspace/alimentacion-0026-c-a/work/test/dates.test.ts`.

### Cambios realizados

- Archivo: `src/lib/dates.ts`
- Lineas afectadas: archivo nuevo completo (~300 líneas, con comentarios [0026-C-a])
- Tipo de cambio: creacion
- Detalle tecnico: funciones puras de fechas en hora local: `todayISODate` (componentes locales, nunca UTC), `addDaysISO`, `dateISOForDay` (día N = anclaje + N-1), `dayNumberForDate` (null antes del anclaje), `todayDayNumber` (null fuera del ciclo), `planEndISODate`, `resolveAnchor` (guardado válido y no futuro, o hoy), `formatShortDate` («mar 8 dic», Intl es-ES sin la coma que da `DateTimeFormat`), `formatLongDate` («martes, 8 de diciembre de 2026»), `formatWeekRange` («8–14 dic», «31 dic–6 ene» al cruzar de mes), `remapEatOutsByDate` y `remapOverridesByDate` (reasignación POR FECHA al mover el anclaje), `previewReanchor` y `reanchorConfirmMessage` (texto del diálogo). Sin `Date` implícito salvo el parámetro por defecto de `todayISODate`, para probarlas sin navegador ni reloj. Las fechas ISO se interpretan con `new Date(y, m-1, d)`: `new Date("2026-12-08")` se interpretaría en UTC y desplazaría el día en zonas UTC+X.

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: export nuevo `sameGeneratorInput` (tras `sanitizeEatOuts`)
- Tipo de cambio: edicion
- Detalle tecnico: compara dos `GeneratorInput` por CONTENIDO (personas, días, presupuesto, modo, preferencias y restricciones con alergias), no por identidad de objeto. La lógica de menús no se toca: es solo un export nuevo que usa el proveedor.

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: anclaje (constante `PLAN_START_STORAGE_KEY`, lectura inicial con `resolveAnchor` y escritura de vuelta si el guardado no era válido), `startDate` / `todayDay` / `planEndDate` / `planEnded` en el contexto, overrides centralizados (constante `OVERRIDES_STORAGE_KEY`, misma clave que antes), `generatePlan` con comparación por contenido y `reanchorToToday`
- Tipo de cambio: edicion
- Detalle tecnico: `startDate` es `usePersistentState` con inicial resuelto en módulo (como `storedEatOuts`); `todayDay` se calcula en cada render con la fecha local, así que «Hoy» avanza solo al pasar de día. `generatePlan`: si el contenido del formulario es igual al del plan, regenera sin limpiar overrides ni mover el anclaje; si cambió, limpia los overrides (como antes) y el anclaje sigue intacto; los días libres se pasan siempre a `generateMonthlyPlan`. `reanchorToToday`: si hoy ya es el anclaje no mueve nada (`moved: false`); si no, reasigna días libres y overrides por fecha, regenera solo si los días libres cambiaron y devuelve el resumen (conservados/perdidos de cada cosa). La confirmación y el aviso del resultado son de la página que llama.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: imports y contexto (fechas, overrides del proveedor), efecto de semana (comparación por contenido, aterrizaje en la semana de hoy al montar), `handleReanchor`, hero (rango del ciclo, «Hoy es el día N», aviso de plan terminado, botón de re-anclaje), aviso de reequilibrio (fecha por día libre), resumen de semana (rango), tira (fecha por día, «Hoy» real, aria-label con fecha larga), detalle (fecha larga, «Hoy»), impresión (fechas)
- Tipo de cambio: edicion
- Detalle tecnico: el efecto que antes limpiaba los overrides al cambiar `plan.input` ahora solo vuelve a la semana 1 cuando el contenido cambió (`sameGeneratorInput`); los overrides los limpia el proveedor. El efecto de montaje pone `weekIndex` en la semana de hoy (solo al montar: moverse entre semanas después es decisión del usuario). `effectiveSelectedDay` es hoy si hoy cae en la semana visible, antes era siempre el primer día de la semana. `handleReanchor` usa `previewReanchor` + `window.confirm(reanchorConfirmMessage(...))` y tras aplicar pone la semana 1 (hoy es el día 1 del ciclo nuevo) y avisa del resultado en `reanchorNotice`.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: imports (fechas, sin `usePersistentState`/`useEffect`/`useRef` para los overrides), estado inicial de `selectedDay` (hoy o último día), `handleReanchor`, hero (fecha larga, aviso de plan terminado, botón), tira (fecha por pastilla), título del plan del día (fecha corta)
- Tipo de cambio: edicion
- Detalle tecnico: se elimina la constante `TODAY = 1` y el efecto que limpiaba overrides; los overrides vienen del contexto. `selectedDay` se inicializa con `todayDay ?? plan.input.days` (último día si el plan terminó). El botón «Empezar un plan nuevo hoy» solo aparece cuando el plan terminó.

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: contexto (`startDate`, `overrides` del proveedor), chips de semana y título de la lista (rango de fechas)
- Tipo de cambio: edicion
- Detalle tecnico: se elimina el `usePersistentState` propio de overrides (misma clave, ahora en el proveedor); la compra se deriva igual de los días efectivos.

- Archivo: `src/styles.css`
- Lineas afectadas: regla nueva `.day-strip__date` tras `.day-strip__target`
- Tipo de cambio: edicion
- Detalle tecnico: misma letra pequeña (0,78 rem, 600, tenue, `nowrap`, capitalizada) que el objetivo reequilibrado, con variante blanca al 85 % en la tarjeta seleccionada. No cambia el ancho de la tarjeta (la línea más ancha sigue siendo «% del objetivo»).

- Archivo: `scripts/run-tests.mjs`
- Lineas afectadas: bucle sobre todos los `test/*.test.ts` (antes solo `generator.test.ts`)
- Tipo de cambio: edicion
- Detalle tecnico: `readdirSync` + filtro `.test.ts`, un bundle por archivo en el mismo directorio temporal, salida distinta de cero si algún bundle falla (antes el `process.exit` era el del runner del único bundle).

- Archivo: `test/dates.test.ts`
- Lineas afectadas: archivo nuevo completo (19 tests, 5 describes)
- Tipo de cambio: creacion
- Detalle tecnico: fechas ISO en hora local (incluido 29 feb bisiesto y cruces de mes/año), anclaje y avance de «Hoy» (día 1 = anclaje, día 30 = fin, día 31 = null), formatos en español, reasignación por fecha de días libres y overrides (con claves mal formadas que se descartan sin romper), vista previa + mensaje de confirmación, escenario completo (Burger King día 10 → día 5 al re-anclar, mes en el objetivo en ambos ciclos) y `sameGeneratorInput` (el generador no depende de fechas: dos generaciones con el mismo input son idénticas, día 1 en 2158 kcal redondeado). Un test falló primero por mi culpa (2157,85 sin redondear frente a 2158) y se corrigió redondeando en el test, no en el código.

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (validación 76 → 95 tests, punto [0026-C-a] nuevo), `CHANGELOG.md` (entrada [0026-C-a] con diseño, medidas y trade-offs), `docs/manual-usuario.md` (sección «Fechas reales del plan», detalle del día con fecha), `docs/tecnica.md` (sección «Fechas reales del plan», arquitectura), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: las cifras [0025] no cambian: sin días libres el plan es idéntico.

### Razones del cambio

- El Calendario sin fechas no era un calendario: el usuario no podía saber qué día real era cada casilla ni en qué día estaba hoy. El anclaje es el modelo mínimo que lo resuelve sin tocar el generador: el plan sigue siendo un ciclo de N días, solo que ahora empieza en una fecha real.
- Reasignar por fecha (y no por número de día) al mover el anclaje es lo único coherente una vez que hay fechas: un día libre es «la cena del 17 de diciembre», no «la cena del día 10». Reasignar por número de día habría movido el Burger King a otra fecha en silencio.
- Centralizar los overrides en el proveedor era necesario para reasignarlos en el re-anclaje (vivían en dos páginas por separado) y de paso arregla H4 para el caso sin cambios: el proveedor ya era quien regeneraba, así que es donde pertenece la decisión de cuándo limpiar.
- `window.confirm` para el re-anclaje: acción explícita y poco frecuente; un panel propio sería más pulido pero es trabajo del nivel A/B, no de esta pieza.

### Problemas resueltos

- En la semana 2, «Hoy» era el día 8. Ahora «Hoy» es el día real de hoy en cualquier semana.
- Al abrir el Calendario se aterrizaba en la semana 1 (o en la guardada de la visita anterior). Ahora se aterriza en la semana de hoy.
- Regenerar con el formulario sin cambios borraba los cambios manuales de receta en silencio. Ahora solo se limpian si el formulario cambió de verdad.
- No había forma de saber qué día real era cada casilla ni el rango del ciclo. Ahora cada día lleva su fecha y el hero dice el rango completo.

### Decisiones tecnicas tomadas

- Anclaje en el proveedor, no en `MonthlyPlan`: el generador es puro y determinista y no necesita saber de fechas; las páginas derivan las fechas del anclaje + número de día. Contrapartida: el anclaje no viaja con el plan si se exportara (no hay export todavía; es trabajo de B8).
- El anclaje de los planes antiguos es hoy: no hay ningún dato que registre cuándo se creó el plan, así que no se puede adivinar. Se documenta tal cual en el manual y en el CHANGELOG.
- El mes puede moverse unas kcal al re-anclar (+5 kcal medidas, 64501 → 64506, 100,0 % en ambos): el reequilibrio es secuencial y depende de la posición del día libre. Es correcto por diseño, no un error.
- Regenerar con cambios sigue limpiando los cambios manuales (como antes): añadir confirmación al regenerar es A4 del nivel A, no de esta pieza.
- No se toca nada más: generador, recetas, precios, modos de vida, lógica de días libres, presets y suelo 1500 quedan como están.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: fechas en la tira («mar 8 dic»), «Hoy» en el día real de hoy, semana de hoy al abrir el Calendario, rango del ciclo en el hero, fecha larga en Inicio, rangos en Compras, y el diálogo de «Empezar el plan hoy» con su aviso. La hace el agente principal tras la aprobación de subida de David. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.
- Siguientes piezas del nivel C, una a una: C-b (fotos de platos), C-c (galería/vídeo), C-d (filas compactas en Inicio), C-e (cuentas/sincronización, no recomendada: rompe cero costes).

### Estado del proyecto

- La [0026-C-a] está preparada en local (`~/workspace/alimentacion-0026-c-a/work/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 95/95 en verde (76 del generador + 19 de fechas), `npm run build` OK. Medidas: sin días libres el plan no se mueve respecto a [0025] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos); anclaje 8 dic 2026, fin 6 ene 2027, semanas 8–14 dic y 15–21 dic; escenario visual [0025] (Burger King día 1) intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131, al quitarlo base exacto; re-anclaje Burger King día 10 (17 dic) del 8 al 13 dic: pasa al día 5 (misma fecha), mes 64501 → 64506 kcal (100,0 % en ambos).

---

## [0025] 2026-12-08 - fix: quitar un día libre restaura el plan base exacto; el día libre ya no cambia las demás comidas de ese día

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la [0024] confirmó el día libre, pero dejó un defecto en la prueba «cena Burger King 1100 kcal en el Día 1, luego quitarla»: tras quitar el día libre, el Día 1 y los totales mensuales volvían a los valores originales, pero las casillas de los Días 2–7 NO (antes 2147/2144/2150/2156/2149/2148 kcal; después, tras recarga, 2104/2135/2155/2159/2153/2146 kcal, resumen Semana 1 en 2144 kcal/día) y el botón «Restablecer cambios manuales» aparecía deshabilitado, sin vía en la UI para forzar la restauración exacta. Además, al marcar el día libre la Comida del propio Día 1 cambiaba de «Garbanzos en airfryer» 894 kcal a «Hamburguesa de lentejas en airfryer» 832 kcal sin que el aviso lo mencionara (2560 = 162+832+466+1100), y el reequilibrio a 2131 kcal/día no era trazable en las casillas de la Semana 1. David aprobó la corrección el 2026-12-08 a las 22:01 CET. Base: main HEAD `5e18e4c5` ([0024], 72 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 76/76 en verde, `npm run build` OK; medidas en `~/workspace/alimentacion-0025/medidas-0025.txt` (entrada `medidas-entry.ts`, misma que [0024] más el escenario de la prueba visual) y scripts de reproducción `repro-0025.ts` … `repro8-0025.ts` en `~/workspace/alimentacion-0025/`.

### Cambios realizados

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `buildDayPlan` (selección sombra, comentarios [0025]) y `generateMonthlyPlan` (`buildDays` con parámetro `eatOutsForBuild`, `planBoosterPhases`, pasada final)
- Tipo de cambio: edicion
- Detalle tecnico: (1) **Selección sombra** en `buildDayPlan`: la elección conjunta se hace sobre las 4 franjas, incluida la fija, con una receta «sombra» para esa franja que luego se descarta y se sustituye por la comida externa (`buildEatOutMealEntry`). Los presupuestos por franja se calculan para las 4 franjas y el objetivo de puntuación vuelve a ser objetivo del día menos la reserva, como sin días libres; la receta sombra NO consume uso (el bucle de `selectedByMeal` salta las franjas fijas) y sus kcal NO entran en el total del día. `forEachCombination` vuelve a enumerar las 4 franjas (mismo número de combinaciones que sin días libres). (2) **Boosters anclados al base**: `buildDays(boosterReserveKcalPerPerson, eatOutsForBuild)` construye su propio `eatOutsByDayForBuild`; las fases 1 y 2 se hacen con `planBoosterPhases([])` y la pasada final es `buildDays(reserve, cleanEatOuts)`. Sin días libres el camino es byte-idéntico a [0021]–[0024] (las 5 líneas base de medidas no se mueven ni en una décima).

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `138-158` (`hasManualChanges`, `resetOverrides`), `247-262` (botón y aviso), `316-351` (objetivo por día en la tira)
- Tipo de cambio: edicion
- Detalle tecnico: `hasManualChanges = hasOverrides || eatOuts.length > 0`; `resetOverrides` ahora hace `setOverrides({})` y, si hay días libres, `applyEatOuts([])` (regenera el base exacto). El aviso bajo los botones explica que al restablecer se quitan los días libres. En la tira semanal, cada día muestra «Objetivo X kcal» (`day-strip__target`) cuando su objetivo reequilibrado por persona difiere ≥ 1 kcal del objetivo del modo de vida y hay días libres.

- Archivo: `src/styles.css`
- Lineas afectadas: `~1414-1430` (regla nueva tras `.day-strip__kcal`)
- Tipo de cambio: edicion
- Detalle tecnico: `.day-strip__target` (letra 0,78 rem, 600, color tenue, `white-space: nowrap`) y su variante en tarjeta seleccionada (blanco 85 %).

- Archivo: `test/generator.test.ts`
- Lineas afectadas: bloque nuevo al final (`describe` «comer fuera [0025]», 4 tests)
- Tipo de cambio: edicion
- Detalle tecnico: (a) quitar el día libre restaura el base exacto día a día (recetas y kcal, mes completo, más totales mensuales y coste); (b) marcar el día libre solo cambia la comida sustituida (día 1 y día 10; exceso exacto del día 1: 1100 − 636,2 = 463,8 kcal; días 1–9 intactos con Burger King el día 10); (c) cada día restante tiene su objetivo reequilibrado y su total dentro de ±5 % de él (media restante 2125–2145); (d) quitar un día libre de en medio (5, 12, 20 → 5, 20) deja el plan con los demás, exacto, y los días 1–11 no cambian. Los 5 planes se generan una sola vez en el cuerpo del describe y se comparten (la suite completa tarda ~132 s).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (punto [0024] actualizado con las cifras [0025], punto [0025] nuevo, tests 72 → 76), `CHANGELOG.md` (entrada [0025] con tabla de medidas y escenario visual), `docs/manual-usuario.md` (sección «Comer fuera»: solo cambia la comida sustituida, objetivo por día, restablecer, cifras actualizadas), `docs/tecnica.md` (sección «Día libre»: selección sombra, boosters anclados al base, ejemplo medido actualizado, tests [0025]), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: las cifras [0024] quedan corregidas donde cambiaron (día 10 con Burger King: 2503 → 2707 kcal; días restantes 2122 → 2111; proteína del día 66,6 g; último día 381 → 601 kcal de más; cinco cenas 2500 kcal: mes 111,1 % → 111,7 %; tres días libres: proteína mensual 99,4 % → 104,7 %, calcio 46,9 % → 71,5 %).

### Razones del cambio

- La causa raíz se investigó y se reprodujo en local ANTES de parchear, con scripts en `~/workspace/alimentacion-0025/repro-0025.ts` … `repro8-0025.ts` (esbuild + node, entrada de la app: 1 persona, 30 días, 250 €, sin restricciones, preferencias `["mediterranea","rapido"]`, Pasivo). Hallazgos: (1) el generador es determinista (sin `Math.random`, `Date` ni `crypto` en `src/` ni `test/`): tres generaciones seguidas del base son byte-idénticas, y quitar el día libre regenera el base exacto TAMBIÉN en el código [0024]; (2) el defecto 2 es real y peor de lo reportado: con Burger King el día 10, las comidas libres del día 10 cambiaban todas (desayuno 233 → 173, comida 912 → 1000) porque `buildDayPlan` optimizaba solo las franjas libres contra la suma de sus presupuestos; (3) al arreglar (2) con la selección sombra apareció un acoplamiento nuevo: marcar Burger King el día 10 cambiaba los días 1–9 (desayuno del día 1: Avena 162 → Batido 173) porque la reserva de boosters pasaba de 168,4 a 87,8 kcal/día al planificarla sobre el plan con días libres; eso obligó a anclar los boosters al base; (4) los valores «antes» 2147/2144/2150/2156/2149/2148 NO son reproducibles por ningún camino del código ([0023] base, [0024] base, días libres en días 1/2/5, 31 días, semanas 2–4): lo más probable es una lectura errónea en la primera visita de la comprobación visual, no un error de la app; los valores «después» (2104/2135/2155/2159/2153/2146) SÍ son el base exacto. Se documenta tal cual, sin inventar un arreglo para un error que no existe.
- La selección sombra es la solución mínima que respeta el diseño de [0024]: el exceso del día libre es comer-fuera − receta sustituida y es lo que se reparte entre los días posteriores; antes parte se absorbía en silencio en el mismo día.
- Anclar los boosters al base es coherente con su papel: refuerzan el plan base (micros/fibra), no la comida externa, que no aporta micros que reforzar.

### Problemas resueltos

- Al marcar un día libre, las demás comidas de ese día cambiaban sin avisar (día 1: Garbanzos 894 → Hamburguesa 832; día 10: desayuno y comida). Ahora solo cambia la comida sustituida.
- Al quitar un día libre no había vía en la UI para forzar la restauración exacta («Restablecer» deshabilitado). Ahora se activa con días libres y/o overrides y quita ambos.
- El reequilibrio no era trazable día a día: ahora cada casilla muestra su propio objetivo reequilibrado.
- El acoplamiento latente de los boosters con los días libres (reserva 168,4 → 87,8) ya no puede mover los días anteriores al día libre.

### Decisiones tecnicas tomadas

- Selección sombra en vez de congelar las comidas libres del base: congelar habría exigido guardar el plan base o regenerarlo aparte en `buildDayPlan`; la sombra reutiliza la misma búsqueda conjunta y garantiza las mismas comidas libres siempre que objetivo y usos coincidan con el base, sin estado extra. Coste: con días libres se enumeran las mismas ~20.000 combinaciones que sin ellos (antes menos), despreciable frente al coste total de la generación.
- Boosters planificados sobre el base, no sobre el plan con días libres: los días anteriores al primer día libre son exactamente el base. Contrapartida: los boosters no intentan compensar los micros que la comida externa no aporta; efecto medido: con días libres la cobertura de algunos micros MEJORA respecto a [0024] (calcio con 3 días libres 46,9 % → 71,5 %) porque la lista ya no se debilita al planificarla sobre totales con comidas externas.
- Generar con días libres hace una pasada más (fases sobre el base + final con días libres: 4 en vez de 3, ~3,2 s en vez de ~2,4 s por generación en local). Sin días libres no hay cambio de rendimiento.
- No se toca nada más: presets, suelo 1500, macros no estimados, pastilla «Airfryer», títulos y metadatos de [0022]/[0023] quedan como están.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: quitar un día libre y ver los días 2–7 volver al base, objetivo por día en la tira, botón «Restablecer» activo con días libres, y que la comida del día libre no cambie. La hace el agente principal tras la aprobación de subida de David. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.

### Estado del proyecto

- La [0025] está preparada en local (`~/workspace/alimentacion-0025/work/`, con `stage/` y `upload.py` pendientes de copiar/adaptar) y NO subida: a la espera de la aprobación de subida de David. `npm test` 76/76 en verde, `npm run build` OK. Medidas: sin días libres el plan no se mueve respecto a [0024] (medias 2151/2380/2690/3070 kcal, 100,0 % en los 4 modos, 30/30 días dentro de ±5 %; compra 206/210/220/236 €); escenario visual (Burger King día 1): base días 1–7 = 2158/2104/2135/2155/2159/2153/2146, con el día libre = 2622/2104/2135/2091/2117/2135/2131 (solo cambia la cena), al quitarlo = base exacto receta a receta en el mes completo; con cena Burger King el día 10 en Pasivo el mes queda en 64501/64500 kcal (100,0 %), día 10 en 2707 kcal (125,9 %) y los días 11–30 bajan a 2111 kcal/día de media; con tres días libres el mes queda en 100,0 % y la proteína mensual en 104,7 %; día libre el último día: mes 100,9 % (te pasas 601 kcal); cinco cenas de 2500 kcal: suelo de 1500 y mes en 111,7 %.

---

## [0024] 2026-12-08 - feat: día libre «Comer fuera» con reequilibrio en lo que queda de mes

### Contexto previo

David entra en la web y no puede cambiar un día para que el resto del mes compense un día en que come algo distinto (chino, Burger King, Telepizza). Verificado antes de empezar: la app solo permite «Cambiar receta» por otra receta del catálogo (overrides `"día:tipoComida" -> id` en localStorage, aplicados en `CalendarPage`/`HomePage`/`ShoppingPage` vía `applyOverridesToDays`) y el modo de vida es global para todo el mes. No existía día libre ni reequilibrio mensual. David aprobó el 2026-12-08 a las 21:35 CET la opción de día libre con reequilibrio en lo que queda de mes. Base: main HEAD `a6dd0a63` ([0023], 63 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Verificación local: `npm test` 72/72 en verde, `npm run build` OK; medidas en `~/workspace/alimentacion-0024/medidas-0024-final.txt` (entrada `medidas-entry.ts`).

### Cambios realizados

- Archivo: `src/types.ts`
- Lineas afectadas: `40-78` (tipos y constantes nuevos), `254-261` (`MonthlyPlan`)
- Tipo de cambio: edicion
- Detalle tecnico: `EatOutMealType` (`"comida" | "cena"`), `EatOutPresetId`, `EatOutPreset`, `EAT_OUT_PRESETS` (chino 900, burger_king 1100, telepizza 1000 kcal por persona), `EatOutDay`, `EAT_OUT_MIN_KCAL = 300`, `EAT_OUT_MAX_KCAL = 2500`, `EAT_OUT_REBALANCE_FLOOR_KCAL = 1500`, `EAT_OUT_STORAGE_KEY = "alimentacion:eat-out-v1"`; `MonthlyPlan` gana `eatOuts: EatOutDay[]` y `dailyTargetsPerPerson: number[]` (objetivo de kcal por persona usado cada día, longitud = días del mes).

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `1-fin` (reescritura de `buildDayPlan` y `generateMonthlyPlan`, helpers nuevos)
- Tipo de cambio: edicion
- Detalle tecnico: `sanitizeEatOuts` (descarta días fuera de rango, desayuno/merienda y presets desconocidos; último gana por hueco día+franja; kcal canónicas por preset; personalizado recortado a 300–2500; ordenado por día, comida antes que cena); `EAT_OUT_RECIPE_ID_PREFIX = "eat-out-"`, `isEatOutRecipe()`, `eatOutPresetLabel()`, `buildEatOutRecipe()` (título «Burger King (comer fuera)», 0 min, tag `comer-fuera`, sin ingredientes) y `buildEatOutMealEntry()` (solo kcal, resto de nutrientes a 0, nota «Comer fuera: … · N kcal por persona. Macros no estimados.»); `boosterTargetMealForDay()` (comida → cena → merienda → desayuno); `buildDayPlan` ahora recibe el objetivo de ese día, la reserva de boosters y las franjas fijas — las franjas fijas no se descuentan del objetivo, las libres mantienen sus pesos normales, y la enumeración de combinaciones es recursiva solo sobre las franjas libres (`forEachCombination`); `applyOverridesToDays` ignora los overrides sobre una franja externa (vuelven al quitar el día libre); `applyBoosterPlan` usa `boosterTargetMealForDay` por día; `generateMonthlyPlan(input, eatOuts = [])` genera en orden secuencial con `buildDays(reserve)`: objetivo del día = presupuesto restante / días restantes con suelo 1500, resta la kcal real de cada día (recetas + comida externa + reserva de boosters); la estructura de 3 fases de boosters de [0021]/[0022] se conserva y el plan devuelto incluye `eatOuts` saneados y `dailyTargetsPerPerson`.

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `1-fin` (imports, `emptyPlan`, `storedEatOuts`, estado `eatOuts`, `generatePlan`, `applyEatOuts`, contexto)
- Tipo de cambio: edicion
- Detalle tecnico: los días libres viven en el Provider, persistentes en `localStorage` con `usePersistentState(EAT_OUT_STORAGE_KEY, [])`; se leen al inicio (saneados con 31 días, el máximo, para no perder un día 31 al recargar con un plan de 30 días; `generateMonthlyPlan` re-sanea con los días reales) y el plan inicial se genera con ellos. `applyEatOuts(nextEatOuts)` sanea, guarda y regenera con el MISMO objeto `plan.input`, así que marcar o quitar un día libre conserva los cambios manuales de receta; solo «Generar nuevo plan» (input nuevo) los borra. El contexto expone `eatOuts` y `applyEatOuts`.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin` (imports, estado del formulario, helpers, hero, tira de días, detalle del día, tarjetas de comida)
- Tipo de cambio: edicion
- Detalle tecnico: estado `eatOutTarget`, `eatOutPreset` (por defecto `burger_king`), `eatOutKcal` (por defecto `"1100"`); helpers `eatOutFor`, `openEatOutForm` (prellena desde el día libre existente o por defecto), `saveEatOut` (personalizado recortado a 300–2500, preset con kcal canónicas), `removeEatOut`, `rebalanceSummary` (useMemo: primer día libre, días restantes y su objetivo medio, exceso mensual). El efecto que limpia los overrides pasa de `plan.days` a `plan.input` (mismo cambio en Inicio). Hero con la lista de días libres, «Los N días restantes bajan a una media de X kcal/día por persona para compensar» (o «Es el último día del mes: no hay días restantes para compensar») y el exceso mensual si el suelo o el último día impiden compensar. La tira de días compara cada día con SU objetivo reequilibrado (hogar) y marca los días libres. El detalle del día usa `selectedDayTargetHousehold` (definido después de `peopleCount` para evitar un error TDZ) en la barra de macros y el «% del objetivo diario de X kcal», con «(reequilibrado por comer fuera)» cuando difiere. La tarjeta de comida externa muestra la pastilla «Comer fuera · Burger King · 1100 kcal», solo kcal + «Macros no estimados» y «Sin ingredientes del plan: esta comida no se compra»; botones «Cambiar comer fuera» / «Quitar comer fuera»; en comida/cena normales, botón «Comer fuera» además de «Cambiar receta». Formulario con `<select>` de sitio, número de kcal si es Personalizado, aviso de macros no estimados y botones «Guardar comer fuera» / «Cancelar» (ids `eat-out-preset-<día>-<franja>` / `eat-out-kcal-<día>-<franja>` con `htmlFor`).

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1-fin` (import, efecto de overrides, `dayTarget`, tarjetas de comida)
- Tipo de cambio: edicion
- Detalle tecnico: la comida externa se ve con pastilla «Comer fuera», solo kcal + «Macros no estimados» y «Sin ingredientes del plan: esta comida no se compra», sin botón «Cambiar» (enlace «Cambiar o quitar en el calendario» a `/calendario`); el anillo de kcal usa el objetivo reequilibrado de ese día (`plan.dailyTargetsPerPerson[selectedDay - 1]`, con fallback al objetivo del modo), los objetivos de macros no cambian; el efecto que limpia los overrides pasa de `plan.days` a `plan.input`.

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: aviso nuevo junto al de overrides
- Tipo de cambio: edicion
- Detalle tecnico: aviso «La lista no incluye las comidas fuera de casa (N día(s) libre(s))» cuando `plan.eatOuts.length > 0`. La lista ya las excluía: `buildShoppingFromDays` solo suma ingredientes y la comida externa no tiene.

- Archivo: `test/generator.test.ts`
- Lineas afectadas: `1-fin` (imports) y bloque nuevo al final
- Tipo de cambio: edicion
- Detalle tecnico: 9 tests nuevos en el describe «comer fuera con reequilibrio mensual [0024]» (72 en total): presets y solo-kcal; mes dentro de ±2 % con bajada de objetivo; varios días libres en orden cronológico; último día sin reequilibrio; suelo de 1500 con 5 cenas de 2500 kcal; `sanitizeEatOuts` (fuera de rango, duplicados, recortes); boosters que cambian a la cena con comida externa en la comida; overrides combinados (ignorado en la franja externa, activo en otro hueco); sin días libres los objetivos son los del modo. El plan de Burger King día 10 se genera una sola vez en el cuerpo del describe y se comparte entre sus tests (cada generación tarda ~2,4 s; la suite completa tarda ~112 s).

- Archivo: `README.md`, `CHANGELOG.md`, `docs/manual-usuario.md`, `docs/tecnica.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `README.md` (punto [0024] y tests 54 → 72), `CHANGELOG.md` (entrada [0024] con tabla de medidas), `docs/manual-usuario.md` (sección «Comer fuera»), `docs/tecnica.md` (puntos 3 y 6 del algoritmo + sección «Día libre»), `docs/registro-continuidad.md` (esta entrada)
- Tipo de cambio: edicion
- Detalle tecnico: el reequilibrio se explica con el ejemplo real medido (cena Burger King día 10 en Pasivo: día 2503 kcal, 116,4 %; días 11–30 a 2122 kcal/día de media; mes 64501/64500, 100,0 %) y la limitación de macros no estimados con su efecto en la proteína de ese día (73,7 g de 95 g con cena externa; 48,9 g con comida externa).

### Razones del cambio

- David pidió poder marcar un día como comer fuera (chino, Burger King, Telepizza) y que el resto del mes se reequilibre para compensarlo; eligió la opción de día libre con reequilibrio en lo que queda de mes frente a solo cambiar la receta de ese día.
- El objetivo mensual no cambia: es el compromiso que pidió (compensar, no saltarse el plan).
- La comida externa solo aporta kcal porque inventar macros de un menú de restaurante sería fabricar datos; la UI lo dice en Inicio, Calendario, el manual y la técnica.

### Problemas resueltos

- No había forma de registrar un día fuera del plan sin romper el mes: «Cambiar receta» solo sustituye por otra receta del catálogo y no reequilibra nada.
- El generador de [0021] elegía cada día contra un objetivo fijo; ahora el objetivo varía por día sin tocar la lógica de selección (solo se le pasa el objetivo de ese día y las franjas fijas).
- Los boosters podían caer en la comida externa (que no se compra): ahora van a la siguiente franja libre.

### Decisiones tecnicas tomadas

- Estado en `PlannerProvider` (no solo en `CalendarPage`): Inicio, Calendario y Compras ven el mismo plan efectivo; la clave de localStorage es nueva (`alimentacion:eat-out-v1`) para no mezclar con los overrides.
- Las franjas fijas no se descuentan del objetivo del día: las franjas libres mantienen sus pesos normales (7/34/24/35) y el exceso del día libre es lo que absorben los días posteriores. Alternativa descartada: descontar la kcal externa del objetivo y repartir el resto entre las franjas libres (habría inflado o desinflado las otras comidas de ese mismo día).
- Suelo de 1500 kcal/persona/día: por debajo no se considera un día completo de plan; si impide compensar, el mes queda por encima y la UI lo muestra, en vez de generar días imposibles.
- Solo comida o cena: el desayuno es ligero (~184 kcal) y la merienda no es una comida de restaurante habitual; ampliarlo es un cambio pequeño (`EatOutMealType` + `canEatOut` en Calendario + `sanitizeEatOuts`) si David lo pide.
- `dailyTargetsPerPerson` en `MonthlyPlan` (no recalcularlo en cada página): es la fuente única del objetivo de cada día para el anillo de Inicio y el detalle del Calendario.
- El efecto que limpia los overrides se ancla a `plan.input` (no a `plan.days`): marcar un día libre regenera el plan con el mismo input, así que los cambios manuales se conservan; solo «Generar nuevo plan» los borra. Primera versión anclada a `plan.days` los borraba al marcar un día libre (detectado al revisar el flujo, antes de los tests).

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador (escritorio 1920 px y móvil ~886 px) de las 4 rutas tras la subida: formulario «Comer fuera», aviso de reequilibrio, anillo de Inicio con objetivo reequilibrado y aviso de Compras. La hace el agente principal tras la aprobación de subida de David.
- Valorar ampliar el día libre a desayuno/merienda si David lo pide.
- El workflow de CI (`.github/workflows/ci.yml`) sigue pendiente porque la app de GitHub no tiene permiso workflows; el archivo está preparado en `workspace/alimentacion-0008/ci.yml` para añadirlo manualmente desde la web de GitHub.

### Estado del proyecto

- La [0024] está preparada en local (`~/workspace/alimentacion-0024/work/`, con `stage/` y `upload.py` pendientes de copiar/adaptar) y NO subida: a la espera de la aprobación de subida de David. `npm test` 72/72 en verde, `npm run build` OK. Medidas: sin días libres el plan no cambia (medias 2151/2380/2690/3070 kcal, 100,0 % en los 4 modos, 30/30 días dentro de ±5 %; vegano-Pasivo vuelve a 30/30; compra 206/210/220/236 €); con cena Burger King el día 10 en Pasivo el mes queda en 64501/64500 kcal (100,0 %) y los días 11–30 bajan a 2122 kcal/día de media; en Activo 80695/80700 (100,0 %); con tres días libres el mes queda en 100,0 % y la proteína mensual baja a 99,4 %; día libre el último día: mes 100,6 % (te pasas 381 kcal); cinco cenas de 2500 kcal: suelo de 1500 y mes en 111,1 %. La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).

---

## [0023] 2026-12-08 - fix: títulos duplicados, pastilla «Airfryer» en Inicio y Calendario, y «·» colgando en metadatos

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la [0022] confirmó el cambio (hero «Todas se cocinan en airfryer», pastilla «Airfryer» en Recetas, pasos con 180 °C y tiempos, sin recetas antiguas, desayuno de 162 kcal y día en 2158/2150 kcal, 100 %, Compras 35 productos y 212 €, sin desbordamiento horizontal) y dejó 3 defectos: título duplicado «Tostada en airfryer con huevo y queso» en dos recetas de merienda distintas (snack-galletas-leche y snack-yogur-fruta, 702 y 742 kcal), falta la pastilla «Airfryer» en las tarjetas de Inicio y Calendario, y un «·» colgando al final de la línea de metadatos al saltar de línea. La primera visita a Recetas leyó «90 recetas disponibles» y las siguientes repetidamente 68 (la cifra correcta); no se reprodujo. La vista móvil (~886 px) quedó sin verificar porque la ventana del navegador estaba fija en 1920 px. El 2026-12-08 a las 20:39 CET David aprobó corregir estos defectos como [0023]. Base: main HEAD `2bfc3370` ([0022]); los 6 archivos de trabajo se verificaron byte a byte contra main con `get_file_contents` antes de tocar nada. Sin subir nada a GitHub ni a Vercel: trabajo preparado y probado en local, pendiente de aprobación de subida.

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `922-927` (snack-yogurt), `968-973` (snack-barrita), `1350-1357` (snack-fruta-chocolate), `1381-1388` (snack-yogur-fruta)
- Tipo de cambio: edición
- Detalle tecnico: la auditoría de los 68 títulos encontró 4 duplicados exactos, no solo el de la tostada. Se renombra una receta de cada par, con los mismos IDs: `snack-yogur-fruta` → «Tostada en airfryer con huevo, queso y patata» (lleva patata, 130 g, y menos queso, 60 g, que `snack-galletas-leche`; solo título); `snack-fruta-chocolate` → «Manzana asada en airfryer con cacao y almendras» (cacao 10 g, almendras 30 → 20 g; el ID ya apuntaba a chocolate; paso 2 actualizado con el cacao); `snack-barrita` → «Plátano asado en airfryer con cacao y chía» (chía 15 g; la avena no vale: tiene gluten y no es vegana, rompería las etiquetas vegano/sin_gluten de la receta; paso 2 actualizado); `snack-yogurt` → «Garbanzos crujientes en airfryer para picar» (ración pequeña de media mañana, 150 g, frente a los 360 g de `snack-barrita-leche`; solo título). Los comentarios [0023] van ANTES de cada `recipe(`, no entre el ID y el título: un comentario entre argumentos es válido en JS pero ciega los greps de auditoría de títulos. Verificado con script: 68 recetas, 0 duplicados exactos y 0 normalizados (sin tildes/mayúsculas).

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1` (import `Fragment`), `340-350` (nombres de ingredientes), `356-397` (badges, meta, ingredientes)
- Tipo de cambio: edición
- Detalle tecnico: pastilla «Airfryer» en las tarjetas de comida (una sola vez, si la receta lleva el tag; las 68 lo llevan), tras el badge del tipo de comida. Causa: los badges se construyen a mano desde booleanos derivados (`isVeg`, `isGlutenFree`) y nunca se renderiza `recipe.tags`, donde vive «airfryer»; Recetas sí lo muestra porque renderiza los tags con `visibleTags`. Meta de la comida en `.meta-item` (ver `styles.css`). Lista de ingredientes: ya no se une con `join(" · ")` (mismo «·» colgando); cada nombre va en su `.meta-item` con el «·» por delante salvo el primero, y el «+N más» como último item.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `265-274` (resumen del día), `301-321` (badges y meta del detalle)
- Tipo de cambio: edición
- Detalle tecnico: pastilla «Airfryer» en las tarjetas del detalle del día, misma causa que en Inicio (la tarjeta solo renderizaba el badge del tipo de comida y nunca `recipe.tags`); los badges van en un `<p>` para que queden en línea, como en Inicio (antes el badge era hijo directo del grid `.meal-card__body`). Meta de 4 datos (min, kcal, proteína, fibra) y resumen del día en `.meta-item`.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `222-236` (meta de la tarjeta)
- Tipo de cambio: edición
- Detalle tecnico: el separador «·» era un span suelto dentro de `.recipe-card__meta` (flex con wrap), así que podía partir la línea justo después de él («15 min · 162 kcal ·»). Ahora cada dato va en su `.meta-item` con el «·» por delante salvo el primero, con el separador en un span `aria-hidden` como antes.

- Archivo: `src/styles.css`
- Lineas afectadas: `370-384` (nueva regla `.meta-item`)
- Tipo de cambio: edición
- Detalle tecnico: `.meta-item { white-space: nowrap; }`. Cada dato de una línea de metadatos (con su separador «·» por delante, salvo el primero) no se rompe por dentro: la línea solo puede partirse ENTRE datos, nunca después de un separador, así que el «·» no queda colgando al final de línea ni solo al principio de la siguiente. Sin `overflow-x: hidden`: el salto sigue existiendo, pero siempre entre datos completos. Una línea puede empezar por «· 162 kcal», que es el comportamiento tipográfico estándar del separador.

- Archivo: `test/generator.test.ts`
- Lineas afectadas: `897-927` (nuevo describe)
- Tipo de cambio: edición
- Detalle tecnico: 61 → 63 tests, todos en verde. Nuevos [0023]: ningún título se repite (ni exacto ni normalizado sin tildes/mayúsculas) y las 4 recetas renombradas tienen el título que refleja sus ingredientes (fijado por ID).

- Archivo: `README.md`, `CHANGELOG.md`
- Tipo de cambio: edición
- Detalle tecnico: `README.md`: punto [0023] en «Cambios realizados». `CHANGELOG.md`: entrada [0023] con tabla de medias y trade-offs. `docs/tecnica.md` y `docs/manual-usuario.md` no se tocan: no documentan el renderizado de badges ni de metadatos (sin menciones a `visibleTags`, badges o «·»).

### Razones del cambio

- Dos recetas distintas con el mismo título son indistinguibles en Recetas, Inicio y Calendario aunque tengan kcal y precio distintos; el usuario las ve como un error de la app.
- La pastilla «Airfryer» es la marca visual de la [0022] y faltaba justo en las dos vistas principales (Inicio y Calendario); en Recetas ya estaba.
- El «·» colgando es el mismo defecto de composición que la [0011] ya corrigió en parte («3 min626 kcal»): los separadores no pueden ser tokens sueltos que partan la línea.

### Problemas resueltos

- 4 títulos duplicados (la auditoría encontró 3 pares más además del reportado).
- Pastilla «Airfryer» ausente en Inicio y Calendario.
- «·» colgando en las metadatos de las tarjetas (Recetas, Inicio, Calendario), el resumen del día de Calendario y la lista de ingredientes de Inicio.

### Decisiones tecnicas tomadas

- Renombrar por ingredientes reales, no por adornos: donde había una diferencia real (patata, cacao, chía, ración) el título la refleja; donde no la había (garbanzos 150 g frente a 360 g) se usa el rol («para picar») en vez de inventar un ingrediente.
- `snack-barrita` lleva chía y no avena: la avena tiene gluten y no es vegana, y habría roto las etiquetas vegano/sin_gluten de la receta y el test de permitidas por franja y dieta. La chía es vegana, sin gluten y sin alérgenos.
- No se extrae un componente compartido de metadatos ni se tocan Recetas más allá de su meta: el arreglo es local a cada página y usa la clase CSS compartida `.meta-item` como único punto común.
- No se tocan los textos con « · » de los heroes, las listas de «Cambiar receta» ni Compras: mismo patrón, pero no son líneas de metadatos de tarjetas y no fueron defectos observados; quedan como ocurrencias conocidas, no como defectos.
- Conteo «90 recetas»: investigado, sin arreglo inventado (ver abajo).

### Investigación del conteo 90/68 (sin cambio)

- Ambos contadores de Recetas leen el mismo array: el hero usa `recipes.length` y la lista `filteredRecipes.length` (sin filtros, igual a `recipes.length`). El catálogo importado tiene 68 recetas (`recipes.length === 68` en tests y en medidas).
- No hay ningún otro origen de recetas: ni segundo catálogo, ni fusión con `localStorage` (solo guarda overrides del calendario, semana y carrito), ni recetas de usuario.
- El service worker (`public/sw.js`, registrado en `src/main.tsx`) es network-first en navegaciones (el HTML siempre es fresco) y cache-first solo en recursos estáticos, pero los JS de Vite llevan hash de contenido nuevo en cada despliegue, así que un despliegue nuevo no puede servirse con el JS viejo cacheado; solo puede servir bundles ya servidos antes. En el historial del repo el catálogo ha tenido 50 recetas (antes de [0008]) o 68 (desde [0008]), nunca 90.
- La primera visita del navegador fue a las 19:37-19:38 UTC, justo cuando terminaba la subida de la [0022] (último commit 19:34 UTC, despliegue READY después): la hipótesis más plausible es un estado transitorio de propagación del despliegue o una lectura errónea de la capa de texto en la primera carga, pero no es verificable desde el código. No se cambia nada por ello; si vuelve a aparecer, hay que capturar el hash del bundle servido en ese momento (el HTML referencia `index-*.js`).

### Medidas (input por defecto: 1 persona, 30 días, 250 €; `medidas-0023-final.txt`)

- Pasivo 2153,1 kcal (100,1 %, 30/30 días dentro de ±5 %, boosters 168,4 kcal/día, 204,18 € dentro); Poco activo 2379,3 (100,0 %, 30/30, 166,1 kcal/día, 211,02 € dentro); Activo 2686,8 (99,9 %, 30/30, 149,6 kcal/día, 219,02 € dentro); Muy activo 3051,9 (99,4 %, 30/30, 163,7 kcal/día, 235,17 € ajustado).
- Vegano: Pasivo 2159,5 (100,4 %, 29/30 días dentro de ±5 %, 30/30 dentro de ±15 %), Poco activo 100,2 %, Activo 100,5 %. Vegetariano: Pasivo 100,6 %, Activo 99,9 %. Sin gluten: Pasivo 100,4 %, Activo 99,9 %, Muy activo 94,5 %.
- Matices frente a [0022]: vegano-Pasivo pasa de 30/30 a 29/30 días dentro de ±5 % (un día en 2290,8 kcal, +6,5 %; la media mejora de 101,0 % a 100,4 %); calcio de Pasivo 75,6 % → 74,0 % y vitamina E 77,0 % → 73,8 % (almendras 30 → 20 g en `snack-fruta-chocolate`); coste de Pasivo 212,13 → 204,18 € y de Poco activo 215,52 → 211,02 € (reoptimización del generador tras el cambio de merienda, no cambio de precios).
- Los 4 avisos de «recetas con sartén/horno/hervir/cocer en pasos» del script de medida son falsos positivos de su regex sin límites de palabra («cebolla» en 3, «Enrolla» en 1); el test [0022] con `\b` pasa.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador de las 4 rutas (móvil ~886 px y escritorio 1920 px) tras la subida: confirmar la pastilla «Airfryer» en Inicio y Calendario, los 4 títulos nuevos sin duplicados y que ninguna línea de metadatos termina en «·». La vista móvil quedó sin verificar tras la [0022] (ventana del navegador fija en 1920 px).

### Estado del proyecto

- Trabajo [0023] preparado y probado en local (`npm test` 63/63 en verde, `npm run build` OK, medidas por modo en `medidas-0023-final.txt`), pendiente de aprobación de subida a main.

---

## [0022] 2026-12-08 - feat: todas las recetas en airfryer y desayunos ligeros

### Contexto previo

Tras [0021] el plan quedaba cerca del objetivo en los 4 modos (medias 2152/2378/2683/3052 kcal, 99,4-100,1 %, todos los días dentro de ±5 %, compra 202/210/222/246 €). David pidió modificar Alimentación para que todas las recetas sean para airfryer y bajar los desayunos, porque apenas toma nada en el desayuno. Zeta propuso desayuno ligero ~150-170 kcal (del 25 % al 8 %) y airfryer solo donde tenga sentido; David eligió la opción literal: todas en airfryer aunque se pierdan sopas, pastas y ensaladas. El primer intento de trabajo se bloqueó al inicio porque el sistema avisó de que procesar ese código puede ejecutarlo y exigió confirmación expresa de David para seguir; no se creó `~/workspace/alimentacion-0022/`, no se modificó ni se subió nada, y el HEAD verificado seguía siendo `1e92c0a9` ([0021]). El 2026-12-08 a las 19:47 CET David confirmó expresamente que siguiera con la [0022] como hasta ahora, y el trabajo se relanzó con esa autorización. Base: main HEAD `1e92c0a9` ([0021]), clon verificado y limpio en `/tmp/alimentacion-0022-mirror`, copiado a `~/workspace/alimentacion-0022/work/` (sin `.git` ni `node_modules`). Sin subir nada a GitHub ni a Vercel: trabajo preparado y probado en local, pendiente de aprobación de subida.

### Cambios realizados

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `1-fin` (sección `recipes` regenerada; helper `recipe()` con tag automático)
- Tipo de cambio: reestructuración
- Detalle tecnico: las 68 recetas reescritas a airfryer con los mismos IDs (no se rompen los overrides del calendario): título, ingredientes, pasos y resumen. Cada receta tiene 4 pasos (precalentar a 180-200 °C 3 minutos; preparar en una sola capa en la cesta con un poco de aceite; cocinar X minutos a 180-200 °C removiendo o dando la vuelta a mitad; sacar y servir caliente) y el helper `recipe()` añade el tag `"airfryer"` automáticamente. Eliminadas sopas, pastas, arroces cocidos, ensaladas crudas y yogures/batidos sin cocinar; los sustitutos usan alimentos YA en el catálogo (pollo, tofu, huevo, patata, boniato, brócoli, zanahoria, garbanzos, pan, etc.), sin alimentos nuevos. Los 14 desayunos pasan de ~500 kcal a 153-233 kcal (media 184 kcal, ninguno por encima de 250): tostada en airfryer, huevo en molde, manzana/plátano asado, tortilla pequeña, tofu en dados, garbanzos crujientes, boniato asado. Media mañana (5) y merienda (12) también en airfryer. Raciones de comida/cena/merienda subidas con kcal baratas (patata, boniato, garbanzos, lentejas, pan, harina: 0,0002-0,0017 €/kcal frente a 0,0064 €/kcal del pollo) y recorte de la proteína cara en pasos del 10 % si el coste por ración supera 3,40 € (tope de `isRecipePlanCompliant`: 3,5 €). Medias reales por franja (permitidas): desayuno 184 / comida 866 / merienda 618 / cena 887 kcal (suma 2555); techos 233/1353/833/1313 kcal/día. Recetas permitidas por franja y dieta: vegano 7/9/5/5, vegetariano 14/14/12/8, sin gluten 10/18/6/8 (desayuno/comida/merienda/cena). La generación del catálogo se hizo con un script en Python (`/tmp/build_catalog_0022.py`, fuera del repo) que calcula kcal/coste reales desde los alimentos del catálogo y deriva las etiquetas de dieta desde los alimentos (vegano solo si TODOS los alimentos son veganos), para no dejar etiquetas incoherentes.

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `mealWeights`, `USAGE_PENALTY_KCAL`, `COST_SCORE_WEIGHT`, `BOOSTER_MAX_KCAL_PER_DAY`, `BOOSTER_MAX_TOTAL_KCAL_PER_DAY`, `scaleRecipeIngredients`, `buildDayPlan`, `applyBoosterPlan`, `generateMonthlyPlan`, `buildWeeklyShopping`
- Tipo de cambio: edición
- Detalle tecnico: `mealWeights` 25/30/20/25 → 7/34/24/35 (medias reales del catálogo nuevo 184/866/618/887 kcal, suma 2555; con el peso viejo el desayuno tendría 538 kcal de presupuesto en Pasivo y ninguna receta llegaría ni a la mitad). Los boosters se mueven del desayuno a la comida: reserva de kcal en el presupuesto de comida (`buildDayPlan`, parámetro renombrado a `lunchReserveKcalPerPerson`), destino de `applyBoosterPlan` (fusión con la línea existente de la comida) y todos los comentarios; con desayunos de ~184 kcal la reserva (~150-170 kcal/día) no cabía en el desayuno. Tope de energía por booster 50 → 90 kcal/día y tope total 100 → 170 kcal/día: con 50 el calcio quedaba fuera (leche 200 g = 84 kcal no cabía tras vitamina C + D + E, ~84 kcal/día) y el calcio final era 54 % en Pasivo; con 90/170 cabe la leche y sube al 76 %. Penalización por repetir recetas 100 → 50 kcal: con 100, Muy activo se quedaba en 93,7 % (17/30 días dentro de ±5 %) porque la suma de medias del catálogo (2555) está mucho más cerca del objetivo de Pasivo (2150) que en [0021] (~2600) y Muy activo necesita repetir las recetas más energéticas; con 50 llega al 99,4 % (30/30). Se probaron 75 y 60 como intermedios: 75 daba Pasivo 101,0 % y vegetariano-Pasivo 106,4 % (17/30) tras un cambio de merienda, y 60 daba Pasivo 29/30 y vegetariano-Pasivo 27/30; 50 es el punto más limpio y estable. Peso del coste 70 → 100: con 70, Muy activo se iba a 250,72 € (por la leche de los boosters, 6 L/mes); con 100 vuelve a 235,17 € sin perder precisión. Eliminada la sustitución sin gluten de la pasta en `scaleRecipeIngredients` (y en `CalendarPage`/`HomePage`): ninguna receta usa pasta desde [0022] y `gluten_free_pasta` no existe en el catálogo (`foodMap`), así que esa rama era código muerto que además perdía las kcal de la pasta en modo sin gluten. `wasteTips` sin arroz/lentejas («Reserva sobrantes de la airfryer (pollo, patata o garbanzos)...»).

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `tagLabels`, `usePageMeta`, hero
- Tipo de cambio: edición
- Detalle tecnico: etiqueta visible «Airfryer» en cada tarjeta y en el detalle (entrada `airfryer: "Airfryer"` en `tagLabels`), hero «Todas se cocinan en airfryer» y meta description con airfryer. Sin filtro/chip «Airfryer»: filtraría siempre las 68 recetas; la búsqueda sí encuentra «airfryer».

- Archivo: `test/generator.test.ts`
- Lineas afectadas: `1-fin` (7 tests nuevos, adaptaciones)
- Tipo de cambio: edición
- Detalle tecnico: 54 → 61 tests, todos en verde. Nuevos [0022]: tag airfryer en las 68 recetas; todos los pasos mencionan la airfryer y al menos uno lleva temperatura en °C; ningún paso menciona sartén/horno/hervir/cocer/sopa (con límites de palabra: «cebolla» y «enrolla» contienen «olla» pero no son la olla); ningún desayuno supera 250 kcal (media 150-210); al menos 4 recetas permitidas por franja y dieta (vegano 7/9/5/5, vegetariano 14/14/12/8, sin gluten 10/18/6/8); boosters en la comida (desayuno sin extras, comida con ~168 kcal/día en Pasivo, tope 170); plan en los 4 modos dentro de ±5 % de media con desayunos ligeros. Adaptados: escalado por personas (cena en vez de comida, que ahora lleva boosters); ordenación por modo (densidad mayor `lunch-quinoa-ensalada` 13,64 g/100 kcal, antes `lunch-sopa-fideos` 7,55; `lunch-pasta-tomate` 1151 kcal antes que `lunch-quinoa-verduras` 865 en poco_activo); tope de boosters 170 kcal/día; variedad ≥ 6 (antes 8); vegano llega a Activo (techo 3057 kcal/día: 220 + 1122 + 771 + 944, Muy activo 94,7 %) y sin gluten Poco activo 100,0 %.

- Archivo: `README.md`, `docs/tecnica.md`, `docs/manual-usuario.md`, `CHANGELOG.md`
- Tipo de cambio: edición
- Detalle tecnico: `README.md`: punto [0022] en «Cambios realizados». `docs/tecnica.md`: pasos 3 y 6 del algoritmo (airfryer, desayunos ligeros, pesos 7/34/24/35, boosters en la comida, topes 90/170). `docs/manual-usuario.md`: airfryer y desayuno ligero en «Qué muestra la aplicación». `CHANGELOG.md`: entrada [0022] con tabla de medias y trade-offs.

### Razones del cambio

- Decisión literal de David: todas las recetas en airfryer aunque se pierdan sopas, pastas y ensaladas; desayunos bajos porque apenas toma nada en el desayuno.
- Con desayunos de ~184 kcal los boosters no cabían en el desayuno: la reserva (~150-170 kcal/día) dejaba al desayuno sin margen para elegir receta, así que se mueven a la comida, la franja mayor.
- El tope de 50 kcal por booster y 100 kcal en total, válido en [0021], dejaba fuera el calcio en el catálogo nuevo (sin leche ni yogur en ninguna receta, el calcio base cayó al ~54 %): la leche (200 g = 84 kcal) necesitaba 90/170 para caber.

### Problemas resueltos

- Activo 94,0 % y Muy activo 84,4 % en la primera medida del catálogo nuevo (suma de medias 2186 kcal, demasiado cerca del objetivo de Pasivo): se subieron las raciones de comida/cena/merienda con kcal baratas (suma final 2555) y se bajó la penalización por uso a 50.
- Merienda sin extremo bajo (tras subir todas las meriendas, Pasivo se fue a 106,3 % y vegetariano-Pasivo a 115,4 %): se revirtieron 4 meriendas a ligeras (278-518 kcal) y la merienda quedó bimodal (4 bajas, 8 altas), Pasivo volvió a 100,0 %.
- Calcio de Pasivo en 54 % por el tope total de boosters: subido a 170, ahora 76 %.
- Coste de Muy activo en 250,72 € (por encima de 250 €): peso del coste 70 → 100, ahora 235,17 €.
- Código muerto de la sustitución sin gluten de la pasta (`gluten_free_pasta` inexistente).

### Decisiones tecnicas tomadas

- Mismos 68 IDs de receta: no se rompen los overrides del calendario.
- Sin alimentos nuevos en el catálogo: todos los sustitutos usan alimentos ya existentes con precio y nutrientes.
- Tag «airfryer» automático en el helper `recipe()`, no receta por receta.
- Sin filtro «Airfryer» en Recetas: las 68 recetas lo tienen, el filtro no filtraría nada.
- Variedad mínima por franja en el test: 8 → 6. El catálogo airfryer es bimodal por franja (rung bajo ~300-500 kcal y rung alto ~700-1350 kcal) y cada modo usa el rung cercano a su presupuesto: Pasivo rota 6 cenas y 7 meriendas, Muy activo 9-11 por franja. Con ≥ 8 el test fallaba en Pasivo aunque el plan sea correcto (30/30 días dentro de ±5 %).
- Topes de boosters 90/170 (antes 50/100): el compromiso de [0021] (mejor un micronutriente algo bajo que +271 kcal/día) se mantiene — el zinc sigue sin booster (sus dosis eficaces cuestan 58-271 kcal/día) — pero el calcio y la vitamina E vuelven a caber.

### Dependencias anadidas o eliminadas

- ninguna.

### Configuraciones alteradas

- ninguna.

### Proximos pasos pendientes

- Aprobación de David para subir a main (envíos agrupados propuestos en el informe de entrega; `upload.py` preparado en `~/workspace/alimentacion-0022/upload.py`, SIN ejecutar).
- Comprobación visual en navegador de las 4 rutas tras la subida (móvil y escritorio), como en [0011]-[0021]: anillo ~100 % en los 4 modos, etiquetas «Airfryer» visibles en Recetas, sin regresiones.
- Calcio vegetariano-Pasivo en 42 % y B12 vegana en 25 %: si David quiere subirlos, habría que valorar un alimento con calcio/B12 apto para esas dietas o aceptar el compromiso (la levadura nutricional sigue excluida por coste/disponibilidad).
- La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) sigue fuera como posible siguiente paso.

### Estado del proyecto

- Trabajo [0022] preparado y probado en local, SIN subir: `npm test` 61/61 en verde, `npm run build` OK. Medias por modo 2151/2377/2687/3052 kcal (100,0 %/99,9 %/99,9 %/99,4 %), todos los días dentro de ±5 %, compra 212/216/219/235 € (dentro de 250 €). Vegano llega a Activo (100,5 %); sin gluten llega a Activo (99,9 %) y Muy activo queda en 94,5 % por techo del catálogo. Pendiente de aprobación de subida y de verificación visual en el despliegue.

---

## [0021] 2026-12-08 18:49:00 +01:00 - fix: el plan generado se acerca al objetivo de kcal en los 4 modos (selección por presupuesto, tope de kcal en boosters, macros coherentes)

### Contexto previo

Tras [0020] la verificación visual mostró que el plan generado en Pasivo daba de media ~2800–2976 kcal/día frente al objetivo de 2150 (anillo 2808/2150, 131 %), mientras que en Activo el ajuste era mucho más cercano (2742/2690, 102 %). David aprobó ajustar el generador para que el plan quede cerca del objetivo en todos los modos. La investigación [0021] (`workspace/alimentacion-0021/investigacion-0021.md`) midió la causa raíz ejecutando el generador real (HEAD `17cbc13a`, tras [0020]) con esbuild+node en /tmp, reproduciendo exactamente día 1 Pasivo 2808 kcal y día 1 Activo 2742 kcal: el generador no tenía ningún presupuesto de kcal — elegía las recetas por round-robin determinista (`selectRecipeForDay`, `generator.ts:234-239`) sobre el catálogo filtrado y luego los boosters añadían ~370 kcal/día extra sin contabilizar energía. La kcal diaria resultante (~2600 base + ~370 boosters ≈ 2800–2980) era prácticamente independiente del objetivo; solo cambiaba el denominador al cambiar de modo. Activo y Muy activo generaban el plan idéntico (mismo criterio de ordenación; el objetivo no influía en la selección). Además los macros sumaban un 5,7 % menos que la kcal declarada (Pasivo 95 g proteína + 250 g hidratos + 72 g grasa = 2028 kcal, no 2150) y `mealWeights` (25/35/10/30) solo se usaba para escribir la nota "Objetivo aproximado del bloque", nunca para elegir. La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) seguía fuera como posible siguiente paso.

#### Cambios realizados

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `mealWeights`, `selectRecipeForDay` (eliminado) + `buildDayPlan` (reescrito), `calculateBoosterGramsPerPerson`, `applyBoosters` (dividido en `planBoosters` + `applyBoosterPlan` + `boosterKcalPerPersonPerDay`) y `generateMonthlyPlan`
- Tipo de cambio: edicion
- Detalle tecnico: `mealWeights` pasa a desayuno 0,25 / comida 0,30 / merienda 0,20 / cena 0,25 (pesos realistas derivados del catálogo permitido, medias reales por franja ~27/27/19/27; con el peso viejo la merienda tenía 215 kcal de presupuesto en Pasivo y 0 de 12 meriendas permitidas están por debajo de esa cifra, mínimo 225 kcal, media 467). `selectRecipeForDay` se elimina (el throw de `generateMonthlyPlan` ya garantiza listas no vacías). `buildDayPlan` elige las 4 recetas del día de forma conjunta: evalúa todas las combinaciones (una receta permitida por franja, 13×13×12×10 ≈ 20.000 por día, dos pasadas sin almacenar) y elige la de menor puntuación: |total del día − objetivo del día| + 0,5 × Σ|kcal de la franja − presupuesto de la franja| + 100 × Σ usos previos de cada receta en su franja + 70 × Σ coste por ración, con desempate por coste entre las casi-mejores (ventana 15 kcal) y orden de lista (sesgo de [0020]) como desempate final. La penalización por uso se topa en 3 usos solo en franjas con menos de 8 recetas permitidas. El presupuesto de desayuno descuenta la kcal real de los boosters de ese día (reserva). La nota "Objetivo aproximado del bloque" pasa a reflejar el presupuesto real de la franja (con reserva en desayuno). Todo determinista, sin azar; las kcal por ración se calculan una sola vez por generación (`kcalByRecipeId`, `ingredientsToNutrients` sobre ingredientes tal cual, `servings: 1`) y se comparan en términos por persona (independiente de `input.people`). DESVIACIÓN respecto a la propuesta de la investigación (glotona por franja contra el presupuesto acumulado): al implementarla, la última franja (cena) no podía compensar lo elegido antes — con penalización por uso 100, un día de Pasivo salía a 2576 kcal (+19,8 %) por una cena forzada de 941 kcal, y la variedad de cena se quedaba en 7 recetas (la banda ±20 % solo contiene 2 desayunos y 2 cenas en Pasivo; la banda ±30 % solo 6 y 4). La elección conjunta resuelve ambas cosas (rango Pasivo 2122–2190 kcal, todos los días dentro de ±5 %; variedad 8–13 por franja) al precio de ~0,3 s por plan.
- Archivo: `src/lib/generator.ts` (boosters)
- Lineas afectadas: `BOOSTER_MAX_KCAL_PER_DAY` y `BOOSTER_MAX_TOTAL_KCAL_PER_DAY` (nuevos), `calculateBoosterGramsPerPerson`, `planBoosters` y `applyBoosterPlan` (nuevos, antes `applyBoosters`)
- Tipo de cambio: edicion
- Detalle tecnico: `calculateBoosterGramsPerPerson` devuelve null si la dosis calculada (mínimo entre déficit y tope 25 %, redondeada hacia abajo a múltiplos de 5 g) aporta más de 50 kcal/día por persona; el llamador prueba el siguiente candidato y si ninguno cabe el nutriente queda sin refuerzo (el tope del 25 % se mantiene; se añade el tope de kcal). `planBoosters` es la selección del antiguo `applyBoosters` sin mutar días (mismo bucle secuencial por nutriente en orden `nutrientKeys`, con actualización de totales acumulados tras cada booster para los nutrientes de propina) y añade el tope total: si un booster haría superar 100 kcal/día por persona entre todos, se prueba el siguiente candidato. `applyBoosterPlan` aplica una lista fija a unos días (escalado por personas, fusión con la línea existente del desayuno, recálculo de totales). `generateMonthlyPlan` genera en tres fases: días sin reserva → boosters planificados sobre sus totales → días regenerados con la reserva de esos boosters → segunda planificación sobre los nuevos totales → días definitivos con la reserva de la segunda lista y esos boosters aplicados. La segunda planificación existe porque los desayunos más ligeros de la fase 2 pueden dejar algún nutriente por debajo del 90 % que en la fase 1 no lo estaba (el calcio de Pasivo pasaba del 86,5 % sin booster al 99,1 % con él).
- Archivo: `src/lib/nutrition.ts`
- Lineas afectadas: `defaultDailyTarget (carbs 250 → 280)` y `lifestyleEnergyMacros (hidratos por modo)`
- Tipo de cambio: edicion
- Detalle tecnico: hidratos por modo 280/310/351/400 g (antes 250/278/313/357); proteína y grasa no cambian. Las sumas (4/4/9) quedan: Pasivo 95×4+280×4+72×9 = 2148 (−2 kcal), Poco activo 2380 exacto, Activo 2690 exacto, Muy activo 136×4+400×4+103×9 = 3071 (+1 kcal). Las kcal declaradas (2150/2380/2690/3070) no cambian. `defaultDailyTarget()` también pasa a 280 g de hidratos (lo usa `emptyPlan` en `PlannerProvider.tsx` como plan vacío de reserva; debe coincidir con Pasivo). Se elimina la nota preexistente que documentaba la incoherencia.
- Archivo: `test/generator.test.ts`
- Lineas afectadas: `imports (+ingredientsToNutrients)`, `lifestyleTargets (hidratos)`, 2 asserts de hidratos (pasivo 250 → 280, muy_activo 357 → 400) y `2 describes nuevos al final`
- Tipo de cambio: edicion
- Detalle tecnico: 24 tests nuevos (54 en total). Por modo (bucle sobre `lifestyleTargets`, plan generado una vez por modo y compartido por sus 5 tests): media diaria dentro de ±5 %, cada día dentro de ±15 %, boosters ≤ 100 kcal/día (helper `boosterKcalPerDay`: total del día menos suma de recetas base escaladas), variedad ≥ 8 recetas distintas por franja y compra ≤ 250 €. Además: macros que suman el objetivo (±2 kcal); vegano Pasivo ±5 % y Poco activo ±10 %; techo vegano con helper `maxAchievableDayKcal` (suma de la receta más energética permitida por franja = 2305 kcal < 2690 y < 3070) y assert de que vegano Activo y Muy activo generan el mismo plan; sin gluten ±5 % hasta Activo y ±10 % en Muy activo. Los 30 tests existentes no se adaptaron salvo los 3 asserts de hidratos (los demás no dependen de los gramos de hidratos ni del orden de recetas).
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0021] nueva`, `punto nuevo en README` y `tabla de modos en README y manual-usuario`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0021] siguiendo la regla de continuidad del repositorio. `README.md`: punto nuevo en "Cambios realizados", tests 30 → 54 y tabla de modos con los hidratos nuevos (280/310/351/400). `docs/manual-usuario.md`: misma tabla de modos actualizada. `docs/registro-continuidad.md`: esta entrada y corrección de la línea de estado de [0020] (ver "Estado del proyecto").
- Archivo: `docs/manual-usuario.md`
- Lineas afectadas: `tabla de objetivos por modo`
- Tipo de cambio: edicion
- Detalle tecnico: hidratos 250/278/313/357 → 280/310/351/400 g. Nada más.

### Razones del cambio

- El objetivo de kcal es lo que ve el usuario (anillo, hero, calendario): un plan que genera 2976 kcal con objetivo 2150 hace que el anillo marque 138 % todos los días y desacredita la app.
- La selección por presupuesto no toca raciones (escalar gramos rompería precios/cantidades y la intuición de "1 ración") ni el catálogo: el catálogo ya permite clavar el objetivo eligiendo bien (existen combinaciones exactas al kcal en los 4 modos).
- El tope de kcal en boosters recorta el sumando más fácil y más distorsionador (+370 kcal/día, casi todo garbanzos para zinc) sin tocar el tope del 25 % por nutriente.

### Problemas resueltos

- El plan generado superaba el objetivo en Pasivo (+38 %) y quedaba por debajo en Muy activo (−9 %), con el mismo plan en Activo y Muy activo.
- Los macros sumaban un 5,7 % menos que la kcal declarada en los 4 modos.
- `mealWeights` era un presupuesto decorativo: solo alimentaba una nota y nunca filtraba, ordenaba ni escalaba nada.

### Decisiones tecnicas tomadas

- Elección conjunta del día en vez de glotona por franja (desviación documentada en "Cambios realizados"): la glotona cumplía la media pero dejaba días fuera de ±15 % por la cena y variedad 7 en cena.
- Tope de 50 kcal por booster y 100 kcal en total entre todos: el total se garantiza por construcción, no por suerte (las dosis de los boosters saltan de forma discreta y sin el tope total el máximo por modo oscilaba entre 90 y 102 según la selección). Prioridad del tope total: el orden de `nutrientKeys` (la vitamina D, con cobertura ~20-40 %, se refuerza antes que el magnesio, que es el que se cae cuando el total no da para todo).
- Segunda planificación de boosters (tres fases en total) para no decidir con totales obsoletos.
- Penalización por uso topada en 3 usos solo en franjas con menos de 8 recetas permitidas (vegano Pasivo pasaba del 89,6 % al 97,2 % con el tope). Con 8+ recetas no se topa, para que la rotación no se agote a mitad de mes.
- Coste (70 kcal por euro de coste por ración) como término de la puntuación, no como filtro: sin él Muy activo se iba a ~254 €/mes por el redondeo a packs; con él queda en 245,52 €. El coste mensual real se calcula por packs (`toShoppingList`), así que el coste por ración es una aproximación.
- Pesos de franja 25/30/20/25 en vez de mantener 25/35/10/30 con tolerancia amplia: con el peso viejo 0 de 12 meriendas están por debajo de 215 kcal.
- No se toca `src/styles.css`, ni `PlannerProvider.tsx`, ni los filtros de dieta/alergias, ni `isRecipePlanCompliant`, ni el catálogo, ni las claves de localStorage, ni la lógica de overrides (`applyOverridesToDays` y su copia inline en `CalendarPage.tsx:50-84` siguen intactas; los overrides guardan ids por hueco, así que sobreviven al cambio de selección base; los 4 tests de overrides siguen en verde). El sesgo por modo de [0020] se conserva como desempate final (orden de las listas en `getAllowedRecipesByMeal`). La generación tarda ~0,3 s por plan (tres fases × ~20.000 combinaciones por día); los tests pasan de ~1 s a ~25 s.
- La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) NO se implementa en este lote: queda como siguiente paso, a decidir por David.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY, comprobando también los chunks lazy, no solo el bundle principal (lección del [0016]).
- Inspección visual en navegador de las 4 rutas tras el [0021], en móvil (vista estrecha) y en escritorio ancho, comprobando que el anillo de Inicio marca ~100 % en los 4 modos, que al cambiar de modo y regenerar cambia el menú y el objetivo, y que no hay regresiones visuales.
- Decidir el siguiente paso: distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes), fuera de [0021].
- Zinc (58–85 %) y vitamina E (56–64 %) quedan sin booster por el tope de kcal (compromiso elegido, ver "Consecuencias conocidas" en el CHANGELOG); si David lo considera insuficiente, las opciones son subir el tope por booster, añadir alimentos densos en zinc/vitamina E al catálogo, o aceptar la cobertura actual.
- Vegano Activo/Muy activo no llega al objetivo por techo del catálogo (máx. 2305 kcal/día): harían falta recetas veganas más energéticas o servir la `media_manana` (5 recetas que `mealOrder` no incluye).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Ajuste [0021] preparado en local (`workspace/alimentacion-0021/stage/`); pendiente de subida a `main`, despliegue en Vercel e inspección visual en navegador. Validación local en copia de trabajo: `npm test` 54/54 en verde (30 existentes + 24 nuevos), `tsc -b` sin errores y `vite build` en verde. Base: HEAD `17cbc13a` de `main` (tras [0020]); los archivos base se leyeron con el conector de GitHub y la validación se hizo sobre esa copia con `npm install` de esbuild/typescript en local (sin tocar el repo, sin clon git). Medias medidas (input por defecto, 1 persona, 30 días, 250 €): Pasivo 2152 (100,1 %), Poco activo 2378 (99,9 %), Activo 2683 (99,7 %), Muy activo 3052 (99,4 %); antes 2976/2980/2786/2786 (138 %/125 %/104 %/91 %). Todos los días dentro de ±5 %; boosters 52/56/56/100 kcal/día (máx. 99,5); costes 201,66/210,14/222,48/245,52 €.
- CORRECCIÓN [0021] a la entrada [0020] de este registro: su "Estado del proyecto" decía "pendientes de subida a `main`" aunque [0020] ya está subida y en vivo (HEAD `17cbc13a`, despliegue READY, verificación visual hecha el 2026-12-08). La línea queda corregida en esta entrada; el texto original de [0020] se conserva debajo salvo esa línea.

---

## [0020] 2026-12-08 18:10:00 +01:00 - feat: modos de vida (Pasivo / Poco activo / Activo / Muy activo) con objetivo diario y sesgo de recetas

### Contexto previo

Desde 2026-12-08 David está en modo de vida pasivo: sin ejercitarse, trabajando desde casa lunes, martes y miércoles, y en oficina jueves y viernes. Pidió añadir modos de vida a Alimentación para que el plan generado cambie según el modo elegido. El trabajo [0020] quedó en curso con 4 modos por nivel de actividad (Pasivo por defecto, Poco activo, Activo, Muy activo). El objetivo diario era una constante fija en `src/lib/nutrition.ts:60-76` (`defaultDailyTarget()`: 2150 kcal, 95 g proteína, 250 g hidratos, 72 g grasa, 30 g fibra por persona/día), sin BMR/TDEE ni factor de actividad, y `generateMonthlyPlan` (`src/lib/generator.ts:544-546`) la usaba y escalaba por personas y días. La selección de recetas era rotación cíclica determinista en `selectRecipeForDay` (`generator.ts:151-156`), ordenada solo por `preferredCuisineBonus` (`generator.ts:48-58`). La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) quedó fuera de [0020] como posible siguiente paso.

#### Cambios realizados

- Archivo: `src/types.ts`
- Lineas afectadas: `tipo LifestyleMode + LIFESTYLE_MODES (nuevos, tras DietPreference)` y `campo lifestyle en GeneratorInput`
- Tipo de cambio: edicion
- Detalle tecnico: `export type LifestyleMode = "pasivo" | "poco_activo" | "activo" | "muy_activo";` y `LIFESTYLE_MODES` con etiqueta y descripción corta por modo (pasivo "Pasivo / Sedentario" / "Sin ejercicio, trabajo de despacho"; poco_activo "Poco activo" / "Paseos y 1-2 días de ejercicio ligero a la semana"; activo "Activo" / "Ejercicio 3-5 días a la semana"; muy_activo "Muy activo" / "Entrenamiento intenso casi a diario"). `GeneratorInput` gana el campo `lifestyle: LifestyleMode`.
- Archivo: `src/lib/nutrition.ts`
- Lineas afectadas: `tabla lifestyleEnergyMacros + lifestyleDailyTarget (nuevos, tras defaultDailyTarget)`
- Tipo de cambio: edicion
- Detalle tecnico: tabla exacta por persona y día — pasivo 2150 kcal / 95 g / 250 g / 72 g; poco_activo 2380 / 105 / 278 / 80; activo 2690 / 119 / 313 / 90; muy_activo 3070 / 136 / 357 / 103. `lifestyleDailyTarget(mode)` parte de `defaultDailyTarget()` y sustituye solo energía y macros con spread, así que fibra (30 g) y micronutrientes son iguales en todos los modos, sin escalar. Pasivo devuelve exactamente los valores de `defaultDailyTarget()`. Importa `LifestyleMode` de `../types`. La inconsistencia preexistente (los macros suman 2028 kcal, no 2150) NO se corrige en este lote, por encargo expreso.
- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `helper sortRecipesByLifestyle + recipeEnergyMetrics (nuevos, antes de getAllowedRecipesByMeal)`, `getAllowedRecipesByMeal` y `generateMonthlyPlan (línea del perPersonTarget)`
- Tipo de cambio: edicion
- Detalle tecnico: `generateMonthlyPlan` usa `lifestyleDailyTarget(input.lifestyle ?? "pasivo")`; el `?? "pasivo"` es compatibilidad para inputs antiguos sin el campo (generan el plan por defecto de 2150 kcal). `sortRecipesByLifestyle(recipes, mode, preferences = [])` es puro y exportado: pasivo devuelve `[...inputRecipes]` (mismo orden, sin mutar); poco_activo ordena por kcal/ración descendente con orden estable (índice de entrada como desempate); activo y muy_activo ordenan por densidad proteica (g proteína / 100 kcal) descendente, desempate por kcal/ración descendente y bonus de preferencia como desempate final, luego índice. Las métricas se calculan con `ingredientsToNutrients` sobre los ingredientes tal como vienen en el catálogo (todas las recetas tienen `servings: 1`, así que kcal de la receta = kcal por ración; la densidad es independiente de las raciones) y se memoizan por id en un `Map` dentro de cada llamada; `getAllowedRecipesByMeal` la aplica una vez por generación (4 grupos), nunca por día. `getAllowedRecipesByMeal` sigue ordenando primero por `preferredCuisineBonus` y luego aplica el sesgo; en pasivo el resultado es idéntico al anterior. No se tocan los filtros de dieta/alergias, `isRecipePlanCompliant` ni los boosters (tope 25 %).
- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `initialInput (1 línea: lifestyle)`
- Tipo de cambio: edicion
- Detalle tecnico: `initialInput` añade `lifestyle: "pasivo"`. Nada más: `preferenceOptions` no cambia y `emptyPlan` sigue usando `defaultDailyTarget()`, que coincide con el objetivo pasivo del `initialInput`.
- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `import de LIFESTYLE_MODES`, `hasUnappliedChanges`, `hero`, `botón de configuración` y `5.º form-group (nuevo)`
- Tipo de cambio: edicion
- Detalle tecnico: 5.º `.form-group` en el `.form-grid` con `<label htmlFor="form-lifestyle">Modo de vida</label>` y `<select id="form-lifestyle" value={formState.lifestyle}>` con las 4 opciones generadas desde `LIFESTYLE_MODES` (etiqueta visible, descripción en `title`); `onChange` guarda `event.target.value as LifestyleMode`. `hasUnappliedChanges` añade `formState.lifestyle !== plan.input.lifestyle`. El botón que abre el formulario dice ahora "Cambiar personas, días, presupuesto, alergias o modo de vida". El hero añade `· {LIFESTYLE_MODES[plan.input.lifestyle ?? "pasivo"].label}` junto a días/personas/presupuesto. Reutiliza las clases CSS existentes; `src/styles.css` no se toca.
- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `import de LIFESTYLE_MODES` y `hero (1 línea)`
- Tipo de cambio: edicion
- Detalle tecnico: el hero pasa de "{días} días · {semanas} semanas" a "{días} días · {semanas} semanas · {etiqueta del modo}". La sección de impresión (`print-only`) no se toca.
- Archivo: `test/generator.test.ts`
- Lineas afectadas: `defaultInput (1 línea: lifestyle)`, `imports` y `3 describes nuevos al final`
- Tipo de cambio: edicion
- Detalle tecnico: `defaultInput` con `lifestyle: "pasivo"`. 15 tests nuevos (30 en total): objetivo diario exacto por modo con tabla (4 modos en bucle + pasivo exacto, 5 tests), input sin campo `lifestyle` (borrado con `delete` sobre copia `Partial`, genera 2150 kcal), cambio pasivo → muy_activo (`dailyTarget` 2150→3070, `monthlyTarget` 64500→92100 kcal, proteína 136×30) y plan completo por modo (3 tests), y ordenación (7 tests): pasivo conserva el orden de entrada y no muta el array; activo ordena por densidad descendente con recetas reales (`lunch-sopa-fideos` 8,49 g/100 kcal antes que `lunch-menestra` 2,27, y densidad no creciente en toda la lista); muy_activo con el mismo criterio (primero `lunch-sopa-fideos`); poco_activo por kcal descendente (`lunch-pasta-tomate` 1165 kcal antes que `lunch-quinoa-verduras` 509, y kcal no crecientes); par construido (tofu 100 g: 144 kcal, densidad 12,01; pan 300 g: 741 kcal, densidad 3,56 — activo pone el tofu primero, poco_activo el pan); y desempate final por bonus con dos recetas de idénticos ingredientes y distinta cocina. Los 15 tests existentes no se adaptaron: ninguno depende del orden de recetas de forma que el sesgo pasivo (sin cambio) los afecte.
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0020] nueva` y `puntos nuevos en README`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0020] siguiendo la regla de continuidad del repositorio. `README.md`: punto nuevo en "Cambios realizados", valor por defecto con el modo Pasivo y tests 15 → 30. `docs/manual-usuario.md`: paso nuevo "Elegir el modo de vida" en "Pasos de uso" y sección "Modo de vida" con la tabla de objetivos y el efecto en las recetas.

### Razones del cambio

- El plan de una persona pasiva y el de una persona que entrena casi a diario no deberían tener el mismo objetivo de 2150 kcal: el modo ajusta el objetivo diario (y con él el mensual, la cobertura y el anillo de kcal del día) sin tocar dieta, alergias, presupuesto ni personas.
- El sesgo de recetas hace que el cambio de modo se note también en el menú, no solo en las cifras: con más actividad, las recetas con más proteína por kcal suben en la rotación; con poca actividad, suben las más energéticas. En pasivo el menú no cambia en absoluto.
- Pasivo es el modo por defecto y reproduce exactamente el comportamiento anterior, así que los planes ya generados y los 15 tests existentes no cambian.

### Problemas resueltos

- El generador ignoraba el nivel de actividad: todo el mundo recibía el mismo objetivo de 2150 kcal y la misma rotación de recetas.

### Decisiones tecnicas tomadas

- Tabla fija de objetivos por modo, no BMR/TDEE con peso/edad/sexo: la app no pide esos datos y el encargo definía los 4 valores exactos. La fibra y los micronutrientes no escalan con el modo.
- No se corrige la inconsistencia preexistente de los macros (suman 2028 kcal, no 2150): los macros son gramos fijos independientes, y el encargo lo excluía expresamente.
- El sesgo solo reordena; no filtra ni cambia raciones. La rotación cíclica (`selectRecipeForDay`) sigue igual, así que el efecto del sesgo es que las recetas favorecidas aparecen antes en cada ciclo semanal. Los boosters no se tocan (solo micronutrientes y fibra, tope 25 %).
- `sortRecipesByLifestyle` recibe las preferencias como tercer parámetro opcional para poder testear el desempate final por bonus sin pasar por `getAllowedRecipesByMeal`.
- `LIFESTYLE_MODES` vive en `src/types.ts` (junto al tipo) para que Inicio y Calendario compartan etiquetas y descripciones sin duplicarlas.
- El `formState` sigue sin persistir en `localStorage` (como el resto del formulario): el modo elegido se aplica al pulsar "Generar nuevo plan", igual que personas, días, presupuesto y alergias.
- La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) NO se implementa en este lote: queda como siguiente paso, a decidir por David.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY, comprobando también los chunks lazy, no solo el bundle principal (lección del [0016]).
- Inspección visual en navegador de las 4 rutas tras el [0020], en móvil (vista estrecha) y en escritorio ancho, comprobando el selector "Modo de vida" en Inicio, el modo en el hero de Inicio y Calendario, y que cambiar de modo y regenerar cambia el objetivo del anillo y el orden de recetas.
- Decidir el siguiente paso: distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes), fuera de [0020].
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Modos de vida [0020] subidos a `main` (commit `17cbc13a`) y en vivo con despliegue READY; inspección visual en navegador hecha el 2026-12-08 (móvil y escritorio). [CORREGIDO en [0021]: esta línea decía "pendientes de subida a `main`" por error; la subida y la verificación ya estaban hechas cuando se escribió la entrada.] Validación local en copia de trabajo: `npm test` 30/30 en verde (15 existentes + 15 nuevos), `tsc -b` sin errores y `vite build` en verde. El clon local por git no se usó: los archivos base se leyeron de `main` (HEAD 1ba3d637, tras [0019]) con el conector de GitHub y la validación se hizo sobre esa copia con `npm install` de esbuild/typescript en local (sin tocar el repo).

---

## [0019] 2026-12-08 17:38:00 +01:00 - fix: badge de Inicio con texto corto «En presupuesto» / «Sobre presupuesto» (unificación con Compras)

### Contexto previo

Tras el [0018] el badge «Por persona» de Compras ya usa el texto corto «En presupuesto» / «Sobre presupuesto», y la comprobación visual móvil tras el [0018] confirmó la píldora en una sola línea con la tarjeta «Por persona» a la misma altura. Quedó pendiente, como decisión aparte documentada en [0018], unificar el texto corto también en el badge de Inicio: el mapa `budgetStatusLabel` de `src/app/PlannerProvider.tsx` seguía con «Dentro del presupuesto» / «Por encima del presupuesto» (alimenta el badge de Inicio en `HomePage.tsx:272`) y su documentación en `docs/manual-usuario.md` (líneas 34 y 38) listaba los mismos dos valores largos. David aprobó ahora la unificación. El cambio es solo de texto en `PlannerProvider.tsx` y en el manual, sin tocar CSS.

### Cambios realizados

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `22` y `24` (dos líneas, mapa `budgetStatusLabel`)
- Tipo de cambio: edicion
- Detalle tecnico: el mapa pasa de «Dentro del presupuesto» / «Por encima del presupuesto» a «En presupuesto» / «Sobre presupuesto» (`dentro` en la línea 22, `excedido` en la línea 24). La entrada `ajustado` («Muy ajustado», línea 23) no cambia: ya es texto corto y no forma parte de los dos textos unificados. Ningún otro texto, dato, lógica, clase ni archivo de código cambia; `src/styles.css` no se toca. El badge de Inicio (`HomePage.tsx:272`) muestra ahora el mismo texto corto que el de Compras desde [0018].
- Archivo: `docs/manual-usuario.md`
- Lineas afectadas: `34` y `38`
- Tipo de cambio: edicion
- Detalle tecnico: los dos valores listados en «Interpretación del informe» pasan a «En presupuesto» / «Sobre presupuesto»; «Muy ajustado» se deja intacto, como en el código. El manual sí listaba los dos valores largos como etiquetas de estado (no solo en prosa general), por eso se actualiza.
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0019] nueva` y `punto nuevo en README`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0019] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Los dos badges de presupuesto (Inicio y Compras) mostraban textos distintos para el mismo estado («Dentro del presupuesto» en Inicio frente a «En presupuesto» en Compras); unificarlos evita la incoherencia visible entre páginas.
- El texto corto ya estaba medido en [0018]: «En presupuesto» (15 caracteres) y «Sobre presupuesto» (17 caracteres) caben con holgura en la tarjeta, igual que en la de Compras.

### Problemas resueltos

- Incoherencia de texto entre el badge de presupuesto de Inicio («Dentro del presupuesto» / «Por encima del presupuesto») y el de Compras («En presupuesto» / «Sobre presupuesto»).

### Decisiones tecnicas tomadas

- Solo se cambia el texto del mapa `budgetStatusLabel` (`PlannerProvider.tsx:22` y `:24`) y su documentación en el manual. «Muy ajustado» no se toca ni en el código ni en el manual: es el tercer estado del mismo mapa, ya corto, y no era parte de los dos textos a unificar.
- Las menciones históricas de los textos largos en las entradas [0016], [0017] y [0018] de `CHANGELOG.md`, `README.md` y `docs/registro-continuidad.md` no se reescriben: son registro de lo que se hizo entonces.
- Esta parte 2 prepara solo la documentación en local (`workspace/alimentacion-0019/stage/`); el cambio de código corresponde a la parte 1 de esta tarea y su verificación (diff, build y despliegue) queda fuera de esta parte.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador junto con el cambio de código de la parte 1, y verificación del despliegue de producción en Vercel en READY, comprobando también los chunks lazy, no solo el bundle principal (lección del [0016]).
- Inspección visual en navegador de las 4 rutas tras el [0019], en móvil (vista estrecha) y en escritorio ancho, comprobando el badge de Inicio en sus estados («En presupuesto» / «Sobre presupuesto», y «Muy ajustado» sin cambios).
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Corrección [0019] preparada en local (documentación en `workspace/alimentacion-0019/stage/`); pendiente de integración con el cambio de código de la parte 1, subida a `main`, despliegue en Vercel e inspección visual en navegador.

---

## [0018] 2026-12-08 17:28:05 +01:00 - fix: badge de Compras con texto corto «En presupuesto» / «Sobre presupuesto»

### Contexto previo

Tras el [0017] la comprobación visual móvil confirmó los 3 puntos (pastilla de categoría corta en el detalle del día del Calendario, estadísticas del Calendario en 2+1 y tarjeta «Por persona» a la misma altura con «Dentro del presupuesto» en una línea; sin desbordamiento ni cortes en las 4 rutas). Quedó un matiz medido: «Por encima del presupuesto» (26 caracteres, 156 px) no cabe en una línea a 360 px y se sale ~9 px del borde de la tarjeta; en [0017] se decidió no acortar el texto porque era un cambio visible fuera de aquel encargo, y quedó documentado como opción si David lo quería (junto con ensanchar la tarjeta). David aprobó ahora acortar el texto del badge de Compras. El cambio es solo de texto en `src/pages/ShoppingPage.tsx`, sin tocar CSS.

### Cambios realizados

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `117` (única línea)
- Tipo de cambio: edicion
- Detalle tecnico: el badge de la tarjeta «Por persona» pasa de «Dentro del presupuesto» / «Por encima del presupuesto» a «En presupuesto» / «Sobre presupuesto». Diff verificado contra `main`: una sola línea. Ningún otro texto, dato, lógica, clase ni archivo de código cambia; `src/styles.css` no se toca. «En presupuesto» (15 caracteres) y «Sobre presupuesto» (17 caracteres): estimado a partir de las medidas de [0017] (22 caracteres ≈ 133–134 px a 0,65rem Inter Bold), ambos caben con holgura en el interior de tarjeta de 134 px a 360 px, así que el badge queda en una línea dentro de la tarjeta en los dos estados.
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0018] nueva` y `punto nuevo en README`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0018] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Con el `nowrap` de [0017] el badge ya no se parte en dos líneas, pero el texto largo «Por encima del presupuesto» se salía ~9 px de la tarjeta a 360 px; el texto corto lo resuelve en su causa sin tocar el CSS ni el tamaño de letra.
- Los textos cortos dicen lo mismo que los anteriores: no cambia el significado ni la lógica (`budgetOk` sigue comparando el coste por persona con el presupuesto del plan).

### Problemas resueltos

- Badge «Por encima del presupuesto» de Compras saliéndose ~9 px del borde de la tarjeta «Por persona» a 360 px (matiz que [0017] dejó documentado).

### Decisiones tecnicas tomadas

- Solo se cambia el texto del badge de Compras (`ShoppingPage.tsx:117`). El mapa `budgetStatusLabel` de `src/app/PlannerProvider.tsx` («Dentro del presupuesto» / «Por encima del presupuesto», que alimenta el badge de Inicio en `HomePage.tsx:272`) y su documentación en `docs/manual-usuario.md` (líneas 34 y 38) se dejan intactos a propósito: son otro badge, en otra página, fuera de este encargo; si David quiere unificar los textos, es una decisión aparte (cambiaría también el badge de Inicio).
- Las menciones históricas de los textos largos en las entradas [0016] y [0017] de `CHANGELOG.md`, `README.md` y `docs/registro-continuidad.md` no se reescriben: son registro de lo que se hizo entonces.
- El test `test/generator.test.ts` no menciona estos textos (solo «presupuesto» en nombres de casos) y no se toca.
- Verificación local: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012], [0013], [0014], [0015], [0016] y [0017]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; el TSX modificado se validó con esbuild sin errores (también el original, como control) y el diff contra `main` muestra una única línea cambiada (la 117). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`, con las páginas en chunks lazy separados) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY, comprobando también los chunks lazy (`ShoppingPage-*.js`), no solo el bundle principal (lección del [0016]).
- Inspección visual en navegador de las 4 rutas tras el [0018], en móvil (vista estrecha, que es el objetivo de esta entrada: ambos estados del badge de presupuesto) y en escritorio ancho.
- Decidir si se unifica el texto corto también en el badge de Inicio (`budgetStatusLabel` en `PlannerProvider.tsx` y `docs/manual-usuario.md`).
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Corrección [0018] preparada en local; pendiente de subida a `main`, despliegue en Vercel e inspección visual en navegador.

---

## [0017] 2026-12-08 16:35:00 +01:00 - fix: restos de Calendario en móvil: pastilla de categoría corta, estadísticas compactas 2+1 y badge de Compras en una línea

### Contexto previo

Tras el [0016] la comprobación visual en móvil confirmó los 6 puntos (píldora de categoría corta en Recetas, «Sin gluten» sin guion bajo y sin «vegetariano vegano», barra de chips fina, estadísticas de Compras en 2×2 y capitalización correcta; sin desbordamiento ni texto cortado en las 4 rutas). Quedaron fuera de su alcance 3 restos, todos en móvil: en Calendario las tarjetas de detalle del día aún muestran la categoría estirada a todo el ancho y sus tres estadísticas siguen apiladas a todo ancho; y en Compras la tarjeta «Por persona» queda algo más alta porque su píldora «Dentro del presupuesto» se parte en dos líneas. David aprobó arreglar Calendario también. El trabajo se organizó en 2 lotes paralelos sin solapamiento (Calendario; Compras), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `173` (clase `stat-grid--calendar`)
- Tipo de cambio: edicion
- Detalle tecnico: única línea; diff verificado contra `main`. Ningún texto, dato ni clase más cambia. La clase es propia del Calendario: Inicio, Recetas y Compras no se tocan.
- Archivo: `src/styles.css`
- Lineas afectadas: `1585-1681` (fragmento [0017] lote A nuevo al final del archivo), `1683-1773` (fragmento [0017] lote B nuevo al final del archivo)
- Tipo de cambio: edicion
- Detalle tecnico: lote A, pastilla de categoría del Calendario — misma causa que en [0016]: `.meal-card__body` es `display: grid` y sus hijos estiran por defecto, y la regla de [0016] solo cubría `.recipe-card__body > .badge` y `.stat-card > .badge`; regla `.meal-card__body > .badge { justify-self: start; width: auto; }`. Sin tocar el JSX. Efecto colateral coherente: Inicio (HomePage) también usa `.meal-card__body > .badge` para la etiqueta de comida y las de dieta, así que sus pastillas también quedan cortas. Lote A, estadísticas del Calendario 2+1 en ≤640 px — medidas con los avances reales de Inter (archivo latino de Google Fonts, fontTools): «Semana 1» 92,7 px a 1,35rem (116,8 px a 1,7rem); interiores por tarjeta 66,7/80,0/90,0 px en 3 columnas y 116,0/136,0/151,0 px en 2 columnas a 320/360/390 px; 3 columnas descartado porque «Semana 1» no cabe en ninguna anchura y la etiqueta «kcal/día persona» (106,5 px) tampoco; elegido 2+1 con valor a 1,35rem (a 1,7rem «Semana 1» se partiría por 0,8 px a 320 px). A 320 px ningún valor se recorta ni se solapa; la etiqueta «g proteína/día persona» (145,5 px) envuelve en dos líneas a 320/360 px (a 390 px cabe en una). Selector de valor `.stat-grid--calendar .stat-card > span:not([class]):first-child` (0,4,1), que gana a la regla base (0,3,1): los valores son `<span>` sin clase, no `.stat-value`. Lote B, badge de Compras en una línea — `.stat-grid--shopping .badge { white-space: nowrap; font-size: 0.65rem; padding: 3px 6px; }` en ≤640 px; medidas (Inter Bold 700 real, fontTools y Pillow): interior 114/134/149 px a 320/360/390 px; «Dentro del presupuesto» (22 caracteres) 133–134 px cabe a 360 px (ajustado, ~0–1 px) y 390 px (holgura 15 px); «Por encima del presupuesto» (26 caracteres) 156 px no cabe cómodo a 360/390 px con tamaño legible (texto solo 142 px > interior 134 px a 360 px incluso con padding cero): a 360 px se sale ~9 px del borde hacia el margen de página sin solapar ni salir del viewport, dentro del borde desde ~378 px. Guarda ≤346 px con `white-space: normal` para que a 320 px no haya scroll horizontal. Sin ellipsis ni `overflow` oculto; textos intactos. Cabecera y `:root` intactos; llaves balanceadas 282/282; sin prosa fuera de comentario.
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0017] nueva` y `punto nuevo en README`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0017] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- La categoría estirada a todo el ancho en las tarjetas del día era el mismo defecto ya corregido en Recetas, pero en otra estructura (`.meal-card__body` en vez de `.recipe-card__body`): dejarlo era incoherente dentro de la misma app.
- Las 3 estadísticas del Calendario a una por fila desperdiciaban dos filas de alto en móvil; la 2+1 ahorra una fila sin tocar datos ni textos y sin partir ningún valor en dos líneas.
- La tarjeta «Por persona» más alta que las demás rompía la simetría de la rejilla 2×2 de Compras; el badge en una línea iguala la altura de la fila.

### Problemas resueltos

- Categoría de cada comida («Merienda», «Cena»…) estirada a todo el ancho en las tarjetas de detalle del día del Calendario.
- Tres estadísticas del Calendario ocupando cada una una fila completa a todo ancho en móvil.
- Tarjeta «Por persona» de Compras más alta que las demás porque su píldora «Dentro del presupuesto» se partía en dos líneas.

### Decisiones tecnicas tomadas

- La pastilla corta se corrige con `justify-self: start` en el hijo de rejilla, sin tocar el JSX, igual que en [0016].
- La rejilla del Calendario es 2+1 y no 3 columnas: medida con los avances reales de Inter, «Semana 1» no cabe en 3 columnas a ninguna anchura de móvil, y a 1,7rem ni siquiera cabría en 2 columnas a 320 px; a 1,35rem los tres valores caben en una línea en 320/360/390 px.
- El badge de Compras se fija con `nowrap` y 0,65rem (mínimo legible) en vez de acortar el texto: acortar «Dentro del presupuesto» / «Por encima del presupuesto» habría sido un cambio de texto visible, fuera del encargo; queda documentado como opción si David lo quiere perfecto a 320 px (junto con ensanchar la tarjeta). La guarda ≤346 px evita la regresión de scroll horizontal a 320 px.
- Verificación local: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012], [0013], [0014], [0015] y [0016]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; cada lote validó su TSX con esbuild sin errores y el coordinador comparó los diffs contra `main` (solo cambios intencionados: `styles.css` solo adición al final, cabecera y `:root` intactos, llaves 282/282; `CalendarPage.tsx` 1 línea de diff; `ShoppingPage.tsx` intacto). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`, con las páginas en chunks lazy separados) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY, comprobando también los chunks lazy (`CalendarPage-*.js`, `ShoppingPage-*.js`), no solo el bundle principal (lección del [0016]).
- Inspección visual en navegador de las 4 rutas tras el [0017], en móvil (vista estrecha, que es el objetivo de esta entrada: ambos estados del badge de presupuesto) y en escritorio ancho.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Corrección [0017] preparada en local e integrada por el coordinador; pendiente de subida a `main`, despliegue en Vercel e inspección visual en navegador.

## [0016] 2026-12-08 15:25:00 +01:00 - fix: etiquetas de Recetas legibles y sin duplicar, pastilla de categoría corta, stats de Compras compactas en móvil

### Contexto previo

Tras el [0015] el desbordamiento horizontal móvil está arreglado y la ortografía corregida, y la comprobación visual en móvil lo confirmó (Recetas y Compras encajan en el ancho, la página no se mueve lateralmente, el degradado de Calendario es claro con las kcal completas y «Media mañana», «económica» y «Plátano» ya se leen bien; el degradado de los chips de Recetas está presente pero es muy sutil). Quedaron solo detalles cosméticos menores en móvil: la etiqueta de categoría de cada tarjeta se estira a todo el ancho en vez de ser una pastilla corta, se ve «sin_gluten» con guion bajo, hay etiquetas contradictorias/duplicadas («vegetariano vegano», «Ensalada completa vegana vegetariano vegano»), una barra de scroll gris bajo los chips, las tres estadísticas de Compras ocupan cada una una fila completa y las etiquetas de dieta van en minúscula frente a otras capitalizadas. David aprobó arreglar las etiquetas ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (CSS + Compras; Recetas), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `16-56` (mapa `tagLabels`/`tagLabel` y `visibleTags`), `212-214` (galería) y `248-250` (detalle)
- Tipo de cambio: edicion
- Detalle tecnico: mapa de etiqueta visible `tagLabels` + `tagLabel` — las claves internas nunca se muestran tal cual: `vegetariano → Vegetariano`, `vegano → Vegano`, `sin_gluten → Sin gluten`, `económica → Económica`, con fallback genérico para claves futuras (guiones bajos → espacios, primera letra en mayúscula). Se aplica en los dos sitios donde se pintan etiquetas: la tarjeta de la galería y el detalle de la receta. Auditoría de las 68 recetas: solo existen 4 claves en todo el catálogo (`vegetariano` en 36 recetas, `vegano` en 22, `sin_gluten` en 33, `económica` auto-añadida por coste); no queda ninguna otra clave con guion bajo, en inglés o en minúscula mostrándose tal cual. Deduplicación en el renderizado (`visibleTags`): si la receta es vegana no se muestra también «vegetariano»; si el título ya contiene la palabra («vegana», «vegetariana», «sin gluten») no se repite la misma etiqueta; sin duplicados. Recetas afectadas (7): `snack-fruta`, `lunch-menestra`, `lunch-guiso-lentejas`, `snack-fruta-seca`, `dinner-sopa` y `dinner-crema` pasan de «vegetariano, vegano, sin_gluten» a «Vegano, Sin gluten»; `dinner-ensalada-vegana` («Ensalada completa vegana») pasa a solo «Sin gluten» porque el título ya dice «vegana». Las otras 61 recetas solo cambian la forma de escribir sus etiquetas. Las claves internas de `recipe.tags` quedan intactas: los filtros «Vegetariano»/«Vegano» y la búsqueda siguen funcionando con ellas. `src/data/catalog.ts` no se tocó: no había ninguna etiqueta objetivamente errónea en los datos. No quedan `{tag}` en bruto en `RecipesPage.tsx`.
- Archivo: `src/styles.css`
- Lineas afectadas: `1487-1583` (fragmento [0016] nuevo al final del archivo)
- Tipo de cambio: edicion
- Detalle tecnico: pastilla de categoría de ancho ajustado — causa: `.recipe-card__body` es `display: grid` y sus hijos estiran por defecto, así que el `.badge` medía la pista y no su contenido; regla `.recipe-card__body > .badge, .stat-card > .badge { justify-self: start; width: auto; }` (la segunda parte corrige el mismo defecto en el badge «Dentro del presupuesto» de Compras y de Inicio). Sin tocar el JSX. Scrollbar de la fila de chips más discreta — matiz medido: la fila ya tenía en [0014] el tratamiento fino (thin, pulgar de 6 px en `--color-border-strong`); ese pulgar gris ES la barra que se veía. El fragmento la hace realmente más discreta (pulgar 4 px en `--color-border`, track transparente, hover en `--color-muted`), gana por cascada al ir al final. El scroll se mantiene (no se oculta la barra) y el fade de 48 px de [0015] no se toca. Cabecera y `:root` intactos; llaves balanceadas 270/270; sin prosa fuera de comentario.
- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `105-109` (clase `stat-grid--shopping` + comentario)
- Tipo de cambio: edicion
- Detalle tecnico: estadísticas de Compras en rejilla compacta en móvil — matiz frente al encargo: en Compras no hay 3 tarjetas sino 4 (Total mes / Por persona / productos / semanas), así que una fila literal de 3 dejaría la 4.ª huérfana; se aplica la alternativa admitida («rejilla compacta»): `.stat-grid.stat-grid--shopping` en 2×2 dentro de `@media (max-width: 640px)`, con gap 8 px y valores algo menores solo en esa rejilla y solo en móvil. Solo afecta a Compras; Inicio, Calendario y el detalle de Recetas siguen con su colapso a 1 columna en móvil, y en escritorio no cambia nada. Mismos datos, textos, orden, lógica y accesibilidad.
- Archivo: `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`
- Lineas afectadas: `entrada [0016] nueva` y `punto nuevo en README`
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0016] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Las etiquetas son lo que el usuario lee en cada tarjeta: una clave interna como «sin_gluten» o una contradicción como «vegetariano vegano» junto a un título que ya dice «vegana» rompen la credibilidad del contenido, igual que antes lo hacían las faltas de ortografía.
- La pastilla de categoría a todo lo ancho y la barra gris bajo los chips son defectos de layout puros: la primera por el estirado por defecto de los hijos de rejilla, la segunda porque el pulgar heredado de [0014] seguía siendo visible.
- Las 4 estadísticas de Compras a una por fila desperdiciaban tres filas de alto en móvil; la rejilla 2×2 ahorra 2 filas sin tocar datos ni textos.

### Problemas resueltos

- Etiqueta «sin_gluten» con guion bajo visible en el texto de varias recetas.
- Etiquetas contradictorias/duplicadas: «vegetariano vegano» a la vez y «Ensalada completa vegana vegetariano vegano».
- Etiqueta de categoría de cada tarjeta estirada a todo el ancho en vez de pastilla corta.
- Barra de desplazamiento horizontal gris bajo los chips de Recetas.
- Tres (cuatro) estadísticas de Compras ocupando cada una una fila completa a todo ancho en móvil.
- Etiquetas de dieta en minúscula frente a otras capitalizadas.

### Decisiones tecnicas tomadas

- La corrección de etiquetas es solo de presentación (`tagLabels`/`visibleTags` en el renderizado): las claves internas y los datos del catálogo no se tocan, así que los filtros de dieta siguen funcionando con las claves originales y no hay que migrar nada.
- La deduplicación vive en el renderizado y no en los datos: borrar «vegetariano» del catálogo en recetas veganas rompería el filtro «Vegetariano» (que debe seguir encontrándolas) y la búsqueda por etiqueta.
- La pastilla corta se corrige con `justify-self: start` en el hijo de rejilla, sin tocar el JSX ni la estructura de la tarjeta.
- La scrollbar se afina (4 px, color de borde) en vez de ocultarse: ocultar la barra escondería la pista de que hay más chips, como ya se decidió en [0014].
- Verificación local: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012], [0013], [0014] y [0015]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; cada lote validó su TSX con esbuild sin errores y el coordinador comparó los diffs contra `main` (solo cambios intencionados: `styles.css` solo adición al final, cabecera y `:root` intactos, llaves 270/270; `RecipesPage.tsx` 49 líneas de diff, `ShoppingPage.tsx` solo el cambio de clase). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0016], en móvil (vista estrecha, que es el objetivo de esta entrada) y en escritorio ancho.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Corrección [0016] preparada en local e integrada por el coordinador; pendiente de subida a `main`, despliegue en Vercel e inspección visual en navegador.

## [0015] 2026-12-08 14:12:00 +01:00 - fix: desbordamiento horizontal de Recetas en móvil (causa medida), fades visibles y ortografía del catálogo

### Contexto previo

Tras el [0014] la comprobación visual en navegador se hizo en móvil y escritorio. En escritorio todo bien (barra fina, anillo equilibrado, stepper en una sola píldora, degradado en la tira de días). En móvil Compras quedó bien y el espaciado número+unidad también. Pero quedaron dos frentes: en Recetas la página se desborda en horizontal (buscador, selector de Dieta, tarjetas e incluso la navegación inferior cortados por la derecha) y el chip «Comida» se corta en seco sin degradado; en Calendario el degradado es demasiado tenue y las tarjetas de día recortan el texto («2808 kca»). También se vieron faltas de ortografía en Recetas («Media manana» sin ñ, «economica» sin tilde). David aprobó corregirlo ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (CSS de layout; catálogo), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- Archivo: `src/styles.css`
- Lineas afectadas: `775` (tarjeta de día 76 px → 112 px), `1329-1330` y `1370-1371` (fades 28 px → 48 px), `final del archivo` (fragmento [0015] nuevo)
- Tipo de cambio: edicion
- Detalle tecnico: causa exacta medida en Chromium headless con el DOM real y los datos reales (68 recetas), anchos 320/360/390/640/886 px: en Recetas a ≤390 px el documento medía 620 px (viewport 320/360/390) y la `.page` interior 604 px. Culpable: `.toolbar > .chip-row--filters` — fila con `flex-wrap: nowrap` + `overflow-x: auto` + `flex: 1 1 100%` dentro de `.toolbar` (flex con wrap); al no poder envolver, su min-content es la suma de los 6 chips en una línea (~604 px) y, como `.toolbar` es hijo directo de `.page` (`display: grid`, columna implícita `auto`), la pista no puede bajar de 604 px y ensancha todo el documento. Ni el `min-width: 0` de la fila ni cambiar su `flex-basis` a 0 lo corrigen (comprobado); lo que lo corrige es `min-width: 0` en el hijo de rejilla (`.toolbar` como hijo de `.page`). Nuevo fragmento [0015] al final: `.page > *`, `.section-card > *`, `.recipe-card__body > *` y `.toolbar > *` con `min-width: 0`; `@media (max-width: 640px) { .search-input { min-width: 0 } }`; `#recipe-servings { max-width: 120px }`. Sin `overflow-x: hidden` en `body`/`html` (prohibido como parche y no usado). Efecto secundario del mismo defecto: la fila medía 604 px sin scroll interno, así que su fade quedaba fuera de pantalla y «Comida» se cortaba en seco; la bottom-nav cortada era solo síntoma. Descartados por medición: `.search-input` (min-width computado 0 px), input de porciones (78 px), `.recipes-grid`/`.stat-grid` (ya colapsan a 1 columna en ≤640 px), tarjetas (`min-width: 0` ya). Inicio, Calendario y Compras no desbordaban el documento a ningún ancho. Fades 28 px → 48 px en las dos reglas `mask-image` del fragmento [0014] (`.day-strip` y `.toolbar > .chip-row--filters`, con prefijo `-webkit-` y estándar). Tarjetas de día: `.day-strip__day { min-width: 112px }` en el `@media ≤640px` base; la caja de contenido es de 94 px y caben enteros «3.416 kcal» (72 px, nowrap) y la tercera línea («159% del objetivo», que envuelve en dos líneas sin recortar palabras). Sin acortar ningún texto ni tocar la fuente. Cabecera y `:root` intactos; llaves balanceadas 258/258; sin prosa fuera de comentario.
- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `67 líneas` (solo sustituciones de texto visible)
- Tipo de cambio: edicion
- Detalle tecnico: auditoría completa de ortografía: «Media mañana» (clave `media_manana` intacta), tag «económica», summary «enfoque económico», «plátano» en 16 sitios (7 títulos y 9 pasos), nombres de alimentos («Plátano», «Semillas de chía», «Brócoli», «Salmón fresco», «Hummus clásico», «Champiñones expuestos a UV», «Jamón cocido»), «brócoli» en 4 títulos, pasos («Añade» 9×, «Fríe», «sartén» 3×, «fría»/«frío», «Córtala», «déjala», «Derrite», «Sándwich», «chía»), «Ilustración», «la versión», secciones de supermercado («Panadería», «Dietéticos», «Charcutería», «Pescadería», «Carnicería») y «Come todo junto con aceite» (antes «Come insieme…», italiano). Sin tocar claves/ids (`media_manana`, `chia`, `lunch-pasta-brocoli`, ids de recetas), `category`, `difficulty`, `cuisine`, `allergens`, URLs de Mercadona, precios, nutrientes, ingredientes ni lógica. La URL `brocoli-pieza` no se tocó.
- Archivo: `README.md`, `CHANGELOG.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `1-fin` (entradas nuevas)
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0015] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- En móvil el desbordamiento horizontal es el defecto más grave posible: la página no cabe, el contenido se corta y la navegación inferior también. El fade que debía avisar del scroll quedaba fuera de pantalla por el mismo defecto, así que había que corregir la causa, no esconder el síntoma.
- Las faltas de ortografía («manana», «economica», «platano») se ven en badges, títulos y pasos de las 68 recetas: en una app que presume de contenido cuidado, son visibles en cada vista.

### Problemas resueltos

- Desbordamiento horizontal de Recetas en móvil: documento de 620 px en viewport de 320/360/390 px; buscador, selector de Dieta, tarjetas y navegación inferior cortados por la derecha.
- Chip «Comida» cortado en seco sin degradado en Recetas (el fade quedaba fuera de pantalla por el desbordamiento).
- Degradado del Calendario demasiado tenue, casi imperceptible.
- Tarjetas de día del Calendario que recortaban el texto («2808 kca», «3360 kcal» hasta el borde) por tarjeta estrecha.
- Faltas de ortografía en el catálogo (67 líneas).

### Decisiones tecnicas tomadas

- La corrección es `min-width: 0` en los hijos de rejilla (`.page > *`, etc.), no `overflow-x: hidden` en `body`/`html`: el parche escondería el síntoma y dejaría el documento ensanchado por dentro. Medido antes/después en Chromium: documento = viewport en 320/360/390/640/886 px en las 4 vistas.
- Fades con `mask-image` (como en [0014]), solo más anchos (48 px) y con inicio más opaco: no añaden hit area ni tapan contenido clicable.
- La tarjeta de día crece a 112 px en móvil en vez de acortar su texto: el valor kcal cabe entero con nowrap y la tercera línea envuelve sin recortar palabras.
- Ortografía solo en textos visibles: las claves (`media_manana`, `category`, `difficulty`, `cuisine`, `allergens`) y las URLs no se tocan aunque lleven la palabra sin tilde, porque no se muestran o son identificadores.
- Verificación local limitada: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012], [0013] y [0014]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; el lote A midió el desbordamiento y la corrección en Chromium headless con el DOM real (documento = viewport en los 5 anchos, 4 vistas) y validó el CSS con esbuild sin errores; el lote B validó `catalog.ts` con `node --check` tras quitar tipos; el coordinador comparó los diffs contra `main` (solo cambios intencionados), validó el CSS (cabecera intacta, `:root` presente, llaves 258/258) y el catálogo (llaves/paréntesis/corchetes balanceados). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0015], en móvil (vista estrecha, que es el objetivo de esta entrada) y en escritorio ancho.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Estado funcional y operativo al cerrar la entrada: corrección [0015] preparada e integrada en local, pendiente de subida a `main` y de verificación en vivo.

## [0014] 2026-12-08 13:55:00 +01:00 - feat: remate móvil (stepper de Compras en una caja, pistas de scroll y textos sin pegar)

### Contexto previo

Tras el [0013] la comprobación visual en navegador se hizo en vista estrecha/móvil (886 px, navegación inferior) y confirmó 7 de 8 pulidos. Quedó a medias Compras: los +/− tienen caja pero el stepper no va encerrado en una sola caja y la fila deja mucho blanco a la derecha. Además en móvil las tarjetas de días del Calendario se recortan por la derecha sin pista de scroll, los chips de Recetas también se cortan, y aparece "2808kcal" sin espacio. David aprobó rematar el móvil ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (Compras; Calendario + Recetas + Inicio), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `~168` (sección semanal con `className="week-list"`), `~204-249` (fila reestructurada: `cart-row__side` y `cart-row__details`)
- Tipo de cambio: reestructuracion y edicion
- Detalle tecnico: el stepper pasa a una única caja tipo píldora (botones integrados sin borde circular, cantidad centrada con ancho fijo y números tabulares, deshabilitado visible, foco con sombra interior); precio + stepper se agrupan en `cart-row__side` a la derecha y disponibilidad/alternativas salen de `.cart-row__name` a `cart-row__details` a ancho completo (segunda línea, sin partir palabras). Sin cambiar datos, textos, lógica, `role="group"`, aria-labels ni claves localStorage. Punto 7 en este archivo: sin casos que corregir (0 `kcal`; `€` y `g` ya con espacio); `x{item.selectedPacks}` es multiplicador, no unidad.
- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `~217` (tarjeta de día con `day-strip__kcal`), `~268-392` (13 espacios irrompibles en detalle, meta, opciones y print)
- Tipo de cambio: edicion
- Detalle tecnico: la tarjeta de día lleva clase nueva `day-strip__kcal` con `white-space: nowrap`; 13 inserciones de `{"\u00A0"}` entre número y unidad (detalle del día, meta de comida, opción "Cambiar receta" y sección print). Sin cambiar datos, textos visibles, lógica ni aria.
- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `~123` (fila de chips con `chip-row--filters`), `~181-256` (9 espacios irrompibles)
- Tipo de cambio: edicion
- Detalle tecnico: la fila de filtros por tipo (única con un chip "Cena" como último) pasa a scroll horizontal con fade; 9 inserciones de `{"\u00A0"}` (meta de tarjeta, badges del detalle, stat-cards de macros, ingrediente). El filtrado no cambia; "Limpiar filtros" queda al final de la línea con scroll.
- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `~180-471` (11 espacios irrompibles)
- Tipo de cambio: edicion
- Detalle tecnico: 11 inserciones de `{"\u00A0"}` (hero, valor del anillo, objetivo del día, fibra, coste, meta de comida, candidato "Cambiar", enlace a la compra). La tira de días no necesitó cambio de marcado: comparte la clase `.day-strip` con Calendario y una sola regla CSS sirve para ambas.
- Archivo: `src/styles.css`
- Lineas afectadas: `final del archivo` (fragmentos añadidos)
- Tipo de cambio: edicion
- Detalle tecnico: dos fragmentos añadidos al final y que ganan por cascada, sin solapamiento de selectores entre ellos. Lote A (bajo `.week-list`): píldora del stepper, `cart-row__side`, `cart-row__details`, separación `.week-list > .section-card + .section-card { margin-top: 16px }` y regla móvil `.week-list .cart-row__name { flex: 1 1 160px }` que anula el `flex: 1 1 100%` del [0013]. Lote B: `.day-strip` con `mask-image` (degradado en los últimos 28 px, con `-webkit-`), `.toolbar > .chip-row--filters` con scroll horizontal + fade + scrollbar fina, `.day-strip__kcal` con `white-space: nowrap`. Cabecera y `:root` intactos; llaves balanceadas 249/249; sin prosa fuera de comentario.
- Archivo: `README.md`, `CHANGELOG.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `1-fin` (entradas nuevas)
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0014] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- En móvil la app se usa con una mano y en pantallas estrechas: un stepper con botones sueltos y un número desnudo, filas con huecos muertos y tarjetas cortadas sin aviso de scroll son los defectos que más se notan en ese formato, aunque en escritorio todo se viera bien.
- El "2808kcal" no era un error de texto en el código sino un salto de línea en una tarjeta estrecha; el espacio irrompible lo impide sin cambiar ningún texto visible.

### Problemas resueltos

- Stepper de Compras sin caja única: dos botones sueltos con un número desnudo entre medias y hueco blanco alrededor.
- Filas de Compras con mucho blanco vacío a la derecha en móvil.
- "Disponibilidad: Alta" y alternativas partidas en una columna muy estrecha, con saltos feos.
- Tarjetas de grupo de Compras casi pegadas, sin separación vertical.
- Tarjetas de días del Calendario recortadas por la derecha sin pista de scroll; lo mismo en la tira de días de Inicio y en los chips de Recetas.
- "2808kcal" sin espacio en las tarjetas de día del Calendario.

### Decisiones tecnicas tomadas

- `mask-image` en vez de un `::after` superpuesto para el degradado: no añade hit area, no cambia el layout, no tapa contenido clicable y no necesita JavaScript. Efecto menor conocido: la punta derecha del pulgar fino de la scrollbar puede fundirse con el degradado al llegar al final.
- El espacio irrompible se escribe como `{"\u00A0"}` explícito en JSX, nunca como carácter invisible en el fuente.
- Integración por fragmentos CSS añadidos al final de `src/styles.css`: cada lote preparó solo sus reglas nuevas y el coordinador las fusionó por cascada, sin reescribir el archivo y sin tocar su cabecera (la lección del [0012]).
- Verificación local limitada: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012] y [0013]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; cada lote validó el parseo de su TSX con esbuild y el coordinador comparó los diffs contra `main` (solo cambios intencionados) y validó el CSS (cabecera intacta, `:root` presente, llaves 249/249, clases nuevas presentes). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0014], en móvil (vista estrecha, que es el objetivo de esta entrada) y en escritorio ancho (puntos 2 y 3 del [0013] siguen sin confirmación en escritorio ancho).
- La vista móvil sigue sin verificación visual: solo revisión por código de los breakpoints ≤640 px.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Estado funcional y operativo al cerrar la entrada: remate móvil [0014] preparado e integrado en local, pendiente de subida a `main` y de verificación en vivo.

---

## [0013] 2026-12-08 13:30:00 +01:00 - feat: pulido de los últimos detalles visibles tras el [0012]

### Contexto previo

Tras el [0012] el CSS ya se aplica y la comprobación visual en navegador concluyó que la web parece una app de nutrición limpia y profesional en escritorio (Inter, acentos teal, tarjetas con borde y sombra, botones con caja, activos visibles, anillo sin solape, importes con espacio y +/− con caja). Quedaban solo detalles de pulido visibles en escritorio 1920px: el botón “Hoy” recortado en la tira de días, una barra de scroll horizontal fea, espacio vacío junto al anillo, botones “Cambiar” con poco contraste, filtro duplicado en Recetas, receta seleccionada sin distinción, etiquetas “Vegetariano” muy pálidas y casillas de Compras pequeñas. La vista móvil seguía sin verificarse visualmente. David aprobó pulir estos detalles. El trabajo se organizó en 3 lotes paralelos sin solapamiento de archivos (Inicio, Recetas, Calendario y Compras), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `193-263` (tarjeta del anillo reestructurada en dos columnas) y `~364` (botón “Cambiar”)
- Tipo de cambio: reestructuracion y edicion
- Detalle tecnico: la tarjeta “Cómo va tu día” pasa a `.today-card` con `.today-card__main` en dos columnas (anillo + objetivo a la izquierda, macros + fibra a la derecha); el botón “Cambiar” de cada comida pasa de `btn btn--ghost` a `btn btn--secondary`. Sin tocar datos, textos, valores ni aria-labels; solo se reordena el marcado.
- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `~93-124` (eliminado el select “Tipo de comida”) y `~161` (clase condicional de seleccionada)
- Tipo de cambio: borrado y edicion
- Detalle tecnico: eliminado el bloque `.field` completo del select de tipo de comida; las pastillas quedan como única forma de filtrar por tipo (estado `mealTypeFilter` y filtrado intactos). La tarjeta pasa a `className={`recipe-card${active ? " recipe-card--selected" : ""}`}` con `aria-pressed` ya presente. En `main` no existían filtros de tiempo ni de orden en esta página.
- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `~317` (botón “Cambiar receta”)
- Tipo de cambio: edicion
- Detalle tecnico: `className` de `btn btn--ghost` a `btn btn--secondary`; la clase la define el lote A, aquí solo se usa.
- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `~197-232` (fila del carrito)
- Tipo de cambio: edicion
- Detalle tecnico: matiz — en el código actual no existe ninguna casilla “Comprado”; el control real es el stepper +/−, ya de 40×40 px desde el [0011]. La fila pasa a `cart-row--selected` cuando la cantidad es mayor que 0, el nombre lleva `cart-row__title`, los detalles `cart-row__detail` y los botones +/− `cart-row__qty-btn` con el número `cart-row__qty-value`. Sin cambiar datos ni textos.
- Archivo: `src/styles.css`
- Lineas afectadas: `final del archivo` (fragmentos añadidos)
- Tipo de cambio: edicion
- Detalle tecnico: los tres fragmentos CSS se añaden al final y ganan por cascada: tira de días de `grid` a `flex` con `flex: 0 0 auto` por chip y `scroll-padding-inline` (el “Hoy” ya no se corta), barra de scroll fina (`scrollbar-width: thin`, color del diseño), `.today-card__main` en dos columnas con apilado en ≤640 px, `.btn--secondary` completa (fondo blanco, borde visible, texto teal ≈7:1), `.recipe-card--selected` (borde de acento + fondo suave), `.badge` base con más contraste (`#667085` → `#344054`, ~9,76:1), `.cart-row` con `align-items: flex-start`, `.cart-row__title`, `.cart-row__detail`, `.cart-row--selected`, `.cart-row__qty-btn` de 40×40 px y reglas móviles nuevas (fila de Compras en dos líneas; botones de “Cambiar receta” a ancho completo). Cabecera y `:root` intactos; llaves balanceadas 221/221; sin prosa fuera de comentario.
- Archivo: `README.md`, `CHANGELOG.md`, `docs/registro-continuidad.md`
- Lineas afectadas: `1-fin` (entradas nuevas)
- Tipo de cambio: edicion
- Detalle tecnico: se registra esta entrada [0013] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Tras el [0012] lo que quedaba ya no eran errores graves sino detalles de acabado que se ven en la primera visita: un botón cortado, una barra fea, un filtro duplicado y botones sin contraste restan profesionalidad aunque el resto esté bien.
- El stepper de Compras ya estaba bien desde el [0011]; inventar una casilla “Comprado” que no existe habría añadido funcionalidad no pedida, así que se pulió lo que sí existe (estructura de fila y estado visible).

### Problemas resueltos

- Botón “Hoy” recortado (“Ho”) en la tira de días de Inicio.
- Barra de scroll horizontal gruesa y gris bajo los días 1–30.
- Vacío blanco a la derecha del anillo en “Cómo va tu día”.
- Botones “Cambiar” y “Cambiar receta” con poco contraste y sin caja.
- Filtro por tipo de comida duplicado en Recetas (select + pastillas).
- Receta seleccionada indistinguible y etiquetas “Vegetariano” casi ilegibles.
- Filas de Compras sin jerarquía ni estado visible de producto ya en el carrito.

### Decisiones tecnicas tomadas

- Integración por fragmentos CSS añadidos al final de `src/styles.css`: cada lote preparó solo sus reglas nuevas o modificadas y el coordinador las fusionó por cascada, sin reescribir el archivo y sin tocar su cabecera (la lección del [0012]).
- `btn--secondary` se define una sola vez (lote A) y se reutiliza en Calendario (lote C) para que el botón secundario sea idéntico en ambas vistas.
- No se fingen fotos ni se añaden dependencias: las tarjetas siguen siendo de texto, ordenadas y con jerarquía.
- Verificación local limitada: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007] y [0012]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; cada lote validó el parseo de su TSX con esbuild y el coordinador comparó los diffs contra `main` (solo cambios intencionados) y validó el CSS (cabecera intacta, `:root` presente, llaves 221/221, clases nuevas presentes). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0013], en escritorio y, si es posible, en móvil (sin verificar visualmente todavía).
- La vista móvil sigue sin verificación visual: solo revisión por código de los breakpoints ≤640 px.

### Estado del proyecto

- Estado funcional y operativo al cerrar la entrada: pulido [0013] preparado e integrado en local, pendiente de subida a `main` y de verificación en vivo.

---

## [0012] 2026-12-08 13:16:00 +01:00 - fix: causa raíz del CSS sin aplicar y dos defectos menores de la re-inspección

### Contexto previo

La re-inspección visual del 2026-12-08 tras el [0011] concluyó que el sitio se veía sin estilos: fuente serif por defecto, sin colores ni cajas. La causa raíz estaba en `src/styles.css`: tras el bloque de comentario inicial (`/* ... */`) quedaba texto en prosa fuera de comentario (los principios de diseño y la lista de tokens), de modo que el parser CSS descartaba la regla `:root` completa con todas las variables (`--color-*`, `--font-sans`) y todos los `var()` fallaban. El build pasaba porque Vite/esbuild no valida el CSS, y el CSS desplegado sí se servía (HTTP 200, 18 KB) con las llaves balanceadas, así que nada delataba el fallo salvo la vista. Además, la re-inspección dejó dos defectos menores: el anillo de Inicio solapaba su porcentaje (“131%”) y varios importes se renderizaban pegados al símbolo € (“243€”, “0€”). El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (CSS + anillo, y € + documentación), preparados en local y verificados antes de subir.

### Cambios realizados

- `src/styles.css`: la prosa tras el bloque inicial queda dentro de un único bloque de comentario (se quitó el `*/` de cierre prematuro de la cabecera) para que la regla `:root` con todas las variables vuelva a parsearse; revisión del resto del CSS en busca de más prosa fuera de comentario o reglas descartadas (sin más errores).
- `src/styles.css`: corregido el solape del anillo de kcal solo con CSS (SVG y texto comparten la misma celda de la rejilla; eliminado el fondo cónico muerto con `--p`), sin tocar el JSX de `HomePage.tsx`.
- `src/pages/ShoppingPage.tsx` (trabajador B): espacio antes del € en los 17 importes que iban pegados (líneas 84, 108, 112, 135, 161, 171, 172, 214, 253, 264, 276 ×2, 289, 298, 309, 318 y 324): total del mes, por persona, total seleccionado, costes por semana, precios por producto y presupuesto por persona pasan de `…}€` a `…} €` (p. ej. “243 €”, “0 €”), formato español. No se tocó nada más de la página.
- `src/pages/HomePage.tsx` (trabajador B): espacio antes del € en los 3 importes pegados (líneas 180, 261 y 456: “por persona al mes”, tarjeta de total y resumen de la lista de compra). El anillo se corrigió solo en CSS, así que no hizo falta fusionar: esta versión con los € es la que se sube; no se tocó el anillo ni nada más.
- `src/pages/RecipesPage.tsx` y `src/pages/CalendarPage.tsx`: revisados; ya llevaban espacio antes del € (“0,85 € por porción”, “250 € por persona y mes”), sin cambios.
- Resto de `src/` revisado (`App.tsx`, `main.tsx`, `components/MainLayout.tsx`, `app/PlannerProvider.tsx`, `app/usePageMeta.ts`, `lib/generator.ts`, `lib/media.ts`, `lib/nutrition.ts`, `lib/usePersistentState.ts`, `data/catalog.ts`): el € solo aparece en comentarios, ya con espacio; `formatNumber` (`lib/nutrition.ts`) solo formatea el número, sin símbolo, así que no hacía falta un formateador compartido.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0012] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Sin las variables de `:root`, ningún `var()` resolvía y todo el sistema de diseño del [0010]/[0011] quedaba anulado en el navegador aunque el build estuviera en verde: era la causa raíz, no un defecto más de la lista.
- El formato español exige espacio antes del símbolo €; “243€” y “0€” se leen como texto pegado y rompen la coherencia con Recetas y Calendario, que ya lo llevaban bien.

### Problemas resueltos

- Sitio sin estilos pese a build en verde y CSS servido: prosa fuera de comentario en la cabecera de `src/styles.css` que descartaba `:root` y todas las variables de diseño.
- Anillo de Inicio con porcentaje solapado (“131%”).
- Importes pegados al € en Inicio y Compras (“243€”, “0€”): 20 ocurrencias corregidas (17 en Compras, 3 en Inicio).

### Decisiones tecnicas tomadas

- La corrección del CSS es mínima y quirúrgica: solo se elimina/comenta la prosa de la cabecera; no se reescribe el sistema de diseño ni se tocan las variables.
- El espacio antes del € se corrige en cada punto de renderizado (no hay formateador compartido con símbolo: `formatNumber` devuelve solo el número), con un espacio normal, igual que ya hacen Recetas y Calendario.
- Integración: el anillo se corrigió solo en CSS, así que `HomePage.tsx` solo lleva los € y no hizo falta fusión. El `styles.css` del trabajador A se perdió por un borrado accidental en el directorio compartido y el coordinador lo regeneró aplicando los mismos dos cambios verificados (cabecera y anillo) sobre el archivo de `main`, validado de nuevo con el parser CSS. `ShoppingPage.tsx` solo lo toca el trabajador B.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Comprobación visual en navegador real de las 4 rutas (escritorio y móvil) por el agente principal: es el juez final de que los estilos ya se aplican y el sitio parece profesional.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- Cambios [0012] preparados en local en `workspace/alimentacion-0012/` (pendiente de subida a `main` por el coordinador); en vivo sigue el [0011] en https://alimentacion-saludable-paiporta.vercel.app.

## [0011] 2026-12-08 13:05:00 +01:00 - fix: corrección de los 8 defectos visuales del rediseño [0010]

### Contexto previo

La inspección visual en navegador (escritorio 1920 px, 2026-12-08) concluyó que el [0010] seguía sin parecer profesional: rectángulos grises vacíos en lugar de fotos, textos pegados sin espacios, etiquetas flotantes y duplicadas, cabecera translúcida que transparentaba el texto al hacer scroll, rejilla rota y contenido estrecho en escritorio. David aprobó corregir todo esto ahora. El trabajo se organizó en 3 lotes paralelos sin solapamiento de archivos (CSS/layout, Recetas+Calendario, Inicio+Compras), preparados en local y verificados antes de subir. La vista móvil no se pudo verificar en navegador; se revisó por código.

### Cambios realizados

- `src/pages/RecipesPage.tsx`: eliminado el `<div className="recipe-card__media">` de tarjetas y detalle (no queda ningún rectángulo gris vacío); pie de tarjeta reescrito con separadores reales (`3 min · 626 kcal · 0,85 € por porción`, cada dato en su `<span>` con `·` `aria-hidden` entre ellos; la causa era que JSX elimina el salto de línea entre elementos adyacentes); cada dato aparece una sola vez (categoría solo como badge, tiempo solo en el pie); categoría como `<span className="badge">` dentro del flujo, sin posicionamiento absoluto; ingredientes como `{nombre} · {gramos} g` (antes “Leche400 g”); las 4 cajas de macros usan el mismo `.stat-card`, sin acento arbitrario en kcal; toolbar con envoltorios `.field` en vez de `.form-card`.
- `src/pages/CalendarPage.tsx`: etiquetas “Semana anterior” y “Siguiente semana” dentro del mismo botón que su flecha `‹ ›`; “Restablecer cambios manuales” pasa de `btn btn--ghost` a `btn` visible (con `disabled` real); eliminado `<div className="meal-card__media">` de las tarjetas de comida; la etiqueta de comida aparece una sola vez por tarjeta (las 4 comidas comparten plantilla).
- `src/pages/HomePage.tsx`: verificado que `main` es el [0010] (“Tu día de hoy” con anillo; el hero de marketing visto en la inspección era caché); eliminado el bloque de media con el SVG data-URI de `gallery[0]` (degradado generado en `catalog.ts`, no una foto); las 4 comidas del día pasan de `.meal-grid` de 3 columnas (3+1 huérfana) a `.grid-2` (2×2); corregido el anillo, cuyos dos `<span>` se pegaban (“45%1.800 / 2.000 kcal”): el valor pasa a `<strong>`, como ya prevé el CSS.
- `src/pages/ShoppingPage.tsx`: stepper con `<div className="cart-row__qty" role="group">` y botones reales con `aria-label` y `disabled` real; resumen del carrito arriba (`cart-summary` con `aria-live`, enlace “Ver tu carrito” a `#cart-summary` y “Vaciar carrito”); cada grupo lleva inicial de sección en badge (sin emojis ni imágenes externas); filas con `cart-row__name` / `cart-row__price` / `cart-row__qty`; corregido “Lechex21,20€” en el carrito y “500g” → “500 g” en impresión.
- `src/styles.css` (217 líneas cambiadas): cabecera `.top-nav` y `.bottom-nav` con fondo `#ffffff` sólido y `backdrop-filter: none` (antes `rgba(255,255,255,0.96/0.98)`); `--max-width: 1080px → 1280px`; rejillas con `auto-fill/auto-fit` (`recipes-grid` y `meal-grid` a 4 columnas a 1280 px); zonas de media sin `<img>` ocultas con `:has()` y sin fondo gris; toolbar con buscador y selects a 48 px, mismos paddings/bordes/tipografía (reglas extendidas a `.field`, que es lo que usa ahora el marcado de Recetas; el coordinador detectó y corrigió que las reglas solo apuntaban a `.form-card`); botones +/− como círculos de 40×40 px con borde y deshabilitado visible; revisión móvil ≤640 px (toolbar a ancho completo, `day-strip` con mínimo táctil de 76 px, navegación de semana con wrap).
- `src/components/MainLayout.tsx`: sin cambios (la cabecera ya era limpia; la transparencia estaba solo en CSS).

### Razones del cambio

- El [0010] mejoró la estructura pero la ejecución visual seguía siendo amateur en los detalles que más se ven; David pidió corregirlos todos.
- Un rectángulo gris vacío o un degradado abstracto es peor que no tener imagen: se eliminan las medias en vez de fingir fotos que no existen.

### Problemas resueltos

- Textos pegados sin espacios en Recetas, detalle e ingredientes (“3 min626 kcal0,85€”, “Leche400 g”, “Pan integral500 g”, “Lechex21,20€”): causa localizada en JSX (saltos de línea eliminados entre elementos adyacentes) y corregida con separadores reales.
- Rectángulos grises vacíos y degradados azules abstractos en Recetas, Calendario e Inicio: eliminados.
- Etiquetas flotantes/duplicadas (categoría en Recetas, “Cena” en Calendario, “3 min” duplicado): una sola etiqueta, dentro del flujo.
- Cabecera translúcida con texto fantasma al hacer scroll: fondo sólido blanco.
- Rejilla huérfana en Inicio (3+1) y contenido estrecho en escritorio (1000 px en 1920 px): rejilla 2×2 y ancho máximo 1280 px.
- Toolbar con alturas desiguales y botones +/− invisibles en Compras: alturas iguales a 48 px y steppers de 40 px con deshabilitado visible.
- Carrito poco descubrible: resumen arriba con ancla al panel.

### Decisiones tecnicas tomadas

- Sin fotos reales no se finge ninguna: las tarjetas quedan sin zona de media. El generador de SVG de `catalog.ts` (`buildRecipeCardSvg`) sigue existiendo como dato pero ya no se usa en ninguna vista.
- Integración: el coordinador detectó que las reglas de toolbar del lote A apuntaban solo a `.form-card` mientras el lote B usaba `.field`; se extendieron las reglas a ambos selectores. Cobertura de clases verificada por script: las 71 clases usadas por las 5 vistas están definidas en el CSS nuevo.
- Verificación local completa esta vez (el clon no fue bloqueado): `npm ci` OK, `npm test` 15/15 en verde, `npm run build` OK en 1,83 s (44 módulos, iconos generados).

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Comprobación visual en navegador real de las 4 rutas (escritorio y móvil) por el agente principal: el coordinador no puede operar un navegador en vivo. Es el juez final de si el resultado ya parece profesional.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

### Estado del proyecto

- En vivo en https://alimentacion-saludable-paiporta.vercel.app, despliegue de producción en READY, rutas `/`, `/recetas`, `/calendario` y `/compras` con HTTP 200.

## [0010] 2026-12-08 12:53:00 +01:00 - feat: rediseño profundo, nueva arquitectura de información y sistema de diseño propio

### Contexto previo

David juzgó horrible el rediseño [0009] y tenía razón: fue solo un cambio de piel, mantuvo las 331 clases antiguas y la misma estructura, solo cambió colores, fuentes y tarjetas. Pidió un cambio más profundo y profesional, y que se investigaran las apps populares de nutrición con IA para tomar su diseño como modelo. Esta vez el cambio es estructural: nueva arquitectura de información (mobile-first, la vista principal es EL DÍA de hoy, el mes pasa a navegación secundaria), `src/styles.css` reescrito desde cero (643 líneas, sin ninguna de las 331 clases antiguas) y las 4 vistas reestructuradas. Se trabajó en 3 lotes paralelos sin solapamiento (sistema de diseño, Inicio+Compras, Recetas+Calendario), preparados en local y verificados antes de subir.

### Cambios realizados

- `src/styles.css` (reescrito desde cero, 643 líneas): sistema nuevo con variables CSS — fondo blanco `#ffffff`, fondo suave `#f6f7f9`, tinta `#101828`, texto secundario `#667085`, acento teal sobrio `#0f766e` (profundo `#0b5e57`, suave `#e6f4f1`), radios 12/16 px, sombras sutiles, ancho máximo 1080 px. Una sola familia tipográfica, Inter, desde Google Fonts (gratuita, con fallback del sistema). Sin rastro de la paleta crema/verde/ámbar/terracota ni de la serif Fraunces del [0009]. Clases nuevas: `.ring`, `.macro-bar`, `.meal-card`, `.recipe-card`, `.day-strip`, `.stat-grid`, `.meal-grid`, `.recipes-grid`, `.form-grid`, `.form-group`, `.bottom-nav`, `.hero-actions`, `.stat-value`, `.stat-label`, `.badge.dentro/.ajustado/.excedido`; `:focus-visible`, skip link, `prefers-reduced-motion` y `@media print` limpios.
- `src/components/MainLayout.tsx`: cabecera superior limpia en escritorio con marca tipográfica «P» y 4 enlaces con estado activo; en móvil (≤ 640 px) la misma navegación como barra inferior fija, sin hamburguesa ni breadcrumbs. Skip link a `main#main-content`, rutas y `<Outlet />` intactos.
- `index.html` y `public/manifest.webmanifest`: `theme-color` `#0f766e`, fondo del manifiesto `#ffffff`, solo Inter (Fraunces eliminada); metas OG/Twitter, iconos y título sin cambios.
- `src/pages/HomePage.tsx`: la vista principal es EL DÍA de hoy (el plan no tiene fechas reales; «hoy» es el día 1 del ciclo). Anillo SVG de kcal por persona frente al objetivo con %, barras de macros con la PROTEÍNA PRIMERO, 4 tarjetas de resumen, tira de días con todos los días del plan, plan del día en tarjetas de comida con foto, tiempo, kcal y proteína por persona y botón «Cambiar» (reutiliza el mecanismo de overrides del calendario: mismo localStorage, mismas recetas elegibles, mismo escalado; un cambio en Inicio se ve en Calendario y en la Compra). Cobertura de nutrientes y formulario «Configura tu plan» colapsados al final (progressive disclosure), con aviso «Cambios sin aplicar» con `aria-live`.
- `src/pages/ShoppingPage.tsx`: hero «Compra mensual», 4 tarjetas de totales, selector de semana con chips, cada grupo cadena·sección como `.section-card` con líneas `.cart-row` y stepper −/+, resumen del carrito con barra de presupuesto, avisos de cambios manuales y de redondeo de envases, sección `.print-only` intacta.
- `src/pages/RecipesPage.tsx`: hero mínimo, toolbar única con búsqueda rápida y filtros, chips de tipo sincronizados con el select, botón «Limpiar filtros», contador con `aria-live`, galería de tarjetas grandes con media 16/9 (degradado CSS, sin imágenes externas ni emojis), badges, tiempo, kcal y coste por porción; detalle por progressive disclosure con 4 tarjetas de nutrientes, ingredientes con porciones y pasos; estado «Sin resultados».
- `src/pages/CalendarPage.tsx`: el mes pasa a navegación secundaria; la vista principal es la semana: tira semanal limpia con 7 días enfocables por teclado, resumen semanal en 3 tarjetas, día seleccionado en tarjetas de comida con títulos completos, «Cambiar receta» con la misma lógica `getAllowedRecipesByMeal`, «Imprimir plan mensual» y «Restablecer cambios manuales» siempre visible con `disabled` si no hay cambios.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0010] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- El [0009] era un tema bonito sobre la misma app abarrotada; David pidió un rediseño profundo y profesional.
- Modelos (patrones, no copias de marca ni textos): Lifesum (referencia de diseño, UX pulida), Yazio (interfaz limpia, planes semanales), MacroFactor (progreso de kcal y macros a la vista), Lose It! (minimalista, bottom-nav móvil), Noom (semáforo mínimo), Cal AI/SmartEat (pantalla centrada en proteína), Nutrola (progressive disclosure, anillo limpio, números grandes, mucho aire). Anti-modelos evitados: MyFitnessPal (interfaz abarrotada) y Cronometer (panel denso tipo hoja de cálculo).

### Problemas resueltos

- Sin arquitectura de información: la home era una tabla mensual sin dato protagonista; ahora el día de hoy manda y el mes es secundario.
- Densidad: tres sistemas de botones, dos de chips, formularios de 4–6 columnas y fondo con gradientes; ahora un solo sistema, una columna de contenido y detalle bajo demanda.
- Navegación móvil dependiente de hamburguesa; ahora barra inferior fija con los 4 destinos siempre visibles.
- Paleta y serif del [0009] rechazadas por David; ahora blanco limpio, Inter única y un solo acento sobrio.

### Decisiones tecnicas tomadas

- Reescritura completa del CSS y de las 4 vistas en vez de parches; las 54 clases usadas por las páginas están todas definidas en el CSS nuevo (verificado por script) y el calco de compatibilidad del lote A se eliminó en la integración.
- Integración: se añadieron al CSS los alias `.stat-value`/`.stat-label`, los estados `.badge.dentro/.ajustado/.excedido` y la regla para spans sin clase dentro de `.stat-card`; se dieron rejilla a las listas que venían sin clase (`.stat-grid`, `.meal-grid`, `.recipes-grid`, `.form-grid`/`.form-group`, `.hero-actions`).
- Google Fonts (solo Inter) gratuita con fallback; sin dependencias nuevas y sin tocar el generador, los datos, los precios ni los nutrientes.
- Subida agrupada en 3 envíos grandes (sistema de diseño, páginas, documentación) directo a `main`.

### Dependencias anadidas o eliminadas

- Añadidas: ninguna (la fuente se carga por enlace, no es dependencia).
- Eliminadas: ninguna.

### Configuraciones alteradas

- `index.html` (solo Inter y `theme-color`).
- `public/manifest.webmanifest` (colores de fondo y tema).

### Proximos pasos pendientes

- Vitamina D (~55 %) y B12 vegana (~66 %): el tope del 25 % impide cerrar esos déficits; revisar el tope solo para esos nutrientes o añadir una fuente de vitamina D al catálogo, con revisión nutricional.
- Vigilar el primer run de GitHub Actions en verde (`npm ci` + build + tests) tras añadir el workflow de CI manualmente (la app de GitHub no tiene permiso `workflows`).
- Comprobación visual en navegador real de las 4 rutas: el coordinador no pudo hacerla (subagente sin navegador en vivo); queda pendiente que David o el agente principal la hagan y digan si el resultado es de verdad profesional.

### Estado del proyecto

- Rediseño profundo [0010] subido a `main` en 3 envíos grandes. Verificación honesta: el clon local para `npm run build` y `npm test` fue bloqueado por un control de riesgo de ejecución del runtime, así que no se pudo verificar el build en local; en su lugar se verificó parseo TSX con esbuild de los 5 archivos, cobertura completa de clases (54/54) y ausencia de la paleta [0009], y el despliegue de producción de Vercel (que ejecuta `tsc -b && vite build`) debe estar en READY para darlo por verificado en vivo. Los 15 tests del generador no se volvieron a ejecutar tras el rediseño (el generador no se tocó), quedan pendientes de una pasada de `npm test`.
- La app sigue en vivo en https://alimentacion-saludable-paiporta.vercel.app con despliegue automático desde `main`.

## [0009] 2026-12-08 12:39:00 +01:00 - feat: rediseño completo del sistema de diseño y de las 4 vistas

### Contexto previo

Tras [0008] la app era funcionalmente sólida pero el diseño era su punto débil, sin guía de estilo definida. David pidió cambiarlo por completo. El trabajo se organizó en 3 lotes paralelos sin solapamiento de archivos: A) sistema de diseño (CSS + layout + HTML), B) Inicio y Compras, C) Recetas y Calendario. Los 3 lotes entregaron archivos completos en disco; el coordinador verificó por script la cobertura de clases (las 331 clases del CSS antiguo siguen presentes en el nuevo, 368 en total), montó una copia completa del repo en local, pasó `npm ci`, `npm test` (15/15) y `npm run build` (44 módulos, tsc limpio) y subió todo a `main` en 2 envíos grandes.

### Cambios realizados

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: reestructuracion
- Detalle tecnico: reescrito completo (~3.170 líneas, 57 KB). Variables CSS con paleta crema/verde/ámbar/terracota, radios 16–20 px, sombras suaves, max-width 1120 px, tipografías Fraunces/Inter. `:focus-visible` con contorno verde de 3 px, skip-link visible al enfocar, `prefers-reduced-motion` y `@media print` conservados (solo `.print-only` visible). Responsive ≤640 px en 1 columna con `min-width: 0`. Clases antiguas: ninguna renombrada ni eliminada (verificado por script).

- Archivo: `src/components/MainLayout.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: marca nueva con hoja decorativa (aria-hidden) y subtítulo «Paiporta · nutrición y compra»; navegación con iconos de texto decorativos y activo en pastilla verde; hamburguesa con aria-label dinámico, aria-expanded y aria-controls; breadcrumbs con separador aria-hidden. Sin cambios de rutas, skip-link ni `main#main-content`.

- Archivo: `index.html`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `theme-color` `#2F7D4F`; `preconnect` y hoja de Google Fonts (Fraunces 600/700/900, Inter 400–800); metas OG/Twitter, iconos, manifest y título sin cambios.

- Archivo: `public/manifest.webmanifest`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `background_color` `#FBF7EF` y `theme_color` `#2F7D4F`; resto sin cambios.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: solo JSX y clases. Hero con `.hero-kicker`, 4 `.stat-card` (coste con `.stat-card--accent` y `.badge` de presupuesto), formulario con encabezado y dietas en `.toolbar`, vista del día con `article.timeline-meal`. Lógica, ids, htmlFor, aria y textos intactos.

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: solo JSX y clases. Hero «Compra mensual», 4 `.stat-card` de totales, grupos como `.section-card`, botones imprimir/vaciar como `.btn`. Bloques `.print-only`/`.print-cart`/`.print-group` y lógica de compra intactos.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: solo JSX y clases. `.toolbar` con buscador y filtros, `.chip-row` de tipos sincronizada con el select, botón «Limpiar filtros», tarjetas `.recipe-card` con `.recipe-card__media` 16/9, badges y coste por porción, `.empty-state` para «Sin resultados». Filtros, selección y aria intactos.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: solo JSX y clases. `.week-strip` con `.week-day` enfocables, títulos completos a 2 líneas, resumen semanal en 3 tarjetas, lista de elegibles al cambiar receta. Overrides, persistencia, aria y `.print-only` intactos.

- Archivo: `README.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: nueva línea de diseño en «Estado del proyecto» y bullet de [0009] en «Cambios realizados».

### Razones del cambio

- El diseño era el punto débil tras [0007] y [0008]; David pidió cambiarlo por completo.
- Dar identidad visual propia sin tocar funcionalidad, datos ni accesibilidad.

### Problemas resueltos

- Sin guía de estilo definida.
- Jerarquía visual débil en cabecera, heroes y tarjetas.
- Recetas sin imagen destacada ni coste visible en la galería.
- Calendario sin tira semanal clara.

### Decisiones tecnicas tomadas

- Reescritura completa del CSS con verificación por script de las 331 clases antiguas.
- Google Fonts gratuitas con fallback; sin dependencias nuevas.
- Contrato de clases entre lotes: las páginas solo usan clases existentes o las nuevas definidas por el lote de diseño.
- Subida en 2 envíos grandes tras verificación local completa.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- `index.html` (fuentes y `theme-color`).
- `public/manifest.webmanifest` (colores).

### Proximos pasos pendientes

- Vitamina D (~55 %) y B12 vegana (~66 %): revisar el tope del 25 % solo para esos nutrientes o añadir una fuente de vitamina D, con revisión nutricional.
- Añadir el workflow de CI manualmente desde la web de GitHub (la app no tiene permiso `workflows`).

### Estado del proyecto

- Rediseño completo en `main` y en vivo en https://alimentacion-saludable-paiporta.vercel.app, verificado en local (15 tests, build con 44 módulos) antes de subir.

---

## [0008] 2026-12-08 00:55:54 +01:00 - feat: iconos PNG generados en el build, accesibilidad completa, boosters por dosis, 18 recetas nuevas, tests y CI

### Contexto previo

Tras [0007] quedaban 6 pendientes (ver CHANGELOG [0008]): iconos PNG/favicon.ico, accesibilidad en Inicio/Recetas, título truncado y «Cambiar receta» a ciegas, boosters por rediseñar, piscina de recetas pequeña y tests/CI/recharts. El trabajo se organizó en 4 lotes paralelos sin solapamiento de archivos. Tres lotes subieron a `main` antes de la orden de agrupar envíos (iconos, accesibilidad+calendario, boosters+recetas); el lote de tests+CI quedó preparado en local. David pidió entonces agrupar: verificar el build en local antes de subir y subir todo en 1-2 envíos grandes. El coordinador verificó en local (`npm ci`, `npm test`, `npm run build`) y subió el lote restante junto con esta documentación en un solo envío a `main`.

### Cambios realizados

- Archivo: `scripts/generate-icons.mjs`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: script Node sin dependencias con los 3 iconos en base64; `prebuild` lo ejecuta antes de `vite build` y materializa `public/icon-192.png`, `public/icon-512.png` y `public/favicon.ico` desde el SVG existente. Verificado en vivo: los 3 responden 200 con SHA256 idéntico al generado.

- Archivo: `package.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: scripts `prebuild` (`node scripts/generate-icons.mjs`) y `test` (`node scripts/run-tests.mjs`); eliminada la dependencia `recharts`.

- Archivo: `package-lock.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: eliminadas las 38 entradas del subárbol de `recharts` (0 usos en el repo); resto de versiones fijadas sin cambios. `npm ci` local OK con 74 paquetes.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `htmlFor`/`id` en Personas (`form-people`), Días (`form-days`), Presupuesto (`form-budget`) y Alergias (`form-allergies`); `role="alert"` en errores; `role="status" aria-live="polite"` en «Cambios sin aplicar»; botones de día con `aria-pressed` y `aria-label`; `aria-live` en el contenido del día; emojis decorativos con `aria-hidden`.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `htmlFor`/`id` en buscador, Tipo, Dieta y Porciones; `aria-live="polite"` en receta seleccionada, «Sin resultados» y contador «Todas las recetas (N)»; galería con `type="button"` y `aria-pressed`.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: eliminado `split(" ")[0]`, título completo con tooltip; «Cambiar receta» abre lista de elegibles (`getAllowedRecipesByMeal(plan.input)[mealType]`) con nombre, minutos y kcal, receta actual deshabilitada; aplica con overrides persistentes; tarjetas de día enfocables (`role="button"`, `tabIndex`, Enter/Espacio).

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: estilos nuevos solo para la lista de elegibles (`.swap-options`, `.swap-option` y estados); el CSS de 2 líneas del título ya existía.

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `applyBoosters` rediseñado: dosis = min(déficit diario por persona / nutriente por 100 g, tope 25 % del objetivo diario / nutriente por 100 g), redondeada hacia abajo a múltiplos de 5 g, omitida si < 10 g; escalado por personas; fusión con la línea existente del desayuno; cada alimento se usa una sola vez como booster; candidatos por nutriente con filtro de dieta/alergias. Solo micronutrientes y fibra.

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: 18 recetas nuevas (50 → 68) solo con alimentos del catálogo; 5 desayunos veganos, 8 comidas, 2 cenas veganas, 2 meriendas veganas, 1 media mañana vegana; todas compliant (≤20 min, ≤5 ingredientes, ≤3,5 €/ración).

- Archivo: `src/lib/generator.ts` (disallowedFoodIds)
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `disallowedFoodIds` reducido a salmón (una ración de 200 g cuesta ~3,87 € y rompe el tope de 3,5 €/ración) y levadura nutricional (la más cara por gramo, disponibilidad media, B12 tan concentrada que pequeños errores la disparan). Eliminados sin motivo: aguacate, chía, hummus, quinoa, bebida de soja, tofu y champiñones UV.

- Archivo: `test/generator.test.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: 15 tests con `node:test` (input por defecto, escalado por personas, vegano, vegetariano, presupuesto, overrides y compra, duración 31 días). El test vegano que documentaba la imposibilidad del plan se convierte en test de plan vegano completo (5 desayunos veganos ya en catálogo); el coordinador lo corrigió antes de subir porque el lote de recetas ya estaba en `main`.

- Archivo: `scripts/run-tests.mjs`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: empaqueta el test con esbuild (ya presente por Vite) y lo ejecuta con `node --test`; sin dependencias nuevas.

- Archivo: `.github/workflows/ci.yml`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: workflow gratuito en cada push a `main`: checkout, Node 22, `npm ci`, `npm run build`, `npm test`.

- Archivo: `docs/tecnica.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: documentada la fórmula de boosters y la revisión de `disallowedFoodIds`.

### Razones del cambio

- Completar los 6 pendientes de [0007] y dejar el proyecto con tests y CI, sin inventar datos y sin costes.

### Problemas resueltos

- Ver CHANGELOG [0008]: iconos PWA, accesibilidad, calendario, boosters, variedad de recetas, plan vegano imposible, sin tests/CI y dependencia sin uso.

### Decisiones tecnicas tomadas

- PNG generados en `prebuild` por la limitación de la API de texto de GitHub para binarios.
- Tope de boosters del 25 % del objetivo diario, conservador y basado solo en datos del repo.
- Tests con `node:test` + esbuild, sin vitest ni dependencias nuevas.
- Subida final agrupada en un solo `push_files` con 8 archivos, tras verificación local completa.

### Dependencias anadidas o eliminadas

- Eliminadas runtime: `recharts`.
- Anadidas: ninguna.

### Configuraciones alteradas

- `package.json`, `package-lock.json`, `.github/workflows/ci.yml` (nuevo).

### Proximos pasos pendientes

- Vitamina D (~55 %) y B12 vegana (~66 %): revisar el tope del 25 % solo para esos nutrientes o añadir una fuente de vitamina D al catálogo, con revisión nutricional.
- Vigilar el primer run de GitHub Actions en verde tras esta subida.

### Estado del proyecto

- Los 6 pendientes de [0007] están completados; el lote final (tests, CI, `recharts`, docs) se subió en un solo envío a `main` tras pasar `npm ci`, 15 tests y build con 44 módulos en local.
- La app sigue en vivo en https://alimentacion-saludable-paiporta.vercel.app con despliegue automático desde `main`.

---

## [0007] 2026-12-08 00:40:00 +01:00 - feat: mejora profunda, coherencia calendario-compras, SEO real, accesibilidad y PWA

### Contexto previo

Una auditoría profunda encontró: la compra se calculaba sobre días sin boosters (los boosters no se compraban ni se pagaban); `applyBoosters` no actualizaba totales, duplicaba alimentos y violaba dietas (huevo/leche/pollo en modo vegano); kcal/día persona sin dividir por personas; presupuesto de Compras hardcodeado a 250; cambios manuales del calendario no llegaban a la compra; robots/sitemap con `TU-DOMINIO`; README con DashboardPage/UserPreferencesProvider/favoritos/ratings/timers/drag-and-drop que no existen; catálogo con `gluten_free_bread` duplicado, etiquetas que contradicen ingredientes y 18 `youtubeVideoId` huérfanos; 0 `htmlFor`; service worker que cacheaba todas las navegaciones bajo `/`; 25 clases CSS muertas. El código de los tres lotes (auditoría + contenido + diseño, con el lote CORE) ya estaba en `main` en el commit `a753c843`; faltaba solo documentarlo con esta entrada.

### Cambios realizados

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `toShoppingList` y `buildWeeklyShopping` trabajan sobre `boostedDays`; `applyBoosters` actualiza `currentTotals`, no duplica `foodId` (Set `boostedFoodIds`, fusiona gramos) y filtra por dieta/alergias (`isBoosterFoodAllowed`); nuevos exports `toShoppingList`, `buildWeeklyShopping`, `buildShoppingFromDays` y `applyOverridesToDays`.

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: generación inicial en `try/catch` con plan vacío seguro (`emptyPlan`) y error visible en vez de caída en blanco.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: kcal/día persona dividiendo por personas; indicador «Cambios sin aplicar, pulsa Generar nuevo plan»; clamp personas 1-8 y presupuesto mínimo 80.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: resumen semanal por días visibles y por persona; aviso actualizado (los cambios manuales ya están incluidos en la compra).

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: compra derivada de días efectivos con overrides (clave `alimentacion:calendar-overrides-v1`), aviso de cambios manuales, disponibilidad y alternativas visibles, nota semanal vs mensual, presupuesto desde `plan.input.monthlyBudget`, carrito filtrado a productos vigentes.

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: eliminado el duplicado de `gluten_free_bread` quedándose con la PRIMERA entrada (proteína 5 g, fibra 6 g, con hierro y magnesio; la segunda, que ganaba en `foodMap`, tenía proteína 8 g, fibra 3 g y categoría incoherente); esto cambia ligeramente nutrientes y coste frente al comportamiento anterior. `whole_pasta` con `alternativeIds` vaciado (`gluten_free_pasta` no existe). Etiquetas corregidas: breakfast-avena y breakfast-fruta sin vegano, lunch-lentejas sin vegano, breakfast-tostada-huevo/lunch-pizza/dinner-pasta-carbonara sin vegetariano, breakfast-yogurt/snack-yogurt/snack-merienda-yogurt/dinner-sardinas sin sin_gluten, miel sin vegano. `youtubeVideoId` reducido a solo snack-yogurt (18 huérfanos eliminados).

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: filtro con media_manana y merienda; nutrición escalada por porciones; estado vacío real «Sin resultados».

- Archivo: `public/robots.txt`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: dominio real `alimentacion-saludable-paiporta.vercel.app` en las 4 rutas, sin comentarios-guía.

- Archivo: `public/sitemap.xml`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: dominio real `alimentacion-saludable-paiporta.vercel.app` en las 4 rutas, `lastmod` 2026-12-08, sin comentarios-guía.

- Archivo: `README.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: borrados DashboardPage, UserPreferencesProvider, favoritos, ratings, comentarios, timers, drag-and-drop, checkout, lista inteligente, dashboard y «5 comidas» (son 4); demo en vivo con URL real; boosters reales documentados; `App.tsx` descrito como solo enrutado; advertencia de que los precios no llevan fecha/fuente; se añade un punto en «Cambios realizados» para esta entrada [0007].

- Archivo: `docs/tecnica.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: borradas las referencias a funciones inexistentes (DashboardPage, UserPreferencesProvider, favoritos, ratings, timers, drag-and-drop, checkout, lista inteligente, dashboard); boosters reales documentados; `App.tsx` descrito como solo enrutado.

- Archivo: `docs/manual-usuario.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: borradas las funciones inexistentes; paso 6 de preferencias eliminado; «5 comidas» corregido a 4; advertencia de que los precios no llevan fecha/fuente.

- Archivo: `docs/mantenimiento.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: borradas las funciones inexistentes; advertencia de que los precios no llevan fecha/fuente.

- Archivo: `public/favicon.svg`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: favicon SVG nuevo para la PWA y la pestaña del navegador.

- Archivo: `public/og.svg`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: imagen Open Graph/Twitter nueva (SVG) para compartir.

- Archivo: `index.html`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `og:url`, `og:image`, `twitter:image` con `summary_large_image`, favicon y apple-touch-icon.

- Archivo: `public/manifest.webmanifest`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `id` e iconos SVG añadidos.

- Archivo: `public/sw.js`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: versión v2; las navegaciones se cachean bajo su propia URL (ya no todas bajo `/`); network-first para navegaciones; límite ~50 entradas; APP_SHELL con favicon.

- Archivo: `src/main.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `console.warn` si falla el registro del service worker.

- Archivo: `src/app/usePageMeta.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: gestiona `og:url`/`og:image`/`twitter:image` y elimina el preload de data-URI.

- Archivo: `src/components/MainLayout.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: skip link a `main#main-content`, `aria-label` dinámico y `aria-controls` en la hamburguesa.

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: `:focus-visible` con outline visible, sin `outline:none`; skip-link; `prefers-reduced-motion`; contraste de secundarios a `#475569`; `.meal-name` a 2 líneas; móvil ≤640px con más aire; `:disabled` visible; 25 clases muertas eliminadas (checkout/video/timer/dashboard/draggable/unit-toggle/step-gallery/preference-list/availability-grid/chart-grid).

- Archivo: `CHANGELOG.md`
- Lineas afectadas: nueva entrada [0007]
- Tipo de cambio: alta
- Detalle tecnico: se registra el cambio con el mismo formato que la entrada [0006].

- Archivo: `docs/registro-continuidad.md`
- Lineas afectadas: nueva entrada [0007]
- Tipo de cambio: alta
- Detalle tecnico: se registra esta entrada siguiendo la plantilla obligatoria del archivo.

### Razones del cambio

- Coherencia entre lo que se planifica, lo que se compra y lo que se muestra.
- No cobrar ni comprar lo que no se compra.
- No prometer funciones que no existen.
- Accesibilidad y PWA reales sin coste.

### Problemas resueltos

- La compra se calculaba sobre días sin boosters: los boosters no se compraban ni se pagaban.
- `applyBoosters` no actualizaba totales, duplicaba alimentos y violaba dietas (huevo/leche/pollo en modo vegano).
- Kcal/día persona sin dividir por personas; presupuesto de Compras hardcodeado a 250.
- Cambios manuales del calendario no llegaban a la compra.
- Robots/sitemap con `TU-DOMINIO`; README con funciones que no existen.
- Catálogo con `gluten_free_bread` duplicado, etiquetas que contradicen ingredientes y 18 `youtubeVideoId` huérfanos.
- 0 `htmlFor`; service worker que cacheaba todas las navegaciones bajo `/`; 25 clases CSS muertas.
- La incoherencia central calendario-compras queda resuelta.

### Decisiones tecnicas tomadas

- No se inventaron precios ni nutrientes: solo se corrigieron duplicados y etiquetas contra los datos existentes.
- `recharts` NO se eliminó (quitarlo exigiría actualizar `package-lock.json` y no se hizo en este lote).
- PNG 192/512 para el manifest NO se pudieron subir por la API de texto; queda SVG.
- El truncado del título de comida en el calendario vive en `CalendarPage.tsx` (`split(" ")[0]`) y el CSS de 2 líneas ya está preparado, pero el TSX no se cambió en el lote de diseño.

### Verificación

- El lote de contenido verificó `npm run build` en local (44 módulos, sin errores).
- El lote de diseño no pudo ejecutar el build local por un control de seguridad del runtime y verificó por otros medios (llaves CSS balanceadas, cambios revisados).
- El lote CORE verificó vía Vercel (despliegue READY).

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna (`vercel.json` intacto, rewrite SPA intacto).

### Proximos pasos pendientes

- (1) PNG 192/512 y `favicon.ico` para instalabilidad PWA completa.
- (2) Labels con `htmlFor` en Home/Recipes y `aria-live` (están en las páginas, fuera de este lote).
- (3) Corregir el truncado del título en `CalendarPage.tsx` y hacer «Cambiar receta» con lista elegible.
- (4) Rehacer boosters con dosis calculadas y objetivos por persona (los actuales son fijos y con límites conocidos: vitamina D/K con cobertura baja).
- (5) Ampliar la piscina de recetas (comida=5, vegano desayuno=1) y revisar `disallowedFoodIds`.
- (6) Tests del generador y CI.
- (7) Verificar precios con fecha/fuente.

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- Despliegue de producción en Vercel READY en el commit `a753c843` (último de código).
- El valor por defecto sigue siendo 1 persona, 30 días, 250€ por persona y mes.

---

## [0006] 2026-12-08 00:10:14 +01:00 - feat: valor por defecto del plan para 1 persona

### Contexto previo

El valor inicial del generador era de 2 personas (`people: 2` en `src/app/PlannerProvider.tsx`), con 30 días y 250€ de presupuesto mensual por persona. David pidió que el valor por defecto sea para una sola persona. Se comprobó con búsqueda en el código que el único sitio con el valor por defecto hardcodeado a 2 es `initialInput` en `PlannerProvider.tsx` (el formulario de `HomePage.tsx` ya permite de 1 a 8 personas, con mínimo 1, y muestra días, personas y coste por persona). No había menciones a "2 personas" como valor por defecto en `README.md`, `docs/` ni `CHANGELOG.md`.

### Cambios realizados

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `6`
- Tipo de cambio: edicion
- Detalle tecnico: `initialInput.people` pasa de 2 a 1. No se cambia `monthlyBudget` (250, por persona), ni `days` (30), ni restricciones, ni preferencias. `PlannerProvider` usa `useState(initialInput)` directamente, sin persistencia del formulario, así que cambiar `initialInput` basta para el valor por defecto al cargar por primera vez.

- Archivo: `README.md`
- Lineas afectadas: estado del proyecto y cambios realizados
- Tipo de cambio: edicion
- Detalle tecnico: se añade el valor por defecto al cargar (1 persona, 30 días, 250€ por persona y mes) y un punto en «Cambios realizados».

- Archivo: `CHANGELOG.md`
- Lineas afectadas: nueva entrada [0006]
- Tipo de cambio: alta
- Detalle tecnico: se registra el cambio con el mismo formato que la entrada [0005].

- Archivo: `docs/registro-continuidad.md`
- Lineas afectadas: nueva entrada [0006]
- Tipo de cambio: alta
- Detalle tecnico: se registra esta entrada siguiendo la plantilla obligatoria del archivo.

### Razones del cambio

- El uso habitual de David es para una sola persona; el valor inicial debe reflejarlo.
- El presupuesto es por persona (`budgetStatus` se calcula con `monthlyBudget * people` y los ingredientes se escalan por `people` en `src/lib/generator.ts`), así que no hay que tocarlo: con 1 persona el presupuesto total es 250€/mes.

### Problemas resueltos

- El plan generado al cargar la app por primera vez era para 2 personas, con el doble de cantidades y de coste estimado.

### Decisiones tecnicas tomadas

- Cambiar solo el valor inicial, sin tocar la lógica del generador ni el rango del formulario (1 a 8 personas).
- No añadir persistencia del formulario en este cambio: no existe `UserPreferencesProvider` y el alcance pedido es solo el valor por defecto.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Sustituir `TU-DOMINIO` en `public/robots.txt` y `public/sitemap.xml` por el dominio real de Vercel (pendiente de la PR #1, fuera de este cambio).
- Valorar si la lista de la compra debe recalcularse con los cambios manuales del calendario (pendiente documentado).

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- El valor por defecto es 1 persona; el resto del comportamiento no cambia.

---

## [0005] 2026-12-07 23:46:00 +01:00 - feat: licencia MIT, despliegue en Vercel, exportacion a PDF y persistencia local

### Contexto previo

La aplicacion no tenia archivo `LICENSE` ni configuracion de despliegue (`vercel.json`). El README listaba una ruta `/dashboard` que no existe en `src/App.tsx` (las rutas reales son `/`, `/recetas`, `/calendario` y `/compras`) y mencionaba un `UserPreferencesProvider` que tampoco existe en `src/app` (solo existen `PlannerProvider.tsx` y `usePageMeta.ts`). No habia forma de exportar el plan mensual ni la lista de la compra a PDF, y el estado manual del carrito (`ShoppingPage`) y del calendario (`CalendarPage`) se perdia al recargar la pagina porque solo vivia en `useState`.

### Cambios realizados

- Archivo: `LICENSE`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea la licencia MIT (2026, titular DilesZ) con el texto estandar.

- Archivo: `vercel.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se configura framework Vite, build `npm run build`, salida `dist` y rewrite de todas las rutas a `/index.html` para SPA.

- Archivo: `public/robots.txt`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se permite todo el rastreo y se declara el sitemap con el marcador `TU-DOMINIO`, a sustituir tras el primer despliegue.

- Archivo: `public/sitemap.xml`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se listan las 4 rutas reales (`/`, `/recetas`, `/calendario`, `/compras`) con el marcador de dominio `TU-DOMINIO`. No se incluye `/dashboard` porque no existe como ruta.

- Archivo: `index.html`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se anaden `og:type` (website) y Twitter Card (`summary`, titulo y descripcion). No se anade `og:image` porque no existe ninguna imagen para compartir.

- Archivo: `src/lib/usePersistentState.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: hook generico que envuelve `useState` con lectura y escritura en `localStorage` (JSON, con `try/catch`: si el valor guardado no es valido o el almacenamiento no esta disponible, usa el valor inicial y la app sigue funcionando).

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se exporta `getAllowedRecipesByMeal` (antes privada) para reutilizar en el calendario exactamente el mismo filtro de recetas permitidas del generador. No cambia la logica de generacion.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: los cambios manuales se guardan como `{"dia:tipoComida": idReceta}` en `localStorage` (clave `alimentacion:calendar-overrides-v1`) y la semana visible en `alimentacion:calendar-week-v1`. El boton «Cambiar receta» cicla solo entre recetas permitidas por las restricciones del plan y recalcula ingredientes (mismo escalado por personas y sustitucion sin gluten del generador) y nutrientes. Al regenerar el plan se limpian los cambios; en el primer montaje no se limpia nada para no borrar lo guardado. Se anaden los botones «Imprimir plan mensual» y «Restablecer cambios manuales», una nota que aclara que los cambios afectan solo al calendario y una seccion `print-only` con el plan mensual completo para imprimir.

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: el carrito pasa de `useState` a `usePersistentState` (clave `alimentacion:cart-v1`) y la semana elegida a `alimentacion:shopping-week-v1`. Se anaden los botones «Imprimir lista de la compra» y «Vaciar carrito» y una seccion `print-only` con la lista mensual completa y el carrito seleccionado.

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se anaden estilos para `.hero-actions`, `.action-btn`, `.swap-btn`, `.changed-badge` y `.calendar-note`, y un bloque `@media print` que oculta cabecera, navegacion, botones y vistas interactivas y muestra solo `.print-only`.

- Archivo: `README.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: badge de licencia MIT, correccion de la lista de rutas (se quita `/dashboard`), nueva seccion «Despliegue en Vercel (gratuito)» y actualizacion de los proximos pasos pendientes.

- Archivo: `CHANGELOG.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se anade la entrada [0005] con el resumen del cambio.

### Razones del cambio

- Dejar la app lista para desplegar gratis en Vercel sin 404 en rutas SPA.
- Dar licencia clara al proyecto (MIT) para poder compartirlo y reutilizarlo.
- Permitir exportar el plan y la compra a PDF sin anadir dependencias ni servicios de pago (imprimir desde el navegador).
- Que el trabajo manual del usuario (carrito y cambios de recetas) no se pierda al recargar o cerrar la pagina.

### Problemas resueltos

- 404 al recargar rutas profundas en un hosting estatico.
- Ausencia de licencia en el repositorio.
- Imposibilidad de llevarse el plan mensual o la lista de la compra en papel o PDF.
- Perdida del carrito y de los cambios del calendario entre sesiones.

### Decisiones tecnicas tomadas

- Exportar a PDF con `window.print()` y CSS de impresion, sin librerias nuevas: cero dependencias y cero coste.
- Persistir en `localStorage` (mismo navegador) en vez de cuentas de usuario o backend: no requiere servidor ni datos personales.
- Los cambios manuales del calendario afectan solo al calendario: la lista de la compra sigue generandose con el plan original. Recalcular tambien la compra queda como trabajo futuro porque exige mover la logica de `toShoppingList` fuera del generador.
- El sitemap y `robots.txt` usan el marcador `TU-DOMINIO` hasta que exista la primera demo publicada; no se inventa ninguna URL de demo.
- No se toca `package.json` ni `package-lock.json`: no hay dependencias nuevas ni cambio de version en esta mejora.

### Dependencias anadidas o eliminadas

- Anadidas: ninguna.
- Eliminadas: ninguna.

### Configuraciones alteradas

- `vercel.json` (nuevo).
- `index.html`.
- `README.md`.

### Proximos pasos pendientes

- Publicar el primer despliegue en Vercel y anotar su URL real en el README, `public/robots.txt` y `public/sitemap.xml` (sustituir `TU-DOMINIO`).
- Valorar que los cambios manuales del calendario recalculen tambien la lista de la compra.
- Definir una estrategia de actualizacion semiautomatica del catalogo de supermercados.
- Revisar si conviene separar el catalogo nutricional y el de precios en archivos independientes.
- Evaluar persistencia de datos y cuentas de usuario.

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- Queda lista para el primer despliegue en Vercel; la demo publica sigue pendiente.
- El build y el tipado se verifican en local antes de subir los cambios (ver entrada [0005] de `CHANGELOG.md`).

---

## [0004] 2026-04-07 21:39:35 +02:00 - feat: reestructurar la SPA en paginas especializadas

### Contexto previo

La aplicacion funcionaba como una SPA monolitica centrada en `src/App.tsx`. Todo el flujo de configuracion del plan, graficos, lista de la compra, detalle de recetas y calendario convivian en una sola vista. Esto hacia la interfaz mas pesada de mantener, dificultaba la navegacion por contexto y no permitia ofrecer URLs especificas por area funcional.

### Cambios realizados

- Archivo: `package.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se anade la dependencia runtime `react-router-dom` para introducir routing cliente y navegacion por URLs.

- Archivo: `package-lock.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se actualiza el arbol de dependencias tras instalar `react-router-dom`.

- Archivo: `src/App.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: reestructuracion
- Detalle tecnico: se reemplaza la vista unica por `BrowserRouter`, `Routes`, `Route`, `Suspense` y lazy loading de `HomePage`, `RecipesPage`, `CalendarPage` y `ShoppingPage`.

- Archivo: `src/app/PlannerProvider.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea un proveedor de estado compartido para `formState`, alergias, plan mensual, errores y accion de regeneracion del plan.

- Archivo: `src/app/usePageMeta.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se implementa un hook para actualizar `title`, `description`, `keywords`, `og:title`, `og:description`, `canonical` y una precarga de imagen critica por ruta.

- Archivo: `src/components/MainLayout.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea el layout global con marca, menu principal, hamburguesa responsive, breadcrumbs y contenedor de transicion por cambio de ruta.

- Archivo: `src/pages/HomePage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se mueve aqui el dashboard principal, formulario de generacion, resumen de metricas, graficos, validacion nutricional, detalle diario y disponibilidad local.

- Archivo: `src/pages/RecipesPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea una biblioteca de recetas con busqueda textual, filtros por franja, dificultad, tiempo y etiqueta alimentaria; cada tarjeta muestra ilustracion, ingredientes y pasos.

- Archivo: `src/pages/CalendarPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea una planificacion semanal con navegacion por semanas y drag and drop nativo para intercambiar comidas entre dias en la misma franja horaria.

- Archivo: `src/pages/ShoppingPage.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea una pagina de compras con catalogo agrupado, controles de carrito por producto, resumen economico y checkout basico con formulario.

- Archivo: `src/lib/media.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se generan ilustraciones SVG locales en data URI para paginas y recetas, permitiendo `loading="lazy"` sin depender de archivos externos.

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion integral
- Detalle tecnico: se rehace la hoja de estilos para soportar el layout global, las nuevas paginas, transiciones, tarjetas, tablero semanal, carrito y breakpoints explicitos para movil, tablet y desktop usando Grid y Flexbox.

- Archivo: `index.html`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion
- Detalle tecnico: se anaden metadatos base de SEO, `theme-color` y configuracion de cabecera mas alineada con la nueva estructura multi-ruta.

### Razones del cambio

- Necesidad funcional de separar compras, recetas y calendario en pantallas especializadas.
- Requisito explicito de disponer de URLs independientes, navegacion responsive y meta tags por pagina.
- Conveniencia tecnica de desacoplar la logica de estado de la presentacion para facilitar mantenimiento y futuras ampliaciones.

### Problemas resueltos

- Interfaz principal excesivamente cargada y poco modular.
- Falta de navegacion contextual y de URLs significativas.
- Inexistencia de carrito/checkout, vista de recetas dedicada y calendario semanal reorganizable.
- Falta de una base tecnica para lazy loading y transiciones de pagina.

### Decisiones tecnicas tomadas

- Utilizar `react-router-dom` en lugar de routing casero para asegurar URLs limpias y breadcrumbs coherentes.
- Mantener el plan mensual en un proveedor global para no recalcular ni duplicar estado entre paginas.
- Implementar drag and drop nativo HTML5 en la pagina de calendario para evitar dependencias adicionales.
- Generar ilustraciones SVG locales en data URI como imagenes livianas, lazy y sin coste de red.
- Aplicar carga diferida de paginas con `React.lazy` y `Suspense` para reducir peso inicial del bundle.

### Dependencias anadidas o eliminadas

- Anadidas runtime:
  - `react-router-dom`
- Eliminadas: ninguna.

### Configuraciones alteradas

- `package.json`
- `package-lock.json`
- `index.html`
- `src/App.tsx`
- `src/styles.css`

### Proximos pasos pendientes

- Persistir en almacenamiento local los cambios manuales del calendario semanal.
- Persistir el carrito y el checkout entre recargas si se considera parte del flujo real.
- Refinar medicion real de rendimiento en entorno de produccion con Lighthouse o WebPageTest.
- Evaluar una pagina 404 y manejo de rutas invalidas si el despliegue final lo requiere.

### Estado del proyecto

- La SPA queda dividida en paginas funcionales independientes.
- Las rutas `/`, `/recetas`, `/calendario` y `/compras` ya funcionan sobre un layout comun.
- El build queda validado correctamente con `powershell -NoProfile -Command "npm.cmd run build"`.
- La base de UI es responsive y preparada para evolucion posterior.

---

## [0003] 2026-04-07 21:18:29 +02:00 - docs: implantar sistema de continuidad documental

### Contexto previo

El repositorio ya contenia una aplicacion funcional y tres documentos de apoyo:

- `docs/tecnica.md`
- `docs/manual-usuario.md`
- `docs/mantenimiento.md`

Sin embargo, no existia una bitacora secuencial que recogiera cada modificacion con suficiente detalle para continuar el trabajo despues de un apagon o una interrupcion de sesion. La reanudacion dependia demasiado del contexto de chat o del recuerdo del ultimo operador.

### Cambios realizados

- Archivo: `README.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: edicion integral
- Detalle tecnico: se reescribe el documento para incorporar `Documentacion de continuidad`, `Estado del proyecto`, `Contexto previo`, `Cambios realizados`, `Dependencias y configuracion actual`, `Estructura clave` y `Proximos pasos pendientes`.

- Archivo: `CHANGELOG.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea un historial secuencial enlazado con resumen por entrada, timestamps y estado resultante.

- Archivo: `docs/registro-continuidad.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea la bitacora exhaustiva con plantilla de uso y reconstruccion historica de cambios previos.

### Razones del cambio

- Necesidad explicita de que cualquier respuesta pueda ser la ultima.
- Falta de un mecanismo local y persistente para retomar el trabajo sin contexto previo.
- Conveniencia de separar:
  - estado general en `README.md`;
  - historial resumido en `CHANGELOG.md`;
  - trazabilidad exhaustiva en `docs/registro-continuidad.md`.

### Problemas resueltos

- Ausencia de una ruta clara de reanudacion.
- Falta de registro timestampado y numerado de cambios.
- Falta de enlaces cruzados entre la documentacion de producto, tecnica e historica.

### Decisiones tecnicas tomadas

- Mantener la documentacion especializada existente y anadir una capa transversal de continuidad.
- Usar numeracion secuencial manual (`0001`, `0002`, `0003`) para facilitar seguimiento sin herramientas externas.
- Registrar lineas como `1-fin` cuando el archivo es nuevo o se reescribe por completo, evitando fingir precision inexistente.
- Reconstruir las entradas historicas a partir del historial Git disponible y del estado actual del arbol.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna de ejecucion.
- Solo se altera la documentacion del repositorio.

### Proximos pasos pendientes

- Revisar si conviene enlazar tambien esta bitacora desde los otros documentos de `docs/`.
- Crear un commit para consolidar `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`.
- Mantener el formato en cualquier cambio posterior.

### Estado del proyecto

- La logica de negocio y la interfaz permanecen sin cambios.
- El repositorio queda preparado para continuidad operativa sin chat previo.
- El build queda validado correctamente con `powershell -NoProfile -Command "npm.cmd run build"`.
- Existen cambios documentales locales pendientes de commit.
- La siguiente persona puede iniciar por `README.md`, continuar en `CHANGELOG.md` y profundizar aqui.

---

## [0002] 2026-04-07 21:01:44 +02:00 - chore: ignore local vercel env files

### Contexto previo

Tras crear la aplicacion inicial, el repositorio necesitaba endurecer el control de artefactos locales para evitar que configuraciones de despliegue o secretos de entorno terminasen en Git.

### Cambios realizados

- Archivo: `.gitignore`
- Lineas afectadas: tramo final del archivo actual, equivalente a `8-9`
- Tipo de cambio: edicion
- Detalle tecnico: se anaden patrones para ignorar `.vercel` y `.env*.local`; el archivo ya ignoraba `node_modules`, `dist`, `*.tsbuildinfo`, `vite.config.js` y `vite.config.d.ts`.

### Razones del cambio

- Proteger configuracion local de despliegue.
- Evitar ruido en `git status` al trabajar con Vercel o entornos locales.

### Problemas resueltos

- Riesgo de incluir artefactos locales en commits.
- Posible filtrado accidental de configuracion sensible o irrelevante.

### Decisiones tecnicas tomadas

- Resolverlo en Git y no en scripts de build para que el filtrado actue antes del commit.
- Mantener una politica de ignorado simple y legible desde el propio repositorio.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- `.gitignore`

### Proximos pasos pendientes

- Verificar si Vercel genera otros archivos locales que tambien deban ignorarse.
- Confirmar que no existen secretos versionados fuera de `.env*.local`.

### Estado del proyecto

- Aplicacion funcional sin cambios de producto.
- Repositorio mas seguro frente a artefactos locales.

---

## [0001] 2026-04-07 20:56:54 +02:00 - feat: initial nutrition planner app

### Contexto previo

Inicio del proyecto. No existia una base previa de aplicacion, catalogo nutricional, interfaz ni documentacion. La necesidad funcional era disponer de un planificador mensual local para alimentacion saludable con foco en Paiporta y con informacion de Mercadona y Consum.

### Cambios realizados

- Archivo: `.gitignore`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea la base de ignorado para artefactos de desarrollo y build.

- Archivo: `README.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se incorpora descripcion inicial del proyecto, arranque local, build y alcance funcional.

- Archivo: `docs/mantenimiento.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se documenta el mantenimiento de precios, disponibilidad y datos nutricionales.

- Archivo: `docs/manual-usuario.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se redacta la guia funcional de uso del generador mensual.

- Archivo: `docs/tecnica.md`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se describe arquitectura, algoritmo de generacion, boosters nutricionales y despliegue.

- Archivo: `index.html`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea la entrada HTML base para Vite.

- Archivo: `package-lock.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se fija el arbol de dependencias inicial del proyecto.

- Archivo: `package.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se definen nombre del paquete, scripts (`dev`, `build`, `preview`), dependencias y devDependencies.

- Archivo: `src/App.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se implementa la interfaz principal con formulario, estado, graficos, resultados, calendario y control de errores.

- Archivo: `src/data/catalog.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se crea el catalogo local de alimentos, tiendas, precios, disponibilidad y recetas.

- Archivo: `src/lib/generator.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se implementa el motor de generacion mensual, filtrado por restricciones, rotacion de recetas, boosters nutricionales y lista de compra.

- Archivo: `src/lib/nutrition.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se definen etiquetas de nutrientes, unidades, objetivos diarios, agregaciones, porcentajes y formateo numerico.

- Archivo: `src/main.tsx`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se monta la aplicacion React.

- Archivo: `src/styles.css`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se anaden estilos base de la interfaz.

- Archivo: `src/types.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se definen los tipos del dominio y de la salida del generador.

- Archivo: `tsconfig.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se configura TypeScript para la aplicacion.

- Archivo: `tsconfig.node.json`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se configura TypeScript para el entorno de herramientas.

- Archivo: `vite.config.ts`
- Lineas afectadas: `1-fin`
- Tipo de cambio: alta
- Detalle tecnico: se configura Vite con React.

### Razones del cambio

- Construir un MVP local sin dependencia de APIs externas inestables.
- Permitir generar planes mensuales ajustados a personas, dias, presupuesto, preferencias y restricciones.
- Mostrar no solo menus, sino tambien validacion nutricional, compra y coste estimado.

### Problemas resueltos

- No existia aplicacion base.
- No habia modelo de datos de alimentos, recetas y precios.
- No existia motor para filtrar restricciones alimentarias ni reforzar nutrientes deficitarios.
- No habia documentacion minima para uso, mantenimiento y despliegue.

### Decisiones tecnicas tomadas

- Stack elegido: React + TypeScript + Vite para una SPA estatica y simple de desplegar.
- Almacenamiento local del catalogo en vez de API externa por ausencia de una integracion oficial estable.
- Uso de boosters nutricionales en `src/lib/generator.ts` para aproximar coberturas minimas.
- Uso de `recharts` para visualizacion de graficos dentro de la interfaz principal.
- Estructura plana y legible del dominio con `src/types.ts` y utilidades nutricionales separadas.

### Dependencias anadidas o eliminadas

- Anadidas runtime:
  - `react`
  - `react-dom`
  - `recharts`
- Anadidas desarrollo:
  - `typescript`
  - `vite`
  - `@vitejs/plugin-react`
  - `@types/react`
  - `@types/react-dom`
- Eliminadas: ninguna.

### Configuraciones alteradas

- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `tsconfig.node.json`
- `vite.config.ts`
- `.gitignore`

### Proximos pasos pendientes

- Validar el comportamiento real del generador con mas combinaciones de restricciones.
- Revisar calidad y mantenimiento del catalogo local de alimentos.
- Preparar despliegue real en una plataforma estatica.
- Valorar persistencia, cuentas de usuario y exportacion PDF.

### Estado del proyecto

- Existe una primera version funcional del planificador nutricional.
- El sistema opera completamente con datos locales.
- La base del producto queda lista para mantenimiento y evolucion posterior.

