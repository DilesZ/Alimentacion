# CHANGELOG

Historial secuencial del proyecto para reanudar el trabajo sin depender del contexto conversacional.

## Enlaces cruzados

- Documento de estado general: [README.md](./README.md)
- Bitacora exhaustiva: [docs/registro-continuidad.md](./docs/registro-continuidad.md)
- Documentacion tecnica: [docs/tecnica.md](./docs/tecnica.md)
- Manual funcional: [docs/manual-usuario.md](./docs/manual-usuario.md)
- Mantenimiento operativo: [docs/mantenimiento.md](./docs/mantenimiento.md)

## Formato de registro

Cada entrada se numera de forma secuencial, incluye timestamp, contexto previo, cambios realizados, razon tecnica, impacto y estado resultante. Cuando el detalle completo es demasiado extenso, este archivo resume y delega el desglose exhaustivo a `docs/registro-continuidad.md`.

## [0047] 2026-12-10 - Buscador: sopa y fruta, y ALA de vegetariano-Muy activo (pendiente de aprobación de subida)

### Contexto previo

La [0046] quedó en main (head `2696f15b`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 17:35 CET (311 tests). Quedaban dos cabos de la misma pieza: los huecos del buscador de la misma clase que «ensalada» («sopa» → 0 con 2 slugs, «fruta» → 0 con 7 slugs), dejados fuera del encargo en la [0046], y el ALA de vegetariano-Muy activo en 1,64 g/día, exactamente en el suelo de 1,6 y mínimo de los 16 modos/variantes. David eligió esta dirección el 2026-12-10 a las 17:40 CET («Mejor buscador y ALA»). Base: main HEAD `2696f15b` ([0046]). Trabajo en dos líneas paralelas en `~/workspace/alimentacion-0047/line1/` (buscador) y `line2/` (ALA), integradas en `work/`; las medidas reproducidas byte a byte sobre la copia integrada. Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Diseño elegido

- **Línea 1 — Buscador** (`src/lib/recipeSearch.ts`, `test/recipeSearch.test.ts`): sonda contra el catálogo real antes de tocar nada. «sopa» vive en 2 slugs: `lunch-sopa-fideos` → «Huevos en molde en airfryer con patata y tomate» (no es una sopa: falso positivo heredado del slug) y `dinner-sopa` → «Calabaza y zanahoria en airfryer con garbanzos y champiñones» (la sopa con champiñones UV de la [0045], retitulada). «fruta» vive en 7 slugs: `breakfast-fruta`, `breakfast-bol-fruta`, `breakfast-quinoa-fruta`, `snack-fruta`, `snack-fruta-chocolate`, `snack-yogur-fruta` («Tostada en airfryer con huevo, queso y patata»: sin fruta, falso positivo heredado) y `snack-fruta-seca` (frutos secos, defendible); 5 de 7 son fruta de verdad. Auditoría completa de palabras huérfanas: 73 palabras distintas en los ids, 36 huérfanas (solo viven en slugs); se añaden 2 más con el mismo criterio (palabra española de tipo de plato que el plato sigue siendo, sin falsos positivos): «guiso» (1, `lunch-guiso-lentejas` → «Lentejas en airfryer con boniato») y «menestra» (1, `lunch-menestra` → «Verduras en airfryer con garbanzos»). Quedan fuera, documentados en el comentario de `LEGACY_SLUG_WORDS` y en `sonda-0047-l1-antes.txt`: prefijos de tipo de comida (`breakfast`, `lunch`, `dinner`, `snack`, `merienda` — el filtro por tipo ya existe); conceptos falsos (`arroz`, `pasta`, `pizza`, `carbonara`, `quinoa`, `batido`, `barrita`, `galletas`, `crema`, `cereales`, `fideos`, `pisto`, `panqueques`, `yogur`/`yogurt` — ninguno lleva yogur); ambiguas (`wrap`, `frito`); adjetivos/técnica (`blanco`, `rapido`, `seca`, `plancha`); en inglés (`milk`, `omelette` — «leche» y «tortilla» ya las encuentran); plurales de conceptos ya indexados (`patatas`); y las vetadas por decisión (`pescado`, `sardinas`). La decisión de la [0046] sigue en pie: NO se indexa el id entero. `LEGACY_SLUG_WORDS = ["ensalada", "fruta", "guiso", "menestra", "sopa"]`. Aviso honesto: «sopa» devuelve «Huevos en molde…» (1 de 2) y «fruta» devuelve la tostada de `snack-yogur-fruta` (1 de 7); quitarlos sin romper el patrón exigiría retitular esas recetas o vetar por id, decisión de catálogo, no del buscador — como en «ensalada».
- **Línea 2 — ALA** (`src/data/catalog.ts`): un solo cambio: `dinner-garbanzos-boniato-lentejas` («Garbanzos en airfryer con boniato y lentejas», cena vegana densa) gana 10 g de lino molido como 5.º ingrediente + paso «Espolvorea el lino molido por encima.» (precedente [0043-L1]). Por ración: 820,4 → 873,8 kcal (+53,4), ALA 0,08 → 2,36 g (+2,28), proteína 39,0 → 40,8 g (+1,83), coste 1,04 → 1,12 €. Es la cena más servida en vegetariano-Muy activo (x7/mes antes, x8 después). El hueco lo admite: presupuesto de cena en Muy activo 890,3 kcal, la desviación baja de 69,9 a 16,5 kcal — el refuerzo mejora el ajuste al hueco en vez de empeorarlo. La receta lleva puerta activo/muy_activo, así que Pasivo y Poco activo no se mueven (líneas byte a byte idénticas). No se toca `disallowedFoodIds`, ni boosters, ni persistencia, onboarding, pictogramas ni CSS. Tests: ancla del techo vegano en muy_activo 3634,4 → 3687,8 kcal/día; la receta entra en el test de lino; test nuevo «vegetariano-Muy activo ALA ≥ 1,8 g/día» (medido 2,17). El test «comida + suplemento entra en 250 €/mes salvo en Muy activo» cambia de signo (ver «Límites honestos»). Docs: `docs/manual-usuario.md` («cenas de hasta 859 kcal» → 874; la cifra ya estaba desactualizada desde la [0040]).

### Medido

Buscador (sonda contra el catálogo real, antes/después):

| Término | antes | después |
|---|---|---|
| sopa | 0 | 2 |
| fruta | 0 | 7 |
| guiso | 0 | 1 |
| menestra | 0 | 1 |
| ensalada | 4 | 4 |
| vegana | 52 | 52 |
| vegetariana | 43 | 43 |
| platano | 11 | 11 |
| sin gluten | 65 | 65 |
| tofu | 27 | 27 |
| tortilla / patata / garbanzos / pollo | 6 / 37 / 34 / 13 | sin cambios |
| pescado / sardinas / atún | 0 | 0 |
| (vacía) / xyzqq | 118 / 0 | sin cambios |

ALA (medidas en `~/workspace/alimentacion-0047/medidas-0047.txt`, reproducidas byte a byte sobre la copia integrada; `medidas-0047.ts` es copia de `medidas-0046.ts`):

| Modo / variante | días ±5 % | coste | proteína | ALA |
|---|---|---|---|---|
| base–pasivo | 30/30 | 198,21 € | 102,0 g (obj 95) | 2,59 g |
| base–poco_activo | 30/30 | 205,71 € | 118,5 g (obj 105) | 2,71 g |
| base–activo | 30/30 | 199,16 → 203,15 € | 121,5 → 123,0 g (obj 119) | 2,64 → 2,94 g |
| base–muy_activo | 30/30 | 243,62 → 236,86 € | 149,0 → 147,3 g (obj 136) | 1,94 → 2,59 g |
| vegano–pasivo | 30/30 | 156,13 € | 99,3 g (obj 95) | 4,07 g |
| vegano–poco_activo | 30/30 | 170,44 € | 109,2 g (obj 105) | 2,83 g |
| vegano–activo | 30/30 | 208,44 → 198,24 € | 134,5 → 127,2 g (obj 119) | 2,58 → 3,24 g |
| vegano–muy_activo | 30/30 | 246,49 → 241,04 € | 160,9 → 159,6 g (obj 136) | 1,97 → 2,65 g |
| sin-gluten–pasivo | 30/30 | 189,24 € | 102,2 g (obj 95) | 2,43 g |
| sin-gluten–poco_activo | 30/30 | 203,63 € | 122,0 g (obj 105) | 2,76 g |
| sin-gluten–activo | 30/30 | 205,93 → 204,82 € | 127,8 → 127,1 g (obj 119) | 2,92 → 3,30 g |
| sin-gluten–muy_activo | 30/30 | 235,93 → 238,97 € | 151,5 → 151,0 g (obj 136) | 2,42 → 2,77 g |
| vegetariano–pasivo | 30/30 | 188,80 € | 99,9 g (obj 95) | 2,33 g |
| vegetariano–poco_activo | 30/30 | 199,36 € | 112,4 g (obj 105) | 2,83 g |
| vegetariano–activo | 30/30 | 204,26 → 206,46 € | 124,9 → 125,0 g (obj 119) | 2,34 → 2,72 g |
| vegetariano–muy_activo | 30/30 | 242,97 → 238,92 € | 152,1 → 149,6 g (obj 136) | **1,64 → 2,17 g** |

Comprobaciones: los 16 modos/variantes en 30/30 días; proteína sin bajar de objetivo en ningún modo; ALA ≥1,6 g/día en todos (mínimo vegetariano–Muy activo 2,17 g, antes 1,64); costes ≤250 € (máx. vegano–Muy activo 241,04 €); Pasivo sin moverse (vitC 129,17 %, vitD 62,89 %, zinc 87,52 %). Día 1 de base–Pasivo en 2129 kcal redondeado (2128,8 sin redondear; días 1–7: 2129/2161/2152/2155/2139/2144/2156; media mensual 2150,4 sin moverse). Escenario BK día 1 restaura exacto; BK día 10: mes 64508 (100 %), día 10 en 2574 kcal. Máx. kcal/ración 872,8 → 873,8 (tope 900); máx. coste/ración 3,13 € (tope 3,5). 118 recetas, fáciles 118/118. EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Tests 317/317 en verde (311 + 5 nuevos de búsqueda + 1 nuevo de ALA) y build OK (bundle único `index-B4uMh5ti.js`, 379,12 kB, gzip 102,22 kB; CSS `index-DcbGrJ0D.css`, mismo hash que [0040]/[0041]/[0042]/[0043]/[0044]/[0045]/[0046], sin cambios de CSS). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4181, `verify-0047.cjs`, `capturas-0047/`): 86/86 en verde en escritorio 1920 y iPhone 13 390 (onboarding en instalación limpia y sin reaparecer tras recargar, anillo 2129/2150, 198 €, 5 comidas con horario, buscador con los 17 términos, detalle de la cena del ALA por enlace profundo con 874 kcal / 40,8 g / paso del lino, vista previa, modo cocina paso 1, Compras 31 productos, sin desbordamiento horizontal).

### Límites honestos

- El suplemento de algas en base-Muy activo entra ahora en 250 € por **0,13 €** (236,86 + 13,01 = 249,87 €): cualquier cambio futuro puede devolverlo por encima y volver a marcarlo opcional en ese modo; el test que anclaba «comida + algas > 250 €» se actualizó al valor medido, con un ancla adicional (> 245 €) para que no se esconda lo ajustado del margen. En las variantes de Muy activo sigue sin entrar (vegano 254,05 €; vegetariano 251,93 €). El EPA+DHA de la comida sigue en 0 en todos los modos: el ALA no sustituye al EPA+DHA.
- El coste de base-Activo sube 4 € (199,16 → 203,15 €) por el re-picking del generador; todos siguen ≤250 €, el máximo es vegano-Muy activo con 241,04 €.
- El ALA de vegetariano-Muy activo (2,17) sigue siendo el mínimo de los 16; el siguiente es base-Pasivo con 2,59. Hueco general de plurales, fuera de esta pieza: «patatas» da 0 aunque «patata» da 37; lo mismo con «zanahorias», «tomates», etc. (el singular está en el título y la búsqueda es por subcadena). Arreglarlo es stemming/plurales, otra pieza.

## [0046] 2026-12-10 - Buscador por título y márgenes de proteína (pendiente de aprobación de subida)

### Contexto previo

La [0045] quedó en main (head `261305c9`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 16:18 CET (295 tests). Quedaban dos cabos: la observación menor de la comprobación visual de la [0045] (el buscador de Recetas filtra por ingrediente: «tofu» da 5 resultados con chip, pero «ensalada» y «vegana» dan 0 pese a existir una ensalada en la lista) y los márgenes de proteína justos que dejó la [0045] (vegetariano–Pasivo 95,4/95 g, vegano–Pasivo 95,8/95 g). David aprobó la pieza el 2026-12-10 a las 16:37 CET («Sí, [0046] buscador y proteína»). Base: main HEAD `261305c9` ([0045]). Trabajo en dos líneas paralelas en `~/workspace/alimentacion-0046/line1/` (buscador) y `line2/` (proteína), integradas en `work/`. Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Diseño elegido

- **Línea 1 — Buscador** (nuevo `src/lib/recipeSearch.ts`; `src/pages/RecipesPage.tsx` delega el filtro): la premisa inicial era parcialmente incorrecta — el buscador ya buscaba por título, cocina, etiquetas e ingredientes, solo con `toLowerCase()` y subcadena. Medido con sonda contra el catálogo real antes de tocar nada, había tres huecos: (1) «ensalada» no está en ningún título, etiqueta, cocina ni ingrediente — la [0036] retiró el pescado y retituló las recetas conservando los ids heredados (`lunch-ensalada` es hoy «Pollo en airfryer con tomate y queso», `dinner-ensalada-vegana` es «Garbanzos en airfryer con calabaza y zanahoria»); la «Ensalada completa con huevo y atún» que recordaba la comprobación visual ya no existe como título (grep de todo `src/` y `test/`). «ensalada» solo sobrevive en 4 slugs heredados, que no se indexaban. (2) Las etiquetas internas son masculinas («vegano» 52 recetas, «vegetariano» 43) y la búsqueda es por subcadena: «vegana» no es subcadena de «vegano». (3) Sin normalizar tildes ni guiones bajos: «platano» → 0 frente a «plátano» → 11; «sin gluten» → 0 porque la etiqueta es `sin_gluten`. El arreglo: `normalizeSearchText` (minúsculas, NFD sin tildes, `_`/`-` como espacios), `tagSearchForms` (cada etiqueta genera sus formas de género y número) y `recipeMatchesSearch` (misma semántica de subcadena; vacía = todas). Decisión clave, documentada en el código: NO se indexa el id entero — probado, resucitaba conceptos falsos («pollo» 13 → 14 por `lunch-pasta-pollo`; «pescado» y «sardinas» volverían a dar resultados; «arroz»/«pasta»/«quinoa»/«pizza» devolverían platos que ya no son eso). En su lugar, lista explícita `LEGACY_SLUG_WORDS = ["ensalada"]` con el porqué en el comentario. Aviso honesto: las 4 recetas que devuelve «ensalada» son 2 de pollo y 2 de garbanzos; ninguna se titula «ensalada» — es lo mejor sin tocar el catálogo; si se esperan ensaladas de verdad, la solución real sería retitular/crear una receta, no del buscador. Huecos adyacentes no tocados (misma clase, fuera del encargo): «sopa» → 0 (2 slugs) y «fruta» → 0 (7 slugs); si se decide admitirlas, basta añadirlas a `LEGACY_SLUG_WORDS`, pero es una decisión de catálogo.
- **Línea 2 — Proteína** (`src/data/catalog.ts`, 5 recetas, todas ≤5 ingredientes, pasos de una acción): refuerzo con tofu 50 g (permitido, 2,20 €/250 g, rico en calcio). Callejón sin salida documentado: el primer intento con levadura nutricional (+10 g en 4 recetas) hizo que las 4 recetas desaparecieran del plan y la proteína cayera (vegetariano 94,7 / vegano 92,6): `disallowedFoodIds` en `generator.ts:66` bloquea la levadura a propósito (revisión 2026-12-08: más cara por gramo, disponibilidad media, B12 demasiado concentrada) — revertido, no se levanta el bloqueo. Cambios: `breakfast-batido-soja` garbanzos 100 → 60 g + tofu 50 g (173 → 179,4 kcal, proteína 9,4 → 14,4 g/ración); `snack-yogurt` garbanzos 150 → 100 g + tofu 50 g (334,4 → 324,4 kcal, 13,4 → 17,6 g); `dinner-ensalada-vegana` lino 10 g → tofu 50 g (606 → 624,6 kcal, 23,7 → 30,5 g); `dinner-garbanzos-espinacas` tomate 150 g → tofu 50 g, lino 10 g intacto (530,8 → 575,8 kcal, 23,8 → 31,1 g); `dinner-omelette` mantequilla 10 g → tofu 50 g (383,9 → 384,2 kcal, proteína 19,7 → 28,2 g/ración — el informe de la línea decía 28,3 por redondeo; el valor calculado es 28,23 g y el detalle lo muestra como 28,2). Iteración delicada: con los 4 primeros cambios vegano-Poco quedó 29/30 días (día 30 a +6,4 % por deriva acumulada); subir el yogur a 340,8 kcal lo arregló pero tumbó vegetariano a 95,7 (el yogur pasó de ×15 a ×6 en media mañana). La solución final fue yogur de vuelta a 324,4 + batido neutralizado (179,4 kcal) + omelette con tofu (kcal-neutra, solo vegetariano/general): día 30 de vegano-Poco en 2404,1 kcal (+1,0 %).
- **No se toca**: boosters, generador, pesos, topes, persistencia, onboarding, pictogramas ni CSS.

### Medido

Buscador (sonda contra el catálogo real, antes/después; «tofu» se mide en 22 en la base y 27 tras la integración porque la L2 añade tofu a 5 recetas — el buscador por sí solo no lo mueve: 22 → 22 en la base):

| Término | antes | después |
|---|---|---|
| ensalada | 0 | 4 |
| vegana | 0 | 52 |
| vegetariana | 0 | 43 |
| platano | 0 | 11 |
| sin gluten | 0 | 65 |
| tofu | 22 | 27 |
| tortilla | 6 | 6 |
| patata | 37 | 37 |
| garbanzos | 34 | 34 |
| pollo | 13 | 13 |
| huevo | 30 | 30 |
| airfryer | 118 | 118 |
| (vacía) | 118 | 118 |
| xyzqq | 0 | 0 |
| pescado / sardinas / atún | 0 | 0 |

Proteína (medidas en `~/workspace/alimentacion-0046/medidas-0046.txt`, reproducidas byte a byte sobre la copia integrada; `medidas-0046.ts` es copia de `medidas-0045.ts`), antes/después por los 16 modos/variantes (kcal, días ±5 %, coste, proteína, ALA):

| Modo / variante | días ±5 % | coste | proteína | ALA |
|---|---|---|---|---|
| base–pasivo | 30/30 | 192,31 → 198,21 € | 99,1 → 102,0 g | 2,34 → 2,59 g |
| base–poco_activo | 30/30 | 197,02 → 205,71 € | 114,5 → 118,5 g | 2,76 → 2,71 g |
| base–activo | 30/30 | 200,97 → 199,16 € | 122,3 → 121,5 g | 2,74 → 2,64 g |
| base–muy_activo | 30/30 | 239,57 → 243,62 € | 147,2 → 149,0 g | 2,01 → 1,94 g |
| vegano–pasivo | 30/30 | 153,17 → 156,13 € | 95,8 → 99,3 g | 3,87 → 4,07 g |
| vegano–poco_activo | 30/30 | 167,33 → 170,44 € | 108,8 → 109,2 g | 3,01 → 2,83 g |
| vegano–activo | 30/30 | 201,89 → 208,44 € | 133,0 → 134,5 g | 2,67 → 2,58 g |
| vegano–muy_activo | 30/30 | 244,39 → 246,49 € | 160,7 → 160,9 g | 2,05 → 1,97 g |
| vegetariano–pasivo | 30/30 | 176,95 → 188,80 € | 95,4 → 99,9 g | 2,30 → 2,33 g |
| vegetariano–poco_activo | 30/30 | 187,65 → 199,36 € | 108,2 → 112,4 g | 2,92 → 2,83 g |
| vegetariano–activo | 30/30 | 201,51 → 204,26 € | 123,6 → 124,9 g | 2,38 → 2,34 g |
| vegetariano–muy_activo | 30/30 | 242,32 → 242,97 € | 150,6 → 152,1 g | 1,64 g (=) |
| sin-gluten–pasivo | 30/30 | 177,61 → 189,24 € | 105,1 → 102,2 g | 2,25 → 2,43 g |
| sin-gluten–poco_activo | 30/30 | 191,48 → 203,63 € | 117,7 → 122,0 g | 2,95 → 2,76 g |
| sin-gluten–activo | 30/30 | 201,03 → 205,93 € | 126,8 → 127,8 g | 2,96 → 2,92 g |
| sin-gluten–muy_activo | 30/30 | 235,88 → 235,93 € | 150,8 → 151,5 g | 2,24 → 2,42 g |

Comprobaciones: los 16 modos/variantes en 30/30 días; proteína sin bajar de objetivo en ningún modo (márgenes finales: vegetariano–Pasivo +4,9 g, vegano–Pasivo +4,3 g — objetivo orientativo ≥+2 g superado en ambas); ALA ≥1,6 g/día en todos (mínimo vegetariano–Muy activo 1,64 g, igual que en [0045]); costes ≤250 € (máx. vegano–Muy activo 246,49 €, margen 3,51 €); Pasivo vitC 122,0 → 129,2 %, vitD 61,8 → 62,9 %, zinc 85,5 → 87,5 % (calcio 99,2 → 95,6 % y B12 151 → 114 % por re-picking de boosters, siguen >100 %); vegano–Pasivo vitD 61,8 → 70,1 %, calcio 98,3 → 119,0 %, B12 54,0 → 66,1 %. Día 1 de base–Pasivo 2157 → 2129 kcal redondeado (2128,8 sin redondear; días 1–7: 2129/2161/2152/2155/2139/2144/2156; media mensual 2150,4 sin moverse). Escenario BK día 1 restaura exacto; BK día 10: mes 64508 (100 %), día 10 en 2574 kcal. Topes sin cambio: máx. 872,8 kcal, 3,13 €, 770 g por ración. 118 recetas, fáciles 118/118. EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Tests 311/311 en verde (295 + 16 nuevos de búsqueda) y build OK (bundle único `index-DVCpgg_X.js`, 379,03 kB, gzip 102,19 kB; CSS `index-DcbGrJ0D.css`, mismo hash que [0040]/[0041]/[0042]/[0043]/[0044]/[0045], sin cambios de CSS). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4179, `verify-0046.cjs`, `capturas-0046/informe-0046.json`): 68/68 en verde en escritorio 1920 y iPhone 13 390 (onboarding en instalación limpia y sin aparecer con plan guardado, anillo 2129/2150, 198 €, 5 comidas con horario, buscador con los 9 términos, las 5 recetas retocadas por enlace profundo con sus kcal/proteína, vista previa «Cambiar» con «Cancelar», modo cocina paso 1, tachado 0/31 → 1/31 → 0/31, exportar, copia de seguridad, sin desbordamiento horizontal). Incidencias de la verificación (ninguna es defecto de la app): la primera pasada dio 6 fallos — 2 por el coste («198 €» con espacio de no separación en la UI, el script buscaba espacio normal), 2 por la proteína del omelette (el informe L2 decía 28,3; el valor calculado es 28,23 g y el detalle muestra 28,2) y 2 por Compras (0/29 → 0/31: la lista semanal pasa de 29 a 31 productos por el re-picking de la L2, verificado también en el build de la línea 2); corregido el script, 68/68. El script de auditoría móvil (`mobile-audit-local.js`) escribe siempre en `~/workspace/verificacion-movil/informe-movil-0038.json` con nombre fijo: la pasada de la línea 1 lo reescribió (como ya pasó en la [0045]); el informe original en vivo de la [0038] sigue aparte como `informe-movil-0038-live.json` y la verificación integrada comprueba el overflow por `scrollWidth` sin re-ejecutar ese script. Contrapartidas y límites honestos: vegetariano–Muy activo ALA = 1,64 g/día, exactamente en el suelo de 1,6, igual que en [0045] (no se tocó: pieza de proteína, no de ALA); vegano–Muy activo 246,49 € (margen 3,51 € hasta 250 €); los márgenes dependen del re-picking del optimizador (caótico ante cambios pequeños de kcal): las cifras valen para esta combinación exacta de 5 recetas; si otra pieza toca estas recetas, hay que re-medir.

## [0045] 2026-12-10 - Nutrición: vegano-Poco activo y nutrientes a vigilar

### Contexto previo

La [0044] quedó en main (head `20429a98`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 14:25 CET (295 tests). Quedaban tres cabos documentados como «para pieza propia»: vegano–Poco activo en 27/30 días ±5 % (los días 19–20 se quedaban cortos y el día 30 absorbía el déficit acumulado), vitamina C en Pasivo en 77,3 %, vitamina D en 46–57 % en todos los modos y zinc en Pasivo en 82,7 %. Auditoría diagnóstica completa en `~/workspace/alimentacion-0045/auditoria-0045.md` (451 líneas, sondas `sonda-0045*.ts`). Base: main HEAD `20429a98` ([0044]). Trabajo en `~/workspace/alimentacion-0045/work/`, con copia de validación en `/tmp/val0045-e2` (solo referencia). Pendiente de aprobación de subida por separado: nada subido a GitHub ni a Vercel.

### Diseño elegido

- **Edición 1 — `dinner-ensalada-vegana`: quitar el tomate (6 → 5 ingredientes)** (`src/data/catalog.ts`): la cena vegana que el lino de la [0036] dejó fuera del plan (`isRecipePlanCompliant` exige ≤5) vuelve al plan. Se quita el tomate y no el lino (menor pérdida de kcal, conserva el ALA). Título → «Garbanzos en airfryer con calabaza y zanahoria». 624 → 606 kcal, coste 1,21 → 1,02 €. Sin cambio en los pasos (ninguno menciona el tomate).
- **Edición 2 — Cena nueva `dinner-tofu-garbanzos` al final del array `recipes`**: garbanzos 150 g, tofu 150 g, boniato 150 g, aceite 10 g; pasos plantilla estándar de cesta (3 precalentar + 16 cocinar). 679,4 kcal (presupuesto cena Poco activo 690,2) · proteína 41,7 g · vitC 3,6 mg · zinc 4,4 mg · calcio 598,5 mg · coste 1,87 € · 4 ing · 19 min. Título final «Tofu en airfryer con garbanzos y boniato» (el primer título propuesto, «Verduras en airfryer con garbanzos», duplicaba a `lunch-menestra` y se corrigió; el test de títulos únicos pasa). Es la pieza clave: barata sin ser la más barata (no desplaza a todo como la cena de 0,96 € de la simulación c2, que hundía la proteína a 93,9 g) y con proteína y calcio de nivel tofu-plancha, que es lo que desplaza. Se sirve ×12 en vegano–Poco activo y ×2 en base–Pasivo.
- **Edición 3 — `dinner-sopa`: lentejas 50 g → champiñones UV 100 g**: título → «Calabaza y zanahoria en airfryer con garbanzos y champiñones»; paso 3 → «Ponlas con los garbanzos y los champiñones.» 610,6 → 574,6 kcal · vitD 0 → 10 mcg/ración · coste 1,02 → 1,66 €. El champiñón UV es la única fuente concentrada de D del catálogo (10 mcg/100 g) y la sopa es la cena vegana más servida (×24 en vegano–Poco activo antes de la pieza).
- **Edición 4 — `dinner-garbanzos-espinacas`: espinacas 100 g → brócoli 100 g**: título → «Garbanzos en airfryer con brócoli y tomate» (ID conservado, precedente [0036]). 519,8 → 530,8 kcal · vitC 49 → 110 mg/ración · coste 1,23 → 1,09 €. Lino 10 g, 5 ingredientes y el paso «Espolvorea el lino molido por encima.» INTACTOS (lo exige `test/omega3.test.ts`).
- **No se toca**: edición 5 opcional (lunch-huevos-patatas + champiñones UV: dejaría la proteína de vegetariano–Pasivo en 95,03/95 g, margen inaceptable), boosters, generador, pesos, topes, persistencia, onboarding, pictogramas ni CSS.

### Medido

Medidas en `~/workspace/alimentacion-0045/medidas-0045.txt` (`medidas-0045.ts`, con vitC por modo/variante y denominadores dinámicos), antes/después por los 16 modos/variantes (kcal, días ±5 %, coste, proteína, ALA, vitD, vitC, zinc):

| Modo / variante | días ±5 % | coste | proteína | vitC | vitD | zinc | ALA |
|---|---|---|---|---|---|---|---|
| base–pasivo | 30/30 | 184,04 → 192,31 € | 100,9 → 99,1 g | 77,3 → 122,0 % | 55,6 → 61,8 % | 82,7 → 85,5 % | 2,03 → 2,34 g |
| base–poco_activo | 30/30 | 201,92 → 197,02 € | 116,8 → 114,5 g | 98,1 → 98,4 % | 54,7 → 60,2 % | 103,3 → 106,4 % | 2,46 → 2,76 g |
| base–activo | 30/30 | 200,58 → 200,97 € | 122,3 g (=) | 119,0 → 109,3 % | 51,0 → 50,8 % | 124,5 → 125,2 % | 2,65 → 2,74 g |
| base–muy_activo | 30/30 | 239,57 € (=) | 147,2 g (=) | 108,6 % (=) | 46,2 % (=) | 146,2 % (=) | 2,01 g (=) |
| vegano–pasivo | 30/30 | 149,78 → 153,17 € | 96,8 → 95,8 g | 88,2 → 128,8 % | 57,1 → 61,8 % | 116,0 → 114,3 % | 2,42 → 3,87 g |
| vegano–poco_activo | 27/30 → 30/30 | 171,54 → 167,33 € | 105,8 → 108,8 g | 143,3 → 123,7 % | 54,9 → 56,4 % | 121,1 → 125,1 % | 2,43 → 3,01 g |
| vegano–activo | 30/30 | 200,14 → 201,89 € | 133,0 g (=) | 90,7 → 119,4 % | 53,1 → 55,6 % | 143,0 → 141,5 % | 2,52 → 2,67 g |
| vegano–muy_activo | 30/30 | 244,99 → 244,39 € | 159,6 → 160,7 g | 119,8 → 113,6 % | 49,9 % (=) | 166,9 → 167,4 % | 1,89 → 2,05 g |
| vegetariano–pasivo | 30/30 | 172,50 → 176,95 € | 95,6 → 95,4 g | 89,5 → 113,9 % | 56,5 → 64,4 % | 87,4 % (=) | 2,04 → 2,30 g |
| vegetariano–poco_activo | 30/30 | 192,76 → 187,65 € | 107,2 → 108,2 g | 131,6 → 119,9 % | 53,6 → 61,4 % | 113,5 → 114,3 % | 2,93 → 2,92 g |
| vegetariano–activo | 30/30 | 206,11 → 201,51 € | 123,5 → 123,6 g | 125,3 → 127,6 % | 54,2 → 53,2 % | 137,3 → 137,0 % | 2,26 → 2,38 g |
| vegetariano–muy_activo | 30/30 | 241,52 → 242,32 € | 150,2 → 150,6 g | 137,5 → 131,2 % | 54,8 → 53,8 % | 166,5 → 167,2 % | 1,56 → 1,64 g |
| sin-gluten–pasivo | 30/30 | 176,45 → 177,61 € | 107,9 → 105,1 g | 99,3 → 99,1 % | 56,2 → 64,4 % | 94,1 → 96,2 % | 1,95 → 2,25 g |
| sin-gluten–poco_activo | 29/30 → 30/30 | 200,58 → 191,48 € | 121,1 → 117,7 g | 131,3 → 118,6 % | 54,9 → 60,8 % | 121,9 → 125,1 % | 2,82 → 2,95 g |
| sin-gluten–activo | 30/30 | 202,30 → 201,03 € | 126,8 g (=) | 109,1 → 119,6 % | 54,4 → 54,3 % | 126,4 → 128,8 % | 2,88 → 2,96 g |
| sin-gluten–muy_activo | 30/30 | 235,88 € (=) | 150,8 g (=) | 116,6 % (=) | 47,8 % (=) | 144,1 % (=) | 2,24 g (=) |

Comprobaciones: ningún modo/variante baja de 30/30 días; proteína sin bajar de objetivo (márgenes más justos: vegetariano–Pasivo 95,4/95 g, vegano–Pasivo 95,8/95 g, vegano–Poco 108,8/105 g); ALA ≥1,6 g/día en todos (mínimo vegetariano–Muy activo 1,64 g); costes ≤245 € (máx. vegano–Muy activo 244,39 €); base–Muy activo y sin-gluten–Muy activo no se mueven en absoluto. Día 1 de base–Pasivo 2172 → 2157 kcal redondeado (2156,55 sin redondear; días 1–7: 2157/2156/2162/2119/2137/2148/2151; media mensual 2150,4 sin moverse). Boosters: vegano–Poco idénticos (93,2 kcal/día); en Pasivo bajan solos 210,6 → 199,4 kcal/día (la leche del booster se autoajusta al subir el calcio de las recetas). 118 recetas, todas ≤6 ingredientes, ≤25 min, pasos de una sola acción (fáciles 118/118). EPA+DHA sigue en 0 (vía suplemento de algas, fuera de esta pieza, como en [0043]). Tests 295/295 en verde (sin tests nuevos: solo se actualizan 6 anclajes — día 1 → 2157 y conteo 117 → 118 en `test/dates.test.ts`, `test/generator.test.ts`, `test/recipeArt.test.ts`, `test/recipeMedia.test.ts` y `test/stepGallery.test.ts`) y build OK (bundle único `index-CyTxetNM.js`, 378,24 kB, gzip 101,77 kB; CSS con el mismo hash que [0040]/[0041]/[0042]/[0043]/[0044], sin cambios de CSS). Verificación visual en local (build de `work/` + `vite preview`, escritorio 1920 y móvil 390 con `~/workspace/verificacion-movil/mobile-audit.js`): sin regresiones (panel lateral, vista previa, modo cocina, tachado, exportar, copia de seguridad, línea omega-3, pictogramas, onboarding sin aparecer con plan guardado). Capturas en `~/workspace/alimentacion-0045/capturas-0045/`. Contrapartidas y límites honestos: vitD techo ~65 % con comida de verdad (62 % con este paquete; el 90 % exigiría ~16 raciones/mes de champiñones UV y no existe en este catálogo sin pescado ni suplemento de D); zinc Pasivo 85,5 % (el 90 % no se alcanza con retoques pequeños: forzar garbanzos rompió vegano–Pasivo a 24/30 en la simulación f1); vitC resuelta (Pasivo 122,0 %); B12 vegana 39–54 % fuera de alcance (la única fuente es la bebida de soja fortificada y su booster ya está al máximo práctico).

## [0044] 2026-12-10 - Persistencia del anclaje y del onboarding

### Contexto previo

La [0043] quedó en main (head `ff92ac75`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 12:05 CET (273 tests). Quedaban dos cabos documentados como «para pieza propia»: el anclaje guardado se reescribe a hoy en cada carga para usuarios con plan, y recargar a mitad del onboarding lo hace desaparecer. A eso se sumaban la nota menor de la comprobación visual de la [0043] (la «Tortilla pequeña de patata» usa el pictograma de plato con huevo) y dos observaciones pendientes desde la [0037] («Cerrar» en vez de «Cancelar» al cambiar receta; «Cargando vista…» breve al navegar). David aprobó la pieza el 2026-12-10 a las 13:12 CET («Sí, [0044] persistencia»). Base: main HEAD `ff92ac75` ([0043]). Trabajo en tres líneas paralelas en `~/workspace/alimentacion-0044/line1/` (anclaje), `line2/` (onboarding) y `line3/` (tortilla y pulido), integradas en `work/`.

### Diseño elegido

- **L1 Anclaje — el valor guardado lleva comillas JSON y se leía como fecha pelada** (`src/lib/dates.ts`, `src/app/PlannerProvider.tsx`): `usePersistentState` y `writeBackupToStorage` escriben `JSON.stringify`, así que `alimentacion:plan-start-v1` contiene `"2026-12-09"` con comillas; `resolveAnchor` lo pasaba tal cual a `isValidISODate`, cuya regex `^(\d{4})-(\d{2})-(\d{2})$` rechaza las comillas, así que todo anclaje guardado se consideraba inválido y resolvía a hoy. Y el IIFE `initialStartDate` comparaba el valor crudo con comillas contra la fecha pelada (`raw !== resolved`), siempre distintos, así que reescribía el anclaje a hoy en cada carga. Arreglo mínimo: nueva `unwrapStoredISODate` (desenvuelve el JSON con `JSON.parse` si hay comillas; el valor legado sin comillas sigue valiendo) usada por `resolveAnchor` antes de validar, y la comparación del IIFE pasa a `raw !== JSON.stringify(resolved)`: con el valor ya canónico no se reescribe nada; solo se normaliza un legado sin comillas o un inválido que resuelve a hoy. El `usePersistentState` de `PlannerProvider` no era el culpable: lee con `JSON.parse` y habría conservado el valor si el IIFE no lo hubiera pisado antes.
- **L2 Onboarding tras recarga — dos mitades** (`src/lib/onboarding.ts`, `src/components/Onboarding.tsx`): (1) la puerta creía que ya había plan: `shouldShowOnboarding` devolvía `false` si existía cualquiera de `PLAN_EXISTENCE_KEYS`, y los tres `usePersistentState` de `PlannerProvider` escriben sus valores por defecto en el primer montaje (días libres `[]`, anclaje y cambios `{}`), así que abrir la app una vez crea tres «claves de plan» antes de que el usuario haga nada y al recargar la puerta las interpreta como plan guardado. Arreglo: el anclaje sale de `PLAN_EXISTENCE_KEYS` (su mera existencia no prueba ningún plan; un plan real siempre trae `PLAN_INPUT`) y las demás claves solo cuentan si tienen contenido real (`hasMeaningfulPlanValue`: `[]`, `{}` y `null` no son contenido; valor ilegible se trata como plan por prudencia). (2) El paso y las respuestas solo vivían en `useState` plano: ahora se restauran del progreso guardado en `alimentacion:onboarding-progress-v1` (saneado con `buildOnboardingInput`, paso entero 0-2) y se persisten con un `useEffect` en cada cambio, incluido el montaje; `finish()` y `skip()` borran el progreso. La puerta no cambia y `usePersistentState` sigue escribiendo en el primer montaje a propósito (cambiarlo globalmente habría alterado el anclaje y el resto de la app). Matiz: un usuario heredado que solo tenga anclaje + `[]`/`{}` vacíos y nunca haya generado plan vería el onboarding una vez; saltarlo no toca nada y completarlo con los valores por defecto regenera el mismo plan que ya ve.
- **L3 Tortilla y pulido** (`src/lib/recipeArt.ts`, `src/data/catalog.ts`, `src/pages/HomePage.tsx`, `src/App.tsx`): las 4 tortillas de patata se encabezan por huevo, así que la tarjeta mostraba el huevo frito; no se asigna el pictograma de patata tal cual (serían dos patatas enteras, no una tortilla), sino una variante nueva `tortilla-patata` (tortilla redonda dorada con tres dados de patata pálidos y manchas de dorado, marcador `#e6a817`), con `isTortillaDePatata(title, foodIds)` (título con «tortilla» y `potato` en ingredientes; la «Mini tortilla de huevo» sin patata se queda con el huevo frito) y override en `getRecipeCardPictogram`; `getStepArt` acepta un 4.º parámetro opcional y `buildGallery` pasa la variante, así que el modo cocina enseña la misma tortilla. Cubertería de la [0042] y pictogramas de la [0043] intactos (tests (f), (g) y (h) en verde). El botón de cierre de la vista previa de «Cambiar» pasa de «Cerrar» a «Cancelar» (única ocurrencia de «Cerrar» en `src/`; el panel y el flujo de Calendario ya decían «Cancelar»). «Cargando vista…»: causa en `src/App.tsx:21` — las 4 páginas se cargaban con `React.lazy` y el `Suspense` enseñaba su fallback en la primera navegación a cada ruta; arreglo con imports estáticos de las 4 páginas, sin `lazy` ni `Suspense`. Coste: un solo bundle principal de 377,69 kB (gzip 101,73 kB) en vez de 4 chunks; para una app de este tamaño el parpadeo no compensaba el ahorro. La regla `.page-loading` queda sin uso en CSS (inofensiva, no se tocó). No se toca el esqueleto de 150 ms de `HomePage`/`CalendarPage` (amortigua el cambio de día/semana, es otra cosa).
- **No se toca**: generador, catálogo de datos (salvo el pictograma de tortilla), IDs y huecos, 5 comidas y ventanas, puerta por modo, topes de porción de [0036], topes duros 900 kcal y 3,5 €/ración, sin pescado, sin harina ni masas desde cero, todo airfryer, pesos por franja, topes de boosters, días libres y reequilibrio, línea omega-3, tachado, exportar, copia de seguridad, anillo, hero ni CSS. Sin dependencias nuevas.

### Medido

El plan NO se mueve: medidas en `~/workspace/alimentacion-0044/medidas-0044.txt`, `diff` limpio contra `medidas-0043.txt` (byte a byte idénticas): Pasivo 2150,4 kcal (100 %, 30/30 días), 184,04 €, proteína 100,9/95 g, ALA 2,03 g/día; Poco activo 2379,9 kcal (100 %, 30/30), 201,92 €; Activo 2690,0 kcal (100 %, 30/30), 200,58 €; Muy activo 3069,4 kcal (100 %, 30/30), 239,57 €; vegano-Pasivo 2151,2 kcal (100 %, 30/30), 149,78 €, proteína 96,8/95 g, ALA 2,42; vegano-Poco activo 2380,0 kcal (100 %, 27/30 días ±5 %, 30/30 ±15 %), 171,54 €; sin-gluten-Pasivo 2150,2 kcal (100 %, 30/30), 176,45 €, ALA 1,95; vegetariano-Pasivo 2150,2 kcal, 172,50 €. Día 1 en 2172 kcal redondeado (101 %). EPA+DHA sin suplemento 0; con suplemento 375 mg/día. Tests 295/295 en verde (273 + 22 nuevos: 1 de anclaje, 16 de recarga del onboarding, 1 de tortilla, 1 de «Cancelar», 3 de carga estática) y build OK (bundle único `index-DMPAtUqJ.js`, CSS con el mismo hash que [0040]/[0041]/[0042]/[0043]). Verificación visual integrada en local (build de `work/` + `vite preview` puerto 4175): línea 1, 10/10 (anclaje JSON de ayer sigue tras cargar, recargar y al día siguiente simulado; legado sin comillas se conserva y normaliza; inválido resuelve a hoy; día 30 = 7 ene en semana 5); línea 2, 24/24 (recarga a mitad del flujo en escritorio 1920 y móvil 390, mismo paso y datos, completar/saltar sin reaparición, plan guardado sin onboarding); línea 3, 19 comprobaciones por perfil en verde (tortilla con el pictograma nuevo en tarjeta y modo cocina, «Cancelar», sin «Cargando vista…» en ninguna navegación, un solo JS servido); humo integrado 24/24 (línea omega-3 visible, anillo 2172/2150, 184 €, modo cocina hasta el paso 2, tachado 0/29 → 1/29 → 0/29, exportar y copia de seguridad presentes, sin desbordamiento horizontal). Incidencia de integración: el script de la línea 1 fallaba en el build integrado porque asumía la puerta antigua (anclaje ⇒ sin onboarding); con la lógica de la línea 2 hay que saltar el onboarding para generar el plan anclado — se adaptó el script, no la app. Contrapartidas: ninguna en el plan; el bundle único crece a 377,69 kB (gzip 101,73 kB) y la regla `.page-loading` queda sin uso.

## [0043] 2026-12-10 - Omega-3, pictogramas y onboarding

### Contexto previo

La [0042] quedó en main (head `1ab7b452`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 10:59 CET (260 tests). Quedaban tres cabos: el omega-3 (EPA+DHA 0 en todos los modos porque David no come pescado; ALA por debajo del AI EFSA de 1,6 g/día en vegano-Pasivo 1,15 y sin-gluten-Pasivo 1,47), los 5 pictogramas flojos desde la auditoría [0026] (boniato, patata con huevo y queso, pavo, cuenco del desayuno, tostada repetida) y el onboarding de 3 pasos que nunca se había visto en instalación limpia. David aprobó las tres líneas juntas el 2026-12-10 a las 11:04 CET («Adelante con las 3»). Base: main HEAD `1ab7b452` ([0042]).

### Diseño elegido

- **L1 Omega-3 — el aceite de algas no encaja como ingrediente** (`src/lib/nutrition.ts`, `src/pages/HomePage.tsx`): el aceite de algas que se vende en España es en cápsulas blandas (microalga *Schizochytrium sp.*); no hay aceite líquido de cocina a precio razonable y no es algo que se cocine en airfryer ni se espolvoree en una receta. Vía realista: suplemento diario en cápsulas como línea visible del día. Producto de referencia verificado el 2026-12-10: Omegor Veg (Uga Nutraceuticals, Farmacia Barata), 1 cáps/día, 250 mg DHA + 125 mg EPA = 375 mg EPA+DHA/día (AI EFSA 250 mg), 26,02 € / 60 cáps = 13,01 €/mes; alternativa IVB Vegan Omega 3+ Duplo, 12,30 €/mes, 750 mg/día; otras opciones verificadas: Osavi 10,98 €/mes (solo DHA), Lamberts 24,93 €/mes, Biogena 19,95 €/mes (solo DHA). Mercadona no consta (su omega-3 es de pescado, no vegano): se compra en farmacia/parafarmacia online o herbolario. El suplemento NO entra en `totalEstimatedCost` (coste de la compra); se suma aparte con `monthlyCostWithAlgaeOil()` y se comprueba contra los mismos 250 €/persona. La línea visible vive en Inicio, bajo «Cobertura de nutrientes»: producto, dosis, mg de EPA+DHA y coste aparte de la compra; si compra + suplemento superan el presupuesto del modo, se marca como opcional (Muy activo). El ALA no sustituye al EPA+DHA (conversión ALA→EPA ~5-10 %, a DHA <1 %).
- **L1 ALA recuperado con lino, no con chía** (`src/data/catalog.ts`): dos intercambios en recetas de garbanzos muy servidas en vegano/sin-gluten, sustituyendo un ingrediente menor para seguir en ≤5 ingredientes (`isRecipePlanCompliant`): `lunch-garbanzos-tomate` zanahoria 100 g → lino 10 g (+12,4 kcal, +0,93 g proteína/ración) y `dinner-garbanzos-espinacas` cebolla 50 g → lino 10 g (+33,4 kcal, +1,28 g proteína/ración). Paso nuevo «Espolvorea el lino molido por encima.» (molido: el lino entero se absorbe mal; se precisa también en las dos recetas que ya lo llevaban, `lunch-lentejas` y `dinner-lentejas-patata-bacon`). Descartes medidos: no añadir lino como 6.º ingrediente (la receta saldría del plan); no tocar `snack-yogurt` (la sonda mide que costaría 0,64 g/día de proteína en vegano-Poco activo, 105,2 → ~104,6, por debajo del objetivo); no mover la chía de `snack-yogurt` a `snack-barrita-leche` (lección [0041]: 5,8 g/día de proteína). En vegano-Pasivo solo 3 recetas aportaban ALA (snack-barrita, breakfast-bol-fruta, lunch-ensalada-garbanzos); el resto ~0,08 g (aceite).
- **L2 Pictogramas** (`src/lib/recipeArt.ts`): boniato (tubérculo entero alargado con piel pardo-anaranjada y brillo + mitad cortada con pulpa naranja en anillos), patata (dos enteras ovaladas con ojos + cuña con pulpa pálida), pollo (muslo asado dorado con 3 marcas de plancha y hueso con dos nudillos —no hay pavo en el catálogo: `turkey` cae en el genérico), avena (cuenco terracota entero con copos, rodaja de plátano, arándanos y cuchara) y tostada (nueva `getRecipeCardPictogram(recipe)`: 8 variantes por cobertura según el 2.º ingrediente —plátano, huevo, queso, jamón, mermelada, tomate, pollo, chocolate—; la galería de pasos sigue con la tostada base y distingue por el número). Sin tocar el plato (x 252–548) ni la cubertería CUTLERY (test (f) de la [0042] intacto).
- **L3 Onboarding** (`src/app/PlannerProvider.tsx`): causa raíz —el IIFE `initialStartDate` se ejecuta al importar el módulo, antes del primer render, y en instalación limpia escribía `alimentacion:plan-start-v1` con la fecha de hoy; esa clave está en `PLAN_EXISTENCE_KEYS`, así que `shouldShowOnboarding` devolvía `false` siempre y el onboarding no podía aparecer nunca (reproducido con test temporal: antes del import, claves `[]` y puerta `true`; después, clave escrita y puerta `false`). Descartado como causa: los efectos de `usePersistentState` escriben después del primer commit, cuando la puerta ya decidió. Arreglo mínimo, una condición: `if (raw !== resolved)` → `if (raw !== null && raw !== resolved)`. En instalación nueva no se escribe nada; la reescritura del anclaje inválido/futuro en usuarios con plan se conserva exactamente igual.
- **No se toca**: IDs y huecos, 5 comidas y ventanas, puerta por modo, topes de porción de [0036], topes duros 900 kcal y 3,5 €/ración, sin pescado, sin harina ni masas desde cero, todo airfryer, pesos por franja, topes de boosters, días libres y reequilibrio, localStorage existente (salvo no escribir el anclaje en instalación nueva), tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad, CSS ni valores por defecto del plan. Sin dependencias nuevas.

### Medido

Pasivo 2150,4 kcal (100 %, 30/30 días), 184,04 € (antes 188,44 €), proteína 100,9/95 g, ALA 2,03 g/día (antes 1,65); Poco activo 2379,9 kcal (100 %, 30/30), 201,92 €, proteína 116,8/105 g, ALA 2,46; Activo 2690,0 kcal (100 %, 30/30), 200,58 €, proteína 122,3/119 g, ALA 2,65; Muy activo 3069,4 kcal (100 %, 30/30), 239,57 €, proteína 147,2/136 g, ALA 2,01. Vegano-Pasivo 2151,2 kcal (100 %, 30/30), 149,78 €, proteína 96,8/95 g, ALA 1,15 → **2,42** ✓; vegano-Poco activo 2380,0 kcal (100 %, 27/30 días ±5 %, 30/30 ±15 %), 171,54 €, proteína 105,8/105 g ✓, ALA 2,43; vegano-Activo 2689,8 kcal, 200,14 €, proteína 133,0/119 g, ALA 2,52; vegano-Muy activo 3068,9 kcal, 244,99 €, proteína 159,6/136 g, ALA 1,89. Sin-gluten-Pasivo 2150,2 kcal (100 %, 30/30), 176,45 €, proteína 107,9/95 g, ALA 1,47 → **1,95** ✓; sin-gluten-Poco activo 2380,1 kcal, 200,58 €, proteína 121,1/105 g, ALA 2,82; sin-gluten-Activo 2690,2 kcal, 202,30 €, proteína 126,8/119 g, ALA 2,88; sin-gluten-Muy activo 3068,5 kcal, 235,88 €, proteína 150,8/136 g, ALA 2,24. Vegetariano-Pasivo 2150,2 kcal, 172,50 €, proteína 95,6/95 g ✓, ALA 2,04. EPA+DHA sin suplemento sigue 0 en todos; con suplemento 375 mg/día (≥250). Comida + suplemento: Pasivo 197,05 €, Poco activo 214,93 €, Activo 213,59 € (dentro de 250 €); **Muy activo 252,58 € y vegano-Muy activo 258,00 € quedan FUERA** (la comida sola ya es 239,57 € / 244,99 €): en esos modos el suplemento es opcional y va fuera del presupuesto de la compra (anclado en test). Día 1 en 2172 kcal redondeado (antes 2150; re-picking del generador por el lino, media mensual inmóvil en 2150,4); vitamina A no sufre por quitar la zanahoria (Pasivo 167 %, vegano-Pasivo 296 %). Facilidad intacta: 117/117 fáciles, 0 pasos multi-acción, 0 tiempos incoherentes, 0 cantidades no redondas. BK día 1 sigue restaurando exacto. Tests 273/273 en verde (260 + 13 nuevos: 9 de omega-3, 2 de pictogramas, 2 de onboarding) y build OK. Verificación visual en local (build integrado + vite preview, `~/workspace/alimentacion-0043/verify-0043.cjs`, 26/28 en verde; los 2 fallos son falsos negativos del propio script, que buscaba «2150/2150» en el anillo cuando el día 1 muestra 2172/2150, 101 %): onboarding visible en instalación limpia en escritorio y móvil, completado (2 personas, Activo, 300 €) y «Saltar», línea omega-3 visible en Inicio («Omegor Veg Omega 3 Vegetal, 375 mg de EPA+DHA… 13 €/mes por persona, aparte de la compra»), 6 detalles de pictogramas cargados en ambos viewports, Recetas con 117 recetas, sin desbordamiento horizontal (1920 y 390 exactos). Medidas en `~/workspace/alimentacion-0043/medidas-0043.txt` (con `medidas-0043.ts`, copia de `medidas-0041.ts`); capturas en `~/workspace/alimentacion-0043/capturas-0043/`. Contrapartidas: suplemento fuera de presupuesto en Muy activo; vegano-Poco activo baja de 29/30 a 27/30 días en ±5 % (media 100 %, 30/30 en ±15 %); Pasivo −4,40 € y −1,4 g de proteína por el re-picking (sigue +5,9 g sobre objetivo). Fuera de alcance, para pieza propia: el anclaje guardado se reescribe a hoy en cada carga para usuarios con plan (el valor guardado es JSON con comillas y `resolveAnchor` lo rechaza) y recargar a mitad del onboarding lo hace desaparecer (los efectos de `usePersistentState` persisten valores por defecto en el primer montaje).

## [0042] 2026-12-10 - Icono de las tarjetas de comida sin recortar

### Contexto previo

La [0041] quedó en main (head `78e59714`, UN solo envío grande por espejo) y en vivo el 2026-12-10 a las 10:20 CET (259 tests). La comprobación visual encontró un defecto menor: el cuadrado-icono de color de cada tarjeta de comida en Inicio aparecía recortado por el borde izquierdo de la tarjeta. David aprobó investigarlo y arreglarlo el 2026-12-10 a las 10:31 CET («Si»). Base: main HEAD `78e59714` ([0041]).

### Diseño elegido

- **Causa raíz: preexistente, no de la [0041]** (`src/lib/recipeArt.ts`, constante `CUTLERY`): la [0041] NO tocó CSS (mismo hash que la [0040]) y su diff de `recipeArt.ts` son solo dos comentarios (118 → 117). La tarjeta NO recorta la miniatura: medida en local, la miniatura está entera dentro de la tarjeta (13 px de margen en escritorio, 11 px en móvil, `insideRow=true` en las 5 filas). Lo que se veía era el arte: `buildPlateSvg` dibuja tenedor y cuchillo decorativos en los bordes del lienzo 800×450 (tenedor x 162–189, cuchillo x 604–630), y la miniatura de Inicio es cuadrada (56 px en escritorio, 48 px en móvil) con `object-fit: cover`, que recorta el lienzo a la franja central x ∈ [175, 625] y parte la cubertería por la mitad, dejando una franja blanca en los bordes verticales de la miniatura. La captura de la auditoría móvil de la [0038] (2026-12-09 23:40 CET, commit `0ff1c8db`) ya muestra la misma franja: el arte y el CSS de la miniatura datan de [0026-C-b] (2026-12-08). En las vistas 16:9 (galería de pasos, detalle, Calendario) no hay recorte y la cubertería se veía entera.
- **Arreglo mínimo** (`src/lib/recipeArt.ts`): la cubertería se mueve hacia dentro de la ventana del recorte cuadrado, sin tocar el plato (círculo blanco r=148 en cx 400, x 252–548) ni el CSS ni las tarjetas. Tenedor +48 px en x (x 210–237, 15 px libre del plato); cuchillo −41 px en x (x 563–589). En 16:9 la cubertería queda ~48 px más cerca del plato y la composición se conserva. El círculo decorativo inferior izquierdo (cx 110, r 80, 10 % opacidad) deja solo una franja de ~1,9 px en la esquina redondeada y se deja como está (cambio mínimo; no es el defecto denunciado).
- **Test de regresión** (`test/recipeArt.test.ts`, test (f)): para las 117 recetas y las 2 ilustraciones de comer fuera, todos los `rect` y puntos de `path` de los dos grupos de cubertería quedan dentro de la ventana [175, 625], y las posiciones antiguas (x=162, x=611) ya no aparecen en el SVG.
- **No se toca**: CSS, marcado de las tarjetas, catálogo de recetas, generador, huecos, 5 comidas y ventanas, puerta por modo, topes, sin pescado, todo airfryer, pesos, boosters, días libres, localStorage, onboarding, tachado, esqueletos, modo cocina, exportar, historial, anillo, hero ni copia de seguridad. Sin dependencias nuevas.

### Medido

El plan NO se mueve (medidas byte a byte idénticas a [0041]; `diff` limpio contra `~/workspace/alimentacion-0041/medidas-0041.txt`): Pasivo 2150,1 kcal (100,0 %, 30/30 días), 188,44 €, proteína 102,3/95 g; Poco activo 2379,6 kcal (100,0 %, 30/30), 198,17 €, proteína 117,6/105 g; Activo 2689,4 kcal (100,0 %, 30/30), 202,43 €, proteína 123,7/119 g; Muy activo 3069,4 kcal (100,0 %, 30/30), 239,57 €, proteína 147,2/136 g. Vegano-Pasivo 2150,7 kcal (100 %, 30/30), 151,65 €, proteína 98,6/95 g; vegano-Poco activo 2377,7 kcal (99,9 %, 29/30), 169,05 €, proteína 105,2/105 g; vegano-Activo 2689,5 kcal (100 %, 30/30), 199,35 €, proteína 132/119 g; vegano-Muy activo 3069,3 kcal (100 %, 30/30), 241,05 €, proteína 160,9/136 g; sin-gluten-Pasivo 2150,7 kcal (100 %, 30/30), 182,26 €, proteína 107,8/95 g; sin-gluten-Poco activo 2379,8 kcal (99,9 %, 29/30), 202,48 €, proteína 121,2/105 g; sin-gluten-Activo 2689,8 kcal (100 %, 30/30), 200,43 €, proteína 126/119 g; sin-gluten-Muy activo 3068,5 kcal (100 %, 30/30), 235,88 €, proteína 150,8/136 g; vegetariano-Pasivo 2149,9 kcal (100 %, 30/30), 170,90 €, proteína 95,3/95 g. ALA: Pasivo 1,65 g/día (vegano-Pasivo 1,15, sin-gluten-Pasivo 1,47, por debajo del AI 1,6 — contrapartida documentada en [0041]); EPA+DHA 0. Máx. por ración sin cambio: 872,8 kcal, 3,13 €, 770 g. Tests 260/260 en verde (259 + el nuevo test (f)) y build OK. Verificación visual en local (build de main + vite preview): las 5 filas de Inicio a 1920 px y a 390 px (iPhone 13) muestran el tenedor y el cuchillo enteros dentro de la miniatura, sin franja blanca en ningún borde; el detalle 16:9 y la galería de pasos mantienen la cubertería entera junto al plato; panel lateral, vista previa de «Cambiar», modo cocina, tachado, exportar y copia de seguridad sin regresiones (cubiertos por los tests y comprobados visualmente). Medidas en `~/workspace/alimentacion-0042/medidas-0042.txt`; capturas antes/después en `~/workspace/alimentacion-0042/capturas-0042/`.

## [0041] 2026-12-10 - Sin recetas duplicadas y vegano-Pasivo en objetivo de proteína

### Contexto previo

La [0040] quedó en main (head `5bc20c04`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan cumplía en los 4 modos (Pasivo 2149,9 kcal, 100 %, 30/30 días, 183,39 €; Poco activo 2379 kcal, 100 %, 30/30, 201,53 €; Activo 2690 kcal, 100 %, 30/30, 204,88 €; Muy activo 3070,1 kcal, 100 %, 30/30, 235,52 €), pero quedaban tres cabos: la auditoría de la [0040] dejó sin tocar las recetas casi duplicadas (3 pares con el mismo conjunto de alimentos), la comprobación visual encontró pasos que aún unían dos verbos con «y», y el vegano-Pasivo seguía por debajo de su objetivo de proteína (91,1/95 g). David aprobó el alcance completo el 2026-12-10 a las 09:25 CET («Sí, completa»). Base: main HEAD `5bc20c04` ([0040]).

### Diseño elegido

- **Dedup: solo se fusiona el par idéntico en el mismo hueco** (`src/data/catalog.ts`): `snack-garbanzos-aceite` se elimina y `snack-yogurt` queda como única receta de garbanzos crujientes de media mañana (mismos ingredientes y cantidades, 150 g + 10 g; se conservan los mejores pasos, que mencionan el aceite y dicen «Ponlos»). `snack-barrita-leche` (merienda) se queda: distinto hueco, muy usada (14d vegano-Pasivo, 20d singluten-Pasivo), mismo patrón que los demás pares entre huecos de la [0039]. La pareja de cenas de tofu-boniato NO se fusiona: son peldaños distintos (712,4 vs 804,4 kcal; garbanzos 100 vs 200 g, tofu 200 vs 150 g) y la sonda lo confirma (quitar la de 712 kcal baja el vegano-Muy de 30/30 a 29/30 días ±5 %). La pareja de manzanas se queda: huecos distintos (desayuno/media mañana), raciones distintas (150 vs 200 g), ambas usadas. Las 12 tostadas y las 13 variantes de garbanzos no se tocan: son variantes reales, no duplicados. 118 → 117 recetas.
- **Pasos con «y»**: se parten los 174 pasos con «y» + verbo y los 13 con coma + verbo (misma lista de verbos que la auditoría de la pieza). Cada paso resultante, una sola acción. 724 → 905 pasos (media 6,1 → 7,7, máx 8 → 10). Excepciones explícitas: «Escurre y seca los garbanzos.» → «Escurre los garbanzos.» + «Sécalos bien.» (el primer verbo no tiene objeto); «Pon el pan… y reparte…» → la segunda parte se reescribe con la cesta («…en la cesta de la airfryer.») para seguir mencionando la airfryer; los pasos que empiezan por «Al …» no se parten por la coma (la subordinada queda pegada a su verbo). «Ponlo» → «Ponlos» en 34 recetas (garbanzos y fruta asada, referente plural); quedan 28 «Ponlo» (lentejas, tofu, pollo, verduras…) fuera del alcance de esta pieza.
- **Proteína vegano-Pasivo: los refuerzos se eligen por ajuste kcal, no solo por gramos** (`src/data/catalog.ts`): la primera tanda salió mal medida —la chía en `snack-yogurt` lo llevó de 334 a 383 kcal y el generador dejó de servirlo (20d → 3d), y las almendras en `snack-fruta-seca` lo llevaron a ~548 kcal y pasó de 11d a 0d; el vegano-Pasivo cayó a 85,3 g/día—. Lección medida: el generador puntúa 0,5 kcal por cada kcal de desviación del presupuesto de la franja, así que añadir kcal a una receta puede hacer que se sirva menos y la ganancia no se realiza. Los refuerzos finales MEJORAN el ajuste o son kcal-neutros: `dinner-sopa` + lentejas 50 g (552,6 → 610,6 kcal, más cerca del presupuesto de cena 623,5; paso «Ponlas con los garbanzos y las lentejas.»); `snack-barrita-leche` garbanzos 150 → 200 g (334,4 → 416,4 kcal, más cerca del presupuesto de merienda 430); `snack-barrita` plátano 150 → 100 g + bebida de soja 100 → 200 g (kcal neutro); `breakfast-soja-cacao` plátano 150 → 100 g + bebida de soja 100 → 200 g (kcal neutro); `dinner-sopa` garbanzos 180 → 200 g; `snack-hummus-verdura` + garbanzos 100 g y paso «Escurre los garbanzos.» (240 → 446,7 kcal, más cerca de 430). La chía de `snack-yogurt` y las almendras de `snack-fruta-seca` se revierten. Transformación reproducible con `~/workspace/alimentacion-0041/transform-0041.py` (+ `transform-0041b.py` reversiones, `transform-0041c.py` refuerzos, `transform-0041d.py` + `transform-0041d-revert.py` intento de ALA y su reversión) y sonda rápida `sonda-proteina.ts` (solo Pasivo base y vegano-Pasivo, ~1 s, con uso por receta).
- **ALA: contrapartida documentada, no perseguida aquí**: la chía que sale de `snack-yogurt` baja el ALA vegano-Pasivo de 2,23 a 1,15 g/día (por debajo del AI EFSA 1,6) y el singluten-Pasivo de 1,81 a 1,47. Mover la chía a `snack-barrita-leche` se probó y se revirtió: costó 5,8 g/día de proteína (98,6 → 92,8 g/día, por debajo del objetivo). Queda como posible pieza posterior (intercambios kcal-neutros con lino/chía). EPA+DHA sigue en 0 (decisión del aceite de algas pendiente, NO forma parte de esta pieza).
- **Anclajes de tests actualizados con justificación**: `test/generator.test.ts` (118 → 117 recetas; la lista cerrada de verbos de preparación/servir se amplía con Pon, Ponlo, Ponla, Córtalo, Sécalos, Sécalas, Sirve, Sírvelo, Forma, Monta, Aplasta y Caliéntalos —todos verbos de preparación o de servir, y Caliéntalos es el mismo ablandado previo en microondas de [0036] ahora como paso propio; la regla [0022] sigue protegida por el tag, el paso con °C y el test que prohíbe sartén/horno/hervir/cocer), `test/recipeArt.test.ts` / `test/recipeMedia.test.ts` / `test/stepGallery.test.ts` (118 → 117 recetas; la galería es mín(pasos, 6) y los pasos 7-10 usan la pastilla), `test/dates.test.ts` (el día 1 pasa de 2148 a 2150 kcal redondeado: sube 2,4 kcal por el re-picking tras la fusión y los refuerzos; la media mensual no se mueve). Comentarios con «118 tarjetas/recetas» actualizados a 117 en `src/lib/recipeArt.ts`, `src/lib/recipeLinks.ts`, `src/pages/CalendarPage.tsx` y `src/pages/RecipesPage.tsx`.
- **No se toca**: IDs (salvo el eliminado), huecos, 5 comidas y ventanas, puerta por modo de las densas, topes de porción de la [0036], topes duros 900 kcal y 3,5 €/ración, sin pescado, sin harina ni masas desde cero, todo airfryer, pesos por franja, topes de boosters, días libres y reequilibrio, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad ni estilos. Sin dependencias nuevas.

### Medido

El plan se mueve poco respecto a [0040]: Pasivo 2150,1 kcal (100,0 %, 30/30 días), 188,44 € (antes 183,39 €, +5,05 € por el re-picking), proteína 102,3/95 g; Poco activo 2379,6 kcal (100,0 %, 30/30), 198,17 € (antes 201,53 €), proteína 117,6/105 g; Activo 2689,4 kcal (100,0 %, 30/30), 202,43 € (antes 204,88 €), proteína 123,7/119 g; Muy activo 3069,4 kcal (100,0 %, 30/30), 239,57 € (antes 235,52 €), proteína 147,2/136 g. Vegano-Pasivo 2150,7 kcal (100 %, 30/30), 151,65 €, proteína 98,6/95 g (antes 91,1/95 g: OBJETIVO CUMPLIDO); vegano-Poco activo 2377,7 kcal (99,9 %, 29/30, igual que [0040]), 169,05 €, proteína 105,2/105 g (justo por encima); vegano-Activo 2689,5 kcal (100 %, 30/30), 199,35 €, proteína 132/119 g; vegano-Muy activo 3069,3 kcal (100 %, 30/30), 241,05 € (antes 245,55 €, más margen), proteína 160,9/136 g; sin-gluten-Pasivo 2150,7 kcal (100 %, 30/30), 182,26 €, proteína 107,8/95 g; sin-gluten-Poco activo 2379,8 kcal (99,9 %, 29/30, igual), 202,48 €, proteína 121,2/105 g; sin-gluten-Activo 2689,8 kcal (100 %, 30/30), 200,43 €, proteína 126/119 g; sin-gluten-Muy activo 3068,5 kcal (100 %, 30/30), 235,88 € (antes 238,63 €), proteína 150,8/136 g; vegetariano-Pasivo 2149,9 kcal (100 %, 30/30), 170,90 € (antes 183,10 €), proteína 95,3/95 g (justo por encima). Proteína vegano-Pasivo por comida: desayuno 8,6 → 9,5 g, media mañana 12,4 → 10,6 g, comida 31,9 → 37,0 g, merienda 15,7 → 16,9 g, cena 22,4 → 24,6 g; total 91,1 → 98,6 g. Variedad por hueco en vegano-Pasivo (distintas des/mm/com/mer/cen): 7/4/8/5/4 → 7/3/6/3/3 (la media mañana pierde la receta fusionada —era el mismo plato— y la cena y la merienda se concentran en sus recetas de mejor ajuste; el plan sigue en 30/30 días). Facilidad: pasos con «y» 174 → 0, con coma + verbo 13 → 0, multi-acción 0, tiempos incoherentes 0, criterio «fácil» 117/117; pasos media 6,1 → 7,7, máx 8 → 10. ALA: Pasivo 1,65 g/día (antes 1,66), Poco activo 2,07, Activo 2,41, Muy activo 2,01; vegano-Pasivo 1,15 (antes 2,23, por debajo del AI 1,6 — contrapartida documentada); EPA+DHA 0. Máx. por ración sin cambio: 872,8 kcal (lunch-tofu-patata-garbanzos-tomate), 3,13 € (dinner-pollo-boniato-huevo), 770 g. BK día 1: día 1 en 2700 kcal (cena base 552,6 → 1100, exceso 547,4) y al quitarlo el mes vuelve exacto día a día (restaurado==base: true); BK día 10: mes 64513 (100 %), día 10 en 2760 kcal. Tests 259/259 en verde y build OK. Medidas en `~/workspace/alimentacion-0041/medidas-0041.txt`.

## [0040] 2026-12-10 - Recetas más fáciles y realistas: cada paso una sola acción, tiempos que cuadran, cantidades redondas y proteína repartida

### Contexto previo

La [0039] quedó en main (head `d319cc49`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan cumplía en los 4 modos (Pasivo 2149,4 kcal, 100 %, 30/30 días, 187,62 €; Poco activo 2371,4 kcal, 99,6 %, 27/30, 208,17 €; Activo 2689,9 kcal, 100 %, 30/30, 203,52 €; Muy activo 3069,6 kcal, 100 %, 30/30, 227,77 €), pero la auditoría de facilidad/realismo de las 118 recetas encontró 6 defectos: 202 pasos multi-acción en 111 recetas (cada paso mezclaba varias acciones), tiempos de preparación que no cuadraban con los minutos citados en los pasos (96 recetas), 46 cantidades no redondas (aceite 5/15 g, pollo 131/146/162 g, zanahoria 96 g…), «comprueba que cuaje» en 10 recetas sin huevo (resto de plantilla de la [0036]), lenguaje vago en 1 receta («un poco de agua») y la proteína concentrada en comida y cena (desayuno 8,2 g y media mañana 10,9 g de media frente a comida 30,6 g y cena 34,3 g). David pidió seguir mejorando el 2026-12-10 a las 08:07 CET («trata de conseguir que las recetas sean fáciles y realistas») y a las 08:24 CET ordenó aplicar a la dieta la edición 2 de la investigación diaria (proteínas): cada comida con una fuente proteica clara, priorizando la vegetal, sin subir el total diario (ya en rango, 1,2-1,6 g/kg) y sin forzar 30 g en el desayuno. Base: main HEAD `d319cc49` ([0039]).

### Diseño elegido

- **Pasos de una sola acción** (`src/data/catalog.ts`): los 202 pasos multi-acción se parten por «;» y por frase (punto + mayúscula), capitalizando el inicio y asegurando el punto final. Los pasos pasan de 472 a 724 (media 4 → 6,1, máx 4 → 8). El criterio «fácil» cambia en consecuencia: ya no se fuerza ≤5 pasos (era el síntoma, no el objetivo); ahora es ≤6 ingredientes, ≤25 min y cada paso una sola acción, con el tiempo declarado igual a la suma de los minutos de los pasos. Al partir, 6 pasos resultaron ser dos acciones unidas por «y» («Agita la cesta a mitad… y comprueba que el huevo cuaje…») y se parten en dos; los pasos de mitad de cocción y de comprobación se reescriben para seguir mencionando la airfryer («Agita la cesta de la airfryer…», «Comprueba que cuaje antes de sacar de la airfryer.»), y colocar el pan se dice explícito («Pon el pan en la cesta de la airfryer.»).
- **Tiempos que cuadran**: `preparationMinutes` pasa a ser la suma de los minutos citados en los pasos (precalentado incluido); cambia en 98 recetas (media 14,9 → 16 min, máx 20 → 25 min, la tortilla de patata: 3 + 4 de microondas + 18 de cocción). El tope de tiempo del generador (`isRecipePlanCompliant`, `src/lib/generator.ts`) sube de 20 a 25 min con comentario [0040]: es el máximo honesto, solo se corrige el número que se muestra y los pasos no cambian; sin ese cambio 13 recetas quedarían fuera del plan. `difficulty` (≤15 min = «facil») no se usa en la UI, así que no se toca.
- **Cantidades redondas**: las 46 cantidades no múltiplo de 10 g se redondean al múltiplo de 10 más cercano (aceite/mantequilla 15 g → 10 g, una cucharada, y 5 g → 10 g; frutos secos y semillas 15 g → 20 g; pollo/tofu/zanahoria al múltiplo más cercano). El redondeo mueve kcal, así que se re-mide el plan entero (ver Medido).
- **«Cuaje» sin huevo**: las 10 recetas sin huevo que decían «Comprueba que cuaje antes de sacar.» llevan ahora su criterio propio: avena (5) «…que esté firme y la superficie dorada…», tofu (4) «…que el tofu esté dorado y caliente por dentro…», garbanzos con tomate «…bien caliente y la salsa burbujeante…», todas terminadas en «…antes de sacar de la airfryer.».
- **Lenguaje vago**: `breakfast-avena-platano` «con un poco de agua» → «con 50 ml de agua».
- **Proteína repartida (edición 2, proteínas)**: 17 ingredientes añadidos donde era barato y sin romper el hueco —leche o bebida de soja 100 g como acompañamiento en vaso en los desayunos, medias mañanas y meriendas sin fuente clara; tofu 50 g o garbanzos 100 g como parte del plato en 3 medias mañanas/meriendas— y 4 ajustes de cantidad para que cupieran (plátano 150 → 100 g en cereales, manzana 100 → 80 g en el bol de fruta, boniato 200 → 150 g en la chía con soja). Solo 3 títulos cambian (los de las recetas donde el ingrediente nuevo es parte del plato); los de las bebidas no cambian porque la leche/soja es acompañamiento. Las 2 recetas de desayuno denso sin fuente clara en la lista no se tocan: su proteína ya viene de la avena (80 g = 13,5 g). No se fuerza 30 g en el desayuno (imposible en ~200 kcal y David apenas desayuna) ni se añade sexta ingesta ni ventanas: la estructura de 5 comidas se mantiene.
- **ALA recuperado**: el redondeo del aceite y el recorte de chía bajaron el ALA de Pasivo de 1,61 a 1,39 g/día (por debajo del AI EFSA orientativo de 1,6 g/día). Se recupera con dos palancas baratas: la chía vuelve a 20 g en `breakfast-bol-fruta` (plátano 80 → 60 g, queda en ~238 kcal) y lino 10 g en `lunch-lentejas` (paso «Espolvorea el lino por encima.»). El ALA de Pasivo queda en 1,66 g/día.
- **Anclajes de tests actualizados con justificación**: `test/generator.test.ts` (el techo vegano-Muy baja de 3662,6 a 3634,4 kcal/día porque el aceite 15 → 10 g quita 45 kcal a las dos cenas veganas más energéticas y el máximo de cena pasa a ser `dinner-garbanzos-boniato-lentejas` (820,4); el test «todos los pasos mencionan la airfryer» permite pasos de preparación/servir con una lista cerrada de verbos —cortar, pelar, escurrir, mezclar, espolvorear, añadir, montar, servir— porque no cocinan nada y forzar la palabra suena forzado; la regla [0022] sigue protegida por el tag, el paso con °C y el test que prohíbe sartén/horno/hervir/cocer), `test/stepGallery.test.ts` (la galería es mín(pasos, 6) imágenes, 677 en total; los pasos 7-8 usan la pastilla de número sola) y `test/dates.test.ts` (el día 1 pasa de 2149 a 2148 kcal redondeado: baja 0,8 kcal por el re-picking tras el arreglo del ALA; la garantía —dos generaciones idénticas— no se mueve).
- **No se toca**: IDs, huecos, 5 comidas y ventanas, puerta por modo de las densas, topes de porción de la [0036], topes duros 900 kcal y 3,5 €/ración, sin pescado, sin harina ni masas desde cero, todo airfryer, pesos por franja, topes de boosters, días libres y reequilibrio, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad ni estilos. Sin dependencias nuevas.

### Medido

El plan NO se mueve de forma material respecto a [0039] (es el objetivo): Pasivo 2149,9 kcal (100,0 %, 30/30 días), 183,39 € (antes 187,62 €: el re-picking abarata), proteína 101,9/95 g; Poco activo 2379 kcal (100,0 %, 30/30, antes 99,6 % 27/30), 201,53 € (antes 208,17 €), proteína 118,4/105 g; Activo 2690 kcal (100,0 %, 30/30), 204,88 € (antes 203,52 €), proteína 122,9/119 g; Muy activo 3070,1 kcal (100,0 %, 30/30), 235,52 € (antes 227,77 €), proteína 148,4/136 g. Vegano-Pasivo 2150,3 kcal (100 %, 30/30), 147,95 €, proteína 91,1/95 g (por debajo del objetivo, preexistente, mejora leve desde 89,4 g); vegano-Muy activo 3069,7 kcal (100 %, 30/30), 245,55 € (dentro de 250 €, el más ajustado); sin-gluten-Poco activo 2379,1 kcal (100 %, 29/30, antes 99,7 % 28/30), 208,73 €; sin-gluten-Muy activo 3069,2 kcal (100 %, 30/30), 238,63 €. Proteína por comida en Pasivo: desayuno 8,2 → 10,2 g (mín 3,6 → 6,9, máx 17,8), media mañana 10,9 → 12,1 g (mín 3,8 → 8), comida 30,6 → 33,7 g, merienda 14,4 → 14,4 g (mín 5,5 → 7,7), cena 34,3 → 31,5 g; total diario 98,4 → 101,9 g (dentro de 1,2-1,6 g/kg a 70 kg = 84-112 g). Fuente proteica clara: desayuno 19/27 → 25/27 (las 2 restantes son las de avena, con 13-14 g de proteína de la avena), media mañana 9/14 → 14/14, merienda 15/20 → 20/20, comida 29/29, cena 28/28. Facilidad: pasos multi-acción 202 → 0, tiempos incoherentes 96 → 0, cantidades no redondas 46 → 0, «cuaje» sin huevo 10 → 0, lenguaje vago 1 → 0; criterio «fácil» [0040] 118/118; pasos media 4 → 6,1, máx 4 → 8; tiempo media 14,9 → 16 min, máx 25 min; ingredientes media 3,7 → 3,8, máx 6. ALA: Pasivo 1,66 g/día (antes 1,61), Poco activo 2,05, Activo 2,29, Muy activo 1,94; EPA+DHA 0 en todos (sin pescado ni aceite de algas: decisión pendiente). Máx. por ración sin cambio: 872,8 kcal (lunch-tofu-patata-garbanzos-tomate), 3,13 € (dinner-pollo-boniato-huevo), 770 g. BK día 1: día 1 en 2728 kcal (cena base 519,8 → 1100, exceso 580,2; antes 2650 por el re-picking) y al quitarlo el mes vuelve exacto día a día (restaurado==base: true); BK día 10: mes 64494 (100 %), día 10 en 2687 kcal. Tests 259/259 en verde y build OK. Medidas en `~/workspace/alimentacion-0040/medidas-0040.txt`. No abordado: las recetas casi duplicadas de la auditoría (mismo conjunto de alimentos en 3 pares, J=1,00, y varios pares similares J=0,80).

## [0039] 2026-12-10 - Activo y Muy activo llegan a su objetivo con recetas densas por modo (sin sexta ingesta, sin ayuno)

### Contexto previo

La [0038] quedó en main (head `3d3a9c6c`, UN solo envío grande por espejo) y en vivo el 2026-12-10 (259 tests). El plan en Pasivo (2149,4 kcal, 100 %, 30/30 días, 187,62 €) y Poco activo (2371,4 kcal, 99,6 %, 27/30, 208,17 €) cumplía el objetivo, pero Activo (2451 kcal, 91,1 %, 7/30) y Muy activo (2451 kcal, 79,8 %, 0/30) no llegaban: el techo del catálogo realista de [0036] era 2647,4 kcal/día en recetas (máx. por hueco 237,6 + 290,2 + 814 + 571,2 + 734,4) + 220 de boosters = 2867,4, el 93,4 % de 3070, así que Muy activo era matemáticamente imposible. David eligió arreglarlo el 2026-12-10 a las 06:59 CET y rechazó la sexta ingesta a las 07:14 CET («Sexta ingesta?? No»), pidiendo investigar antes sobre el ayuno y los beneficios de la autofagia; a las 07:16 CET ordenó aplicar lo descubierto a toda la dieta. Base: main HEAD `3d3a9c6c` ([0038]).

### Diseño elegido

- **Investigación de ayuno/autofagia antes de tocar el catálogo** (`~/workspace/research_notes/ayuno-autofagia-20261210-0614/report.md`; entrada fechada 2026-12-10 en la base de conocimiento de dietas saludables): no hay un número de horas probado en humanos para activar la autofagia (Singh y Sargeant 2026: sin umbral de horas probado; la autofagia es continua/basal, no un interruptor); comer 5 veces al día no está demostrado que la impida; el ayuno intermitente pierde peso más o menos igual que comer menos todos los días (Cochrane 2026, Harvard/BMJ 2025). Una ventana de 8-10 h es compatible en principio con 2690-3070 kcal/día (Blake et al. 2025: ~3090 kcal en 8 h, 8 semanas, n=17), pero con menos volumen de entrenamiento y menos energía subjetiva. Conclusión aplicada: **la dieta mantiene sus 5 comidas y sus ventanas; NO hay sexta ingesta** (David la rechazó y además no hay ventana libre: solo quedaría 23:00–23:30) **y NO se impone ninguna ventana de ayuno**. Activo y Muy activo se arreglan SOLO con recetas densas.
- **Puerta por modo** (`src/types.ts`, `src/data/catalog.ts`, `src/lib/generator.ts`): campo opcional `lifestyles?: LifestyleMode[]` en `Recipe`, 9.º parámetro del helper `recipe()` y filtro en `getAllowedRecipesByMeal`. Una receta con puerta solo se sirve a los modos listados; sin puerta, a todos. La biblioteca de Recetas sigue mostrando las 118 recetas: el filtro solo afecta a la generación y a los cambios manuales. El desayuno base sigue siendo ligero (los 14 desayunos base ≤250 kcal, media 150-210): las densas no se cuelan en Pasivo/Poco activo.
- **50 recetas densas nuevas** (68 → 118 recetas), todas con tag «alta-energia», ≤5 ingredientes, ≤20 min, dentro de los topes de porción de [0036] (patata/boniato 200 g, huevo 100 g, legumbres 200 g, pan 80 g), sin pescado, sin harina, pasos por tipo (molde con «sin remover ni darle la vuelta», cesta con «sin amontonar» y dos tandas por encima de 500 g). Primera oleada (35): 7 desayunos (272-382 kcal), 7 medias mañanas (334-514 kcal), 3 comidas (689-841 kcal), 7 meriendas (563-637 kcal) y 11 cenas (757-859 kcal), con legumbres, huevo, patata, boniato, tofu, pollo, queso y aceite (las kcal más baratas del catálogo). Segunda oleada (15) para cerrar los dos cabos que quedaban: 2 desayunos veganos de tofu (391-402 kcal) + 2 desayunos sin gluten de huevo con patata/boniato y queso (417-435 kcal) + 3 comidas veganas (735-873 kcal) + 3 cenas veganas (786-825 kcal) + 2 desayunos de tofu con patata/boniato (530-548 kcal) + 2 medias mañanas veganas de legumbres con boniato (492-588 kcal) + 1 merienda vegana (804 kcal). Con la primera oleada el vegano-Muy activo subió del 89 % al 95,9 % (1/30 → 19/30 días) y el sin-gluten-Muy del 94,9 % al 98,7 % (13/30 → 26/30); con la segunda se cierran los dos (100 %, 30/30).
- **Techos nuevos** (máx. por hueco en recetas): base Muy activo 3672,9 kcal/día (548 + 588 + 873 + 804 + 859), vegano-Muy 3662,6 (548 + 588 + 873 + 804 + 849), sin-gluten-Muy 3672,9 (548 + 588 + 873 + 804 + 859). Todos por encima de 3070 con margen; con boosters (tope 220) el máximo teórico base es 3893.
- **Correcciones del catálogo encontradas al cerrar la pieza**: (1) `breakfast-avena-platano` llevaba el tag «vegano» pero la avena no lleva ese tag en el catálogo de alimentos (decisión [0023]: la avena no vale como vegana) y el filtro vegano mira los alimentos, no la pastilla: nunca se servía a veganos y la pastilla mentía; se corrige a «vegetariano» (las veganas densas de desayuno son de tofu, no de avena). (2) Tres títulos duplicados que el test de títulos no había llegado a ver (se paraba en el primero): `snack-tostada-huevo-queso` era copia exacta de la base `snack-galletas-leche` (mismo título, ingredientes y pasos; ahora con tomate 80 g y aceite 10 g, «Tostada en airfryer con huevo, queso y tomate», 514 kcal); `snack-boniato-almendras` repetía el título de la base `snack-fruta-seca` (ahora «…con almendras y aceite»); `snack-patata-huevo-queso` repetía el de la base `lunch-pasta-brocoli` (ahora «Patata en airfryer con huevo, queso y aceite»). (3) Pictograma «bacon» nuevo en `src/lib/recipeArt.ts` (dos tiras; 17 pictogramas en el tipo, 15 propios en uso): `dinner-bacon-huevo-patata` lo encabeza y caía en el genérico, que el test prohíbe.
- **Anclajes de tests actualizados con justificación**: `generator.test.ts` (los 4 modos anclan ahora el objetivo ±5 % en vez de los rangos «medidos» 89-93 %/78-82 %; el techo vegano se mide con lifestyle muy_activo, 3662,6, no con pasivo, 2579,4; el test de desayunos ≤250 kcal se acota a los 14 base; 68 → 118 recetas), `realism.test.ts` (el ancla sube de ≤820 kcal/≤3 € a ≤880 kcal/≤3,2 €: la ración más energética es una comida vegana de 690 g y la más cara sigue siendo la cena de pollo con boniato y huevo; los topes duros de [0036] NO cambian, 900 kcal y 3,5 €/ración), `recipeArt.test.ts` / `recipeMedia.test.ts` / `stepGallery.test.ts` (68 → 118 recetas; 17 pictogramas).
- **No se toca**: pesos por franja [0036] (0,10/0,12/0,29/0,20/0,29), topes de boosters (120/220/30 %), días libres y reequilibrio, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad, estilos ni el resto de [0030]–[0038]. Sin dependencias nuevas.

### Medido

El plan SE MUEVE respecto a [0038] (es el objetivo de la pieza): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €, **byte a byte idéntico**; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €, **idéntico**; Activo 2689,9 kcal (100,0 %, 30/30), 203,52 €, proteína 121,3/119 g, vitamina D 51 %, calcio 71 %, vitamina E 86 %; Muy activo 3069,6 kcal (100,0 %, 30/30), 227,77 €, proteína 145,5/136 g, vitamina D 45 %, calcio 105 %, vitamina E 84 %. Vegano-Activo 2690 kcal (100 %, 30/30), 199,70 €; vegano-Muy activo 3070 kcal (100 %, 30/30), 235,15 €, proteína 157,8/136 g, vitamina D 45 %, calcio 187 %, vitamina E 98 %; sin-gluten-Activo 2690 kcal (100 %, 30/30), 200,28 €; sin-gluten-Muy activo 3069,8 kcal (100 %, 30/30), 231,88 €, proteína 150,1/136 g, vitamina D 49 %, calcio 115 %, vitamina E 88 %. Vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €, proteína 89,4/95 g (por debajo del objetivo, preexistente) y B12 29,2 % (preexistente); sin-gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. ALA: Pasivo 1,61 g/día, Poco activo 1,48, Activo 1,71, Muy activo 1,45; EPA+DHA 0 en todos (sin pescado ni aceite de algas: decisión pendiente). Máx. por ración: 872,8 kcal (lunch-tofu-patata-garbanzos-tomate), 3,13 € (dinner-pollo-boniato-huevo), 770 g. BK día 1 intacto (día 1 en 2650 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 259/259 en verde y build OK. Medidas en `~/workspace/alimentacion-0039/medidas-0039.txt`.

## [0038] 2026-12-09 - corrección: la vista móvil a 390 px ya cabe (barra inferior, pie y héroe del Calendario)

### Contexto previo

La [0037] quedó en main (head `0ff1c8db`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (253 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó las 5 filas con su horario, el anillo 2149/2150 kcal y 188 € sin regresiones. La vista móvil seguía sin verificar: el navegador en la nube tiene la ventana fija en 1920 px y no se puede redimensionar. David preguntó el 2026-12-09 a las 23:15 CET por qué no se podía comprobar y pidió buscar una manera: se instaló Playwright con emulación de dispositivo (`~/workspace/verificacion-movil/`, script `mobile-audit.js` reutilizable). La primera auditoría móvil (2026-12-09, 23:40 CET, emulación iPhone 13 a 390×844, commit `0ff1c8db`) encontró 3 defectos reales a 390 px: la barra inferior perdía «Compras» (fuera de la pantalla, no se podía pulsar), el pie de página desbordaba y cortaba el texto de la copia de seguridad a mitad de palabra, y el héroe del Calendario cortaba la fecha y el botón «Restablecer cambios». A 886 px estaba limpio, sin desbordamiento, y las 5 filas con horario se veían perfectas a 390 px. David aprobó arreglarlo el 2026-12-09 a las 23:45 CET. Base: main HEAD `0ff1c8db` ([0037]).

### Diseño elegido

- **Causa raíz, no síntoma**: `.meta-line > *` lleva `white-space: nowrap` (regla de [0027-A8], pensada para datos cortos: «30 días», «5 semanas», «Pasivo / Sedentario»). Dos frases largas iban dentro de un span de `.meta-line` y no podían partirse: la nota del pie («Plan del miércoles, 9 de diciembre de 2026 al jueves, 7 de enero de 2027», 488 px) y la fecha del héroe del Calendario (la misma frase, que dejaba el Calendario en 546 px). Su min-content ensanchaba toda la página y el viewport de layout se expandía a 504 px en Inicio/Recetas y a 546 px en Calendario; la barra inferior fija (left: 0; right: 0, tan ancha como el viewport) dejaba «Compras» fuera de la pantalla. La barra era víctima, no culpable: no se toca.
- **Excepciones con ámbito, no quitar el nowrap** (`src/styles.css`, al final, gana por cascada y por especificidad): `.app-footer__note.meta-line > span { white-space: normal; }` y `.page-hero .meta-line > span { white-space: normal; }`. La regla base sigue para los datos cortos (no se parten a mitad); solo las dos frases largas pueden partirse. La segunda regla cubre también los héroes de Inicio, Recetas y Compras, donde los datos son cortos y no parten en la práctica.
- **Defensa** (`src/styles.css`): `.app-footer > * { min-width: 0; }` y `.page-hero > * { min-width: 0; }`: los hijos del pie y del héroe pueden encoger por debajo de su min-content (el texto envuelve dentro); un contenido largo futuro no vuelve a ensanchar la página. No recorta nada: solo deja que el texto parta.
- **No se toca**: las tiras de días/chips (day-strip) son desplazables por diseño (sus hijos quedan fuera del viewport a propósito, dentro de un contenedor con scroll); el `<p class="visually-hidden">` es solo para lectores de pantalla (falso positivo de la auditoría). Tampoco se toca generador, catálogo, pesos, boosters, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo ni el resto de [0030]–[0037]. Sin dependencias nuevas.
- **Verificación con la misma herramienta que encontró los defectos**: `~/workspace/verificacion-movil/mobile-audit-local.js` (copia de `mobile-audit.js` contra el build local en `http://127.0.0.1:4173`, sin proxy) + `verify-0038.js` (medición dirigida de los 3 defectos). Antes: 492 px en Inicio/Recetas y 532 px en Calendario (en local la fuente de Google no carga y la tipografía de reserva es algo más estrecha que en vivo: 504/546 px). Después: 390 px exactos en Inicio, Calendario y Recetas; 886 px exactos a 886. Barra inferior de 390 px con sus 4 botones visibles (Compras 289–382); pie sin texto cortado (notas con scrollWidth == clientWidth, 3 botones de copia visibles); fecha del héroe completa («Del miércoles, 9 de diciembre de 2026 al jueves, 7 de enero de 2027», derecha en 374) y «Restablecer cambios manuales» visible (derecha en 289). Los únicos elementos que quedan fuera a 390 px son los hijos de las tiras desplazables (por diseño) y el texto para lectores de pantalla. El onboarding no apareció en contexto limpio (sigue sin verse en móvil).

### Medido

El plan NO se mueve respecto a [0037] (es el objetivo: solo presentación): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €; Activo 2451 kcal (91,1 %, 7/30); Muy activo 2451 kcal (79,8 %, 0/30); vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. BK día 1 intacto (día 1 en 2650 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 259/259 en verde (253 + 6 nuevos en `test/mobileOverflow.test.ts`: las dos excepciones existen, la regla base sigue, la barra inferior sigue fija a todo el ancho con 4 botones solo en móvil, las acciones de copia envuelven, y el marcado sigue poniendo la nota y la fecha en `.meta-line`) y build OK. Medidas en `~/workspace/alimentacion-0038/medidas-0038.txt`.

## [0037] 2026-12-09 - corrección: el horario de cada comida se ve en su fila de Inicio

### Contexto previo

La [0036] quedó en main (head `25c7b375`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (250 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó lo esencial (5 comidas en Inicio y Calendario, anillo 2149/2150 kcal, 188 €, pan con tomate sin harina, porciones realistas, cero pescado, sin regresiones) con un solo defecto menor: el horario 10:30–13:00 de la media mañana NO se veía en su tarjeta de Inicio (solo «12 min»); no había tooltip al pasar el ratón sobre «MEDIA MAÑANA» ni aparecía al expandir «Configura tu plan». La lógica de «Ahora toca» sí usaba esa ventana (`nextMeal.ts`, `media_manana` startHour 10.5), pero no se mostraba escrita en ningún sitio. David aprobó arreglarlo el 2026-12-09 a las 22:30 CET. Base: main HEAD `25c7b375` ([0036]).

### Diseño elegido

- **Horario en las 5 filas, no solo en la media mañana** (`src/lib/nextMeal.ts`, `src/lib/dayRows.ts`, `src/pages/HomePage.tsx`): antes del cambio ninguna fila mostraba horario (verificado en las filas de Inicio y en las tarjetas de Calendario); ponerlo solo en la media mañana sería una excepción sin motivo visible en 5 filas simétricas. Las 5 ventanas ya existen en `MEAL_WINDOWS` (única fuente de verdad: desayuno 7:00–10:30, media mañana 10:30–13:00, comida 13:00–16:00, merienda 17:00–19:30, cena 20:00–23:00) y ya gobiernan «Ahora toca» para las 5; mostrarlas explica por qué toca cada comida. `formatHour` (decimal → «7:00» / «10:30») y `mealTimeWindow` (hueco → «10:30–13:00») derivan de `MEAL_WINDOWS`: si la ventana cambia, la fila cambia con ella, sin duplicar las horas en otro sitio.
- **Presentación**: la ventana va como primer dato de la segunda línea de cada fila (`day-row__line2`, flex con wrap y gap: un span corto más, sin romper el diseño compacto), también en comer fuera (la ventana es del hueco, no de la receta: el día libre también se come a su hora). Calendario no se toca: sus tarjetas son otro layout y el defecto reportado era solo de Inicio.
- **Corrección de un dato del registro [0036]**: su entrada listaba las ventanas de merienda/cena como 16:00–19:30 / 19:30–23:00, pero el código (`MEAL_WINDOWS`, sin tocar desde [0027]) tiene 17:00–19:30 / 20:00–23:00; manda el código y así queda en la entrada [0037].
- No se toca: generador, catálogo, pesos, boosters, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad ni el resto de [0030]–[0036]. Sin dependencias nuevas.

### Medido

El plan NO se mueve respecto a [0036] (es el objetivo: solo presentación): Pasivo 2149,4 kcal (100,0 %, 30/30 días), 187,62 €; Poco activo 2371,4 kcal (99,6 %, 27/30), 208,17 €; Activo 2451 kcal (91,1 %, 7/30); Muy activo 2451 kcal (79,8 %, 0/30); vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. BK día 1 intacto (día 1 en 2650 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 253/253 en verde (250 + 3 nuevos: 2 de `mealTimeWindow`/`formatHour` en `test/nextMeal.test.ts`, 1 de la ventana en las filas en `test/dayRows.test.ts`, incluida la cena de comer fuera) y build OK. Medidas en `~/workspace/alimentacion-0037/medidas-0037.txt`.

## [0036] 2026-12-09 - realismo de recetas + sin pescado + omega-3 vegetal (media mañana activa)

### Contexto previo

La [0034] quedó en main (head `4c959633`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (241 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó lo esencial (números grandes y legibles en cada paso, sin microtexto, modo cocina legible) sin regresiones y con el plan sin moverse, pero dejó el matiz conocido de que la ilustración del plato es la misma en los 4 pasos y el modo cocina vive dentro del panel lateral (~300 px), no a pantalla completa. David decidió dejarlo así el 2026-12-09 a las 19:13 CET ([0035] descartado). Ese mismo día pidió revisar el realismo de las recetas (20:33 CET): no va a hacer una tostada con harina, aceite, etc. La auditoría de las 68 recetas encontró que la tostada existe (`lunch-pizza`, masa de 264 g de harina) y que el problema es sistémico: porciones infladas (520 g de patata, 5-6 huevos, 420 g de garbanzos por ración), pasos plantilla idénticos en las 68 y 13 alimentos muertos. Además pidió desarrollar el tema del pescado y el mercurio para diseñar mejor la dieta (20:27 CET): la auditoría con el generador real mostró que el plan no tiene problema de mercurio (15-22 % de la IST) pero sí poco pescado (1,63 raciones/semana) y omega-3 justo (264 mg/día, casi todo de las sardinas). David dijo el 2026-12-09 a las 20:43 CET que no va a comer pescado y aprobó aplicar la pieza grande sin pescado. Base: main HEAD `4c959633` ([0034]).

### Diseño elegido

- **Pasos por tipo** (`src/data/catalog.ts`): los 4 pasos dejan de ser una plantilla idéntica y se reescriben según el tipo (cesta suelta, molde, tostada con cobertura, sándwich, pizza). Sin «da la vuelta» en moldes, sin «en una sola capa» con 800-1.060 g (regla de dos tandas por encima de 500 g) y sin «con un poco de aceite» cuando el aceite ya va medido en gramos.
- **Porciones realistas** (47 recetas, mismos IDs y huecos, cantidades exactas de la auditoría): topes patata/boniato 200 g, huevo 100 g (2 huevos), legumbres 200 g, pan 60 g en tostadas/sándwich (80 g como plato), hummus 80 g, queso 40-60 g. Ninguna receta por encima de 900 kcal (máx. 814) ni de 3,5 €/ración; gramos máx. 770 g.
- **Recetas de concepto** (mismos IDs): `lunch-pizza` → «Pan con tomate y queso gratinado»; `lunch-wrap` → sándwich; `lunch-pollo-arroz-rapido` → pechuga de pollo 150 g («Pollo troceado en airfryer con patata y zanahoria», título distinto de `dinner-pollo-asado` para no duplicar); `lunch-pasta-tomate` + zanahoria 120 g (estaba en el título y los pasos pero no en los ingredientes). Arreglos de texto: `breakfast-tortilla` (4 min de microondas previo para la patata), `breakfast-avena` (soja 100 → 150 g), `snack-tostada-mermelada` (paso 2 reescrito) y `lunch-lentejas` (aplastar con tenedor, sin batidora).
- **Sin pescado**: las 3 recetas de pescado se sustituyen con los mismos IDs por pollo/huevo (`lunch-sopa-fideos` → huevos en molde con patata y tomate; `dinner-pescado` → pollo con patata y tomate; `dinner-sardinas` → huevos en molde con patata y espinacas). NADA de salmón, caballa, boquerones ni atún. La propuesta de pescado (tope de mercurio, renombrar «pescado blanco») queda cancelada. Alimentos eliminados: 17 en total (los 13 muertos + salmón, pescado, sardinas, harina, pavo; `gluten_free_bread` también, tras quitar su sustitución muerta en el generador y en `HomePage`/`CalendarPage`). La levadura nutricional se conserva bloqueada a propósito. Títulos engañosos corregidos sin cambiar IDs.
- **Omega-3 vegetal**: nueces (9,08 g ALA/100 g) y lino (22,81 g/100 g) como alimentos nuevos (precios Mercadona verificados: nueces Hacendado 200 g 2,25 €, lino dorado Hacendado 150 g 1,19 €) y chía (ya existía) en 8 recetas. ALA medio del plan: 1,61 g/día en Pasivo (AI EFSA 1,6 g/día). Honestidad: **EPA+DHA = 0 en todos los modos** (sin pescado ni aceite de algas); el ALA no sustituye al EPA+DHA (conversión ~5-10 % a EPA, <1 % a DHA). El catálogo no guarda omega-3 (`NutrientSet` no tiene el campo), así que el ALA se mide fuera del catálogo. Decisión pendiente para David: aceite de algas.
- **Media mañana activa y pesos rederivados** (`src/lib/generator.ts`): `mealOrder` ahora es desayuno/media mañana/comida/merienda/cena; pesos 0,10/0,12/0,29/0,20/0,29 derivados de las medias reales del catálogo nuevo (189,4/237,6/563,5/392,8/558,6 kcal). La merienda queda como segunda comida pequeña con su peso rederivado (0,20, antes 0,24). Topes de boosters subidos (por booster 90 → 120 kcal/día, total 170 → 220, por nutriente 25 % → 30 %) para llegar a los modos altos. Búsqueda reescrita con puntuación incremental y poda branch-and-bound (las combinaciones/día pasan de ~48.000 a ~240.000; la generación queda en ~1 s por plan). Ventana de media mañana 10:30–13:00 en `nextMeal.ts` y «las 5 comidas» en `HomePage.tsx`.
- No se toca: modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas, anillo, hero, copia de seguridad ni el resto de [0030]/[0031]/[0032]/[0033]/[0034].

### Medido

El plan SE MUEVE respecto a [0034] (es el objetivo de la pieza): Pasivo 2150,7 → 2149,4 kcal (100,0 %, 30/30 días) y 206,03 → **187,62 € (−8,9 %)**; Poco activo 2371,4 kcal (99,6 %, 27/30 días), 208,17 €; vegano-Pasivo 2149,7 kcal (100 %, 30/30), 145,55 €; sin gluten-Pasivo 2148,2 kcal (99,9 %, 30/30), 180,88 €. Cobertura Pasivo: vitamina D 50 % (antes 39 %), calcio 61 % (antes 73 %), vitamina E 79 % (antes 75 %); B12 vegana 29,2 % (preexistente, era 25 %). BK día 1 intacto (día 1 en 2650 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. **Activo (2451 kcal, 91,1 %, 7/30 días) y Muy activo (2451 kcal, 79,8 %, 0/30 días) NO llegan al objetivo**: techo del catálogo 2647,4 kcal/día en recetas + 220 de boosters = 2867,4 máximo teórico, el 93,4 % de 3070; el remedio real son recetas más energéticas dentro de los topes (o una 6ª ingesta), decisión de catálogo, no de generador. Tests 250/250 en verde (241 + 9 nuevos en `test/realism.test.ts`) y build OK. Medidas en `~/workspace/alimentacion-0036/medidas-0036.txt`.

## [0034] 2026-12-09 - fix: las miniaturas de paso se distinguen y se leen (número grande, sin microtexto; modo cocina a ancho completo)

### Contexto previo

La [0033] quedó en main (head `67544f01`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (235 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó los 2 arreglos (texto del anillo dentro del círculo con margen y divisoria en la pastilla del hero) sin regresiones y con el plan sin moverse, pero dejó 1 observación menor: la miniatura ilustrativa del paso en modo cocina se ve muy pequeña y su texto no se lee (las miniaturas de paso son genéricas e idénticas, defecto conocido de la C-c). David pidió seguir el 2026-12-09 a las 12:34 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `67544f01` ([0033]).

### Diseño elegido

- **Miniatura de paso** (`src/lib/recipeArt.ts`, nuevo `getStepArt`; `src/data/catalog.ts`, `buildGallery`): la galería de la C-c dibujaba el título y el texto del paso en fuente 30 sobre un lienzo de 1280 px, que a 112 px de ancho se volvía microtexto ilegible (~2,6 px) e idéntico en los 4 pasos. Ahora cada paso lleva la ilustración de plato de recipeArt (el pictograma del ingrediente principal, el mismo de la tarjeta) con su número grande en una pastilla (círculo blanco con el dígito en el color del hueco, fuente 76 en un lienzo de 800 px: ~10,6 px a 112 px de ancho y ~34 px en modo cocina) y sin ningún texto del paso. El número es lo que distingue cada paso a simple vista; la ilustración del plato es la misma en los 4 porque es el mismo plato. Sin imágenes nuevas ni fotos externas: se reutilizan los pictogramas SVG que ya existen, sin URLs externas ni costes.
- **Número en HTML** (`src/pages/RecipesPage.tsx`, `src/styles.css`): cada paso de la galería lleva además su número visible junto a la miniatura (pastilla `.recipe-step__number`, círculo blanco de 26 px en la esquina superior izquierda de la miniatura, `aria-hidden` porque la lista ordenada ya anuncia la posición del paso). El tamaño lo lleva ahora el envoltorio `.recipe-step__media-wrap` (112 px), no la imagen: así el modo cocina puede reutilizar `.recipe-step__media` a ancho completo.
- **Modo cocina** (`src/styles.css`): `.cook-mode__media` solo fijaba `max-width: 320px` y heredaba los 112 px de `.recipe-step__media`, así que la ilustración se veía diminuta. Ahora fija `width: 100%` y `max-width: 360px`: en modo cocina la ilustración ocupa todo el ancho del panel. El contador «Paso X de N» ya mostraba el número en grande y no cambia.
- No se toca: generador, catálogo (salvo `buildGallery`), precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, exportar, historial de Recetas, anillo, hero ni el resto de [0030]/[0031]/[0032]/[0033].

### Medido

Sin días libres el plan no se mueve respecto a [0033] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Galería: 68/68 recetas con los 4 pasos distinguibles (imágenes distintas) y 0 imágenes con microtexto; peso por imagen 3288–3838 B (media 3508 B), 931,9 KiB las 272 juntas en el catálogo (antes 1950–2004 B, 526,0 KiB: el pictograma del plato pesa más que la tarjeta de texto, pero en el DOM solo están las ≤4 del detalle abierto). Tests 241/241 en verde (235 + 6 nuevos en `test/stepGallery.test.ts`: sin microtexto, pasos distinguibles, `getStepArt`, número en HTML, modo cocina a ancho completo y pastilla del número) y build OK. Medidas en `~/workspace/alimentacion-0034/medidas-0034.txt`.

## [0033] 2026-12-09 - fix: el «100% del objetivo» ya no se corta por el anillo y la pastilla del hero separa la fecha de «Tu plan mensual»

### Contexto previo

La [0032] quedó en main (head `b49cde26`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (228 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó la secuencia completa del historial (yogur → avena con clic → Atrás al yogur → Adelante a la avena → recarga en avena sigue en avena), sin regresiones y con el plan sin moverse, pero dejó 2 defectos menores: el texto «100% del objetivo» dentro del anillo queda pegado al borde inferior del círculo y se ve cortado por el trazo (ya observado en la comprobación de [0029]), y la pastilla superior del hero de Inicio se lee junta («HOY MIÉRCOLES, 9 DE DICIEMBRE DE 2026 TU PLAN MENSUAL», sin separador visible entre la fecha y «TU PLAN MENSUAL»). David pidió seguir el 2026-12-09 a las 12:19 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `b49cde26` ([0032]).

### Diseño elegido

- **Anillo** (`src/styles.css`): el texto del anillo tiene 4 líneas («+8» + la etiqueta, que parte en 2 + «2158 / 2150 kcal» + «100% del objetivo», ~86px de alto en una caja de 124px de ancho) y el círculo interior del trazo (radio 77 en un viewBox de 200, trazo de 14) solo dejaba ~62px de alto a ese ancho con el anillo de 180px, así que las esquinas de la última línea caían sobre el trazo. Arreglo solo CSS: anillo de 192px en escritorio (180px en móvil, antes 160px) y tipografía ajustada (número grande de 1,9rem a 1,7rem, líneas de 0,85rem a 0,8rem, última línea a 0,78rem, interlineado de 1,15 a 1,1). Con el modelo conservador de anchura (0,5em por carácter, ver `test/ringHero.test.ts`), la esquina más alejada queda a 68,2px del centro: 5,7px dentro del trazo en escritorio (radio interior 73,9px) y 1,1px en móvil (radio interior 69,3px). El texto y el cálculo del anillo no cambian.
- **Pastilla del hero** (`src/styles.css`): los 3 spans del hero de Inicio llevaban el mismo estilo y solo los separaba el gap de 6px, así que la fecha y la etiqueta parecían una sola frase. Arreglo solo presentación: la última span («Tu plan mensual») lleva una divisoria a su izquierda (`border-left` con `var(--color-border-strong)` y `padding-left: 8px`), con ámbito `.page-hero` para no tocar la pastilla de Onboarding («Empezamos tu plan» / «Paso X de 3»). El separador viaja pegado a la etiqueta (es su borde, no un glifo `::before`), así que nunca puede quedar suelto al principio de una línea (lección de [0028]).
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar, historial de Recetas ni el resto de [0030]/[0031]/[0032].

### Medido

Sin días libres el plan no se mueve respecto a [0032] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 235/235 en verde (228 + 7 nuevos en `test/ringHero.test.ts`: geometría del anillo y divisoria del hero) y build OK. Medidas en `~/workspace/alimentacion-0033/medidas-0033.txt`.

## [0032] 2026-12-09 - fix: el botón Atrás en Recetas vuelve a la receta anterior (el clic en una tarjeta crea entrada de historial con push)

### Contexto previo

La [0031] quedó en main (head `c7d5ea98`, UN solo envío grande por espejo) y en vivo el 2026-12-09 (221 tests). La comprobación visual en escritorio (1920 px) tras la subida confirmó el enlace profundo al cargar y al recargar (breakfast-yogurt abre «Huevo en molde en airfryer con tomate y leche»), el cambio de receta al pulsar tarjeta (detalle y URL cambian a breakfast-avena) y que «Cancelar» cierra el selector completo sin tocar el plan, pero dejó 1 defecto: el botón Atrás del navegador NO vuelve a la receta anterior — en una prueba salió de la web y en otra se quedó en la avena. David aprobó corregirlo como [0032] el 2026-12-09 a las 11:59 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `c7d5ea98` ([0031]).

### Diseño elegido

- **Push frente a replace** (`src/lib/recipeLinks.ts`, `src/pages/RecipesPage.tsx`): la reconciliación de la [0031] (`reconcileRecipeSelection`) gana la acción `push-url` y el parámetro opcional `userPicked` (por defecto false, para compatibilidad: sin él la decisión es la de antes). Causa raíz: el clic en una tarjeta escribía la URL con `replace`, así que no creaba entrada de historial y Atrás no tenía a dónde volver. Ahora el clic en una tarjeta distinta crea la entrada con `push` (`setSearchParams(..., { replace: false })`); el montaje, el cambio de filtro y la corrección de un id desconocido o ausente siguen con `replace`, para no ensuciar el historial ni duplicar entradas; pulsar la misma receta no crea entrada; y la navegación por historial (Atrás/Adelante) sigue mandando sobre el clic (`select`). El ref `pushHistoryRef` se marca en el `onClick` de la tarjeta solo si es otra receta y se consume y se limpia al principio de cada pasada del efecto, así que un clic no puede convertir en push una escritura posterior por montaje o por filtro. Reproducido antes del arreglo con DOM real (jsdom, app completa empaquetada: carga yogurt → clic avena → `history.length` seguía en 1 y Atrás se quedaba en avena) y demostrado después (clic avena → `history.length` 2, Atrás → yogurt con su URL, Adelante → avena, recarga en avena → avena).
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar ni el anillo (el «100% del objetivo» recortado por abajo sigue fuera).

### Medido

Sin días libres el plan no se mueve respecto a [0031] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 228/228 en verde (221 + 7 nuevos en `recipeLinks.test.ts`: push frente a replace) y build OK. Medidas en `~/workspace/alimentacion-0032/medidas-0032.txt`.

## [0031] 2026-12-09 - fix: el enlace profundo ?receta= sigue a la URL también después del montaje; «Cancelar» en la vista previa cierra el selector

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la subida de la [0030] (head de main `cdf20677`, 207 tests) confirmó casi todo el nivel B, pero dejó 2 defectos: (1) el enlace profundo `?receta=` no funciona al cargar/recargar — abrir `/recetas?receta=breakfast-yogurt` abría el detalle de breakfast-milk aunque la URL dijera breakfast-yogurt (regresión de la C-d, donde funcionaba); (2) «Cancelar» en la vista previa no cierra el selector, vuelve a la lista de candidatas y hay que pulsar «Cerrar» aparte. David aprobó corregirlos como [0031] el 2026-12-09 a las 11:41 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `cdf20677` ([0030]).

### Diseño elegido

- **Enlace profundo en los dos sentidos** (`src/lib/recipeLinks.ts`, `src/pages/RecipesPage.tsx`): la decisión de reconciliar URL y selección es una función pura, `reconcileRecipeSelection` (`select` / `write-url` / `none`), aplicada por un solo efecto con `lastUrlIdRef`. Causa raíz: la C-d solo leía `?receta=` al montar (estado inicial) y solo escribía la URL desde el estado; al navegar dentro de la SPA a otro `?receta=` con la página ya montada, el detalle se quedaba en la receta anterior y la URL se reescribía con la selección vieja. La carga nueva ya funcionaba (reproducida con jsdom en la verificación local: montaje y App completa muestran breakfast-yogurt); el defecto estaba en la navegación con la página montada, reproducido también con jsdom (el detalle se quedaba en breakfast-milk). Un id desconocido o ausente no cambia la selección y la URL se corrige con la receta elegida, como en la C-d.
- **«Cancelar» cierra el selector** (`src/pages/HomePage.tsx`, `src/pages/CalendarPage.tsx`): el `onCancel` del panel de vista previa ahora limpia la candidata y cierra el selector (`setSwapTarget(null)`), igual que «Cerrar». En Calendario, el «Cancelar» de debajo del selector se oculta mientras se ve la vista previa, para no duplicarlo. Sin cambiar el comportamiento de «Cambiar por esta».
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, onboarding, tachado, esqueletos, modo cocina, exportar ni el anillo (el «100% del objetivo» recortado por abajo sigue fuera).

### Medido

Sin días libres el plan no se mueve respecto a [0030] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 221/221 en verde (207 + 14 nuevos: 11 en `recipeLinks.test.ts` y 3 en `swapCancel.test.ts`) y build OK. Medidas en `~/workspace/alimentacion-0031/medidas-0031.txt`.

## [0030] 2026-12-09 - feat: nivel B, flujo (onboarding, cambiar con vista previa, panel lateral de Recetas, tachado en Compras, esqueletos, modo cocina, exportar)

### Contexto previo

El nivel A quedó completo y verificado en vivo el 2026-12-09 ([0027] pulido, [0028] corrección del «·» y las píldoras, [0029] botón «Generar nuevo plan»; head de main `81a23c95`, 174 tests). David pidió seguir el 2026-12-09 a las 11:15 CET; el siguiente paso recomendado en la propuesta [0026] es el nivel B: el flujo de uso diario, sin tocar el generador, las recetas, los precios, los modos de vida ni los días libres. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `81a23c95` ([0029]).

### Diseño elegido

- **B1 — Onboarding** (`src/lib/onboarding.ts`, `src/components/Onboarding.tsx`, `src/App.tsx`, `src/app/PlannerProvider.tsx`): asistente de 3 pasos (personas 1–8, modo de vida, presupuesto ≥80 €) con el texto «Puedes cambiarlo luego en Configura tu plan» y «Saltar». Solo aparece en una instalación nueva: si ya existe un plan (cualquiera de las 5 claves de plan en localStorage) no aparece y el plan actual no se borra ni se regenera. Al terminar genera el plan con esos valores (30 días, sin restricciones, preferencias Mediterránea y Rápido) mediante `generatePlanFromInput`, extraída de `generatePlanFromState` sin cambiar su comportamiento.
- **B2 — «Cambiar receta» con vista previa** (`src/lib/swapPreview.ts`, `src/components/SwapPreview.tsx`, `src/pages/HomePage.tsx`, `src/pages/CalendarPage.tsx`): al elegir una candidata se muestra cuánto cambia el día (kcal, proteína, hidratos, grasas, minutos y precio por ración, con el porcentaje del objetivo antes y después) antes de confirmar, con «Cambiar por esta» / «Cancelar». Cambiar una receta no borra los demás cambios.
- **B3 — Panel lateral de Recetas** (`src/pages/RecipesPage.tsx`, `src/styles.css`): en escritorio (≥901 px) el detalle se abre a la derecha de la lista, fijo al hacer scroll; en móvil (≤900 px) sigue bajando al detalle como hasta ahora (la vista móvil no se puede verificar: ventana fija en 1920 px). El enlace profundo `?receta=<id>` sigue funcionando.
- **B4 — Tachado en Compras** (`src/lib/checkedItems.ts`, `src/pages/ShoppingPage.tsx`, `src/styles.css`): casilla por producto (clave nueva `alimentacion:checked-v1`, por `foodId`, vale para todas las semanas), tachado + atenuado, botón «Restablecer comprados». No cambia los totales ni el carrito y no entra en la copia de seguridad de C-e (formato v1 intacto), documentado en el manual y en el código.
- **B5 — Esqueletos de carga** (`src/pages/HomePage.tsx`, `src/pages/CalendarPage.tsx`, `src/styles.css`): al cambiar de día en Inicio y de semana en Calendario, esqueletos breves (150 ms) en lugar de un salto brusco. Solo presentación; sin animación con `prefers-reduced-motion`. Contrapartida: el retardo es artificial (el cambio es instantáneo sin él).
- **B6 — Modo cocina** (`src/pages/RecipesPage.tsx`, `src/styles.css`): en el detalle, botón «Modo cocina» con los pasos uno a uno en grande (contador «Paso X de N», «Anterior» / «Siguiente» / «Salir»). La temperatura y el tiempo van en el texto del paso (no hay campo estructurado de temperatura en el catálogo); el contenido de los pasos no cambia.
- **B7 — Exportar** (`src/lib/shoppingExport.ts`, `src/pages/ShoppingPage.tsx`): botones «Exportar lista (.txt)» y «Exportar lista (.csv)» en Compras que descargan la lista mensual completa (grupos, cantidades, precios y total). La UI dice que no es una copia de seguridad del plan (esa es la de C-e, en el pie).
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente (salvo las claves nuevas de B1/B4), anillo de [0027-A1] (el texto «100% del objetivo» pegado al borde inferior del círculo sigue fuera, salvo que cupiera sin riesgo: no se tocó) ni el nivel A.

### Medido

Sin días libres el plan no se mueve respecto a [0029] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Onboarding: con plan existente no aparece; en instalación nueva sí. Tests 207/207 en verde (174 + 33 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0030/medidas-0030.txt`.

## [0029] 2026-12-09 - fix: el botón «Generar nuevo plan» de «Configura tu plan» ya no se estira a lo alto de su celda

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la subida de la [0028] (head de main `d29235be`, 173 tests) confirmó el arreglo del «·» en los 4 rutas y las píldoras de preferencias a tamaño normal, pero dejó 1 defecto: el botón «Generar nuevo plan» seguía desproporcionado, un bloque verde muy alto que abarcaba la altura de las dos filas de campos. La [0028] le había puesto `justify-self: start` (`.form-grid > .btn`), que corrigió su ancho pero no su altura. David aprobó corregirlo como [0029] el 2026-12-09 a las 11:02 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `d29235be` ([0028]).

### Diseño elegido

- **Botón «Generar nuevo plan» a su altura** (`src/styles.css`): la regla `.form-grid > .btn` gana `align-self: start` junto al `justify-self: start` de la [0028]. Causa raíz: `justify-self` solo fija el eje horizontal; en vertical el ítem de grid sigue con `align-self: stretch` (el valor por defecto), así que el botón se estiraba a lo alto de su fila, que la marca el ítem más alto de esa fila (el fieldset de preferencias, con leyenda, texto de ayuda y dos filas de píldoras). Con `align-self: start` el botón mide su contenido también en vertical (`min-height: 44px` de `.btn`) y se alinea arriba de su celda. No se toca su ancho, su texto ni su comportamiento, ni las píldoras (ya están bien) ni las líneas de metadatos (ya están bien).
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, resto de la [0027]/[0028] ni el nivel B.

### Medido

Sin días libres el plan no se mueve respecto a [0028] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 174/174 en verde (173 + 1 nuevo en `configForm.test.ts`) y build OK; el CSS compilado lleva `.form-grid>.btn{justify-self:start;align-self:start}`. Medidas en `~/workspace/alimentacion-0029/medidas-0029.txt`.

## [0028] 2026-12-09 - fix: el «·» ya no encabeza la segunda línea en los heroes y las tarjetas de Recetas; las píldoras de preferencias de «Configura tu plan» vuelven a tamaño normal

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la subida de la [0027] (head de main `75ef17c8`, 168 tests) confirmó casi todo el nivel A, pero dejó 2 defectos: (1) el «·» seguía encabezando la segunda línea en el hero de Inicio («· Mediterránea · Rápido»), en las tarjetas de Recetas («· 0,42 € por porción») y en el hero de Calendario («· Hoy es el día 1»); (2) en el panel «Configura tu plan» las 4 píldoras de preferencias se veían enormes, solapadas y con las etiquetas cortadas («Rá…», «Veg…»), con el botón «Generar nuevo plan» desproporcionado. David aprobó corregirlos como [0028] el 2026-12-09 a las 10:48 CET. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `75ef17c8` ([0027]).

### Diseño elegido

- **Defecto 1 — «·» al partir la línea** (`src/styles.css`): se quita el separador `::before` con «·» de `.meta-line` y de `.hero-kicker`. Causa raíz: el separador viajaba pegado al dato siguiente, así que al partir la línea el «·» encabezaba la segunda; la A8 lo puso «solo entre elementos» creyendo que eso bastaba, pero en CSS no hay forma de que un separador pegado a un dato desaparezca justo cuando ese dato abre una línea nueva. La única separación que no cuelga es el `gap`: es el mismo patrón que ya usan las filas de Inicio ([0026-C-d], sin glifo entre datos). Las líneas de metadatos pierden el glifo «·» entre datos y quedan separadas solo por el espacio del gap. El cambio es solo CSS y arregla de una vez todos los sitios que usan `.meta-line` y `.hero-kicker` (heroes de Inicio y Calendario, tarjetas de Recetas, candidatas de «Cambiar», Compras, pie). Revisado: el «·» que queda en el código es solo prosa de avisos, etiquetas de `<option>` y el `groupLabel` de Compras (que se calcula pero no se renderiza).
- **Defecto 2 — píldoras de preferencias enormes** (`src/styles.css`): la regla de tamaño de los campos del formulario (`.form-group input`: `width: 100%`, `min-height: 44px`, `padding`) alcanzaba también a los checkbox dentro de las etiquetas `.chip` del fieldset de preferencias (el fieldset lleva clase `form-group`), así que la casilla se hinchaba y la píldora crecía con ella. Las píldoras de restricciones no lo sufrían porque no están dentro de ningún `.form-group`. Ahora la regla excluye casillas y radios (`input:not([type="checkbox"]):not([type="radio"])`) y la casilla vuelve a su tamaño nativo: la píldora mide su contenido, igual que las de restricciones. Además, el botón «Generar nuevo plan» es hijo directo de la rejilla `.form-grid` y se estiraba a todo el ancho de su celda; ahora lleva `justify-self: start` y mide su contenido.
- No se toca: generador, catálogo, precios, modos de vida, días libres, localStorage existente, resto de la [0027] ni el nivel B.

### Medido

Sin días libres el plan no se mueve respecto a [0027] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Tests 173/173 en verde (168 + 5 nuevos: 1 en `metaLine.test.ts` y 4 en `configForm.test.ts`) y build OK. Medidas en `~/workspace/alimentacion-0028/medidas-0028.txt`.

## [0027] 2026-12-09 - feat: nivel A, pulido de intuición y profesionalidad (anillo con lo que queda, «qué toca ahora», tira por semanas, confirmación al regenerar, preferencias, cobertura con contenido, «·» definitivo, huecos de escritorio, pie y accesibilidad)

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, nivel A) propone el pulido tras completar el nivel C en vivo (C-a fechas reales, C-b ilustraciones, C-c galería por pasos, C-d filas compactas, C-e copia de seguridad; head de main `0d926cff`, 130 tests). David pidió el 2026-12-09 a las 10:16 CET «Continua» tras completar el nivel C; el nivel A es el siguiente paso recomendado en la propuesta y el nivel B queda para después de validar A. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida. Base: main HEAD `0d926cff` ([0026-C-e]).

### Diseño elegido

- **A1 — Anillo centrado en lo que queda** (`src/lib/remaining.ts`, nuevo; `HomePage.tsx`): el número grande es lo que queda del día (kcal restantes, y gramos restantes por macro), lo consumido va en pequeño. Solo presentación: ningún cálculo cambia. El restante se redondea a entero.
- **A2 — «Qué toca ahora»** (`src/lib/nextMeal.ts`, nuevo; `HomePage.tsx`): la siguiente comida por hora (desayuno 7:00–10:30, comida 13:00–16:00, merienda 17:00–19:30, cena 20:00–23:00) se destaca dentro de las filas compactas, con aviso encima y marca local de «hecha» por comida (localStorage `alimentacion:meals-done-v1`, por fecha; no cambia el plan).
- **A3 — Tira de días por semanas** (`HomePage.tsx`): semanas + 7 días de la semana visible (como en Calendario), botón fijo «Hoy», día elegido persistente al navegar (`alimentacion:home-day-v1`; la semana se deriva del día).
- **A4 — Confirmación antes de «Generar nuevo plan»** (`src/lib/regenerate.ts`, nuevo; `PlannerProvider.tsx` con `regeneratePreview()`; `HomePage.tsx`): si el formulario no cambió, no se pierde nada y no se pregunta; si cambió, se pregunta diciendo qué cambios manuales se perderían (y qué días libres quedarían fuera si el plan se acorta). El anclaje de fechas no se mueve.
- **A5 — Preferencias** (`PlannerProvider.tsx`, `HomePage.tsx`): campo de preferencias en «Configura tu plan» (Mediterránea / Alto en proteína / Rápido / Vegetal) + botón «Configurar plan» en el hero + preferencias visibles en el hero. El generador ya las aceptaba; no se toca.
- **A6 — Textos sin jerga**: «tope del 25% de los refuerzos» → explicación llana en la cobertura; «arrastrar y soltar» y «checkout» fuera de `media.ts`; aviso de reequilibrio con tono neutro (sin rojo por pasarse un día).
- **A7 — Cobertura con contenido** (`src/lib/coverage.ts`, nuevo; `HomePage.tsx`): los 3 nutrientes a vigilar (los más bajos entre fibra y micronutrientes) visibles sin desplegar + detalle colapsado, como antes.
- **A8 — El «·», de una vez** (`src/styles.css`, 4 páginas, `MainLayout.tsx`): `.meta-line` (flex con gap, separador `::before` solo entre elementos); `.meta-item` eliminado. Quedan «·» solo en las etiquetas de `<option>` y en la prosa de los avisos.
- **A9 — Huecos de escritorio** (`src/styles.css`): detalle del Calendario 2×2 fijo en escritorio (sin huérfanas); disponibilidad/alternativas de Compras en línea en escritorio. El detalle de Recetas como columna lateral NO se hace: es B4 (nivel B) y queda documentado, no forzado.
- **A10 — Pie completo** (`MainLayout.tsx`): fechas del plan (del día 1 al último día) + enlace a la configuración. La sección de copia de seguridad no se toca.
- **A11 — Accesibilidad**: días del Calendario como `<button>` reales; anuncio corto del cambio de día en Inicio (región en vivo oculta); valor del stepper de Compras con `aria-live`.

### Medido

Sin días libres el plan no se mueve respecto a [0026-C-e] (Pasivo 2150,7 kcal, 206,03 €; resto de modos y vegano-Pasivo idénticos). BK día 1 intacto (día 1 en 2622 kcal, resto de comidas iguales al base) y al quitarlo el mes vuelve exacto día a día. Día 1 Pasivo: quedan −8 kcal (el día va 8 por encima), proteína +7 g, hidratos −41 g, grasas +8 g. Nutrientes a vigilar: Vitamina D 39%, Calcio 73%, Vitamina E 75% (media del mes 90%). Regenerar sin cambios no pierde nada; con cambios pierde los 2 cambios manuales y 0 días libres; de 31 a 30 días pierde el día libre del 31. Tests 168/168 en verde (130 + 38 nuevos) y build OK. Medidas en `~/workspace/alimentacion-0027/medidas-0027.txt`.

## [0026-C-e] 2026-12-09 - feat: copia de seguridad (exportar/importar, versión gratuita) (nivel C, pieza C-e de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, pieza C-e y B8) propone cuentas y sincronización entre dispositivos. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso; la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main y en vivo, la C-c (galería por pasos y vídeo) y la C-d (filas compactas) están listas en local pendientes de subir cuando dé los permisos, y esta es la quinta y última pieza, C-e. Base: main HEAD `640951da` ([0026-C-b], 100 tests) MÁS la C-c (105 tests) y la C-d (116 tests) aplicadas encima. El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Decisión cerrada (no negociable en esta pieza)

Cuentas y sincronización entre dispositivos con backend quedan FUERA: exigen backend, costes y privacidad y rompen la regla permanente de cero costes. Lo que se hace es la versión gratuita: exportar e importar una copia de seguridad de todos los datos que viven solo en localStorage (configuración del plan, anclaje de fechas, cambios manuales de receta, días libres «Comer fuera», carrito y semanas elegidas), como archivo JSON descargable y como texto copiable. El pie lo dice tal cual: «no hay cuentas ni sincronización».

### Diseño elegido

- **Nuevo `src/lib/backup.ts`**: formato JSON con `app`, `formatVersion: 1`, `exportedAt` y `data` con 7 campos (configuración, fecha de inicio, días libres, cambios, carrito y las dos semanas visibles). `parseBackup` valida el archivo ENTERO antes de tocar nada (otra app, versión más nueva, JSON roto o fecha inválida se rechazan con un error claro) y lo inválido se sanea y se cuenta para enseñarlo en el resumen. La restauración escribe las 7 claves en localStorage y recarga la página, para que todas las vistas re-lean el estado restaurado por el camino normal; el aviso de confirmación viaja en sessionStorage (una sola vez).
- **Configuración persistente**: el proveedor lee la configuración guardada al arrancar y la escribe al generar (`alimentacion:plan-input-v1`). Antes, al recargar, el plan volvía siempre a los valores por defecto; sin esta clave, restaurar una copia no sería exacta ni duradera. Cambio de comportamiento pequeño y documentado.
- **UI en el pie de página** (`src/components/BackupSection.tsx`, visible en las 4 rutas): descargar copia, copiar copia, importar con vista previa del resumen y confirmación antes de sobrescribir; mensajes de estado y error accesibles.

### Medido

Sin días libres el plan no se mueve respecto a [0026-C-d] (Pasivo 2150,7 kcal, 206,03 €). Ida y vuelta con un estado rico no estándar (2 personas, 31 días, 300 €, Activo, 2 días libres, 1 cambio manual, carrito con 2 productos): la copia tiene 948 caracteres, validar no escribe nada (0 claves), restaurar escribe 7 claves y el plan reconstruido es idéntico al original día a día (recetas y kcal, 31 días) con el mismo coste (406,29 €). Tests 130/130 en verde (116 + 14 nuevos de copia de seguridad) y build OK.

## [0026-C-d] 2026-12-09 - feat: filas compactas del día en Inicio (nivel C, pieza C-d de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, §2.1 «Diario por huecos de comida» y pieza C-d) propone compactar las 4 tarjetas grandes de Inicio en filas estilo MyFitnessPal. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso; la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main y en vivo, la C-c (galería por pasos y vídeo) está lista en local pendiente de subir, y esta es la cuarta pieza, C-d. Base: main HEAD `640951da` ([0026-C-b], 100 tests) MÁS la C-c aplicada encima (105 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Diseño elegido (la propuesta no cerraba qué lleva cada fila)

- **Nuevo `src/lib/dayRows.ts`**: modelo puro de la fila. `buildDayRows(díaEfectivo, { people, overrides, allowedByMeal })` devuelve una fila por hueco (desayuno, comida, merienda, cena) con etiqueta, receta, ración, kcal y macros por persona, minutos, distintivos (vegetariano, sin gluten, cambiada a mano, comer fuera), miniatura y candidatas para «Cambiar». Se construye sobre el día efectivo (el mismo que usan el anillo y los totales), así que la fila no puede desincronizarse de ellos. Al ser puro, los tests comprueban que la fila no pierde información respecto a la tarjeta.
- **Cada fila lleva**: miniatura de 56 px con la misma ilustración de plato de [0026-C-b] (mismo data URI que la tarjeta: ni un byte nuevo, sin URLs externas; en comer fuera, la bolsa para llevar); primera línea con la etiqueta del hueco, el título (enlace al detalle), la ración («1 ración»; las 68 recetas son de 1 ración) y las kcal por persona a la derecha y en negrita; segunda línea con proteína, hidratos, grasas y minutos; distintivos solo de estado o dieta. El anillo, los totales, la tira de días con fechas reales ([0026-C-a]) y el hero con la fecha larga no cambian.
- **Lo que NO lleva la fila**: la pastilla «Airfryer» no se repite en cada fila (las 68 recetas la llevan; el encabezado de la sección dice «Todas se cocinan en airfryer» una sola vez) y la lista de ingredientes (máx. 4 + «+N más») no va en la fila: es lo que la hace compacta y sigue a un clic en el detalle, donde están los ingredientes completos y los pasos.
- **Sin el glifo «·» en las filas**: la separación entre datos la hace el CSS (flex con `gap`), no un carácter. Cada dato es un `span` con `white-space: nowrap` y la línea solo parte ENTRE datos completos, así que el separador no puede quedar colgando al final de una línea ni encabezando la siguiente (defecto H11 de la propuesta, arrastrado desde [0022]/[0023] por el `.meta-item` con nowrap). Lo mismo se aplica al panel «Cambiar»: los metadatos de cada candidata («15 min» / «162 kcal») son dos spans con flex y gap, sin «·». El resto de la página conserva sus «·» preexistentes (hero, anillo, cobertura, enlaces); el Calendario y sus tarjetas no se tocan.
- **`src/pages/HomePage.tsx`**: la rejilla 2×2 de `.meal-card` se sustituye por `<ul className="day-rows">` con 4 `<li className="day-row">`. Desde cada fila: «Cambiar» abre el mismo panel de candidatas que la tarjeta (misma lista, mismo cálculo de nutrientes), «Volver a la original» restaura, y en comida/cena un enlace «Comer fuera» lleva al Calendario (marcar el día libre se sigue haciendo allí, como hasta ahora; B3 es nivel B, no esta pieza). Las filas de comer fuera muestran kcal, «Macros no estimados», «Sin ingredientes del plan» y el enlace «Cambiar o quitar en el calendario», igual que la tarjeta.
- **Enlace profundo al detalle (`src/lib/recipeLinks.ts`, nuevo)**: el título de cada fila enlaza a `/recetas?receta=<id>`. `RecipesPage.tsx` lee el parámetro al entrar (un id desconocido se ignora y abre la primera receta, como antes), baja al detalle al entrar por enlace profundo y sincroniza la URL con la receta elegida (`replace`, sin ensuciar el historial), así que el detalle es compartible y recargar no lo pierde.
- **`src/styles.css`**: solo clases nuevas `.day-row*` (al final del archivo, como los fragmentos anteriores); `.meal-card` no se toca porque el Calendario la sigue usando. En móvil ≤640 px la miniatura baja a 48 px y las líneas parten entre datos. Accesibilidad: las filas son `<li>` con botones y enlaces reales dentro (nada de `div role="button"`); el título es un enlace con subrayado al enfocar y `:focus-visible` global; «Cambiar» conserva `aria-expanded`/`aria-controls`; la sección conserva `aria-live="polite"`.
- **No se añade «Qué toca ahora»**: es A2 del nivel A, no de esta pieza.
- **`test/dayRows.test.ts`** (nuevo): 11 tests (116 en total con los 105 de [0026-C-c]): 4 filas en orden con sus etiquetas; cada fila con la misma receta, kcal, macros, minutos y raciones que la tarjeta; la suma de las 4 filas es el total del día los 30 días; cifras por persona con 2 personas; cambiar receta desde la fila (cambia, marca «Cambiada a mano», candidatas sin la actual y permitidas); comer fuera Burger King día 1 (1100 kcal, macros a 0, sin minutos, resto de filas intactas); «1 ración» y plural; cadenas del modelo sin «·»; miniaturas SVG en línea sin URLs externas; enlace profundo (`?receta=`) de ida y vuelta e id desconocido ignorado.
- Docs: `README.md` (ilustración de Inicio como miniatura de fila, tests 105 → 116, punto [0026-C-d] nuevo), `CHANGELOG.md` (esta entrada), `docs/manual-usuario.md` (sección «El día en filas compactas»), `docs/tecnica.md` (sección «Filas compactas del día en Inicio», con el enlace profundo y la decisión sobre el «·») y `docs/registro-continuidad.md` (esta entrada).

### Medidas

- Sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 100 %, 30/30 días, 206,03 €; Poco activo 2380,0; Activo 2690,0; Muy activo 3069,6; vegano-Pasivo 2149,9). Escenario Burger King día 1 intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131 (solo cambia la cena), al quitarlo base exacto receta a receta.
- Filas: 120 filas (4/día × 30 días) con la misma receta, kcal y macros que las entradas del día, 30/30 días; «Cambiar» disponible en las 4 filas los 30/30 días; fila de Burger King día 1 correcta (1100 kcal, macros 0, sin minutos); cambio manual día 1 comida con 22 candidatas; miniaturas 68/68 con arte SVG en línea, sin URLs externas; cadenas del modelo sin «·»; enlace profundo de ida y vuelta OK, id desconocido → null.
- Verificación local: `npm test` 116/116 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 de galería/vídeo + 11 nuevos de filas), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-d/medidas-0026-c-d.txt` (entrada `medidas-cd.ts`, esbuild + node).

### Trade-offs

- **La fila ya no muestra los ingredientes.** Es la contrapartida de compactar: la lista de hasta 4 ingredientes + «+N más» desaparece de Inicio y queda a un clic en el detalle de la receta (título de la fila) o en Recetas. El criterio de «no se pierde información» se cumple para receta, kcal y macros (medido 30/30 días); los ingredientes se consultan igual que antes en el detalle, no se eliminan de la app.
- **La pastilla «Airfryer» ya no se ve en cada comida de Inicio** (sigue en Calendario y Recetas). Se consideró ruido repetir 4 veces un dato que es igual en las 68 recetas; el encabezado de la sección lo dice una vez. Si David lo echa en falta, es una línea volver a ponerla.
- **«Comer fuera» desde Inicio sigue siendo un enlace al Calendario, no un formulario.** Marcar el día libre en Inicio es B3 (nivel B) y no entra en esta pieza a propósito: el flujo de marcado no cambia y no hay riesgo de tocar el reequilibrio.
- **El enlace profundo escribe `?receta=` en la URL también al entrar en Recetas sin parámetro** (la URL sigue a la receta elegida). Es intencionado: la URL siempre refleja el detalle abierto y es compartible.
- **No se toca nada más**: generador, catálogo, precios, modos de vida, días libres con fechas reales ([0026-C-a]), ilustraciones ([0026-C-b]), galería y vídeo ([0026-C-c]), presets y suelo 1500 quedan como están. El Calendario conserva sus tarjetas `.meal-card` intactas.

### Estado del proyecto

- La [0026-C-d] está preparada en local (`~/workspace/alimentacion-0026-c-d/work/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 116/116 en verde, `npm run build` OK.
- Pendiente tras la aprobación de subida: subir los envíos, verificar despliegue READY y archivos servidos (bundle y chunk lazy de Inicio), y comprobación visual en escritorio 1920 px (4 filas con miniatura, título, ración y kcal; macros en segunda línea; cambiar receta y comer fuera desde las filas; detalle alcanzable con `?receta=`; sin «·» suelto; sin desbordamiento ni texto cortado). La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px). La comprobación visual en este subagente no fue posible (sin navegador en vivo): la hace el agente principal tras la subida.
- Siguiente pieza del nivel C: C-e (cuentas/sincronización, no recomendada: rompe cero costes).

## [0026-C-c] 2026-12-09 - feat: galería por pasos y vídeo en el detalle de receta (nivel C, pieza C-c de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo H10 y §2.3 punto 3) encontró que el catálogo ya construía `recipe.gallery` (un SVG por paso) y `recipe.video` (con `youtubeVideoId`) y ninguna página los renderizaba. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso; la C-a (fechas reales) y la C-b (ilustraciones de plato) ya están en main y en vivo, y esta es la tercera pieza, C-c. Base: main HEAD `640951da` ([0026-C-b], 100 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Decisión: galería sí, vídeo solo si está verificado (con evidencia)

- **Galería por pasos: sí, 68/68.** Cada receta ya trae `gallery` en el catálogo (hasta 6 imágenes, una por paso, SVG con el título y el texto del paso). Se renderiza en el detalle, una miniatura junto a cada paso de la lista de Preparación. No es foto: es la misma ilustración generada del catálogo, y se dice tal cual.
- **Vídeo: 0 verificados, así que no se muestra ninguno.** El catálogo traía un único ID, `o3SxDMZTuKs` ("Garbanzos crujientes en airfryer para picar", `snack-yogurt`). Se verificó el 2026-12-09 con yt-dlp (binario oficial, sin credenciales), dos clientes de reproductor (web y android): en ambos el resultado fue «Private video». Un vídeo público de control (Rick Astley, `dQw4w9WgXcQ`) sí resolvió como público con el mismo método, así que el método funciona y el veredicto es fiable. Antes ya se había intentado sin éxito por oEmbed (403 Forbidden), noembed (403), la miniatura de YouTube (404 también para el control, o sea, bloqueado en este entorno) y la búsqueda web (sin resultados para ese ID). Conclusión: el vídeo existe pero es privado y no lo puede reproducir nadie sin el permiso del propietario. Por eso el ID se eliminó del catálogo y la lista de verificados (`VERIFIED_VIDEO_IDS` en `src/lib/recipeMedia.ts`) queda vacía a propósito. Un ID solo entra tras verificarlo como público y adecuado, en el catálogo Y en esa lista; sin la segunda entrada no se incrusta nada.
- **El detalle ahora es alcanzable.** En la comprobación visual de la C-b se vio que al hacer clic en una tarjeta de Recetas la vista NO bajaba al detalle (que está tras las 68 tarjetas). Como esta pieza toca el detalle, se arregla aquí: al pulsar una tarjeta la vista se desplaza suavemente hasta el detalle. Al entrar en la página o al filtrar no se desplaza nada (la selección inicial no es del usuario). El panel lateral/modal queda para B4, como estaba previsto.

### Diseño

- **Nuevo `src/lib/recipeMedia.ts`**: única puerta por la que un vídeo llega a la pantalla. `getVerifiedVideoId(recipe)` devuelve el ID solo si tiene formato válido (11 caracteres del alfabeto de YouTube) y está en `VERIFIED_VIDEO_IDS`; `youtubePrivacyEmbedUrl` construye la URL de incrustación con el modo de privacidad mejorada (`youtube-nocookie.com`, `rel=0`, sin autoplay).
- **`src/data/catalog.ts`**: se elimina la entrada `"snack-yogurt": "o3SxDMZTuKs"` de `recipeVideoIds` (la lista queda vacía, con el comentario de la verificación). El resto del catálogo no se toca.
- **`src/pages/RecipesPage.tsx`**: cada paso de Preparación lleva su miniatura de galería junto al texto (`<ol className="recipe-steps">`, `<li className="recipe-step">`); el bloque de vídeo solo se renderiza si hay ID verificado, con portada (imagen de fallback del catálogo) y botón «Ver vídeo» que carga el iframe al pulsar (click-to-load, sin autoplay, sin peticiones a YouTube al abrir el detalle) y se cierra al cambiar de receta; el detalle lleva `id="recipe-detail"` y ref, y un efecto desplaza la vista hasta él solo cuando la selección viene de pulsar una tarjeta.
- **`src/styles.css`**: `.recipe-steps` / `.recipe-step` (fila con miniatura 112×63 y radio pequeño; en móvil ≤640 px la miniatura va encima del texto a ancho completo, máx. 320 px) y `.recipe-video__player` (16/9) / `.recipe-video__cover` (botón con la etiqueta «Ver vídeo» centrada sobre la portada).
- **`test/recipeMedia.test.ts`** (nuevo): 5 tests (105 en total con los 100 de [0026-C-b]): galería 68/68 con una imagen por paso (máx. 6) y sin URLs externas; pasos sin imagen solo si la receta pasa de 6 pasos; 0 vídeos verificados y ningún `youtubeVideoId` sin verificar en el catálogo (incluido el ID privado eliminado); `getVerifiedVideoId` solo acepta formato válido y lista de verificados; la URL de incrustación es youtube-nocookie sin autoplay.
- Docs: `README.md` (punto [0026-C-c] nuevo, tests 100 → 105, y corrección de la línea «validación cliente de disponibilidad de video YouTube», que describía algo que la app no hacía), `CHANGELOG.md` (esta entrada), `docs/manual-usuario.md` (sección «Galería por pasos y vídeo»), `docs/tecnica.md` (sección «Galería por pasos y vídeo», con el método de verificación del ID) y `docs/registro-continuidad.md` (esta entrada).

### Medidas

- Sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 100 %, 30/30 días, 206,03 €; Poco activo 2380,0; Activo 2690,0; Muy activo 3069,6; vegano-Pasivo 2149,9). Escenario Burger King día 1 intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131 (solo cambia la cena), al quitarlo base exacto receta a receta.
- Galería: 68/68 recetas con galería, 272 pasos totales, 272 imágenes, 0 pasos sin imagen, 0 URLs externas. Peso por imagen de galería: min 1950 B, media 1980 B, max 2004 B; las 272 juntas 526,0 KiB en el catálogo (ya se construían al importar el módulo antes de esta pieza; en el DOM solo están las ≤6 del detalle abierto, ~12 KB). Ilustración de plato (C-b) intacta: 68/68.
- Vídeo: 0/68 verificados; 0 recetas con `youtubeVideoId` en el catálogo; `VERIFIED_VIDEO_IDS` vacío.
- Verificación local: `npm test` 105/105 en verde (76 del generador + 19 de fechas + 5 de ilustraciones + 5 nuevos de galería/vídeo), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-c/medidas-0026-c-c.txt` (entrada `medidas-cc.ts`, esbuild + node).

### Trade-offs

- **No hay vídeo en ninguna receta.** Es la contrapartida honesta de no incrustar un vídeo privado que se vería roto: el detalle pierde la pieza más «vídeo», pero no muestra ningún reproductor vacío ni botón que no funcione. Cuando se verifique un vídeo público y adecuado, el código para mostrarlo ya existe (portada + click-to-load) y solo hay que añadir el ID en dos sitios.
- **La galería no son fotos ni ilustraciones nuevas**: reutiliza los SVG del catálogo (título + texto del paso sobre degradado). Como miniatura de 112 px el texto no se lee, pero el texto del paso está justo al lado; la imagen es un apoyo visual, no la información.
- **El desplazamiento al detalle es suave (`scrollIntoView` con `behavior: "smooth"`)** y respeta `prefers-reduced-motion` solo si el navegador lo aplica (el CSS ya tiene la regla para reducir movimiento). No se mueve el detalle de sitio: sigue debajo de la parrilla; el panel lateral queda para B4.
- **Sin cambio de peso en el bundle de datos**: la galería ya se generaba al importar el catálogo; esta pieza solo la renderiza.
- **No se toca nada más**: generador, recetas, precios, modos de vida, días libres con fechas reales ([0026-C-a]), ilustraciones ([0026-C-b]), presets y suelo 1500 quedan como están.

### Estado del proyecto

- La [0026-C-c] está preparada en local (`~/workspace/alimentacion-0026-c-c/work-main/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 105/105 en verde, `npm run build` OK.
- Pendiente tras la aprobación de subida: subir los envíos, verificar despliegue READY y archivos servidos (bundle y chunks lazy de Recetas), y comprobación visual en escritorio 1920 px (miniatura en cada paso del detalle, detalle alcanzable al pulsar una tarjeta, sin vídeo roto, sin desbordamiento). La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).
- Siguientes piezas del nivel C, una a una: C-d (filas compactas en Inicio), C-e (cuentas/sincronización, no recomendada: rompe cero costes).

## [0026-C-b] 2026-12-08 - feat: ilustraciones de plato por receta (nivel C, pieza C-b de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo H10 y §2.3) encontró que ninguna tarjeta mostraba imagen de plato: `src/lib/media.ts` (`getRecipeIllustration`) y `src/data/catalog.ts` (`buildRecipeCardSvg`, `gallery`, `video`) ya generaban ilustraciones SVG por receta, pero ninguna página las renderizaba. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso; la C-a (fechas reales) ya está en main y en vivo, y esta es la segunda pieza, C-b. Base: main HEAD `78e44ee4` ([0026-C-a], 95 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Decisión: ilustraciones SVG, no fotos (con evidencia)

Las opciones gratis eran (1) ilustraciones SVG deterministas por receta, (2) fotos libres curadas de Wikimedia Commons servidas en `public/`, (3) mezcla. Se investigó antes de decidir, con búsquedas el 2026-12-08:

- **Tortilla de patatas**: sí hay fotos CC en Commons (Juan Emilio Prades Bel, CC BY 4.0; Bea.miau, CC0; Tamorlan, CC BY 3.0). Servirían para `dinner-tortilla-patata`, `dinner-omelette` y `breakfast-tortilla`.
- **Hummus**: sí (Houmous.jpg, Hummus_from_The_Nile.jpg en Commons). Serviría para `snack-hummus-verdura`.
- **Sardinas asadas (espeto)**: sí (fotos de espetos en Commons, p. ej. Sardines_03_beach_Torre_del_Mar.JPG). Serviría para `dinner-sardinas`.
- **Garbanzos crujientes en airfryer**: NO hay ninguna foto CC: solo fotos con copyright de blogs y Cookpad. Es el contraejemplo que decide: el plato más repetido del catálogo (8 recetas con garbanzos como ingrediente principal) no tiene foto libre.

Conclusión: solo una minoría de platos genéricos tiene foto CC, y ninguna se parece al plato concreto en airfryer («Pollo en airfryer con boniato, brócoli y pan» no es «pollo asado»). Curar 68 fotos (buscar, verificar licencia una a una, descargar, recortar, servir y atribuir) es muchas horas y no cabe en esta pieza; una mezcla (foto en 5 recetas, SVG en 63) quedaría incoherente: unas tarjetas fotográficas y el resto ilustradas, y las fotos mostrarían platos que no son los de la receta. Se hace la opción (1) completa, 68/68, y la curación de fotos queda como trabajo futuro con la lista de candidatas en `docs/tecnica.md`.

### Diseño de la ilustración

- **Nuevo `src/lib/recipeArt.ts`**: función pura y determinista. Un plato blanco sobre el degradado del color del hueco (misma paleta que `buildRecipeCardSvg` en `catalog.ts`), con un pictograma simple del ingrediente principal (primer ingrediente de la receta) y tenedor y cuchillo a los lados. Sin texto dentro de la imagen (el título ya está en la tarjeta: ponerlo dentro duplicaría el texto y no sería accesible), sin emoji (renderizan distinto según el sistema), sin URLs externas: el resultado es un data URI `data:image/svg+xml` (~3 KB por ilustración).
- **17 pictogramas** para los 18 ingredientes principales reales (pollo comparte pavo; pescado comparte salmón): tostada 12, huevo 9, garbanzos 8, pollo 7, boniato 6, tofu 5, manzana 4, plátano 3, lentejas 3, patata 3, pescado 2, avena 1, pizza 1, brócoli 1, hummus 1, calabaza 1, sardinas 1. Ninguna receta cae en el genérico (ensalada), que solo existe como fallback para ingredientes nuevos o recetas sin ingredientes.
- **Comer fuera** tiene su propia ilustración (una bolsa de comida para llevar, distinta en comida y cena por el degradado del hueco, y distinta de cualquier receta): el plato no es uno concreto (chino, Burger King, Telepizza o personalizado), así que fingir uno sería mentir.
- **Renderizado**: la imagen va en `.meal-card__media` (Inicio y Calendario) y `.recipe-card__media` (Recetas), con las reglas CSS que ya existían desde [0011] (16/9, `object-fit: cover`, sin rectángulo gris vacío cuando no hay imagen) y `loading="lazy"` + `decoding="async"`; el detalle de Recetas la lleva como hero (`.recipe-detail__media`, regla nueva). La imagen es decorativa: `alt=""` y `aria-hidden="true"` porque el título está justo debajo (ponerle el título como alt lo repetiría en el lector de pantalla). La galería por pasos y el vídeo del catálogo siguen sin usarse en la UI: eso es C-c, no esta pieza.
- **Las listas para elegir otra receta siguen siendo solo texto**, a propósito: con una imagen 16/9 por candidata la lista se haría larguísima y dejaría de ser escaneable (el hallazgo H8 ya se quejaba de que cambiar es a ciegas por lo larga que es la lista).

### Medidas

- Sin días libres el plan no se mueve respecto a [0026-C-a] (Pasivo 2150,7 kcal, 100 %, 30/30 días, 206,03 €; Poco activo 2380,0; Activo 2690,0; Muy activo 3069,6; vegano-Pasivo 2149,9). Escenario Burger King día 1 intacto: base 2158/2104/2135/2155/2159/2153/2146, con día libre 2622/2104/2135/2091/2117/2135/2131 (solo cambia la cena), al quitarlo base exacto receta a receta.
- Cobertura: 68/68 recetas con ilustración, 0 URLs externas, determinista (la 2ª llamada da el mismo data URI). Peso: min 2786 B, media 3006 B, max 3336 B; las 68 juntas 199,6 KiB en memoria (solo se generan las de las tarjetas visibles, con caché por receta); el chunk servido (`recipeArt`) es de 9,04 KB (2,64 KB gzip).
- Verificación local: `npm test` 100/100 en verde (76 del generador + 19 de fechas + 5 nuevos de ilustraciones), `npm run build` OK; medidas en `~/workspace/alimentacion-0026-c-b/medidas-0026-c-b.txt` (entrada `medidas-cb.ts`, esbuild + node).

### Trade-offs

- **No son fotos**: la ilustración rompe el muro de texto y da identidad, pero un usuario que espere foto de plato verá un dibujo. Es la contrapartida honesta de cero costes y cobertura total: la foto real de cada plato concreto no existe gratis.
- **El pictograma sigue al ingrediente principal, no al título**: «Tostada en airfryer con huevo y tomate» lleva tostada (su primer ingrediente es el pan), no huevo. Es coherente (el pictograma es «de qué está hecho sobre todo»), pero una receta puede parecer de otro ingrediente si solo se mira la imagen.
- **Las 68 ilustraciones en la página de Recetas suman ~200 KB de data URIs en el DOM**: aceptable (son cadenas en memoria, sin peticiones de red), y con `loading="lazy"` el navegador no las pinta hasta que entran en vista.
- **No se toca nada más**: generador, recetas, precios, modos de vida, días libres con fechas reales ([0026-C-a]), presets y suelo 1500 quedan como están.

## [0026-C-a] 2026-12-08 - feat: fechas reales en el Calendario (nivel C, pieza C-a de la propuesta [0026])

### Contexto previo

La auditoría [0026] (propuesta en `~/workspace/alimentacion-0026/propuesta-0026.md`, hallazgo C1) encontró que el «Calendario» no tenía fechas: el día 1 era «Hoy» solo en la semana 1 y al pasar a la semana 2 «Hoy» era el día 8; no había mes, ni día de la semana, ni forma de saber qué día real era cada casilla. David pidió el 2026-12-08 a las 22:59 CET hacer todas las piezas del nivel C paso a paso («Adelante con todos, c-a c-b c-c c-d c-e, yendo paso por paso hasta que termines»); esta es la primera pieza, C-a. Base: main HEAD `ee4a30ce` ([0025], 76 tests). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Diseño de fechas elegido

- **Anclaje**: el día 1 del plan es una fecha real (`startDate`, ISO `YYYY-MM-DD` en hora local) y el día N es `startDate + (N-1)` días. El anclaje vive en el `PlannerProvider`, persistente en `localStorage` con la clave `alimentacion:plan-start-v1`; el generador de menús no se toca (las fechas solo se derivan del anclaje, así que recetas y kcal por día son exactamente las mismas).
- **Primera vez / planes sin anclaje**: la primera vez que se abre la app (o si el valor guardado es inválido o futuro, como en los planes creados antes de C-a, que no tenían anclaje) el anclaje es hoy y se guarda. Contrapartida documentada: en un plan creado antes de C-a, el día 1 pasa a ser hoy retroactivamente; el contenido del plan no se mueve (los días libres y cambios manuales siguen claveados por número de día), solo se le ponen fechas empezando hoy.
- **Regenerar nunca mueve el anclaje**: ni con el formulario sin cambios ni con cambios. El ciclo de 30 días sigue empezando el mismo día; si el usuario cambia el presupuesto o el modo, el plan se replantea sobre el mismo ciclo.
- **Regenerar sin cambios ya no borra los cambios manuales** (hallazgo H4 de la auditoría, corregido de paso porque C-a lo exigía: «regenerar sin cambios no borra nada»): los cambios manuales solo se limpian si el formulario cambió de verdad, comparado por contenido (`sameGeneratorInput`), no por identidad de objeto. Antes, regenerar con el formulario sin cambios creaba un input nuevo y las páginas borraban los cambios en silencio. Los días libres se conservan siempre al regenerar.
- **Re-anclaje solo con aceptación explícita**: el botón «Empezar el plan hoy» (Calendario, cuando el anclaje es pasado; «Empezar un plan nuevo hoy» en Inicio cuando el ciclo terminó) pide confirmación con un diálogo que dice cuántos días libres y cambios manuales se conservan en su fecha y cuántos se pierden. Al moverlo, ambos se reasignan POR FECHA (`remapEatOutsByDate` / `remapOverridesByDate`): lo que cae dentro del nuevo ciclo se conserva en su fecha, lo que queda fuera se descarta y el resultado se avisa en pantalla.
- **Plan terminado**: si hoy ya pasó del último día del ciclo, «Hoy» deja de existir (el plan terminó) y la UI lo dice con la fecha de fin y ofrece empezar un plan nuevo hoy. Al abrir el Calendario se aterriza siempre en la semana de hoy, y el día seleccionado por defecto es hoy si cae en la semana visible.
- **Los overrides se centralizan en el proveedor** (misma clave de `localStorage`, `alimentacion:calendar-overrides-v1`): antes vivían en Inicio y Calendario por separado; ahora son del contexto para que el re-anclaje pueda reasignarlos por fecha junto a los días libres. Inicio, Calendario y Compras siguen viendo lo mismo.

### Cambios realizados

- `src/lib/dates.ts` (nuevo): funciones puras de fechas en hora local (`todayISODate`, `addDaysISO`, `dateISOForDay`, `dayNumberForDate`, `todayDayNumber`, `planEndISODate`, `resolveAnchor`, `formatShortDate` «mar 8 dic», `formatLongDate` «martes, 8 de diciembre de 2026», `formatWeekRange` «8–14 dic» / «31 dic–6 ene», `remapEatOutsByDate`, `remapOverridesByDate`, `previewReanchor`, `reanchorConfirmMessage`). Sin `Date` implícito salvo el parámetro por defecto de `todayISODate`, para poder probarlas sin navegador ni reloj. Las fechas ISO se interpretan en hora local (`new Date(y, m-1, d)`), nunca UTC.
- `src/lib/generator.ts`: solo se añade el export `sameGeneratorInput` (comparación de inputs por contenido). La lógica de menús no se toca.
- `src/app/PlannerProvider.tsx`: anclaje (`startDate`, `todayDay`, `planEndDate`, `planEnded`), overrides centralizados, `generatePlan` con comparación por contenido (limpia overrides solo si el formulario cambió; anclaje intacto) y `reanchorToToday` (reasigna días libres y overrides por fecha, regenera solo si los días libres cambiaron, devuelve el resumen de conservados/perdidos).
- `src/pages/CalendarPage.tsx`: cada día de la tira muestra su fecha real («mar 8 dic», clase nueva `.day-strip__date`) y «Hoy» solo en el día real de hoy; el hero muestra el rango del ciclo («Del martes, 8 de diciembre de 2026 al miércoles, 6 de enero de 2027») y «Hoy es el día N»; el resumen de semana muestra su rango («8–14 dic»); el detalle del día muestra su fecha larga; el aviso de reequilibrio nombra cada día libre con su fecha; la versión para imprimir incluye las fechas; al abrir se aterriza en la semana de hoy y el día seleccionado por defecto es hoy; botón «Empezar el plan hoy» / «Empezar un plan nuevo hoy» con diálogo y aviso del resultado.
- `src/pages/HomePage.tsx`: el hero muestra la fecha real del día seleccionado («Hoy · martes, 8 de diciembre de 2026»); cada pastilla de la tira muestra su fecha («Hoy» solo hoy, resto «mar 8 dic»); el día seleccionado por defecto es hoy (o el último día si el plan terminó, con aviso y botón «Empezar un plan nuevo hoy»); el título del plan del día lleva su fecha corta.
- `src/pages/ShoppingPage.tsx`: los chips de semana y el título de la lista muestran su rango de fechas («Semana 1 · 8–14 dic · 57,50 €»); los overrides se leen del proveedor.
- `src/styles.css`: regla `.day-strip__date` (misma letra pequeña que `.day-strip__target`, `white-space: nowrap`).
- `scripts/run-tests.mjs`: antes solo empaquetaba `test/generator.test.ts`; ahora recorre todos los `test/*.test.ts` (generator + dates).
- `test/dates.test.ts` (nuevo): 19 tests (95 en total con los 76 del generador): fechas ISO en hora local, anclaje y avance de «Hoy», formatos en español, reasignación por fecha de días libres y overrides (incluido el escenario completo Burger King día 10 → día 5 al re-anclar, con el mes en el objetivo) y `sameGeneratorInput` (regenerar sin cambios no borra nada; el generador no depende de fechas).
- Docs: `README.md` (punto [0026-C-a] nuevo, tests 76 → 95), `CHANGELOG.md` (esta entrada), `docs/manual-usuario.md` (sección «Fechas reales del plan»), `docs/tecnica.md` (sección «Fechas reales del plan») y `docs/registro-continuidad.md` (esta entrada).

### Medidas medidas (input por defecto: 1 persona, 30 días, 250 €; `medidas-0026-c-a.txt`)

Sin días libres el plan NO se mueve respecto a [0025] (las 5 líneas base son idénticas): Pasivo 2150,7 kcal (100,0 %, 30/30, 206,03 €), Poco activo 2380,0, Activo 2690,0, Muy activo 3069,6, vegano-Pasivo 2149,9.

Fechas (anclaje martes 8 dic 2026, ciclo de 30 días, fin miércoles 6 ene 2027): hoy 8 dic → día 1; 9 dic → día 2; 17 dic → día 10; 6 ene → día 30; 7 ene → fuera del ciclo (plan terminado). Semana 1: 8–14 dic; semana 2: 15–21 dic; semana 5 (días 29–30): 5–6 ene.

Escenario de la prueba visual [0025] (Burger King día 1, Pasivo): base días 1–7 = 2158/2104/2135/2155/2159/2153/2146; con el día libre = 2622/2104/2135/2091/2117/2135/2131 (solo cambia la cena); al quitarlo = base exacto receta a receta en el mes completo.

Re-anclaje (Burger King día 10 = 17 dic, anclaje 8 dic → 13 dic): el día libre pasa al día 5 del ciclo nuevo (17 dic, misma fecha) y el día 10 deja de ser comer fuera (cena «Sardinas en airfryer con patata»); el mes pasa de 64501 a 64506 kcal (100,0 % en ambos: +5 kcal, porque el reequilibrio depende de la posición del día libre en el ciclo). Re-anclaje con pérdidas: Burger King día 1 (8 dic) al re-anclar al 13 dic se pierde (su fecha queda fuera del ciclo nuevo).

### Compromisos y trade-offs

- **El anclaje de los planes antiguos es hoy.** Un plan creado antes de C-a no tiene fecha de creación guardada, así que su día 1 se ancla a la primera apertura tras C-a. No se pierde contenido, pero las fechas asignadas son nuevas. Alternativa descartada: intentar adivinar la fecha de creación (no hay ningún dato que la registre).
- **El mes puede moverse unas kcal al re-anclar.** El día libre conserva su fecha, pero el reequilibrio se recalcula según su nueva posición en el ciclo: medido +5 kcal en el mes (64501 → 64506, 100,0 % en ambos). Es correcto por diseño (el reequilibrio es secuencial), no un error.
- **«Empezar el plan hoy» usa `window.confirm`.** Es el diálogo nativo del navegador, sin estado nuevo: suficiente para una acción explícita y poco frecuente. Si David lo quiere más pulido (panel propio en la página), es trabajo del nivel A/B, no de esta pieza.
- **Los overrides se centralizan en el proveedor.** Cambio de estructura pequeño pero real: las tres páginas leen los cambios manuales del contexto en vez de su propio `usePersistentState`. La clave de `localStorage` no cambia, así que los cambios guardados sobreviven.
- **Regenerar con cambios sigue limpiando los cambios manuales** (como antes), pero ahora solo cuando el contenido cambió de verdad y el anclaje se mantiene. No se ha añadido confirmación al regenerar: eso es A4 del nivel A, no de esta pieza.
- Sin dependencias nuevas, sin costes. Generador, recetas, precios, modos de vida y lógica de días libres intactos.

### Estado del proyecto

- La [0026-C-a] está preparada en local (`~/workspace/alimentacion-0026-c-a/work/`, con `stage/` y `upload.py`) y NO subida: a la espera de la aprobación de subida de David. `npm test` 95/95 en verde (76 del generador + 19 de fechas), `npm run build` OK. Medidas en `~/workspace/alimentacion-0026-c-a/medidas-0026-c-a.txt` (entrada `medidas-ca.ts`).
- Pendiente tras la aprobación de subida: subir los envíos, verificar despliegue READY y archivos servidos, y comprobación visual en escritorio 1920 px (fechas en la tira, «Hoy» en el día real, semana de hoy al abrir, rango del ciclo, re-anclaje con diálogo). La vista móvil (~886 px) sigue sin verificar en este chat (ventana fija en 1920 px).
- Siguientes piezas del nivel C, una a una y solo cuando David lo pida: C-b (fotos de platos), C-c (galería/vídeo), C-d (filas compactas en Inicio), C-e (cuentas/sincronización, no recomendada: rompe cero costes).

## [0025] 2026-12-08 - fix: quitar un día libre restaura el plan base exacto; el día libre ya no cambia las demás comidas de ese día

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la [0024] confirmó el día libre, pero dejó un defecto en la prueba «cena Burger King 1100 kcal en el Día 1, luego quitarla»: tras quitar el día libre, el Día 1 y los totales mensuales volvían a los valores originales, pero las casillas de los Días 2–7 NO (antes 2147/2144/2150/2156/2149/2148 kcal; después, tras recarga, 2104/2135/2155/2159/2153/2146 kcal, resumen Semana 1 en 2144 kcal/día) y el botón «Restablecer cambios manuales» aparecía deshabilitado, sin vía en la UI para forzar la restauración exacta. Además, al marcar el día libre la Comida del propio Día 1 cambiaba de «Garbanzos en airfryer» 894 kcal a «Hamburguesa de lentejas en airfryer» 832 kcal sin que el aviso lo mencionara (2560 = 162+832+466+1100), y el reequilibrio a 2131 kcal/día no era trazable en las casillas de la Semana 1. David aprobó la corrección el 2026-12-08 a las 22:01 CET. Base: main HEAD `5e18e4c5` ([0024]). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Causa raíz (investigada y reproducida en local antes de parchear)

Dos causas independientes, ambas en `src/lib/generator.ts`, reproducidas con scripts locales (no conjeturas):

1. **El día libre encogía las demás comidas de ese día.** `buildDayPlan` enumeraba solo las franjas libres y su objetivo era la suma de SUS presupuestos. Pero en un día normal las comidas libres suman ~290 kcal más que sus presupuestos (lo compensa una cena pequeña), así que al fijar la cena el optimizador encogía las demás para acercarse a ese subtotal: la comida del día 1 pasaba de Garbanzos 894 kcal a Hamburguesa de lentejas 832 kcal (−62 kcal), y el día 10 cambiaban desayuno y comida (233/912 → 173/1000). El exceso «absorbido» en silencio era de ~204 kcal en Pasivo con Burger King el día 10 (el día quedaba en 2503 kcal en vez de 2707).
2. **Los boosters se planificaban sobre el plan con días libres y la reserva cambiaba.** `generateMonthlyPlan` hacía las fases de boosters sobre el plan ya con días libres: con Burger King el día 10 la reserva pasaba de 168,4 a 87,8 kcal/día, y eso movía la selección de TODOS los días, incluidos los anteriores al día libre (el desayuno del día 1 pasaba de Avena 162 kcal a Batido de soja 173 kcal solo por marcar un día libre el día 10). En la [0024] ese acoplamiento quedaba latente porque la reserva coincidía con la del base en el caso probado.
3. **El defecto 1 tal como se reportó (2147→2104 etc.) no es reproducible por ningún camino del código.** El generador es determinista (sin `Math.random`, `Date` ni `crypto` en `src/` ni `test/`): tres generaciones seguidas del base son byte-idénticas, y quitar el día libre regenera el base exacto también en el código [0024] (verificado día a día). Los valores «antes» 2147/2144/2150/2156/2149/2148 no aparecen en ningún plan generado: ni base [0023] (2158/2104/2135/2121/2159/2131/2160), ni base [0024] (2158/2104/2135/2155/2159/2153/2146), ni con días libres en los días 1, 2 o 5, ni con 31 días, ni en las semanas 2–4 del base. Lo más probable es una lectura errónea en la primera visita de la comprobación visual, no un error de la app. Los valores «después» (2104/2135/2155/2159/2153/2146) SÍ son el base exacto, y el «Restablecer» deshabilitado era real: solo miraba los overrides. Se documenta tal cual, sin inventar un arreglo para un error que no existe.
4. **Trazabilidad y «Restablecer» (defectos 3 y 1b, reales en la UI).** El reequilibrio sí se aplicaba en el generador y cada día restante seguía su propio objetivo (dentro de ±5 %), pero la UI solo mostraba una media en el aviso del hero; las casillas de la tira solo mostraban kcal y % frente al objetivo reequilibrado, sin el valor del objetivo. Y «Restablecer cambios manuales» se deshabilitaba salvo que hubiera overrides; los días libres no contaban.

### Cambios realizados

- `src/lib/generator.ts` (`buildDayPlan`): **selección sombra**. La elección conjunta se hace sobre las 4 franjas, incluida la fija, con una receta «sombra» para esa franja que luego se descarta y se sustituye por la comida externa. El paisaje de puntuación es exactamente el de un día normal con el mismo objetivo y el mismo estado de usos, así que las comidas libres salen las mismas que sin día libre: solo cambia la comida sustituida. La receta sombra NO consume uso (no se sirve) y sus kcal NO entran en el total del día. El exceso real del día libre es entonces comer-fuera − receta sustituida (ej. día 1: 1100 − 636,2 = 463,8 kcal exactas) y es lo que el reequilibrio reparte entre los días posteriores.
- `src/lib/generator.ts` (`generateMonthlyPlan`): **boosters anclados al plan base**. Las fases 1 y 2 de planificación de boosters se hacen siempre sobre el plan base (sin días libres) y la lista y la reserva resultantes se reutilizan para la pasada final con días libres (`buildDays` ahora recibe los días libres como parámetro). Con ello, los días anteriores al primer día libre son EXACTAMENTE el base y el día libre conserva sus comidas libres. Sin días libres el camino es byte-idéntico a [0021]–[0024]: las 5 líneas base de medidas no se mueven ni en una décima.
- `src/pages/CalendarPage.tsx`: cada día de la tira semanal muestra su propio objetivo reequilibrado («Objetivo 2134 kcal», clase nueva `.day-strip__target`) cuando difiere del objetivo del modo de vida; «Restablecer cambios manuales» se activa cuando hay días libres y/o overrides y al pulsarlo quita ambos (`setOverrides({})` + `applyEatOuts([])`), dejando el plan exactamente como el base. El aviso del hero ahora también dice que al restablecer se quitan los días libres.
- `src/styles.css`: regla `.day-strip__target` (letra pequeña tenue, `white-space: nowrap`; en la tarjeta seleccionada, blanco 85 %).
- `test/generator.test.ts`: 4 tests nuevos (76 en total, describe «comer fuera [0025]»): (a) quitar el día libre restaura el base exacto día a día (recetas y kcal, mes completo); (b) marcar el día libre solo cambia la comida sustituida (día 1 y día 10; exceso exacto 463,8 kcal el día 1; días 1–9 intactos con Burger King el día 10); (c) cada día restante tiene su objetivo reequilibrado y su total dentro de ±5 % de él; (d) quitar un día libre de en medio deja el plan con los demás, exacto.
- Docs: `README.md` (punto [0024] actualizado con las cifras [0025] y 76 tests), `CHANGELOG.md` (esta entrada), `docs/manual-usuario.md` (sección «Comer fuera»: objetivo por día, restablecer, cifras actualizadas), `docs/tecnica.md` (sección «Día libre»: selección sombra, boosters anclados al base, ejemplo medido actualizado) y `docs/registro-continuidad.md` (esta entrada).

### Medidas medidas (input por defecto: 1 persona, 30 días, 250 €; `medidas-0025.txt`)

Sin días libres el plan NO se mueve respecto a [0024] (las 5 líneas base son idénticas): Pasivo 2150,7 kcal (100,0 %, 30/30, 206,03 €), Poco activo 2380,0, Activo 2690,0, Muy activo 3069,6, vegano-Pasivo 2149,9 (30/30).

| Escenario | Media diaria | Total mensual | Días ±5 % | Coste compra | Objetivo días restantes (media) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cena Burger King día 10, Pasivo | 2150,0 (100,0 %) | 64501/64500 (100,0 %) | 29/30 | 205,93 € (dentro) | 2111,0 (antes 2151,3) |
| Cena Burger King día 10, Activo | 2689,8 (100,0 %) | 80695/80700 (100,0 %) | 29/30 | 218,17 € (dentro) | 2687,8 (antes 2691,1) |
| Cena Burger King día 10, Poco activo | 2379,9 (100,0 %) | 71397/71400 (100,0 %) | 29/30 | 211,62 € (dentro) | 2372,5 (antes 2380,2) |
| Cena Burger King día 10, Muy activo | 3069,9 (100,0 %) | 92096/92100 (100,0 %) | 29/30 | 232,82 € (ajustado) | 3085,8 (antes 3071,0) |
| Comida chino día 10, Pasivo | 2150,1 (100,0 %) | 64502/64500 (100,0 %) | 30/30 | 204,88 € (dentro) | 2137,1 (antes 2151,3) |
| 3 días libres, Pasivo | 2149,9 (100,0 %) | 64496/64500 (100,0 %) | 27/30 | 207,98 € (dentro) | 2084,4 (antes 2142,4) |
| Cena Burger King día 30, Pasivo | 2170,0 (100,9 %) | 65101/64500 (100,9 %) | 29/30 | 206,03 € (dentro) | — (sin días restantes) |
| 5 cenas 2500 kcal (días 25–29), Pasivo | 2401,4 (111,7 %) | 72043/64500 (111,7 %) | 24/30 | 199,73 € (dentro) | 1500,0 (suelo) |

Escenario de la prueba visual (Burger King día 1, Pasivo): base días 1–7 = 2158/2104/2135/2155/2159/2153/2146; con el día libre = 2622/2104/2135/2091/2117/2135/2131 (día 1: desayuno 162, Garbanzos 894, merienda 466, Burger King 1100; solo cambia la cena); al quitarlo = 2158/2104/2135/2155/2159/2153/2146, idéntico al base receta a receta en el mes completo. Días 2–7 frente a su objetivo reequilibrado: 2104/2134, 2135/2135, 2091/2135, 2117/2137, 2135/2137, 2131/2137 (todos dentro de ±5 %; el peor, −2,1 %).

Día libre en detalle (Pasivo): cena Burger King día 10 → día 10 en 2707 kcal (125,9 %, antes 2503 en [0024]: el exceso ya no se absorbe en silencio encogiendo las demás comidas; el exceso real es 1100 − 519,8 = 580,2 kcal exactas), proteína 66,6 g (70,1 %); comida chino día 10 → día en 2205 kcal (102,5 %), proteína 43,0 g (45,3 %); tres días libres → proteína mensual 104,7 % (antes 99,4 % en [0024]) y calcio 71,5 % (antes 46,9 %): los boosters ahora son los del base y no se debilitan por los días libres. Día 30 → 2694 kcal (125,3 %), mes 65101 kcal (100,9 %, te pasas 601 kcal: antes 381, porque [0024] absorbía parte del exceso en las demás comidas de ese día).

### Compromisos y trade-offs

- El exceso del día libre ahora se ve entero: el día libre queda más alto que en [0024] (2707 en vez de 2503 kcal el día 10 en Pasivo) y los días restantes bajan un poco más (2111 en vez de 2122 de media). Es el comportamiento diseñado en [0024] («el exceso es lo que se reparte»), que el código no cumplía: antes parte del exceso se compensaba encogiendo las demás comidas del mismo día sin avisar. El mes total sigue en 100,0 % en todos los casos compensables.
- Los boosters se planifican sobre el plan base y no intentan compensar los micros que la comida externa no aporta (ya era así en [0024] en la práctica). Efecto medido: con días libres la cobertura de algunos micros MEJORA respecto a [0024] (calcio con 3 días libres 46,9 % → 71,5 %) porque la lista de boosters ya no se debilita al planificarla sobre totales con comidas externas; el coste sube algo en ese caso (190,64 € → 207,98 €) y baja en otros (Burger King día 10 en Pasivo 211,28 € → 205,93 €). En todos los casos queda dentro de 250 €.
- El día libre el último día deja el mes 601 kcal por encima (100,9 %) en vez de 381: el exceso completo es ahora visible. Es correcto por diseño (no hay días para compensar) y la UI ya lo avisaba.
- Generar un plan con días libres hace una pasada más (las fases de boosters se calculan sobre el base y luego la final con días libres: 4 pasadas en vez de 3, ~3,2 s en vez de ~2,4 s por generación en local). Sin días libres no hay cambio de rendimiento.
- Sin dependencias nuevas, sin costes. `npm test` 76/76 en verde, `npm run build` OK. Pendiente: comprobar visualmente en navegador (escritorio 1920 px; móvil ~886 px sin verificar) tras la subida, que la hace el agente principal con la aprobación de David.

## [0024] 2026-12-08 - feat: día libre «Comer fuera» con reequilibrio en lo que queda de mes

### Contexto previo

David entra en la web y no puede cambiar un día para que el resto del mes compense un día en que come algo distinto (chino, Burger King, Telepizza). Verificado: la app solo permite «Cambiar receta» por otra receta del catálogo (overrides `"día:tipoComida" -> id` en localStorage) y el modo de vida es global para todo el mes. No existía día libre ni reequilibrio mensual. David aprobó el 2026-12-08 a las 21:35 CET la opción de día libre con reequilibrio en lo que queda de mes. Base: main HEAD `a6dd0a63` ([0023]). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Cambios realizados

- `src/types.ts`: `EatOutMealType` (`"comida" | "cena"`), `EatOutPresetId`, `EatOutPreset`, `EAT_OUT_PRESETS` (chino 900, burger_king 1100, telepizza 1000 kcal por persona), `EatOutDay`, `EAT_OUT_MIN_KCAL = 300`, `EAT_OUT_MAX_KCAL = 2500`, `EAT_OUT_REBALANCE_FLOOR_KCAL = 1500`, `EAT_OUT_STORAGE_KEY = "alimentacion:eat-out-v1"`; `MonthlyPlan` gana `eatOuts` y `dailyTargetsPerPerson` (objetivo de kcal por persona usado cada día).
- `src/lib/generator.ts`: `sanitizeEatOuts` (descarta días fuera de rango, desayuno/merienda y presets desconocidos; último gana por hueco; kcal canónicas por preset; personalizado recortado a 300–2500), `buildEatOutRecipe` / `buildEatOutMealEntry` (receta sintética `eat-out-…`, solo kcal, resto de nutrientes a 0, sin ingredientes: no entra en la compra), `boosterTargetMealForDay` (comida → cena → merienda → desayuno según qué franjas sean comer fuera), `buildDayPlan` reescrito con objetivo por día y franjas fijas (las fijas no se descuentan del objetivo; enumeración recursiva solo sobre las franjas libres), `generateMonthlyPlan(input, eatOuts)` con generación secuencial (objetivo del día = presupuesto restante / días restantes, suelo 1500; resta la kcal real de cada día, comida externa y reserva de boosters incluidas) y `applyBoosterPlan` / `applyOverridesToDays` con días libres (boosters nunca en la comida externa; overrides sobre una franja externa se ignoran mientras el día libre está y vuelven al quitarlo).
- `src/app/PlannerProvider.tsx`: los días libres viven en el Provider, persistentes en `localStorage` (`alimentacion:eat-out-v1`); el plan efectivo se calcula ahí para que Inicio, Calendario y Compras vean lo mismo. `applyEatOuts` regenera con el mismo `plan.input`, así que marcar o quitar un día libre conserva los cambios manuales de receta; solo «Generar nuevo plan» los borra.
- `src/pages/CalendarPage.tsx`: en el día seleccionado, control «Comer fuera» en comida y cena (sitio con sus kcal, o Personalizado con kcal a mano 300–2500; guardar, cambiar y quitar); la comida externa muestra la pastilla «Comer fuera · Burger King · 1100 kcal», solo kcal + «Macros no estimados» y «Sin ingredientes del plan: esta comida no se compra». Aviso en el hero con los días libres, los días restantes y su objetivo medio reequilibrado, y el exceso mensual si el suelo o el último día impiden compensar. La tira de días y el detalle comparan cada día con su propio objetivo reequilibrado. El efecto que limpia los overrides pasa de `plan.days` a `plan.input` (mismo cambio en Inicio).
- `src/pages/HomePage.tsx`: si hoy es día libre, la comida externa se ve con su pastilla y «Macros no estimados», sin botón de cambiar (enlace a «Cambiar o quitar en el calendario»); el anillo de kcal usa el objetivo reequilibrado de ese día (`dailyTargetsPerPerson`), los objetivos de macros no cambian.
- `src/pages/ShoppingPage.tsx`: aviso cuando hay días libres («La lista no incluye las comidas fuera de casa (N día(s) libre(s))»); la lista ya las excluía por no tener ingredientes.
- `test/generator.test.ts`: 9 tests nuevos (72 en total): presets y solo-kcal, mes dentro de ±2 % con bajada de objetivo, varios días libres, último día, suelo de 1500, saneado, boosters que cambian a la cena con comida externa, overrides combinados y sin días libres (objetivos = modo).
- Docs: `README.md` (punto [0024]), `CHANGELOG.md` (esta entrada), `docs/manual-usuario.md` (sección «Comer fuera»), `docs/tecnica.md` (algoritmo + sección «Día libre») y `docs/registro-continuidad.md` (esta entrada).

### Medidas medidas (input por defecto: 1 persona, 30 días, 250 €; `medidas-0024-final.txt`)

| Escenario | Media diaria | Total mensual | Días ±5 % | Coste compra | Objetivo días restantes (media) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sin día libre, Pasivo | 2150,7 (100,0 %) | 64520/64500 (100,0 %) | 30/30 | 206,03 € (dentro) | 2146,0 |
| Sin día libre, Poco activo | 2380,0 (100,0 %) | 71401/71400 (100,0 %) | 30/30 | 209,78 € (dentro) | 2380,6 |
| Sin día libre, Activo | 2690,0 (100,0 %) | 80701/80700 (100,0 %) | 30/30 | 220,07 € (dentro) | 2694,8 |
| Sin día libre, Muy activo | 3069,6 (100,0 %) | 92087/92100 (100,0 %) | 30/30 | 235,87 € (ajustado) | 3084,9 |
| Cena Burger King día 10, Pasivo | 2150,0 (100,0 %) | 64501/64500 (100,0 %) | 29/30 | 211,28 € (dentro) | 2122,1 (antes 2151,3) |
| Cena Burger King día 10, Activo | 2689,8 (100,0 %) | 80695/80700 (100,0 %) | 29/30 | 218,17 € (dentro) | 2687,8 (antes 2691,1) |
| Comida chino día 10, Pasivo | 2150,2 (100,0 %) | 64506/64500 (100,0 %) | 29/30 | 212,83 € (dentro) | 2133,2 (antes 2151,3) |
| 3 días libres, Pasivo | 2150,1 (100,0 %) | 64503/64500 (100,0 %) | 27/30 | 190,64 € (dentro) | 2092,3 (antes 2143,1) |
| Cena Burger King día 30, Pasivo | 2162,7 (100,6 %) | 64881/64500 (100,6 %) | 29/30 | 206,03 € (dentro) | — (sin días restantes) |
| 5 cenas 2500 kcal (días 25–29), Pasivo | 2389,3 (111,1 %) | 71680/64500 (111,1 %) | 24/30 | 194,69 € (dentro) | 1500,0 (suelo) |

Día libre en detalle (Pasivo, objetivo 95 g proteína/día): cena Burger King día 10 → día en 2503 kcal (116,4 %), proteína 73,7 g (77,6 %); comida chino día 10 → día en 2283 kcal (106,2 %), proteína 48,9 g (51,5 %); tres días libres → proteína del día 51,2 %/58,4 %/67,4 % y cobertura mensual de proteína 111,9 % → 99,4 % (calcio 73,4 % → 46,9 %, B12 180,6 % → 130,3 %: los días libres no aportan micros). Día 30 → 2475 kcal (115,1 %), proteína 59,8 g (62,9 %).

### Compromisos y trade-offs

- La comida externa solo aporta kcal: proteína, hidratos, grasas y micros quedan a 0 ese día y la cobertura mensual de proteína/micros baja un poco (con un solo día libre, proteína 111,9 % → 110,2 %; con tres, 99,4 %). Es deliberado: inventar macros de un menú de Burger King sería peor que decir que no se estiman. La UI lo dice en Inicio, Calendario y el manual.
- El coste de la compra no baja necesariamente al quitar una comida: con la cena Burger King en Pasivo sube de 206,03 € a 211,28 € porque los días reequilibrados eligen otras recetas (ruido de selección, no de precios); con tres días libres baja a 190,64 €. En todos los casos queda dentro de 250 €.
- Sin días libres las medias se mueven un poco respecto a [0023] (Pasivo 2153 → 2150,7; coste 204,18 → 206,03 €; vegano-Pasivo vuelve a 30/30 días dentro de ±5 %): la generación secuencial con autocorrección aprieta un poco más el objetivo. No es una regresión.
- El día libre solo es comida o cena: el desayuno es ligero (~184 kcal) y la merienda no es una comida de restaurante habitual; si David lo pide, se puede ampliar.
- Sin dependencias nuevas, sin costes. `npm test` 72/72 en verde, `npm run build` OK. Pendiente: comprobar visualmente en navegador (escritorio 1920 px y móvil ~886 px) tras la subida, que la hace el agente principal con la aprobación de David.

## [0023] 2026-12-08 - fix: títulos duplicados, pastilla «Airfryer» en Inicio y Calendario, y «·» colgando en metadatos

### Contexto previo

La comprobación visual en escritorio (1920 px) tras la [0022] confirmó el cambio (hero «Todas se cocinan en airfryer», pastilla «Airfryer» en Recetas, desayuno de 162 kcal y día en 2158/2150 kcal, 100 %) pero dejó 3 defectos: título duplicado «Tostada en airfryer con huevo y queso» en dos recetas de merienda distintas (702 y 742 kcal), falta la pastilla «Airfryer» en las tarjetas de Inicio y Calendario, y un «·» colgando al final de la línea de metadatos al saltar de línea. Además, en la primera visita a Recetas el navegador leyó «90 recetas disponibles» y en las siguientes repetidamente 68 (la cifra correcta). Base: main HEAD `2bfc3370` ([0022]). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Cambios realizados

- `src/data/catalog.ts`: la auditoría de los 68 títulos encontró 4 duplicados exactos, no solo el de la tostada. Se renombra una receta de cada par, con los mismos IDs: `snack-yogur-fruta` → «Tostada en airfryer con huevo, queso y patata» (lleva patata, 130 g, y menos queso, 60 g, que `snack-galletas-leche`); `snack-fruta-chocolate` → «Manzana asada en airfryer con cacao y almendras» (lleva cacao, 10 g, y menos almendras, 20 g en vez de 30 g; el ID ya apuntaba a chocolate); `snack-barrita` → «Plátano asado en airfryer con cacao y chía» (lleva chía, 15 g, vegana y sin gluten como el resto; la avena no vale: tiene gluten y no es vegana, rompería las etiquetas); `snack-yogurt` → «Garbanzos crujientes en airfryer para picar» (ración pequeña de media mañana, 150 g, frente a los 360 g de `snack-barrita-leche`). Solo cambia una kcal relevante: la merienda `snack-fruta-chocolate` baja ~35 kcal (almendras −10 g, cacao +10 g); `snack-barrita` es media mañana, que no entra en el plan generado.
- `src/pages/HomePage.tsx` y `src/pages/CalendarPage.tsx`: pastilla «Airfryer» en las tarjetas de comida. Causa: ambas construyen los badges a mano (Inicio desde booleanos derivados — vegetariano, sin gluten — y Calendario solo con el badge del tipo de comida) y nunca renderizan `recipe.tags`, donde vive «airfryer»; Recetas sí lo muestra porque renderiza los tags con `visibleTags`. Se añade una sola vez, si la receta lleva el tag (las 68 lo llevan); en Calendario los badges van en un `<p>` para que queden en línea, como en Inicio.
- `src/styles.css` + las 3 páginas: el «·» colgando se corrige en su causa. En Recetas el separador era un span suelto dentro de un flex con wrap (`.recipe-card__meta`), así que podía partir la línea justo después de él; en Inicio y Calendario era texto corrido con « · » (el salto podía caer tras cualquier «·»). Ahora cada dato va en su propio `.meta-item` (`white-space: nowrap`) con el «·» por delante salvo el primero: la línea solo parte ENTRE datos, nunca tras un separador. Sin `overflow-x: hidden`. Afecta a la meta de las tarjetas de Recetas, Inicio y Calendario, al resumen del día de Calendario y a la lista de ingredientes de Inicio (mismo patrón con `join(" · ")`); no se tocan los heroes, las listas de «Cambiar receta» ni Compras.
- `test/generator.test.ts`: 2 tests nuevos (63 en total): ningún título se repite (ni exacto ni sin tildes/mayúsculas) y las 4 recetas renombradas tienen el título que refleja sus ingredientes.
- Docs: `README.md` (punto [0023]), `CHANGELOG.md` (esta entrada) y `docs/registro-continuidad.md` (esta entrada, con la investigación del conteo 90/68).

### Medias medidas (input por defecto: 1 persona, 30 días, 250 €)

| Modo | Objetivo | Media | Días ±5 % | Boosters/día | Coste compra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pasivo | 2150 | 2153 (100,1 %) | 30/30 | 168 kcal | 204,18 € (dentro) |
| Poco activo | 2380 | 2379 (100,0 %) | 30/30 | 166 kcal | 211,02 € (dentro) |
| Activo | 2690 | 2687 (99,9 %) | 30/30 | 150 kcal | 219,02 € (dentro) |
| Muy activo | 3070 | 3052 (99,4 %) | 30/30 | 164 kcal | 235,17 € (ajustado) |

Vegano: Pasivo 100,4 % (29/30 días dentro de ±5 %, 30/30 dentro de ±15 %), Poco activo 100,2 %, Activo 100,5 %. Vegetariano: Pasivo 100,6 %, Activo 99,9 %. Sin gluten: Pasivo 100,4 %, Activo 99,9 %, Muy activo 94,5 %.

### Compromisos y trade-offs

- Vegano-Pasivo pasa de 30/30 a 29/30 días dentro de ±5 % (un día en 2290,8 kcal, +6,5 %; dentro de ±15 %): efecto lateral del cambio de `snack-fruta-chocolate` (−35 kcal) en la elección conjunta del generador. La media mejora (101,0 % → 100,4 %) y los tests siguen en verde (el test vegano solo exige la media dentro de ±5 %).
- Calcio de Pasivo 75,6 % → 74,0 % (almendras 30 → 20 g en `snack-fruta-chocolate`); vitamina E de Pasivo 77,0 % → 73,8 %. El resto de coberturas apenas cambia (zinc 85,4 %, D 38,2 %).
- Coste de Pasivo 212,13 → 204,18 € y de Poco activo 215,52 → 211,02 €: reoptimización del generador tras el cambio de merienda, no un cambio de precios.
- Conteo «90 recetas» de la primera visita: sin causa en el código. Ambos contadores de Recetas (`recipes.length` en el hero y `filteredRecipes.length` en la lista) leen el mismo array del catálogo, que tiene 68 recetas y ningún otro origen: el service worker es network-first en navegaciones y los JS llevan hash nuevo por despliegue, así que solo puede servir bundles ya servidos antes, y en el historial del repo el catálogo ha tenido 50 o 68 recetas, nunca 90. No se inventa ningún arreglo; si vuelve a aparecer, hay que capturar el hash del bundle servido en ese momento.
- Sin dependencias nuevas, sin costes. `npm test` 63/63 en verde, `npm run build` OK.

## [0022] 2026-12-08 - feat: todas las recetas en airfryer y desayunos ligeros (catálogo reescrito, boosters a la comida, topes de kcal subidos)

### Contexto previo

David pidió que todas las recetas de Alimentación sean para airfryer y bajar los desayunos, porque apenas toma nada en el desayuno. Eligió la opción literal (todas en airfryer aunque se pierdan sopas, pastas y ensaladas) frente a la propuesta de Zeta (desayuno ligero ~150-170 kcal y airfryer solo donde tenga sentido). Base: main HEAD `1e92c0a9` ([0021]). El trabajo se preparó en local sin subir nada, a la espera de su aprobación de subida.

### Cambios realizados

- `src/data/catalog.ts`: las 68 recetas reescritas a airfryer con los mismos IDs (no se rompen los overrides del calendario): título, ingredientes, pasos (4 por receta: precalentar a 180-200 °C, preparar en una sola capa, cocinar con temperatura y minutos removiendo a mitad, servir) y resumen. El helper `recipe()` añade el tag `"airfryer"` automáticamente. Fuera sopas, pastas, arroces cocidos, ensaladas crudas y yogures/batidos sin cocinar; los sustitutos usan alimentos ya en el catálogo (pollo, tofu, huevo, patata, boniato, brócoli, zanahoria, garbanzos, pan). Los 14 desayunos pasan de ~500 kcal a 153-233 kcal (media 184 kcal, ninguno por encima de 250). Media mañana y merienda también en airfryer (garbanzos crujientes, fruta asada, tostada). Raciones de comida/cena/merienda subidas con kcal baratas (patata, boniato, garbanzos, lentejas, pan, harina) y recorte de proteína cara si el coste por ración supera 3,40 €: medias por franja 184/866/618/887 kcal (suma 2555), techos por franja 233/1353/833/1313 kcal/día. Recetas permitidas por franja y dieta: vegano 7/9/5/5, vegetariano 14/14/12/8, sin gluten 10/18/6/8.
- `src/lib/generator.ts`: `mealWeights` 25/30/20/25 → 7/34/24/35 (medias reales del catálogo nuevo); los boosters se mueven del desayuno a la comida (reserva de kcal y destino de `applyBoosterPlan`, comentarios incluidos); tope de energía por booster 50 → 90 kcal/día y tope total 100 → 170 kcal/día (con 50 el calcio quedaba fuera: leche 200 g = 84 kcal no cabía tras vitamina C + D + E, ~84 kcal/día); penalización por repetir recetas 100 → 50 kcal (con 100, Muy activo se quedaba en 93,7 %); peso del coste 70 → 100 (con 70, Muy activo se iba a 250,72 €); eliminada la sustitución sin gluten de la pasta (`whole_pasta` → `gluten_free_pasta`) en `scaleRecipeIngredients`, `CalendarPage` y `HomePage`: ninguna receta usa pasta y `gluten_free_pasta` no existe en el catálogo; `wasteTips` sin arroz/lentejas.
- `src/pages/RecipesPage.tsx`: etiqueta visible «Airfryer» en cada tarjeta y en el detalle (mapa `tagLabels`), hero «Todas se cocinan en airfryer» y meta description con airfryer. Sin filtro/chip «Airfryer»: filtraría siempre las 68 recetas; la búsqueda sí encuentra «airfryer».
- `test/generator.test.ts`: 7 tests nuevos (61 en total): tag airfryer en las 68, todos los pasos mencionan la airfryer con temperatura, ningún paso con sartén/horno/hervir/cocer/sopa, ningún desayuno por encima de 250 kcal (media 150-210), al menos 4 recetas permitidas por franja y dieta, boosters en la comida (desayuno sin extras, comida con ~168 kcal/día) y plan en los 4 modos dentro de ±5 % de media. Adaptados: escalado por personas (cena en vez de comida, que ahora lleva boosters), ordenación por modo (densidad mayor `lunch-quinoa-ensalada` 13,64), tope de boosters 170, variedad ≥ 6 (antes 8: el catálogo bimodal por franja hace que Pasivo rote 6 cenas y 7 meriendas), vegano llega a Activo (techo 3057, Muy activo 94,7 %) y sin gluten Poco activo 100,0 %.
- Docs: `README.md` (punto [0022]), `docs/tecnica.md` (pasos 3 y 6: airfryer, desayunos ligeros, boosters en la comida, topes 90/170), `docs/manual-usuario.md` (airfryer y desayuno ligero) y `docs/registro-continuidad.md` (esta entrada).

### Medias medidas (input por defecto: 1 persona, 30 días, 250 €)

| Modo | Objetivo | Media | Días ±5 % | Boosters/día | Coste compra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pasivo | 2150 | 2151 (100,0 %) | 30/30 | 168 kcal | 212,13 € (dentro) |
| Poco activo | 2380 | 2377 (99,9 %) | 30/30 | 161 kcal | 215,52 € (dentro) |
| Activo | 2690 | 2687 (99,9 %) | 30/30 | 150 kcal | 219,02 € (dentro) |
| Muy activo | 3070 | 3052 (99,4 %) | 30/30 | 164 kcal | 235,17 € (ajustado) |

Vegano: Pasivo 101,0 %, Poco activo 99,9 %, Activo 100,5 % (30/30 días dentro de ±5 %), Muy activo 94,7 % (techo 3057 kcal/día). Vegetariano: Pasivo 100,4 %, Activo 99,8 %. Sin gluten: Pasivo 100,0 %, Poco activo 100,0 %, Activo 99,9 %, Muy activo 94,5 % (techo 3153 kcal/día, pool de merienda de 6 recetas).

### Compromisos y trade-offs

- Calcio: Pasivo 99 % → 76 % (Activo 90 %, Muy activo 97 %); vegetariano-Pasivo 42 %. Causa: desaparecen la leche y el yogur de los desayunos, que eran el motor del calcio; la leche en recetas de huevo y el booster de calcio (leche 200 g/día) solo lo compensan en parte. Vitamina D 37-52 % (Pasivo 37 %, antes 41 %), vitamina E 70-77 % (antes 56-64 %, mejora por el booster de almendras), zinc 85-121 % (antes 58-85 %, mejora por los garbanzos/lentejas). B12 vegana 25 % (estructural: sin levadura nutricional, el booster de bebida de soja solo aporta el 25 % del objetivo por el tope); B12 vegetariana-Pasivo 77 %.
- Variedad por franja en Pasivo: 6 cenas y 7 meriendas distintas (antes 8-13); Muy activo 9-11. El test de variedad baja de ≥ 8 a ≥ 6 con el motivo documentado.
- Sin dependencias nuevas, sin costes. `npm test` 61/61 en verde, `npm run build` OK.

## [0021] 2026-12-08 18:49:00 +01:00 - fix: el plan generado se acerca al objetivo de kcal en los 4 modos (selección por presupuesto, tope de kcal en boosters, macros coherentes)

### Contexto previo

Tras [0020] la verificación visual mostró que el plan generado en Pasivo daba de media ~2800–2976 kcal/día frente al objetivo de 2150 (anillo 2808/2150, 131 %), mientras que en Activo el ajuste era mucho más cercano (2742/2690, 102 %). David aprobó ajustar el generador para que el plan quede cerca del objetivo en todos los modos. La investigación [0021] midió la causa raíz con el generador real: el generador no tenía ningún presupuesto de kcal — elegía las recetas por round-robin determinista (`selectRecipeForDay`) sobre el catálogo filtrado y luego los boosters añadían ~370 kcal/día extra sin contabilizar energía. La kcal diaria resultante (~2600 base + ~370 boosters ≈ 2800–2980) era prácticamente independiente del objetivo; solo cambiaba el denominador al cambiar de modo. Además los macros sumaban un 5,7 % menos que la kcal declarada (2028 en vez de 2150 en Pasivo) y `mealWeights` (25/35/10/30) solo se usaba para escribir una nota, nunca para elegir.

### Cambios realizados

- `src/lib/generator.ts`: `mealWeights` pasa a 25/30/20/25 (pesos realistas derivados del catálogo; con el peso viejo la merienda tenía 215 kcal de presupuesto en Pasivo y 0 de 12 meriendas permitidas están por debajo). `selectRecipeForDay` (round-robin) se elimina; `buildDayPlan` elige ahora las 4 recetas del día de forma conjunta: evalúa todas las combinaciones (una receta permitida por franja, ~20.000 por día) y elige la de menor puntuación — |total del día − objetivo| + 0,5 × Σ|kcal de la franja − presupuesto de la franja| + 100 × Σ usos previos de cada receta en su franja (con tope en 3 usos solo en franjas con menos de 8 recetas permitidas) + 70 × Σ coste por ración — con desempate por coste entre las casi-mejores (ventana 15 kcal). Todo determinista, sin azar. La elección conjunta es una desviación respecto a la propuesta de la investigación (glotona por franja contra el presupuesto acumulado): al implementarla, la última franja (cena) no podía compensar lo elegido antes — un día de Pasivo salía a 2576 kcal (+19,8 %) por una cena forzada de 941 kcal y la variedad de cena se quedaba en 7 (la banda ±20 % solo contiene 2 cenas en Pasivo).
- `src/lib/generator.ts` (boosters): `applyBoosters` se divide en `planBoosters` (decide la lista de boosters y dosis sin tocar los días) y `applyBoosterPlan` (aplica una lista fija). `calculateBoosterGramsPerPerson` añade el tope de energía: la dosis no puede aportar más de 50 kcal/día por persona (el de zinc, 165 g de garbanzos, costaba 271 kcal/día); si la dosis supera el tope se prueba el siguiente candidato y si ninguno cabe el nutriente queda sin refuerzo. `planBoosters` añade además un tope total de 100 kcal/día por persona entre todos los boosters (con solo el tope por booster, leche 48,3 + cacao 45,6 + champiñones 7,7 sumaban 101,6 en Poco activo). El tope del 25 % del nutriente reforzado se mantiene; se añade el tope de kcal, no se sustituye.
- `src/lib/generator.ts` (`generateMonthlyPlan`): generación en tres fases — días sin reserva y boosters planificados sobre sus totales; días regenerados descontando del presupuesto de desayuno la kcal real de esos boosters y segunda planificación sobre los nuevos totales (los desayunos más ligeros pueden dejar algún nutriente por debajo del 90 %; sin la segunda planificación el calcio de Pasivo quedaba sin refuerzo por usar totales obsoletos); días definitivos con la reserva de la segunda lista y esos boosters aplicados. Las kcal por ración se calculan una sola vez por generación (`kcalByRecipeId`).
- `src/lib/nutrition.ts`: `defaultDailyTarget()` y `lifestyleEnergyMacros` suben los hidratos para que los macros sumen (4/4/9) la kcal del objetivo: Pasivo 95/280/72 = 2148 (−2 kcal), Poco activo 105/310/80 = 2380 exacto, Activo 119/351/90 = 2690 exacto, Muy activo 136/400/103 = 3071 (+1 kcal). Las kcal declaradas (2150/2380/2690/3070) no cambian.
- `test/generator.test.ts`: 24 tests nuevos (54 en total, 30 existentes en verde sin adaptar salvo los gramos de hidratos esperados por modo): media diaria dentro de ±5 %, cada día dentro de ±15 %, boosters ≤ 100 kcal/día, variedad ≥ 8 recetas distintas por franja y compra dentro de 250 €, por modo; macros que suman el objetivo (±2 kcal); vegano Pasivo ±5 % y Poco activo ±10 %, techo vegano (máx. 2305 kcal/día, inalcanzable 2690/3070) con Activo y Muy activo generando el mismo plan; sin gluten ±5 % hasta Activo y ±10 % en Muy activo.

### Medias medidas (input por defecto: 1 persona, 30 días, 250 €)

| Modo | Objetivo | Media antes | Media después | Días ±15 % | Boosters/día | Coste compra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pasivo | 2150 | 2976 (138 %) | 2152 (100,1 %) | 30/30 | 52 kcal | 201,66 € (dentro) |
| Poco activo | 2380 | 2980 (125 %) | 2378 (99,9 %) | 30/30 | 56 kcal | 210,14 € (dentro) |
| Activo | 2690 | 2786 (104 %) | 2683 (99,7 %) | 30/30 | 56 kcal | 222,48 € (dentro) |
| Muy activo | 3070 | 2786 (91 %) | 3052 (99,4 %) | 30/30 | 100 kcal | 245,52 € (ajustado) |

Todos los días quedan además dentro de ±5 % del objetivo en los 4 modos (rango Pasivo 2122–2190 kcal, frente a 2104–4146 antes). Variedad por franja: 8–13 recetas distintas (antes 10–13 con round-robin). Las preferencias culinarias no cambian las cifras: con `["mediterranea", "rapido"]` (UI) y con `[]` (tests) los resultados son idénticos.

### Tabla de objetivos diarios por modo (por persona y día)

| Modo | kcal | Proteína | Hidratos | Grasa | Fibra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pasivo / Sedentario | 2150 | 95 g | 280 g | 72 g | 30 g |
| Poco activo | 2380 | 105 g | 310 g | 80 g | 30 g |
| Activo | 2690 | 119 g | 351 g | 90 g | 30 g |
| Muy activo | 3070 | 136 g | 400 g | 103 g | 30 g |

### Razones del cambio

- El objetivo de kcal es lo que ve el usuario (anillo, hero, calendario): un plan que genera 2976 kcal con objetivo 2150 hace que el anillo marque 138 % todos los días y desacredita la app.
- La selección por presupuesto no toca raciones (seguirían rompiendo precios/cantidades) ni el catálogo: el catálogo ya permite clavar el objetivo eligiendo bien (existen combinaciones exactas al kcal en los 4 modos).
- El tope de kcal en boosters recorta el sumando más fácil y más distorsionador (+370 kcal/día, casi todo garbanzos para zinc) sin tocar el tope del 25 % por nutriente.

### Problemas resueltos

- El plan generado superaba el objetivo en Pasivo (+38 %) y quedaba por debajo en Muy activo (−9 %), con el mismo plan en Activo y Muy activo.
- Los macros sumaban un 5,7 % menos que la kcal declarada en los 4 modos.

### Decisiones tecnicas tomadas

- Elección conjunta del día en vez de glotona por franja (desviación documentada arriba): la glotona cumplía la media pero dejaba días fuera de ±15 % por la cena y variedad 7 en cena.
- Tope de 50 kcal por booster y 100 kcal en total entre todos: el total se garantiza por construcción, no por suerte (las dosis de los boosters saltan de forma discreta y sin el tope total el máximo por modo oscilaba entre 90 y 102 según la selección).
- Segunda planificación de boosters (tres fases en total) para no decidir con totales obsoletos: el calcio de Pasivo pasaba del 86,5 % sin booster al 99,1 % con él.
- Penalización por uso topada en 3 usos solo en franjas con menos de 8 recetas permitidas: ahí cada receta se usa 4+ veces en 30 días y sin tope la penalización pesaba más que la distancia al objetivo (vegano Pasivo pasaba del 89,6 % al 97,2 % con el tope). Con 8+ recetas no se topa, para que la rotación no se agote a mitad de mes.
- Coste (70 kcal por euro de coste por ración) como término de la puntuación, no como filtro: sin él Muy activo se iba a ~254 €/mes por el redondeo a packs; con él queda en 245,52 €. El coste mensual real se calcula por packs (`toShoppingList`), así que el coste por ración es una aproximación.
- No se toca `src/styles.css`, ni `PlannerProvider.tsx`, ni los filtros de dieta/alergias, ni `isRecipePlanCompliant`, ni el catálogo, ni las claves de localStorage, ni la lógica de overrides (`applyOverridesToDays` y su copia inline en `CalendarPage.tsx` siguen intactas; los overrides guardan ids por hueco, así que sobreviven al cambio de selección base). El sesgo por modo de [0020] se conserva como desempate final (orden de las listas). La generación tarda ~0,3 s por plan (tres fases × ~20.000 combinaciones por día); los tests pasan de ~1 s a ~25 s.

### Consecuencias conocidas (compromiso elegido)

- Coberturas finales de micronutrientes (modos por defecto): vitamina D 41–58 %, vitamina E 56–64 %, calcio 98–101 %, zinc 58–85 %, magnesio 85–98 %. Antes: D 52–55 %, E 75–78 %, calcio 98–108 %, zinc 100 %, magnesio 106–108 %. Zinc y vitamina E quedan sin booster en los 4 modos (sus candidatos eficaces cuestan 58–271 kcal/día a la dosis del 25 %); el magnesio solo se refuerza con cacao en Muy activo. Es el compromiso elegido conscientemente: mejor un micronutriente algo bajo que +271 kcal/día, con el precedente de la vitamina D/B12 vegana.
- Vegano: Pasivo 97,2 % y Poco activo 93,2 % (dentro de ±5 % y ±10 %); Activo (82,4 %) y Muy activo (72,2 %) son inalcanzables por techo del catálogo: la receta vegana más energética por franja suma 529+725+469+582 = 2305 kcal/día como máximo, por debajo de 2690 y 3070. Activo y Muy activo generan el mismo plan vegano. Sin gluten: Pasivo 99,7 %, Poco activo 98,7 %, Activo 96,6 % y Muy activo 92,1 % (techo ~2949 kcal/día). Vegetariano: 98,7–100,3 % en los 4 modos.
- En Muy activo sin gluten la variedad de desayuno y cena cae a 2 recetas distintas: para acercarse a 3070 con ese subconjunto hay que repetir las más energéticas casi cada día. Es consecuencia del techo, no del algoritmo.

### Estado del proyecto

- Ajuste [0021] preparado en local (`workspace/alimentacion-0021/stage/`); pendiente de subida a `main`, despliegue en Vercel e inspección visual en navegador. Validación local en copia de trabajo: `npm test` 54/54 en verde (30 existentes + 24 nuevos), `tsc -b` sin errores y `vite build` en verde. La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) sigue fuera, como posible siguiente paso.
- Corrección en el registro: la entrada [0020] de `docs/registro-continuidad.md` decía "pendientes de subida" aunque [0020] ya está subida y en vivo (HEAD `17cbc13a`); la línea queda corregida en esta entrada.

## [0020] 2026-12-08 18:10:00 +01:00 - feat: modos de vida (Pasivo / Poco activo / Activo / Muy activo) con objetivo diario y sesgo de recetas

### Contexto previo

Desde 2026-12-08 David está en modo de vida pasivo: sin ejercitarse, trabajando desde casa lunes, martes y miércoles, y en oficina jueves y viernes. Pidió añadir modos de vida a Alimentación para que el plan generado cambie según el modo elegido. Hasta ahora el objetivo diario era una constante fija (`defaultDailyTarget()` en `src/lib/nutrition.ts:60-76`: 2150 kcal, 95 g proteína, 250 g hidratos, 72 g grasa, 30 g fibra por persona y día), sin BMR/TDEE ni factor de actividad, y la selección de recetas era una rotación cíclica determinista ordenada solo por el bonus de preferencia culinaria. La distinción teletrabajo/oficina por día (almuerzos de tupper jueves/viernes) quedó fuera de este lote como posible siguiente paso.

### Cambios realizados

- `src/types.ts`: nuevo tipo `LifestyleMode = "pasivo" | "poco_activo" | "activo" | "muy_activo"`, mapa `LIFESTYLE_MODES` con etiqueta y descripción corta por modo, y campo `lifestyle: LifestyleMode` nuevo en `GeneratorInput`.
- `src/lib/nutrition.ts`: tabla de objetivos diarios por modo y función nueva `lifestyleDailyTarget(mode)`, que parte de `defaultDailyTarget()` y sustituye solo energía y macros. Pasivo devuelve exactamente `defaultDailyTarget()` (2150 kcal, 95 g, 250 g, 72 g); fibra (30 g) y micronutrientes son iguales en todos los modos, sin escalar.
- `src/lib/generator.ts`: `generateMonthlyPlan` usa `lifestyleDailyTarget(input.lifestyle ?? "pasivo")` en vez de `defaultDailyTarget()` directamente (el `?? "pasivo"` es compatibilidad para inputs antiguos sin el campo: generan el plan por defecto). Nuevo helper exportado `sortRecipesByLifestyle(recipes, mode, preferences = [])`, aplicado en `getAllowedRecipesByMeal` sin tocar los filtros de dieta/alergias ni `isRecipePlanCompliant`: pasivo sin sesgo (mismo orden actual), poco_activo por kcal/ración descendente, activo y muy_activo por densidad proteica (g proteína / 100 kcal) descendente, con desempate por kcal/ración descendente y bonus de preferencia como desempate final. Las métricas (kcal/ración y densidad) se calculan con `ingredientsToNutrients` una sola vez por receta dentro de cada llamada (Map por id); la ordenación se hace una vez por generación, nunca por día.
- `src/app/PlannerProvider.tsx`: `initialInput` añade `lifestyle: "pasivo"`. Nada más (`preferenceOptions` no cambia).
- `src/pages/HomePage.tsx`: 5.º grupo del formulario con `<label htmlFor="form-lifestyle">Modo de vida</label>` y `<select id="form-lifestyle">` con las 4 opciones (etiquetas de `LIFESTYLE_MODES`, descripción en `title`); `lifestyle` añadido a la comparación de `hasUnappliedChanges`; texto del botón que abre el formulario pasa a "Cambiar personas, días, presupuesto, alergias o modo de vida"; el hero muestra el modo activo junto a días/personas/presupuesto ("· Pasivo / Sedentario"). Reutiliza las clases CSS existentes; `src/styles.css` no se toca.
- `src/pages/CalendarPage.tsx`: el hero muestra el modo activo (días · semanas · etiqueta del modo). Cambio de una línea; la sección de impresión no se toca.
- `test/generator.test.ts`: `defaultInput` con `lifestyle: "pasivo"`; 15 tests nuevos (30 en total, 15 existentes en verde sin adaptar): objetivo diario exacto por modo (4 modos), input sin campo `lifestyle` (plan por defecto, 2150 kcal), cambio pasivo → muy_activo (`dailyTarget` y `monthlyTarget`), plan completo por modo, y 7 tests del helper de ordenación (pasivo conserva el orden y no muta, activo/muy_activo por densidad con recetas reales y par construido, poco_activo por kcal, desempate final por bonus de preferencia).
- `README.md`, `docs/manual-usuario.md` y `docs/registro-continuidad.md`: se registra esta entrada [0020] siguiendo la regla de continuidad del repositorio.

### Tabla de objetivos diarios por modo (por persona y día)

| Modo | kcal | Proteína | Hidratos | Grasa | Fibra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pasivo / Sedentario | 2150 | 95 g | 250 g | 72 g | 30 g |
| Poco activo | 2380 | 105 g | 278 g | 80 g | 30 g |
| Activo | 2690 | 119 g | 313 g | 90 g | 30 g |
| Muy activo | 3070 | 136 g | 357 g | 103 g | 30 g |

### Razones del cambio

- El plan de una persona pasiva y el de una persona que entrena casi a diario no deberían tener el mismo objetivo de 2150 kcal: el modo ajusta el objetivo diario (y con él el mensual, la cobertura y el anillo de kcal del día) sin tocar dieta, alergias, presupuesto ni personas.
- El sesgo de recetas hace que el cambio de modo se note también en el menú, no solo en las cifras: con más actividad, las recetas con más proteína por kcal suben en la rotación; con poca actividad, suben las más energéticas. En pasivo el menú no cambia en absoluto.
- Pasivo es el modo por defecto y reproduce exactamente el comportamiento anterior, así que los planes ya generados y los 15 tests existentes no cambian.

### Problemas resueltos

- El generador ignoraba el nivel de actividad: todo el mundo recibía el mismo objetivo de 2150 kcal y la misma rotación de recetas.

### Decisiones tecnicas tomadas

- Tabla fija de objetivos por modo, no BMR/TDEE con peso/edad/sexo: la app no pide esos datos y el encargo definía los 4 valores exactos. La fibra y los micronutrientes no escalan con el modo.
- No se corrige la inconsistencia preexistente de los macros (95 g proteína + 250 g hidratos + 72 g grasa = 2028 kcal, no 2150): los macros son gramos fijos independientes, y el encargo lo excluía expresamente.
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

## [0019] 2026-12-08 17:38:00 +01:00 - fix: badge de Inicio con texto corto «En presupuesto» / «Sobre presupuesto» (unificación con Compras)

### Contexto previo

Tras el [0018] el badge «Por persona» de Compras ya usa el texto corto «En presupuesto» / «Sobre presupuesto», y la comprobación visual móvil tras el [0018] confirmó la píldora en una sola línea con la tarjeta «Por persona» a la misma altura. Quedó pendiente, como decisión aparte documentada en [0018], unificar el texto corto también en el badge de Inicio: el mapa `budgetStatusLabel` de `src/app/PlannerProvider.tsx` seguía con «Dentro del presupuesto» / «Por encima del presupuesto» (alimenta el badge de Inicio en `HomePage.tsx:272`) y su documentación en `docs/manual-usuario.md` (líneas 34 y 38) listaba los mismos dos valores largos. David aprobó ahora la unificación. El cambio es solo de texto en `PlannerProvider.tsx` y en el manual, sin tocar CSS.

### Cambios realizados

- `src/app/PlannerProvider.tsx` (líneas 22 y 24, dos líneas): el mapa `budgetStatusLabel` pasa de «Dentro del presupuesto» / «Por encima del presupuesto» a «En presupuesto» / «Sobre presupuesto». La entrada `ajustado` («Muy ajustado», línea 23) no cambia: ya es texto corto y no forma parte de los dos textos unificados. Ningún otro texto, dato, lógica, clase ni archivo de código cambia; `src/styles.css` no se toca.
- `docs/manual-usuario.md` (líneas 34 y 38): los dos valores listados en «Interpretación del informe» pasan a «En presupuesto» / «Sobre presupuesto»; «Muy ajustado» se deja intacto, como en el código.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0019] siguiendo la regla de continuidad del repositorio.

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

## [0018] 2026-12-08 17:28:05 +01:00 - fix: badge de Compras con texto corto «En presupuesto» / «Sobre presupuesto»

### Contexto previo

Tras el [0017] la comprobación visual móvil confirmó los 3 puntos (pastilla de categoría corta en el detalle del día del Calendario, estadísticas del Calendario en 2+1 y tarjeta «Por persona» a la misma altura con «Dentro del presupuesto» en una línea; sin desbordamiento ni cortes en las 4 rutas). Quedó un matiz medido: «Por encima del presupuesto» (26 caracteres, 156 px) no cabe en una línea a 360 px y se sale ~9 px del borde de la tarjeta; en [0017] se decidió no acortar el texto porque era un cambio visible fuera de aquel encargo, y quedó documentado como opción si David lo quería (junto con ensanchar la tarjeta). David aprobó ahora acortar el texto del badge de Compras. El cambio es solo de texto en `src/pages/ShoppingPage.tsx`, sin tocar CSS.

### Cambios realizados

- `src/pages/ShoppingPage.tsx` (línea 117, única línea, diff verificado): el badge de la tarjeta «Por persona» pasa de «Dentro del presupuesto» / «Por encima del presupuesto» a «En presupuesto» / «Sobre presupuesto». Ningún otro texto, dato, lógica, clase ni archivo de código cambia; `src/styles.css` no se toca.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0018] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Con el `nowrap` de [0017] el badge ya no se parte en dos líneas, pero el texto largo «Por encima del presupuesto» se salía ~9 px de la tarjeta a 360 px; el texto corto lo resuelve en su causa sin tocar el CSS ni el tamaño de letra.
- «En presupuesto» (15 caracteres) y «Sobre presupuesto» (17 caracteres) dicen lo mismo que los textos anteriores: estimado a partir de las medidas de [0017] (22 caracteres ≈ 133–134 px a 0,65rem Inter Bold), ambos caben con holgura en el interior de tarjeta de 134 px a 360 px.

### Problemas resueltos

- Badge «Por encima del presupuesto» de Compras saliéndose ~9 px del borde de la tarjeta «Por persona» a 360 px (matiz que [0017] dejó documentado).

### Decisiones tecnicas tomadas

- Solo se cambia el texto del badge de Compras (`ShoppingPage.tsx:117`). El mapa `budgetStatusLabel` de `src/app/PlannerProvider.tsx` («Dentro del presupuesto» / «Por encima del presupuesto», que alimenta el badge de Inicio en `HomePage.tsx:272`) y su documentación en `docs/manual-usuario.md` (líneas 34 y 38) se dejan intactos a propósito: son otro badge, en otra página, fuera de este encargo; si David quiere unificar los textos, es una decisión aparte (cambiaría también el badge de Inicio).
- Las menciones históricas de los textos largos en las entradas [0016] y [0017] de `CHANGELOG.md`, `README.md` y `docs/registro-continuidad.md` no se reescriben: son registro de lo que se hizo entonces.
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

## [0017] 2026-12-08 16:35:00 +01:00 - fix: restos de Calendario en móvil: pastilla de categoría corta, estadísticas compactas 2+1 y badge de Compras en una línea

### Contexto previo

Tras el [0016] la comprobación visual en móvil confirmó los 6 puntos (píldora de categoría corta en Recetas, «Sin gluten» sin guion bajo y sin «vegetariano vegano», barra de chips fina, estadísticas de Compras en 2×2 y capitalización correcta; sin desbordamiento ni texto cortado en las 4 rutas). Quedaron fuera de su alcance 3 restos, todos en móvil: en Calendario las tarjetas de detalle del día aún muestran la categoría estirada a todo el ancho y sus tres estadísticas siguen apiladas a todo ancho; y en Compras la tarjeta «Por persona» queda algo más alta porque su píldora «Dentro del presupuesto» se parte en dos líneas. David aprobó arreglar Calendario también. El trabajo se organizó en 2 lotes paralelos sin solapamiento (Calendario; Compras), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- `src/pages/CalendarPage.tsx` (lote A): clase `stat-grid--calendar` añadida al resumen de la semana (única línea, diff verificado). Ningún texto, dato ni clase más cambia.
- `src/styles.css` (lote A, fragmento [0017] nuevo al final): pastilla de categoría del Calendario de ancho ajustado — misma causa que en [0016]: `.meal-card__body` es `display: grid` y sus hijos estiran por defecto, y la regla de [0016] solo cubría `.recipe-card__body > .badge` y `.stat-card > .badge`; regla `.meal-card__body > .badge { justify-self: start; width: auto; }`. Sin tocar el JSX. Efecto colateral coherente: Inicio (HomePage) también usa `.meal-card__body > .badge` para la etiqueta de comida y las de dieta, así que sus pastillas también quedan cortas.
- `src/styles.css` (lote A): estadísticas del Calendario en rejilla compacta 2+1 en ≤640 px — medidas con los avances reales de Inter: «Semana 1» mide 92,7 px a 1,35rem y en 3 columnas solo hay 66,7 / 80,0 / 90,0 px de interior a 320/360/390 px, así que 3 columnas queda descartado (el valor se partiría en dos líneas); elegido 2+1: kcal y proteína lado a lado y la tercera tarjeta («Semana 1») a ancho completo (`grid-column: 1 / -1`), valor a 1,35rem como en Compras. A 320 px ningún valor se recorta ni se solapa; la única concesión es que la etiqueta «g proteína/día persona» (145,5 px) envuelve en dos líneas a 320/360 px (a 390 px ya cabe en una). Solo afecta al Calendario; en escritorio no cambia nada.
- `src/styles.css` (lote B): badge «Por persona» de Compras en una sola línea en ≤640 px — regla `.stat-grid--shopping .badge { white-space: nowrap; font-size: 0.65rem; padding: 3px 6px; }`. Sin tocar `ShoppingPage.tsx`. Medidas (Inter Bold 700 real): interior de tarjeta 114/134/149 px a 320/360/390 px; «Dentro del presupuesto» (22 caracteres) mide 133–134 px y cabe en una línea a 360 px (ajustado, ~0–1 px) y a 390 px (holgura 15 px). Matiz honesto: «Por encima del presupuesto» (26 caracteres, 156 px) no cabe cómodo a 360/390 px con ningún tamaño legible (su texto solo, 142 px, ya supera el interior de 134 px a 360 px incluso con padding cero): a 360 px se sale ~9 px del borde de la tarjeta hacia el margen de página, sin solapar la tarjeta vecina ni salir del viewport, y queda dentro del borde desde ~378 px. Guarda ≤346 px que devuelve `white-space: normal` para que a 320 px no aparezca scroll horizontal (la tarjeta vuelve a ser más alta solo en viewports muy estrechos). Sin ellipsis ni `overflow` oculto: el texto nunca se recorta. La altura de la fila queda igualada en todos los casos en que rige el nowrap.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0017] siguiendo la regla de continuidad del repositorio.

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
- La rejilla del Calendario es 2+1 y no 3 columnas: medida con los avances reales de Inter, «Semana 1» no cabe en 3 columnas a ninguna anchura de móvil (92,7 px frente a 66,7/80,0/90,0 px de interior), y a 1,7rem ni siquiera cabría en 2 columnas a 320 px (116,8 px frente a 116,0 px); a 1,35rem los tres valores caben en una línea en 320/360/390 px.
- El badge de Compras se fija con `nowrap` y 0,65rem (mínimo legible, no se baja más) en vez de acortar el texto: acortar «Dentro del presupuesto» / «Por encima del presupuesto» habría sido un cambio de texto visible, fuera del encargo; queda documentado como opción si David lo quiere perfecto a 320 px (junto con ensanchar la tarjeta). La guarda ≤346 px evita la regresión de scroll horizontal a 320 px.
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

## [0016] 2026-12-08 15:25:00 +01:00 - fix: etiquetas de Recetas legibles y sin duplicar, pastilla de categoría corta, stats de Compras compactas en móvil

### Contexto previo

Tras el [0015] el desbordamiento horizontal móvil está arreglado y la ortografía corregida, y la comprobación visual en móvil lo confirmó (Recetas y Compras encajan en el ancho, la página no se mueve lateralmente, el degradado de Calendario es claro con las kcal completas y «Media mañana», «económica» y «Plátano» ya se leen bien; el degradado de los chips de Recetas está presente pero es muy sutil). Quedaron solo detalles cosméticos menores en móvil: la etiqueta de categoría de cada tarjeta se estira a todo el ancho en vez de ser una pastilla corta, se ve «sin_gluten» con guion bajo, hay etiquetas contradictorias/duplicadas («vegetariano vegano», «Ensalada completa vegana vegetariano vegano»), una barra de scroll gris bajo los chips, las tres estadísticas de Compras ocupan cada una una fila completa y las etiquetas de dieta van en minúscula frente a otras capitalizadas. David aprobó arreglar las etiquetas ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (CSS + Compras; Recetas), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- `src/pages/RecipesPage.tsx` (lote B): mapa de etiqueta visible `tagLabels` + `tagLabel` — las claves internas nunca se muestran tal cual: `vegetariano → Vegetariano`, `vegano → Vegano`, `sin_gluten → Sin gluten`, `económica → Económica`, con fallback genérico para claves futuras (guiones bajos → espacios, primera letra en mayúscula). Se aplica en los dos sitios donde se pintan etiquetas: la tarjeta de la galería y el detalle de la receta. Auditoría de las 68 recetas: solo existen 4 claves en todo el catálogo (`vegetariano` en 36 recetas, `vegano` en 22, `sin_gluten` en 33, `económica` auto-añadida por coste); no queda ninguna otra clave con guion bajo, en inglés o en minúscula mostrándose tal cual.
- `src/pages/RecipesPage.tsx` (lote B): deduplicación en el renderizado (`visibleTags`): si la receta es vegana no se muestra también «vegetariano» (lo vegano ya implica vegetariano); si el título ya contiene la palabra («vegana», «vegetariana», «sin gluten») no se repite la misma etiqueta junto al título; sin duplicados. Recetas afectadas (7): `snack-fruta`, `lunch-menestra`, `lunch-guiso-lentejas`, `snack-fruta-seca`, `dinner-sopa` y `dinner-crema` pasan de «vegetariano, vegano, sin_gluten» a «Vegano, Sin gluten»; `dinner-ensalada-vegana` («Ensalada completa vegana») pasa a solo «Sin gluten» porque el título ya dice «vegana». Las otras 61 recetas solo cambian la forma de escribir sus etiquetas. Las claves internas de `recipe.tags` quedan intactas: los filtros «Vegetariano»/«Vegano» y la búsqueda siguen funcionando con ellas. `src/data/catalog.ts` no se tocó: no había ninguna etiqueta objetivamente errónea en los datos.
- `src/styles.css` (lote A, fragmento [0016] nuevo al final): pastilla de categoría de ancho ajustado — causa: `.recipe-card__body` es `display: grid` y sus hijos estiran por defecto, así que el `.badge` medía la pista y no su contenido; regla `.recipe-card__body > .badge, .stat-card > .badge { justify-self: start; width: auto; }` (la segunda parte corrige el mismo defecto en el badge «Dentro del presupuesto» de Compras y de Inicio). Sin tocar el JSX.
- `src/styles.css` (lote A): scrollbar de la fila de chips más discreta — matiz medido: la fila ya tenía en [0014] el tratamiento fino (thin, pulgar de 6 px en `--color-border-strong`); ese pulgar gris ES la barra que se veía. El fragmento la hace realmente más discreta (pulgar 4 px en `--color-border`, track transparente, hover en `--color-muted`), gana por cascada al ir al final. El scroll se mantiene (no se oculta la barra) y el fade de 48 px de [0015] no se toca.
- `src/pages/ShoppingPage.tsx` + `src/styles.css` (lote A): estadísticas de Compras en rejilla compacta en móvil — matiz frente al encargo: en Compras no hay 3 tarjetas sino 4 (Total mes / Por persona / productos / semanas), así que una fila literal de 3 dejaría la 4.ª huérfana; se aplica la alternativa admitida («rejilla compacta»): `.stat-grid.stat-grid--shopping` en 2×2 dentro de `@media (max-width: 640px)`, con gap 8 px y valores algo menores solo en esa rejilla y solo en móvil. Solo afecta a Compras; Inicio, Calendario y el detalle de Recetas siguen con su colapso a 1 columna en móvil, y en escritorio no cambia nada.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0016] siguiendo la regla de continuidad del repositorio.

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

## [0015] 2026-12-08 14:12:00 +01:00 - fix: desbordamiento horizontal de Recetas en móvil (causa medida), fades visibles y ortografía del catálogo

### Contexto previo

Tras el [0014] la comprobación visual en navegador se hizo en móvil y escritorio. En escritorio todo bien (barra fina, anillo equilibrado, stepper en una sola píldora, degradado en la tira de días). En móvil Compras quedó bien y el espaciado número+unidad también. Pero quedaron dos frentes: en Recetas la página se desborda en horizontal (buscador, selector de Dieta, tarjetas e incluso la navegación inferior cortados por la derecha) y el chip «Comida» se corta en seco sin degradado; en Calendario el degradado es demasiado tenue y las tarjetas de día recortan el texto («2808 kca»). También se vieron faltas de ortografía en Recetas («Media manana» sin ñ, «economica» sin tilde). David aprobó corregirlo ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (CSS de layout; catálogo), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- `src/styles.css` (lote A): causa exacta medida en Chromium headless con el DOM real y los datos reales (68 recetas), anchos 320/360/390/640/886 px: en Recetas a ≤390 px el documento medía 620 px (viewport 320/360/390) y la `.page` interior 604 px. Culpable: `.toolbar > .chip-row--filters` — fila con `flex-wrap: nowrap` + `overflow-x: auto` + `flex: 1 1 100%` dentro de `.toolbar` (flex con wrap); al no poder envolver, su min-content es la suma de los 6 chips en una línea (~604 px) y, como `.toolbar` es hijo directo de `.page` (`display: grid`, columna implícita `auto`), la pista no puede bajar de 604 px y ensancha todo el documento. Ni el `min-width: 0` de la fila ni cambiar su `flex-basis` a 0 lo corrigen (comprobado); lo que lo corrige es `min-width: 0` en el hijo de rejilla (`.toolbar` como hijo de `.page`). Nuevo fragmento [0015] al final: `.page > *`, `.section-card > *`, `.recipe-card__body > *` y `.toolbar > *` con `min-width: 0`; `@media (max-width: 640px) { .search-input { min-width: 0 } }`; `#recipe-servings { max-width: 120px }`. Sin `overflow-x: hidden` en `body`/`html` (prohibido como parche y no usado). Efecto secundario del mismo defecto: la fila medía 604 px sin scroll interno, así que su fade quedaba fuera de pantalla y «Comida» se cortaba en seco; la bottom-nav cortada era solo síntoma. Descartados por medición: `.search-input` (min-width computado 0 px), input de porciones (78 px), `.recipes-grid`/`.stat-grid` (ya colapsan a 1 columna en ≤640 px), tarjetas (`min-width: 0` ya). Inicio, Calendario y Compras no desbordaban el documento a ningún ancho.
- Fades 28 px → 48 px (lote A): editadas las dos reglas `mask-image` del fragmento [0014] (`.day-strip` y `.toolbar > .chip-row--filters`, con prefijo `-webkit-` y estándar); 0 restos de 28 px. Sigue siendo mask-image, sin tapar contenido clicable.
- Tarjetas de día del Calendario (lote A): `.day-strip__day { min-width: 112px }` en el `@media ≤640px` base (antes 76 px): la caja de contenido es de 94 px y caben enteros «3.416 kcal» (72 px, nowrap) y la tercera línea («159% del objetivo», que envuelve en dos líneas sin recortar palabras). Sin acortar ningún texto ni tocar la fuente.
- `src/data/catalog.ts` (lote B): auditoría completa de ortografía y 67 líneas corregidas, solo textos visibles: «Media mañana», tag «económica», summary «enfoque económico», «plátano» en 16 sitios (7 títulos y 9 pasos), nombres de alimentos («Plátano», «Semillas de chía», «Brócoli», «Salmón fresco», «Hummus clásico», «Champiñones expuestos a UV», «Jamón cocido»), «brócoli» en 4 títulos, pasos («Añade» 9×, «Fríe», «sartén» 3×, «fría»/«frío», «Córtala», «déjala», «Derrite», «Sándwich», «chía»), «Ilustración», «la versión», secciones de supermercado («Panadería», «Dietéticos», «Charcutería», «Pescadería», «Carnicería») y «Come todo junto con aceite» (antes «Come insieme…», italiano). Sin tocar claves/ids (`media_manana`, `chia`, `lunch-pasta-brocoli`, ids de recetas), `category`, `difficulty`, `cuisine`, `allergens`, URLs de Mercadona, precios, nutrientes, ingredientes ni lógica. La URL `brocoli-pieza` no se tocó.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0015] siguiendo la regla de continuidad del repositorio.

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
- Verificación local: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012], [0013] y [0014]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; el lote A midió el desbordamiento y la corrección en Chromium headless con el DOM real (documento = viewport en los 5 anchos, 4 vistas) y validó el CSS con esbuild sin errores; el lote B validó `catalog.ts` con `node --check` tras quitar tipos; el coordinador comparó los diffs contra `main` (solo cambios intencionados), validó el CSS (cabecera intacta, `:root` presente, llaves 258/258) y el catálogo (llaves/paréntesis/corchetes balanceados). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0015], en móvil (vista estrecha, que es el objetivo de esta entrada) y en escritorio ancho.
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

## [0014] 2026-12-08 13:55:00 +01:00 - feat: remate móvil (stepper de Compras en una caja, pistas de scroll y textos sin pegar)

### Contexto previo

Tras el [0013] la comprobación visual en navegador se hizo en vista estrecha/móvil (886 px, navegación inferior) y confirmó 7 de 8 pulidos: "Hoy" entero, barra fina, anillo centrado y equilibrado, "Cambiar" con caja y contraste, filtro único por chips, receta seleccionada distinguible y etiquetas legibles. Quedó a medias Compras: los +/− tienen caja pero el stepper no va encerrado en una sola caja y la fila deja mucho blanco a la derecha. Además en móvil las tarjetas de días del Calendario se recortan por la derecha sin pista de scroll, los chips de Recetas también se cortan, y aparece "2808kcal" sin espacio. David aprobó rematar el móvil ahora. El trabajo se organizó en 2 lotes paralelos sin solapamiento de archivos (Compras; Calendario + Recetas + Inicio), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- `src/pages/ShoppingPage.tsx` + `src/styles.css` (lote A): el stepper −/cantidad/+ pasa a una única caja tipo píldora (`.week-list .cart-row__qty`: borde, fondo propio, `border-radius: var(--radius-pill)`, `overflow: hidden`, altura mínima 40 px; los botones pierden su borde circular y quedan integrados con filetes sutiles de separación; cantidad centrada con ancho fijo y números tabulares; deshabilitado visible con fondo suave y `opacity: 1`; foco visible con sombra interior para que el `overflow: hidden` no lo recorte). Nuevo `<div className="cart-row__side">` que agrupa precio + stepper a la derecha y `<div className="cart-row__details">` a ancho completo con disponibilidad y alternativas (segunda línea, sin partir palabras: `overflow-wrap: normal; word-break: normal; hyphens: none`); la sección semanal lleva ahora `className="week-list"` y todo el CSS nuevo va bajo ese ámbito, así el resumen del carrito (`#cart-summary`) no se toca. Separación entre grupos: `.week-list > .section-card + .section-card { margin-top: 16px }`. En móvil la regla `.week-list .cart-row__name { flex: 1 1 160px }` anula el `flex: 1 1 100%` del [0013] que mandaba el nombre a ancho completo y dejaba precio + stepper solos con blanco a la derecha. Sin cambiar datos, textos, lógica, `role="group"`, aria-labels ni claves localStorage.
- `src/pages/CalendarPage.tsx`, `src/pages/RecipesPage.tsx` y `src/pages/HomePage.tsx` + `src/styles.css` (lote B): pista de scroll con degradado en las tiras horizontales (`.day-strip`: `mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent 100%)`, con prefijo `-webkit-`; una sola regla cubre Calendario e Inicio, misma clase; sin media query porque la máscara se mide respecto al ancho del contenedor y cuando todo cabe solo cubre fondo vacío). Fila de chips de Recetas identificada (`RecipesPage.tsx:123`, la única con un chip "Cena" como último): clase nueva `chip-row--filters` con `flex-wrap: nowrap; overflow-x: auto`, mismo fade, scrollbar fina y `scroll-padding-inline`; el botón "Limpiar filtros" queda al final de la línea con scroll. Matiz honesto: en el CSS de `main` la fila ya declaraba `flex-wrap: wrap`, así que el corte no se reproduce solo con lectura estática; el tratamiento scroll+fade hace imposible el síntoma sea cual sea el mecanismo que lo produjo en el navegador.
- Texto pegado "2808kcal" (lote B): auditoría completa en las tres vistas — en el código no había ningún caso número+unidad sin espacio (todos llevaban espacio normal); el defecto es el salto de línea dentro de la tarjeta estrecha. Corrección defensiva en todos los casos número+unidad: 33 inserciones de `{"\u00A0"}` explícito (sin caracteres invisibles en el fuente) en Calendario (13), Recetas (9) e Inicio (11), y clase nueva `day-strip__kcal` con `white-space: nowrap` en la tarjeta de día de Calendario. En `ShoppingPage.tsx` (lote A) tampoco había casos que corregir (0 ocurrencias de `kcal`; todos los `€` y `g` ya con espacio); los dos `x{item.selectedPacks}` son notación de multiplicador, no una unidad, y se dejan como estaban.
- `src/styles.css`: los dos fragmentos se añaden al final del archivo y ganan por cascada; cabecera y `:root` intactos, llaves balanceadas 249/249, sin prosa fuera de comentario; sin solapamiento de selectores entre los dos fragmentos.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0014] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- En móvil la app se usa con una mano y en pantallas estrechas: un stepper con botones sueltos y un número desnudo, filas con huecos muertos y tarjetas cortadas sin aviso de scroll son los defectos que más se notan en ese formato, aunque en escritorio todo se viera bien.
- El "2808kcal" no era un error de texto en el código sino un salto de línea en una tarjeta estrecha; el espacio irrompible lo impide sin cambiar ningún texto visible.

### Problemas resueltos

- Stepper de Compras sin caja única: dos botones sueltos con un número desnudo entre medias y hueco blanco alrededor.
- Filas de Compras con mucho blanco vacío a la derecha en móvil (columna de datos estrecha, stepper solo en la primera línea).
- "Disponibilidad: Alta" y alternativas partidas en una columna muy estrecha, con saltos feos.
- Tarjetas de grupo de Compras casi pegadas, sin separación vertical.
- Tarjetas de días del Calendario recortadas por la derecha sin pista de scroll; lo mismo en la tira de días de Inicio y en los chips de Recetas.
- "2808kcal" sin espacio en las tarjetas de día del Calendario.

### Decisiones tecnicas tomadas

- `mask-image` en vez de un `::after` superpuesto para el degradado: no añade hit area, no cambia el layout, no tapa contenido clicable (la máscara solo pinta; no intercepta puntero ni teclado) y no necesita JavaScript. Efecto menor conocido: la punta derecha del pulgar fino de la scrollbar puede fundirse con el degradado al llegar al final.
- El espacio irrompible se escribe como `{"\u00A0"}` explícito en JSX, nunca como carácter invisible en el fuente, para que sea visible en el diff y en la revisión.
- Integración por fragmentos CSS añadidos al final de `src/styles.css`: cada lote preparó solo sus reglas nuevas y el coordinador las fusionó por cascada, sin reescribir el archivo y sin tocar su cabecera (la lección del [0012]).
- Verificación local limitada: el clon local quedó bloqueado por un control de riesgo de ejecución del runtime (como en [0007], [0012] y [0013]), así que no se pudo ejecutar `npm ci`, `npm test` ni `npm run build` en local; cada lote validó el parseo de su TSX con esbuild y el coordinador comparó los diffs contra `main` (solo cambios intencionados) y validó el CSS (cabecera intacta, `:root` presente, llaves 249/249, clases nuevas presentes). La verificación del build queda en el despliegue de producción de Vercel (ejecuta `tsc -b && vite build`) y en la inspección visual del agente principal tras el despliegue.

### Dependencias anadidas o eliminadas

- Ninguna.

### Configuraciones alteradas

- Ninguna.

### Proximos pasos pendientes

- Subida a `main` por el coordinador y verificación del despliegue de producción en Vercel en READY.
- Inspección visual en navegador de las 4 rutas tras el [0014], en móvil (vista estrecha, que es el objetivo de esta entrada) y en escritorio ancho (puntos 2 y 3 del [0013] siguen sin confirmación en escritorio ancho).
- Vitamina D (~55 %) y B12 vegana (~66 %) siguen bajas por el tope conservador del 25 % (comportamiento diseñado, [0008]).
- El workflow de CI sigue sin subirse porque la app de GitHub no tiene permiso `workflows` (archivo preparado en `workspace/alimentacion-0008/ci.yml`).

## [0013] 2026-12-08 13:30:00 +01:00 - feat: pulido de los últimos detalles visibles tras el [0012]

### Contexto previo

Tras el [0012] el CSS ya se aplica y la comprobación visual en navegador concluyó que la web parece una app de nutrición limpia y profesional en escritorio (Inter, acentos teal, tarjetas con borde y sombra, botones con caja, activos visibles, anillo sin solape, importes con espacio y +/− con caja). Quedaban solo detalles de pulido visibles en escritorio 1920px: el botón “Hoy” recortado en la tira de días, una barra de scroll horizontal fea, espacio vacío junto al anillo, botones “Cambiar” con poco contraste, filtro duplicado en Recetas, receta seleccionada sin distinción, etiquetas “Vegetariano” muy pálidas y casillas de Compras pequeñas. La vista móvil seguía sin verificarse visualmente. El trabajo se organizó en 3 lotes paralelos sin solapamiento de archivos (Inicio, Recetas, Calendario y Compras), preparados en local e integrados por el coordinador antes de subir.

### Cambios realizados

- `src/pages/HomePage.tsx` + `src/styles.css` (lote A): la tira de días 1–30 pasa de `grid` (`minmax(0, 1fr)`, que cortaba el chip “Hoy” por ser más ancho que su pista) a `flex` con `flex: 0 0 auto` por chip, padding lateral y `scroll-padding-inline`, así ningún botón queda cortado; barra de scroll fina y discreta (`scrollbar-width: thin`, color del diseño, sin fondo gris grueso), con scroll por arrastre, rueda y teclado intacto; tarjeta “Cómo va tu día” reestructurada en dos columnas (anillo + objetivo a la izquierda, macros + fibra a la derecha) para eliminar el vacío blanco junto al anillo; botón “Cambiar” de cada comida de `btn btn--ghost` a `btn btn--secondary` (nueva clase: fondo blanco, borde visible, texto teal con contraste ≈7:1).
- `src/pages/RecipesPage.tsx` + `src/styles.css` (lote B): eliminado el select “Tipo de comida” duplicado; las pastillas Todos/Desayuno… quedan como única forma de filtrar por tipo (el estado `mealTypeFilter` y el filtrado no cambian; búsqueda y dieta intactos). En `main` no existían filtros de tiempo ni de orden en esta página, así que no se tocó nada de eso. Tarjeta seleccionada con clase `recipe-card--selected` (borde de acento, fondo suave y `aria-pressed`, sin desplazar el layout). Contraste del `.badge` base subido (`#667085` → `#344054`, ~9,76:1), que es el que usan las etiquetas “Vegetariano”.
- `src/pages/CalendarPage.tsx` + `src/styles.css` (lote C): “Cambiar receta” de `btn btn--ghost` (texto verde sin caja) a `btn btn--secondary`, la misma clase que define el lote A.
- `src/pages/ShoppingPage.tsx` + `src/styles.css` (lote C): matiz importante — en el código actual no existe ninguna casilla “Comprado” (ni `checkbox` ni ese texto); el control real es el stepper +/−, que ya medía 40×40 px con deshabilitado visible desde el [0011]. En su lugar: fila con estado `cart-row--selected` (tinte suave + filete de acento cuando la cantidad es mayor que 0), jerarquía nombre/detalle (`cart-row__title` / `cart-row__detail`) y botones +/− con clase propia `cart-row__qty-btn` (40×40 px, borde visible, deshabilitado visible, `focus-visible`), sin cambiar datos ni textos. Reglas móviles nuevas solo por código (fila de Compras en dos líneas; botones de “Cambiar receta” a ancho completo en ≤640 px).
- `src/styles.css`: los tres fragmentos se añaden al final del archivo y ganan por cascada (`.badge` y `.cart-row` originales quedan sustituidos sin borrarlos); cabecera y `:root` intactos, llaves balanceadas 221/221, sin prosa fuera de comentario.
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0013] siguiendo la regla de continuidad del repositorio.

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

Tras [0008] la app era funcionalmente sólida (68 recetas, compra coherente, boosters por dosis, 15 tests) pero el diseño era su punto débil: sin guía de estilo definida, paleta y tipografía heredadas de la plantilla inicial, cabecera y tarjetas poco jerarquizadas. David pidió cambiar el diseño por completo y mejorarlo. El trabajo se organizó en 3 lotes paralelos sin solapamiento de archivos (sistema de diseño, Inicio+Compras, Recetas+Calendario), preparados en local y verificados antes de subir.

### Cambios realizados

- `src/styles.css` (reescrito completo, ~3.170 líneas): sistema de diseño nuevo con variables CSS — paleta crema/verde/ámbar/terracota (fondo `#FBF7EF`, primario `#2F7D4F`, profundo `#1E5631`, acento ámbar `#E8A33D`, terracota `#D96C3F`, tinta `#22301F`), radios 16–20 px, sombras suaves, ancho máximo 1120 px. Tipografías Fraunces (titulares) e Inter (cuerpo) desde Google Fonts, gratuitas, con fallback del sistema si no hay red. Las 331 clases del CSS antiguo siguen todas presentes (368 en total); se añaden `.hero-kicker`, `.stat-card--accent`, `.recipe-card__media`, `.recipe-card__body`, `.week-strip`, `.week-day`, `.week-day--today`, `.cart-row`, `.section-card`, `.btn`, `.btn--primary`, `.btn--ghost`, `.badge`, `.badge--veg`, `.badge--gf`, `.empty-state`, `.toolbar`, `.search-input` y `.chip-row`.
- `src/components/MainLayout.tsx`: cabecera nueva con marca de hoja y «Planificador Saludable», navegación con estado activo en pastilla verde, hamburguesa igual de accesible y breadcrumbs discretos. Misma estructura: skip-link, `main#main-content`, rutas intactas.
- `index.html` y `public/manifest.webmanifest`: `theme-color` `#2F7D4F`, fondo del manifiesto `#FBF7EF`, enlaces a Google Fonts con `preconnect`; metas OG/Twitter, iconos y título sin cambios.
- `src/pages/HomePage.tsx`: hero con kicker, 4 tarjetas de resumen (coste con variante acento y badge de presupuesto), formulario con encabezado «Configura tu plan» y dietas en toolbar, vista del día con timeline por artículos.
- `src/pages/ShoppingPage.tsx`: hero con kicker «Compra mensual», 4 tarjetas de totales, cada grupo cadena · sección como `.section-card`, botones de imprimir y vaciar como `.btn`.
- `src/pages/RecipesPage.tsx`: toolbar de búsqueda y filtros, chips de tipo de comida sincronizados con el select, botón «Limpiar filtros», tarjetas de receta con media 16/9, badges y coste por porción, estado «Sin resultados» como `.empty-state`.
- `src/pages/CalendarPage.tsx`: tira semanal `.week-strip` con días enfocables, títulos completos a 2 líneas, resumen semanal en 3 tarjetas, lista de elegibles al cambiar receta (sin cambios de lógica).
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0009] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- El diseño era el punto débil tras [0007] y [0008]; David pidió cambiarlo por completo.
- Dar a la app una identidad visual propia, fresca y saludable, sin tocar funcionalidad, datos ni accesibilidad.

### Problemas resueltos

- Sin guía de estilo: paleta, tipografía y jerarquía improvisadas.
- Cabecera, heroes y tarjetas sin jerarquía visual clara.
- Tarjetas de receta sin imagen destacada ni coste visible.
- Calendario sin tira semanal clara y con títulos que se cortaban visualmente.

### Decisiones tecnicas tomadas

- Reescritura completa del CSS en vez de parches, verificando por script que las 331 clases antiguas siguen presentes.
- Google Fonts (Fraunces + Inter) gratuitas con fallback del sistema; sin dependencias nuevas y sin tocar el bundle JS.
- Las páginas solo usan clases existentes o las nuevas definidas por el lote de diseño; ningún lote inventó clases por su cuenta.
- Subida agrupada en 2 envíos grandes (diseño+layout y páginas+docs) tras verificar `npm test` y `npm run build` en local.

### Dependencias anadidas o eliminadas

- Añadidas: ninguna (las fuentes se cargan por enlace, no son dependencias).
- Eliminadas: ninguna.

### Configuraciones alteradas

- `index.html` (fuentes y `theme-color`).
- `public/manifest.webmanifest` (colores de fondo y tema).

### Proximos pasos pendientes

- Vitamina D (~55 %) y B12 vegana (~66 %): el tope del 25 % impide cerrar esos déficits; revisar el tope solo para esos nutrientes o añadir una fuente de vitamina D al catálogo, con revisión nutricional.
- Vigilar el primer run de GitHub Actions en verde (`npm ci` + build + tests) tras añadir el workflow de CI manualmente (la app de GitHub no tiene permiso `workflows`).

### Estado del proyecto

- Rediseño completo verificado en local (`npm test` 15/15 en verde, `npm run build` OK con 44 módulos) antes de subir en 2 envíos a `main`.
- La app sigue en vivo en https://alimentacion-saludable-paiporta.vercel.app con despliegue automático desde `main`.

## [0008] 2026-12-08 00:55:54 +01:00 - feat: iconos PNG generados en el build, accesibilidad completa, boosters por dosis, 18 recetas nuevas, tests y CI

### Contexto previo

Tras la mejora profunda [0007] quedaban 6 pendientes: PNG 192/512 y favicon.ico (la API de GitHub solo admite texto y no sube binarios); labels sin `htmlFor` ni `aria-live` en Inicio y Recetas; título de receta truncado a la primera palabra en el calendario y «Cambiar receta» que ciclaba a ciegas; boosters con dosis fijas que no escalaban por personas y con la vitamina K apoyada en lechuga (0 mcg/100 g en el catálogo); piscina de recetas pequeña (comida 5, desayuno vegano 0 compliant, misma comida cada semana) y `disallowedFoodIds` sin justificar; sin tests ni CI y con `recharts` declarado sin uso. Además, cada escritura en GitHub pedía su propia aprobación, así que David pidió agrupar los cambios en pocos envíos y verificar el build en local antes de subir.

### Cambios realizados

- `scripts/generate-icons.mjs` (nuevo) y `package.json` (`prebuild`): iconos PNG 192/512 y favicon.ico generados en el build desde el SVG existente, sin dependencias nuevas; los PNG no existen como archivos en el repo porque la API de texto no admite binarios, se materializan en `public/` antes de `vite build`. `public/manifest.webmanifest` referencia los PNG (192 any, 512 any y maskable) e `index.html` enlaza `favicon.ico` y `apple-touch-icon` a `icon-192.png`.
- `src/pages/HomePage.tsx` y `src/pages/RecipesPage.tsx`: `htmlFor`/`id` en todos los controles del formulario y de filtros/buscador; `aria-live="polite"` en avisos, resultados y contenido que cambia; `role="alert"` en errores; `aria-pressed` en botones de día y galería.
- `src/pages/CalendarPage.tsx` y `src/styles.css`: título completo de la receta a 2 líneas (eliminado `split(" ")[0]`); «Cambiar receta» abre la lista de recetas elegibles para ese hueco (mismo filtro del generador, con nombre completo, minutos y kcal) y aplica el cambio con overrides persistentes; tarjetas de día enfocables por teclado.
- `src/lib/generator.ts` y `src/data/catalog.ts`: boosters rediseñados con dosis calculada desde el déficit real (`déficitDiarioPorPersona / nutrientePor100g`), tope conservador del 25 % del objetivo diario por persona, escalado por personas y sin duplicar alimentos; 18 recetas nuevas (50 → 68) solo con alimentos del catálogo, todas compliant (≤20 min, ≤5 ingredientes, ≤3,5 €/ración); `disallowedFoodIds` reducido a salmón (coste) y levadura nutricional (coste/disponibilidad); el plan vegano ya se genera (antes fallaba por falta de desayuno).
- `test/generator.test.ts` (nuevo), `scripts/run-tests.mjs` (nuevo) y `.github/workflows/ci.yml` (nuevo): 15 tests del generador con `node:test` y esbuild (sin dependencias nuevas), script `npm test`, y CI gratuita que hace `npm ci`, `npm run build` y `npm test` en cada push a `main`.
- `package.json` y `package-lock.json`: eliminado `recharts` (0 usos en todo el repo, 38 entradas del lock); añadidos scripts `prebuild` y `test`. Verificación local antes de subir: `npm ci` OK (74 paquetes), `npm test` 15/15 en verde y `npm run build` OK (44 módulos).
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0008] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Completar los 6 pendientes de [0007] sin inventar datos nutricionales ni precios, y sin romper el build ni el despliegue gratuito.
- Agrupar las subidas en un solo envío grande para no pedir aprobación archivo por archivo.

### Problemas resueltos

- Iconos PWA incompletos (solo SVG, sin PNG ni favicon.ico).
- Controles sin etiqueta accesible y cambios de contenido no anunciados.
- Título truncado y cambio de receta a ciegas en el calendario.
- Boosters con dosis fijas, sin escalar por personas y con vitamina K imposible.
- Plan vegano imposible de generar y variedad semanal escasa.
- Sin tests ni CI; dependencia sin uso en el bundle.

### Decisiones tecnicas tomadas

- PNG generados en `prebuild` en vez de binarios en el repo, por la limitación de la API de texto de GitHub.
- Tope de boosters del 25 % del objetivo diario, anotado como conservador y basado solo en datos del propio repo.
- Tests con `node:test` + esbuild (ya presente por Vite), sin añadir vitest ni dependencias nuevas.
- El test vegano que antes documentaba la imposibilidad del plan vegano se convierte en test de plan vegano completo, porque el catálogo ya tiene 5 desayunos veganos.

### Dependencias anadidas o eliminadas

- Eliminadas runtime: `recharts`.
- Anadidas: ninguna.

### Configuraciones alteradas

- `package.json` (scripts `prebuild` y `test`; sin `recharts`).
- `package-lock.json` (38 entradas del subárbol de `recharts` eliminadas).
- `.github/workflows/ci.yml` (nuevo).

### Proximos pasos pendientes

- Vitamina D (~55 %) y B12 vegana (~66 %): el tope del 25 % impide cerrar esos déficits; revisar el tope solo para esos nutrientes o añadir una fuente de vitamina D al catálogo, con revisión nutricional.
- Vigilar el primer run de GitHub Actions en verde (`npm ci` + build + tests) tras esta subida.

### Estado del proyecto

- Los 6 pendientes de [0007] están completados y verificados en local (`npm ci`, 15 tests, build con 44 módulos) antes de subir en un solo envío a `main`.
- La app sigue en vivo en https://alimentacion-saludable-paiporta.vercel.app con despliegue automático desde `main`.

## [0007] 2026-12-08 00:40:00 +01:00 - feat: mejora profunda, coherencia calendario-compras, SEO real, accesibilidad y PWA

### Contexto previo

Una auditoría profunda encontró incoherencias entre lo que se planifica, lo que se compra y lo que se muestra: la compra se calculaba sobre días sin boosters (los boosters no se compraban ni se pagaban); `applyBoosters` no actualizaba totales, duplicaba alimentos y violaba dietas (huevo, leche o pollo en modo vegano); las kcal/día por persona no se dividían por personas; el presupuesto de Compras estaba hardcodeado a 250; los cambios manuales del calendario no llegaban a la compra; `robots.txt` y `sitemap.xml` usaban el marcador `TU-DOMINIO`; el README y la documentación describían funciones que no existen (DashboardPage, UserPreferencesProvider, favoritos, ratings, timers, drag-and-drop); el catálogo tenía `gluten_free_bread` duplicado, etiquetas que contradecían los ingredientes y 18 `youtubeVideoId` huérfanos; había 0 `htmlFor`; el service worker cacheaba todas las navegaciones bajo `/`; y había 25 clases CSS muertas.

### Cambios realizados

- `src/lib/generator.ts`: `toShoppingList` y `buildWeeklyShopping` trabajan sobre días con boosters; `applyBoosters` actualiza `currentTotals`, no duplica `foodId` (Set `boostedFoodIds`, fusiona gramos) y filtra por dieta y alergias (`isBoosterFoodAllowed`); nuevos exports `toShoppingList`, `buildWeeklyShopping`, `buildShoppingFromDays` y `applyOverridesToDays`.
- `src/app/PlannerProvider.tsx`: la generación inicial va en `try/catch` con un plan vacío seguro (`emptyPlan`) y el error visible, en vez de una caída en blanco.
- `src/pages/HomePage.tsx`: kcal/día por persona dividiendo por personas; indicador «Cambios sin aplicar, pulsa Generar nuevo plan»; clamp de personas a 1-8 y presupuesto mínimo de 80.
- `src/pages/CalendarPage.tsx`: resumen semanal por días visibles y por persona; aviso actualizado (los cambios manuales ya están incluidos en la compra).
- `src/pages/ShoppingPage.tsx`: compra derivada de los días efectivos con overrides (clave `alimentacion:calendar-overrides-v1`), aviso de cambios manuales, disponibilidad y alternativas visibles, nota semanal vs. mensual, presupuesto desde `plan.input.monthlyBudget`, y carrito filtrado a productos vigentes.
- `src/data/catalog.ts`: eliminado el duplicado de `gluten_free_bread`, quedándose con la PRIMERA entrada (proteína 5 g, fibra 6 g, con hierro y magnesio; la segunda, que ganaba en `foodMap`, tenía proteína 8 g, fibra 3 g y categoría incoherente), lo que cambia ligeramente nutrientes y coste frente al comportamiento anterior; `whole_pasta` con `alternativeIds` vaciado (`gluten_free_pasta` no existe); etiquetas corregidas (breakfast-avena y breakfast-fruta sin vegano, lunch-lentejas sin vegano, breakfast-tostada-huevo, lunch-pizza y dinner-pasta-carbonara sin vegetariano, breakfast-yogurt, snack-yogurt, snack-merienda-yogurt y dinner-sardinas sin sin_gluten, miel sin vegano); `youtubeVideoId` reducido a solo snack-yogurt.
- `src/pages/RecipesPage.tsx`: filtro con media_manana y merienda; nutrición escalada por porciones; estado vacío real «Sin resultados».
- `public/robots.txt` y `public/sitemap.xml`: dominio real `alimentacion-saludable-paiporta.vercel.app` en las 4 rutas, `lastmod` 2026-12-08, sin comentarios-guía.
- `README.md`, `docs/tecnica.md`, `docs/manual-usuario.md` y `docs/mantenimiento.md`: borrados DashboardPage, UserPreferencesProvider, favoritos, ratings, comentarios, timers, drag-and-drop, checkout, lista inteligente, dashboard y «5 comidas» (son 4); demo en vivo con URL real; boosters reales documentados; `App.tsx` descrito como solo enrutado; paso 6 de preferencias eliminado; advertencia de que los precios no llevan fecha ni fuente.
- `public/favicon.svg` y `public/og.svg` (nuevos); `index.html` con `og:url`, `og:image`, `twitter:image` (`summary_large_image`), favicon y apple-touch-icon; `public/manifest.webmanifest` con `id` e iconos SVG; `public/sw.js` v2 (navegaciones bajo su propia URL, network-first para navegaciones, límite ~50 entradas, APP_SHELL con favicon); `src/main.tsx` con `console.warn` si falla el registro del SW; `src/app/usePageMeta.ts` gestiona `og:url`/`og:image`/`twitter:image` y elimina el preload de data-URI.
- `src/components/MainLayout.tsx`: skip link a `main#main-content`, `aria-label` dinámico y `aria-controls` en la hamburguesa.
- `src/styles.css`: `:focus-visible` con outline visible, sin `outline:none`; skip-link; `prefers-reduced-motion`; contraste de secundarios a `#475569`; `.meal-name` a 2 líneas; móvil ≤640px con más aire; `:disabled` visible; 25 clases muertas eliminadas (checkout, video, timer, dashboard, draggable, unit-toggle, step-gallery, preference-list, availability-grid, chart-grid).
- `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0007] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- Coherencia entre lo que se planifica, lo que se compra y lo que se muestra.
- No cobrar ni comprar lo que no se compra (boosters y cambios manuales).
- No prometer funciones que no existen en la documentación.
- Accesibilidad y PWA reales sin coste.

### Problemas resueltos

- La compra ignoraba los boosters y los cambios manuales del calendario; la incoherencia central calendario-compras queda resuelta.
- `applyBoosters` duplicaba alimentos, no actualizaba totales y violaba dietas y alergias.
- Las kcal/día por persona no se dividían por personas y el presupuesto de Compras estaba hardcodeado a 250.
- SEO con dominio ficticio (`TU-DOMINIO`) y documentación con funciones inexistentes.
- Catálogo con duplicados, etiquetas contradictorias y vídeos huérfanos.
- Accesibilidad ausente (0 `htmlFor`, sin skip link ni foco visible) y service worker que cacheaba todas las navegaciones bajo `/`.

### Dependencias y configuracion

- Dependencias anadidas: ninguna.
- Dependencias eliminadas: ninguna (`recharts` NO se eliminó: quitarlo exigiría actualizar `package-lock.json` y no se hizo en este lote).
- Configuraciones alteradas: ninguna (`vercel.json` intacto, rewrite SPA intacto).

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- El valor por defecto sigue siendo 1 persona, 30 días, 250€ por persona y mes.
- Despliegue de producción en Vercel READY en el commit `a753c843` (último de código).
- Verificación, con honestidad: el lote de contenido verificó `npm run build` en local (44 módulos, sin errores); el lote de diseño no pudo ejecutar el build local por un control de seguridad del runtime y verificó por otros medios (llaves CSS balanceadas, cambios revisados); el lote CORE verificó vía Vercel (despliegue READY).
- Pendientes: PNG 192/512 y `favicon.ico` para instalabilidad PWA completa; `htmlFor` en Home/Recipes y `aria-live`; corregir el truncado del título en `CalendarPage.tsx` y hacer «Cambiar receta» con lista elegible; rehacer boosters con dosis calculadas; ampliar la piscina de recetas; tests del generador y CI; verificar precios con fecha y fuente.

## [0006] 2026-12-08 00:10:14 +01:00 - feat: valor por defecto del plan para 1 persona

### Contexto previo

El valor inicial del generador era de 2 personas (`people: 2` en `src/app/PlannerProvider.tsx`), con 30 días y 250€ de presupuesto mensual por persona. David pidió que el valor por defecto sea para una sola persona. No había ninguna mención a "2 personas" como valor por defecto en `README.md`, `docs/` ni `CHANGELOG.md`, así que no hubo que corregir textos antiguos, solo dejar explícito el nuevo valor por defecto.

### Cambios realizados

- `src/app/PlannerProvider.tsx`: `initialInput.people` pasa de 2 a 1. No se cambia `monthlyBudget` (250€, por persona), ni `days` (30), ni restricciones, ni preferencias.
- `README.md`: se añade el valor por defecto al cargar (1 persona, 30 días, 250€ por persona y mes) y un punto en «Cambios realizados».
- `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0006] siguiendo la regla de continuidad del repositorio.

### Razones del cambio

- El uso habitual de David es para una sola persona; el formulario ya permite cambiarlo entre 1 y 8, pero el valor inicial debe reflejar ese uso.
- El presupuesto es por persona, así que no cambia: con 1 persona el presupuesto total del plan es 250€/mes y el coste estimado se reduce aproximadamente a la mitad respecto a 2 personas.

### Problemas resueltos

- El plan generado al cargar la app por primera vez era para 2 personas, con el doble de cantidades y de coste estimado.

### Dependencias y configuracion

- Dependencias anadidas: ninguna.
- Configuraciones alteradas: ninguna.

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- El valor por defecto es 1 persona; el resto del comportamiento no cambia.

## [0005] 2026-12-07 23:46:00 +01:00 - feat: licencia MIT, despliegue en Vercel, exportacion a PDF y persistencia local

### Contexto previo

La aplicacion no tenia archivo `LICENSE` ni configuracion de despliegue (`vercel.json`), por lo que en Vercel las rutas `/recetas`, `/calendario` y `/compras` podian dar 404 al recargar. El README listaba una ruta `/dashboard` que no existe en `src/App.tsx` (solo existen `/`, `/recetas`, `/calendario` y `/compras`). No habia forma de exportar el plan mensual ni la lista de la compra a PDF, y el estado manual del carrito y del calendario se perdia al recargar la pagina (no habia persistencia en `localStorage` ni existia el `UserPreferencesProvider` mencionado en el README).

### Cambios realizados

- `LICENSE`: se crea con licencia MIT (2026, titular DilesZ).
- `vercel.json`: se crea con framework Vite, build `npm run build`, salida `dist` y redireccion de todas las rutas a `/index.html` (SPA).
- `public/robots.txt` y `public/sitemap.xml`: se crean con las 4 rutas reales. El dominio lleva el marcador `TU-DOMINIO` porque todavia no existe una demo publicada; hay que sustituirlo tras el primer despliegue.
- `index.html`: se anaden `og:type` (website) y Twitter Card (`summary` con titulo y descripcion). No se anade `og:image` porque no existe ninguna imagen para compartir.
- `src/lib/usePersistentState.ts`: se crea un hook generico que guarda estado React en `localStorage` con lectura segura (si el valor guardado no es valido o el almacenamiento no esta disponible, usa el valor inicial).
- `src/lib/generator.ts`: se exporta `getAllowedRecipesByMeal` para reutilizar en el calendario el mismo filtro de recetas permitidas que usa el generador (restricciones y limites del plan).
- `src/pages/CalendarPage.tsx`: se anade cambio manual de receta por comida (boton «Cambiar receta», cicla solo entre recetas permitidas y recalcula nutrientes con el mismo escalado del generador), persistencia de esos cambios y de la semana visible en `localStorage`, boton «Restablecer cambios manuales», boton «Imprimir plan mensual» y seccion solo para imprimir con el plan completo.
- `src/pages/ShoppingPage.tsx`: el carrito y la semana elegida se guardan en `localStorage`, se anade boton «Vaciar carrito», boton «Imprimir lista de la compra» y seccion solo para imprimir con la lista mensual completa y el carrito seleccionado.
- `src/styles.css`: se anaden estilos para los nuevos botones y un bloque `@media print` que oculta cabecera, navegacion, botones y vistas interactivas y muestra solo la version imprimible.
- `README.md`: se anade badge de licencia MIT, se corrige la lista de rutas (se quita `/dashboard`, que no existe), se anade la seccion «Despliegue en Vercel (gratuito)» y se actualizan los proximos pasos pendientes.
- `CHANGELOG.md` y `docs/registro-continuidad.md`: se registra esta entrada [0005] siguiendo la regla de continuidad del repositorio.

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

### Dependencias y configuracion

- Dependencias anadidas: ninguna.
- Configuraciones alteradas: `vercel.json` (nuevo), `index.html`, `README.md`.

### Estado del proyecto

- La aplicacion sigue siendo una SPA estatica sin backend ni variables de entorno.
- Queda lista para el primer despliegue en Vercel; la demo publica sigue pendiente y hay que anotar su URL en el README y en `public/robots.txt` y `public/sitemap.xml`.
- Los cambios manuales del calendario afectan solo al calendario: la lista de la compra sigue generandose con el plan original.

## [0004] 2026-04-07 21:39:35 +02:00 - feat: reestructurar la SPA en paginas especializadas

### Contexto previo

La aplicacion concentraba toda la experiencia en `src/App.tsx`, sin rutas independientes ni separacion clara entre planificacion, recetas, calendario y compras.

### Cambios realizados

- `package.json` y `package-lock.json`: se anade `react-router-dom` para routing cliente.
- `src/App.tsx`: se sustituye la vista monolitica por un router con lazy loading de paginas.
- `src/app/PlannerProvider.tsx`: se crea estado compartido para parametros, errores y plan mensual.
- `src/components/MainLayout.tsx`: se crea layout global con menu responsive, hamburguesa y breadcrumbs.
- `src/pages/HomePage.tsx`: nueva portada con dashboard y generacion del plan.
- `src/pages/RecipesPage.tsx`: nueva pagina de recetas con busqueda y filtros.
- `src/pages/CalendarPage.tsx`: nueva pagina de calendario semanal con drag and drop nativo.
- `src/pages/ShoppingPage.tsx`: nueva pagina de compras con carrito y checkout.
- `src/app/usePageMeta.ts`, `src/lib/media.ts`, `index.html` y `src/styles.css`: se anaden meta tags dinamicos, ilustraciones SVG locales, base SEO y responsive completo por breakpoints.

### Razones del cambio

- Mejorar la usabilidad separando tareas complejas en vistas especializadas.
- Dar a cada area funcional su propia URL y contexto de navegacion.
- Preparar una base mas escalable para evolucionar la app y mejorar rendimiento.

### Problemas resueltos

- Saturacion funcional de una sola pantalla.
- Ausencia de navegacion responsive y de ubicacion contextual del usuario.
- Falta de vistas dedicadas para compra, recetas y calendario.

### Dependencias y configuracion

- Dependencias anadidas: `react-router-dom`.
- Configuraciones alteradas: `index.html`, `package.json`, `package-lock.json`, `src/styles.css`.

### Estado del proyecto

- La aplicacion queda organizada en rutas `/`, `/recetas`, `/calendario` y `/compras`.
- El build queda validado correctamente con `powershell -NoProfile -Command "npm.cmd run build"`.
- Queda lista para commit y publicacion remota.

## [0003] 2026-04-07 21:18:29 +02:00 - docs: implantar sistema de continuidad documental

### Contexto previo

El proyecto tenia documentacion funcional, tecnica y operativa, pero no existia una bitacora persistente de continuidad preparada para cortes de suministro o cierres abruptos de la sesion.

### Cambios realizados

- `README.md`: lineas 1-fin, reescritura integral para incluir estado actual, protocolo de continuidad, enlaces cruzados y proximos pasos.
- `CHANGELOG.md`: lineas 1-fin, alta de historial secuencial y resumido.
- `docs/registro-continuidad.md`: lineas 1-fin, alta de bitacora exhaustiva con reconstruccion historica.

### Razones del cambio

- Evitar perdida de contexto tras apagones o interrupciones.
- Dejar trazabilidad operativa usando solo archivos del repositorio.
- Establecer un punto unico de verdad para estado, historial y reanudacion.

### Problemas resueltos

- Falta de registro secuencial de modificaciones.
- Ausencia de una guia de continuidad para el siguiente operador.
- Falta de enlaces cruzados entre documentos de estado e historial.

### Dependencias y configuracion

- Dependencias anadidas o eliminadas: ninguna.
- Configuraciones alteradas: ninguna de ejecucion; solo se anade estructura documental.

### Estado del proyecto

- Aplicacion funcional sin cambios de logica.
- Repositorio documentado para continuidad inmediata.
- Build validado correctamente con `powershell -NoProfile -Command "npm.cmd run build"`.
- Quedan cambios documentales locales pendientes de commit.
- Siguiente referencia recomendada: `docs/registro-continuidad.md`.

## [0002] 2026-04-07 21:01:44 +02:00 - chore: ignore local vercel env files

### Contexto previo

El proyecto ya contaba con la aplicacion inicial y necesitaba ajustar el control de archivos locales generados por despliegue o configuraciones privadas.

### Cambios realizados

- `.gitignore`: se anaden exclusiones para `.vercel` y `*.env.local` en el tramo final del archivo.

### Razones del cambio

- Evitar subir configuracion local sensible o ruido de despliegue.
- Mantener el repositorio limpio al trabajar con Vercel.

### Problemas resueltos

- Riesgo de versionar archivos locales de entorno.
- Posible contaminacion del historial con artefactos no compartibles.

### Dependencias y configuracion

- Dependencias anadidas o eliminadas: ninguna.
- Configuraciones alteradas: reglas de ignorado Git para entorno local.

### Estado del proyecto

- La aplicacion permanece igual a nivel funcional.
- El control de versiones queda mas seguro para despliegues locales.

## [0001] 2026-04-07 20:56:54 +02:00 - feat: initial nutrition planner app

### Contexto previo

Arranque del repositorio con la primera version funcional del planificador nutricional.

### Cambios realizados

- Se crean la base de la SPA en React, TypeScript y Vite.
- Se anaden interfaz, motor de generacion, catalogo local, tipos y estilos.
- Se incorpora documentacion tecnica, manual de usuario y mantenimiento.
- Se configura build, TypeScript, Vite y dependencias iniciales.

### Razones del cambio

- Construir un MVP autosuficiente sin depender de APIs externas.
- Permitir generacion mensual de menus, validacion nutricional y lista de compra.
- Preparar despliegue estatico y mantenimiento local del catalogo.

### Problemas resueltos

- Ausencia total de producto inicial.
- Falta de una base local para precios, recetas y disponibilidad.
- Falta de documentacion minima de uso y mantenimiento.

### Dependencias y configuracion

- Dependencias runtime anadidas: `react`, `react-dom`, `recharts`.
- Dependencias de desarrollo anadidas: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`.
- Configuraciones alteradas: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `.gitignore`.

### Estado del proyecto

- Queda disponible una primera version utilizable del planificador nutricional.
- El detalle exhaustivo de archivos y decisiones tecnicas queda registrado en `docs/registro-continuidad.md`.

