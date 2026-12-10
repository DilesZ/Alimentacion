# Planificador Nutricional Saludable

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-green.svg)](./LICENSE)

Aplicacion web en React + TypeScript para generar planes mensuales de alimentacion saludable con validacion nutricional, recetas, lista de compra y estimacion de coste para Mercadona y Consum de Paiporta.

Demo en vivo: https://alimentacion-saludable-paiporta.vercel.app

## Que hace la app hoy

- Genera un plan mensual de 30 o 31 dias, con 5 comidas por dia (desayuno, media mañana, comida, merienda y cena), para 1 a 8 personas.
- Valida la cobertura nutricional del plan frente a los objetivos diarios y estima su coste mensual.
- Ofrece una biblioteca de recetas con buscador y filtros por tipo de comida y dieta, con porciones escalables y video cuando la receta tiene un video configurado.
- Cada receta lleva una ilustración de plato propia (SVG generado en el build, sin fotos externas) que se ve en Inicio como miniatura de la fila del día, en su tarjeta de Calendario y Recetas y en el detalle de la receta; un día libre de comer fuera lleva una bolsa para llevar en vez de un plato.
- Muestra el plan en un calendario mensual por dias y genera una lista de la compra agrupada por secciones.
- Permite marcar un dia como «Comer fuera» (comida o cena: Chino, Burger King, Telepizza o kcal a mano) y reequilibra los dias restantes del mes para que el total mensual no se mueva; la comida externa no entra en la lista de la compra y solo aporta kcal (macros no estimados).
- Permite exportar e importar una copia de seguridad de todos los datos (configuración del plan, fechas, días de comer fuera, recetas cambiadas a mano y carrito) como archivo JSON, desde el pie de página; la importación se valida entera antes de aplicar y pide confirmación. No hay cuentas ni sincronización: la copia es la alternativa gratuita.
- La configuración del plan generado (personas, días, presupuesto, modo de vida, restricciones y preferencias) se guarda y sobrevive a la recarga; antes, al recargar, el plan volvía siempre a los valores por defecto.
- En Inicio, el anillo enseña lo que queda del día (kcal y gramos por macro restantes, con lo consumido en pequeño) y la siguiente comida por hora se destaca en las filas («Ahora toca»), con marca local de «hecha» por comida que no cambia el plan. La tira de días va por semanas, con «Hoy» fijo, y el día elegido persiste al navegar.
- «Generar nuevo plan» pregunta antes si hay recetas cambiadas a mano o días libres que se perderían; si el formulario no cambió, no se pierde nada y no se pregunta. El pie de página dice las fechas del plan y enlaza a la configuración.
- La primera vez que se abre la app en un navegador nuevo, un asistente de 3 pasos pregunta personas, modo de vida y presupuesto antes de generar el plan; si ya hay un plan, no aparece. Cambiar una receta enseña antes cuánto cambia el día (kcal, macros, tiempo y precio) y pide confirmar; «Cancelar» cierra el selector sin cambiar nada. En Recetas, el detalle se abre como panel lateral en escritorio y tiene un «Modo cocina» que enseña los pasos uno a uno en grande; la dirección lleva la receta (`?receta=...`) y el detalle sigue a la dirección también al navegar dentro de la app. En Compras se pueden tachar los productos comprados (sin tocar totales ni carrito) y exportar la lista del mes como texto o CSV (no es la copia de seguridad). Al cambiar de día o de semana se ven esqueletos breves en lugar de un salto brusco.
- La cobertura de nutrientes enseña sin desplegar los 3 nutrientes a vigilar del mes (los más bajos entre fibra y micronutrientes). Las líneas de metadatos de las 4 vistas separan los datos solo con el espacio del CSS (flex con gap, sin glifo «·» entre ellos), así que ninguna línea puede empezar ni terminar con un separador suelto al partir. Las píldoras de preferencias de «Configura tu plan» usan la misma píldora que las de restricciones. El botón «Generar nuevo plan» mide su contenido en las dos direcciones (no se estira en su celda de la rejilla).
- Todo funciona con un catalogo local (`src/data/catalog.ts`): no hay cuentas de usuario, ni backend, ni APIs externas en tiempo real.

## Documentacion de continuidad

Este repositorio incluye un sistema de documentacion preparado para apagones, cortes de sesion o retomadas sin contexto previo.

- `CHANGELOG.md`: historial secuencial de cambios del proyecto con contexto, archivos afectados y estado resultante.
- `docs/registro-continuidad.md`: bitacora exhaustiva para reanudar el trabajo usando solo el repositorio y esta documentacion.
- `docs/tecnica.md`: arquitectura, algoritmo y decisiones de implementacion.
- `docs/manual-usuario.md`: uso funcional de la aplicacion.
- `docs/mantenimiento.md`: mantenimiento operativo de precios, disponibilidad y datos.

Regla de continuidad para futuros cambios:

1. Registrar una nueva entrada numerada y timestampada en `docs/registro-continuidad.md`.
2. Reflejar el mismo cambio en `CHANGELOG.md`.
3. Actualizar este `README.md` si cambia el estado general del proyecto, la arquitectura, las dependencias o la configuracion.

## Estado del proyecto

- Tipo de aplicacion: SPA con Vite, React 18, TypeScript y `react-router-dom`.
- Arquitectura actual: aplicacion dividida en paginas independientes con routing cliente.
- Rutas principales: `/`, `/recetas`, `/calendario` y `/compras`.
- Estado funcional: genera planes de 30 o 31 dias con 5 comidas por dia y los distribuye en vistas especializadas.
- Valor por defecto al cargar: 1 persona, 30 días, 250€ por persona y mes, modo de vida Pasivo (se puede cambiar entre 1 y 8 personas en el formulario, y el modo de vida entre Pasivo, Poco activo, Activo y Muy activo).
- Cobertura actual: calorias, macronutrientes y micronutrientes principales.
- Fuente de datos: catalogo local en `src/data/catalog.ts`.
- Integraciones externas: ninguna obligatoria. El vídeo de YouTube solo se muestra si su ID está verificado como público y adecuado (hoy ninguno lo está: el único ID del catálogo era un vídeo privado y se eliminó en [0026-C-c]); sin vídeo verificado no hay ninguna petición a YouTube.
- Despliegue: Vercel (plan gratuito) con `vercel.json`. La app esta publicada en https://alimentacion-saludable-paiporta.vercel.app y cada subida a `main` la redespliega.
- UX actual: menu responsive con hamburguesa, breadcrumbs, transiciones suaves, hover states y layouts adaptativos por breakpoint.
- Diseño actual [0009]: sistema de diseño propio con paleta crema/verde/ámbar, tipografías Fraunces (titulares) e Inter (cuerpo), tarjetas con sombra suave y bordes redondeados, cabecera con marca de hoja, heroes con kicker y tarjetas de resumen en las 4 vistas.
- Rendimiento actual: lazy loading de paginas, imagenes SVG generadas localmente, metadatos dinamicos por ruta, `service worker` basico y build validado.
- Validacion actual: build verificado con `npm run build`; tests con `npm test` (259 tests: 76 del generador, 13 de ellos de comer fuera con reequilibrio [0024] y su corrección [0025], 19 de fechas reales [0026-C-a], 5 de ilustraciones de plato [0026-C-b], 5 de galería por pasos y vídeo [0026-C-c], 11 de filas compactas del día [0026-C-d], 14 de copia de seguridad [0026-C-e], 38 del pulido [0027], 6 de las correcciones [0028] y [0029], 33 del flujo [0030], 14 del enlace profundo y «Cancelar» [0031], 7 del historial en Recetas [0032], 7 del anillo y la pastilla del hero [0033], 6 de miniaturas de paso [0034], 9 de realismo de recetas [0036], 3 de horario de comidas en Inicio [0037] y 6 de vista móvil a 390 px [0038]; en [0039] se actualizan los anclajes sin tests nuevos: los 4 modos dentro de ±5 %, techo vegano 3662,6 kcal/día, 118 recetas, máx. 880 kcal y 3,2 € por ración; en [0040] se actualizan los anclajes sin tests nuevos: techo vegano 3634,4 kcal/día, galería mín(pasos, 6) con 724 pasos y 677 imágenes, día 1 en 2148 kcal redondeado, tope de tiempo del generador 25 min) y CI en GitHub Actions en cada push a `main`.

## Despliegue en Vercel (gratuito)

- Conecta el repositorio en Vercel con el framework **Vite** (se detecta automáticamente).
- `vercel.json` ya incluye el build (`npm run build`), el directorio de salida (`dist`) y la redirección de todas las rutas a `/index.html`, para que `/recetas`, `/calendario` y `/compras` no den 404 al recargar.
- No requiere variables de entorno: la app funciona solo con el catálogo local.
- Licencia: MIT (ver `LICENSE`).

## Contexto previo

El proyecto nacio como una SPA monolitica concentrada en `src/App.tsx`, con una sola vista que mezclaba generacion del plan, recetas, calendario y compra mensual. Posteriormente se anadio una bitacora de continuidad para registrar cada cambio y facilitar la reanudacion tras interrupciones.

## Cambios realizados

- Se divide la aplicacion en paginas independientes: inicio, recetas, calendario y compras.
- Se incorpora navegacion responsive con menu principal en escritorio y barra inferior fija en movil (sin hamburguesa ni breadcrumbs).
- Se anade estado compartido del plan mensual para reutilizar la misma generacion en todas las vistas.
- Se implementan metadatos por ruta, lazy loading de paginas e imagenes y una base de optimizacion para carga rapida.
- Se amplian las recetas con porciones escalables y galeria por pasos.
- Se activa soporte offline basico con `service worker` y manifiesto web.
- Se mantiene la capa documental de continuidad con enlaces cruzados entre `README.md`, `CHANGELOG.md` y `docs/registro-continuidad.md`.
- Se añade licencia MIT, `vercel.json` para SPA, metadatos SEO (Open Graph y Twitter Card), `robots.txt` y `sitemap.xml`, exportación a PDF del plan mensual y de la lista de la compra (imprimir desde el navegador) y persistencia en `localStorage` del carrito y de los cambios manuales de recetas del calendario.
- Se cambia el valor por defecto del plan a 1 persona (antes 2); el presupuesto sigue siendo 250€ por persona y mes.
- Mejora profunda: compra coherente con el calendario (boosters y cambios manuales incluidos), SEO con el dominio real, accesibilidad (skip link, foco visible, contraste) y PWA real (manifiesto y service worker v2).
- Continuación [0008]: iconos PNG 192/512 y favicon.ico generados en el build (`scripts/generate-icons.mjs` con `prebuild`); etiquetas `htmlFor` y `aria-live` en Inicio y Recetas; calendario con título completo a 2 líneas y «Cambiar receta» con lista de recetas elegibles; boosters con dosis calculada desde el déficit (tope 25 % del objetivo diario) y 18 recetas nuevas (50 → 68), con el plan vegano ya generable; tests del generador (`npm test`, 15 tests) y CI en GitHub Actions; `recharts` eliminado (sin uso).
- Rediseño completo [0009]: sistema de diseño nuevo (paleta crema, verde hoja `#2F7D4F`, ámbar y terracota; Fraunces + Inter), cabecera con marca de hoja, heroes y tarjetas de resumen rediseñados en Inicio, Recetas, Calendario y Compras, galería de recetas con imagen y coste por porción, tira semanal en el calendario, y accesibilidad e impresión intactas.
- Rediseño profundo [0010]: el [0009] fue solo un cambio de piel y David lo rechazó; esta vez nueva arquitectura de información (la vista principal es EL DÍA de hoy, el mes es secundario), `styles.css` reescrito desde cero (blanco limpio, solo Inter, acento teal sobrio `#0f766e`), navegación inferior en móvil, anillo de kcal y macros con proteína primero en Inicio, tira semanal en Calendario, tarjetas grandes en Recetas y compra escaneable; modelos: Lifesum, Yazio, MacroFactor, Lose It!, Noom, Cal AI y Nutrola (patrones, sin copiar marcas). Funcionalidad, datos, accesibilidad e impresión intactos.
- Corrección visual [0011]: los 8 defectos vistos en navegador tras el [0010] — tarjetas sin zona de imagen gris (no se fingen fotos), textos con separadores reales (`3 min · 626 kcal · 0,85 €`), etiquetas únicas dentro del flujo, cabecera 100 % opaca, ancho máximo 1280 px, toolbar con alturas iguales, steppers de 40 px con deshabilitado visible y resumen del carrito arriba; `npm test` 15/15 y build en verde.
- Corrección [0012]: causa raíz del sitio sin estilos — prosa fuera de comentario tras el bloque inicial de `src/styles.css` que descartaba la regla `:root` con todas las variables (el build no valida CSS); cabecera CSS corregida y resto del CSS revisado, solape del anillo de Inicio (“131%”) corregido y espacio antes del € en los 20 importes pegados de Inicio y Compras (“243 €”, “0 €”).
- Pulido [0013]: botón “Hoy” completo en la tira de días (de `grid` a `flex`), barra de scroll fina y discreta, tarjeta “Cómo va tu día” en dos columnas, botones “Cambiar” y “Cambiar receta” con caja y contraste (`btn--secondary`), filtro por tipo solo con pastillas en Recetas, receta seleccionada visible, etiquetas “Vegetariano” con más contraste y filas de Compras con jerarquía y estado visible; móvil solo revisado por código.
- Remate móvil [0014]: stepper de Compras encerrado en una sola caja tipo píldora, filas de Compras reestructuradas en móvil sin huecos muertos, disponibilidad y alternativas a ancho completo, separación entre grupos de categoría, degradado de pista de scroll en las tiras de días y en los chips de Recetas, y espacios irrompibles entre número y unidad (33 casos) para que no se peguen como “2808kcal”; móvil solo revisado por código.
- Corrección [0015]: desbordamiento horizontal de Recetas en móvil corregido en su causa (la fila de chips con `nowrap` aportaba ~604 px de min-content y ensanchaba el documento a 620 px en viewport de 320–390 px; guardas `min-width: 0` en los hijos de rejilla), fades de scroll de 28 a 48 px para que se vean, tarjetas de día del Calendario a 112 px en móvil para que el valor kcal quepa entero, y ortografía del catálogo (67 líneas: «Media mañana», «económica», «plátano», «Brócoli», «Salmón», «Jamón», secciones «Panadería», «Dietéticos», «Charcutería», «Pescadería», «Carnicería»); sin `overflow-x: hidden` como parche.
- Corrección [0016]: etiquetas de Recetas legibles y sin duplicar (mapa de etiqueta visible: «sin_gluten» → «Sin gluten», capitalización unificada; si la receta es vegana ya no se muestra también «vegetariano» y si el título ya dice «vegana» no se repite la etiqueta, solo en el renderizado, sin tocar claves ni filtros), pastilla de categoría de ancho ajustado al texto, scrollbar de los chips más discreta (pulgar 4 px) y estadísticas de Compras en rejilla compacta 2×2 en móvil (son 4 tarjetas, no 3).
- Corrección [0017]: restos de Calendario en móvil — pastilla de categoría corta también en las tarjetas de detalle del día (misma causa que en Recetas: hijo de rejilla que estira), estadísticas del Calendario en rejilla compacta 2+1 en móvil (3 columnas descartado por medida: «Semana 1» no cabe) y badge «Por persona» de Compras en una sola línea (0,65rem, sin recortar el texto; «Por encima del presupuesto» queda ajustado a 360 px y con guarda ≤346 px para no crear scroll horizontal a 320 px).
- Corrección [0018]: badge «Por persona» de Compras con texto corto — «Dentro del presupuesto» → «En presupuesto» y «Por encima del presupuesto» → «Sobre presupuesto» (solo el texto del badge en `src/pages/ShoppingPage.tsx`, sin tocar CSS; resuelve el matiz de [0017]: el texto largo se salía ~9 px de la tarjeta a 360 px).
- Modos de vida [0020]: 4 modos por nivel de actividad (Pasivo / Sedentario, Poco activo, Activo y Muy activo) que cambian el objetivo diario por persona — Pasivo 2150 kcal / 95 g proteína / 280 g hidratos / 72 g grasa, Poco activo 2380 / 105 / 310 / 80, Activo 2690 / 119 / 351 / 90 y Muy activo 3070 / 136 / 400 / 103 (fibra 30 g y micronutrientes iguales en todos) — y el orden de las recetas: sin sesgo en Pasivo, por kcal/ración en Poco activo y por densidad proteica (g proteína / 100 kcal) en Activo y Muy activo. Se elige en "Configura tu plan" en Inicio (modo Pasivo por defecto) y se muestra en el hero de Inicio y Calendario; tests del generador 15 → 30.
- Ajuste a la kcal objetivo [0021]: el plan generado queda cerca del objetivo en los 4 modos (medias 2152/2378/2683/3052 kcal, 99,4–100,1 %; todos los días dentro de ±5 %) gracias a la selección por presupuesto — las 4 recetas del día se eligen juntas contra el objetivo, con pesos por franja 25/30/20/25, penalización por repetir recetas y coste como criterio secundario (compra 202/210/222/246 €, dentro de 250 €) — y a los topes de kcal en boosters (50 kcal por booster, 100 kcal en total al día: de +370 a 52–100 kcal/día). Los hidratos subieron para que los macros sumen la kcal del objetivo (antes sumaban un 5,7 % menos). Compromiso documentado: zinc (58–85 %) y vitamina E (56–64 %) quedan sin booster porque sus dosis eficaces cuestan 58–271 kcal/día; vegano Activo/Muy activo no llega al objetivo por techo del catálogo (máx. 2305 kcal/día). Tests del generador 30 → 54.
- Corrección [0019]: badge de Inicio con texto corto — «Dentro del presupuesto» → «En presupuesto» y «Por encima del presupuesto» → «Sobre presupuesto» (unificación con el badge de Compras desde [0018]; cambio en el mapa `budgetStatusLabel` de `src/app/PlannerProvider.tsx`, líneas 22 y 24, sin tocar CSS; «Muy ajustado» no cambia; el manual de usuario se actualiza con los dos valores nuevos).
- Todo airfryer y desayunos ligeros [0022]: las 68 recetas pasan a cocinarse en airfryer (mismos IDs, tag «airfryer» automático, pasos con temperatura en °C y minutos; fuera sopas, pastas, arroces cocidos, ensaladas crudas y yogures/batidos sin cocinar) y los 14 desayunos bajan a ~150-200 kcal (media 184 kcal, ninguno por encima de 250). Pesos por franja 7/34/24/35 (medias reales 184/866/618/887 kcal), boosters movidos del desayuno a la comida (tope por booster 50 → 90 kcal/día y total 100 → 170 kcal/día, para que quepa la leche del calcio), penalización por repetir recetas 100 → 50 kcal y peso del coste 70 → 100. El plan sigue cerca del objetivo en los 4 modos (medias 2151/2377/2687/3052 kcal, 99,4–100,0 %; todos los días dentro de ±5 %; compra 212/216/219/235 €, dentro de 250 €) y el vegano ya llega a Activo (100,5 %; techo 3057 kcal/día, Muy activo queda en 94,7 %). Compromiso documentado: el calcio baja (Pasivo 99 % → 76 %; vegetariano-Pasivo 42 %) porque desaparecen la leche y el yogur de los desayunos, la B12 vegana queda en 25 % (sin levadura nutricional) y la vitamina D en 37–52 %; el zinc mejora (58 % → 85 %) y la vitamina E también (64 % → 77 %). La variedad por franja baja a 6 recetas distintas como mínimo en Pasivo (antes 8) porque el catálogo es bimodal por franja. Tests del generador 54 → 61.
- Corrección [0023]: la auditoría de títulos encontró 4 duplicados exactos (no solo el de la tostada): se renombra una receta de cada par con su título según sus ingredientes reales (`snack-yogur-fruta` → «Tostada en airfryer con huevo, queso y patata»; `snack-fruta-chocolate` → «Manzana asada en airfryer con cacao y almendras», con cacao 10 g y almendras 20 g; `snack-barrita` → «Plátano asado en airfryer con cacao y chía», con chía 15 g; `snack-yogurt` → «Garbanzos crujientes en airfryer para picar»), mismos IDs y test nuevo que falla si algún título se repite. La pastilla «Airfryer» aparece también en las tarjetas de Inicio y Calendario (antes solo en Recetas: esas páginas construían los badges a mano y nunca renderizaban `recipe.tags`). El «·» colgando de las metadatos se corrige en su causa: cada dato va en `.meta-item` (`white-space: nowrap`) con el separador por delante, así la línea solo parte entre datos. El plan sigue cerca del objetivo en los 4 modos (medias 2153/2379/2687/3052 kcal, 99,4–100,1 %; todos los días dentro de ±5 %; compra 204/211/219/235 €). Matiz: vegano-Pasivo pasa a 29/30 días dentro de ±5 % (media 100,4 %, mejor que el 101,0 % anterior) y el calcio de Pasivo a 74,0 %. El conteo «90 recetas» de la primera visita no tiene causa en el código (ambos contadores leen el mismo catálogo de 68 y el historial nunca tuvo 90), así que no se toca nada por ello. Tests del generador 61 → 63.
- Día libre «Comer fuera» con reequilibrio mensual [0024]: en el Calendario se puede marcar la comida o la cena de un día como comer fuera (Chino 900 kcal, Burger King 1100 kcal, Telepizza 1000 kcal o Personalizado con 300–2500 kcal a mano); esa comida deja de contar en la lista de la compra y el resto del mes se regenera con un objetivo diario nuevo — presupuesto mensual restante entre días restantes, con suelo de 1500 kcal/día — para que el total del mes no se mueva. La comida externa aporta solo kcal: sus macros y micros quedan a 0 y la UI lo dice («Macros no estimados»), así que ese día la proteína cae (ej. cena Burger King en Pasivo: día 2707 kcal, 125,9 % del objetivo, con 66,6 g de proteína, 70,1 %; si es la comida, 43,0 g, 45,3 %). Los días libres viven en el `PlannerProvider` (persistentes en `localStorage`, clave `alimentacion:eat-out-v1`) y los boosters nunca entran en la comida externa (si es la comida, van a la cena; si es la cena, van a la comida); los cambios manuales de receta («Cambiar receta») se conservan al marcar un día libre y no pueden sustituir una comida externa. Medido: con cena Burger King el día 10 en Pasivo el mes queda en 64501/64500 kcal (100,0 %) y los días 11–30 bajan a una media de 2111 kcal/día (antes 2151); en Activo 80695/80700 (100,0 %, días restantes a 2688); con tres días libres (chino + Telepizza + Burger King) el mes queda en 100,0 % y la proteína mensual baja de 111,9 % a 104,7 %; el día libre el último día del mes no se puede compensar (mes 100,9 %, te pasas 601 kcal) y con cinco cenas de 2500 kcal el suelo de 1500 impide compensar (mes 111,7 %). Sin días libres el plan no cambia: medias 2151/2380/2690/3070 kcal (100,0 % en los 4 modos, 30/30 días dentro de ±5 %; vegano-Pasivo vuelve a 30/30), compra 206/210/220/236 €. Tests del generador 63 → 72.
- Corrección [0025] del día libre: al marcar un día libre solo cambia la comida sustituida de ese día (las demás comidas salen las mismas que sin día libre, por selección «sombra» de las 4 franjas en el generador) y al quitarlo el plan vuelve exactamente al plan base, día a día, porque los boosters se planifican sobre el plan base y el generador es determinista. Cada día de la tira del Calendario muestra su propio objetivo reequilibrado («Objetivo 2134 kcal») y «Restablecer cambios manuales» se activa también con días libres y al pulsarlo quita días libres y cambios manuales. Causa raíz: [0024] reoptimizaba solo las franjas libres contra la suma de sus presupuestos (la comida del día 1 bajaba de Garbanzos 894 kcal a Hamburguesa de lentejas 832 kcal sin avisar) y planificaba los boosters sobre el plan con días libres (la reserva pasaba de 168,4 a 87,8 kcal/día con Burger King el día 10, moviendo la selección de todos los días). El defecto 1 tal como se reportó (días 2–7 en 2147/2144/2150/2156/2149/2148 antes de quitar) no es reproducible por ningún camino del código y se documenta como probable lectura errónea en la comprobación visual, no como error de la app. Sin días libres las medidas no se mueven respecto a [0024]. Tests del generador 72 → 76.
- Fechas reales del plan [0026-C-a] (nivel C, pieza C-a de la propuesta [0026]): el día 1 del plan es hoy, con su fecha real, y el plan avanza con el calendario: la tira del Calendario muestra «mar 8 dic» en cada día y «Hoy» solo en el día real de hoy (antes era el primero de la semana visible, así que en la semana 2 «Hoy» era el día 8); Inicio muestra la fecha larga del día seleccionado y cada pastilla su fecha; las semanas de Compras muestran su rango («Semana 1 · 8–14 dic»); el ciclo va del día 1 al último (ej. 8 dic 2026 – 6 ene 2027) y cuando termina la app lo dice y ofrece empezar un plan nuevo hoy. El anclaje se guarda en `localStorage` (`alimentacion:plan-start-v1`); regenerar nunca lo mueve y regenerar sin cambios ya no borra los cambios manuales de receta (se comparan por contenido, no por identidad). «Empezar el plan hoy» solo se hace con aceptación explícita y reasigna días libres y cambios manuales POR FECHA (un Burger King del 17 dic sigue siendo el 17 dic aunque pase del día 10 al día 5; lo anterior a hoy se pierde y se avisa cuántos se conservan y cuántos se pierden). Sin días libres el plan no se mueve respecto a [0025] (Pasivo 2150,7 kcal, 206 €). Tests 76 → 95 (19 nuevos de fechas).
- Ilustraciones de plato por receta [0026-C-b] (nivel C, pieza C-b de la propuesta [0026]): cada una de las 68 recetas muestra una ilustración SVG propia en su tarjeta (Inicio, Calendario y Recetas) y en el detalle de Recetas: un plato sobre el degradado del color de su hueco, con un pictograma simple del ingrediente principal (tostada, huevo, garbanzos, pollo, tofu…) y tenedor y cuchillo a los lados; sin texto dentro de la imagen (el título ya está en la tarjeta) y sin URLs externas. Decisión documentada: fotos CC de Wikimedia Commons solo existen para una minoría de platos genéricos (tortilla de patatas, hummus, sardinas) y ninguna se parece al plato concreto en airfryer («Pollo en airfryer con boniato, brócoli y pan»); para «Garbanzos crujientes en airfryer» no hay ninguna foto CC, solo fotos con copyright de blogs y Cookpad. Curar 68 fotos con licencia, descarga y recorte queda como trabajo futuro, con la lista de candidatas en `docs/tecnica.md`. Un día libre de comer fuera lleva su propia ilustración (una bolsa para llevar, distinta en comida y cena y distinta de cualquier receta) porque el plato no es uno concreto. La ilustración es una función pura y determinista (`src/lib/recipeArt.ts`, con caché por receta): la misma receta da siempre el mismo data URI (~3 KB por ilustración, 200 KB las 68 juntas; el chunk que se sirve es de 9 KB, 2,6 KB gzip). Las listas para elegir otra receta siguen siendo solo texto, a propósito: con una imagen 16/9 por candidata la lista se haría larguísima y dejaría de ser escaneable. Sin días libres el plan no se mueve respecto a [0026-C-a] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos) y el escenario Burger King día 1 sigue intacto (2622 kcal, al quitarlo base exacto). Tests 95 → 100 (5 nuevos de ilustraciones).
- Galería por pasos y vídeo en el detalle de receta [0026-C-c] (nivel C, pieza C-c de la propuesta [0026]): el detalle de cada receta muestra su galería por pasos (`recipe.gallery`, ya construida en el catálogo y sin renderizar hasta ahora): una miniatura junto a cada paso de la Preparación, 68/68 recetas con galería, 272 pasos y 272 imágenes, 0 pasos sin imagen. El vídeo solo se muestra si su ID está verificado como público y adecuado (`src/lib/recipeMedia.ts`, única puerta: `getVerifiedVideoId`): hoy ninguna receta tiene vídeo verificado, así que no se muestra ningún reproductor. El único ID que traía el catálogo, `o3SxDMZTuKs` («Garbanzos crujientes en airfryer para picar», `snack-yogurt`), se verificó el 2026-12-09 con yt-dlp (dos clientes de reproductor; un vídeo público de control sí resolvió): es un vídeo PRIVADO de YouTube y no lo puede reproducir nadie sin el permiso del propietario, así que se eliminó del catálogo y la lista de verificados queda vacía a propósito. Cuando haya un vídeo verificado, el detalle lo mostrará con portada y botón «Ver vídeo» que carga el reproductor al pulsar (click-to-load, sin autoplay, modo de privacidad mejorada de YouTube, sin peticiones a YouTube al abrir el detalle). Además, al pulsar una tarjeta de Recetas la vista se desplaza suavemente hasta el detalle (antes no bajaba y había que buscarlo tras las 68 tarjetas; al entrar o filtrar no se desplaza nada). Sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos) y el escenario Burger King día 1 sigue intacto (2622 kcal, al quitarlo base exacto). Tests 100 → 105 (5 nuevos de galería/vídeo).
- Filas compactas del día en Inicio [0026-C-d] (nivel C, pieza C-d de la propuesta [0026]): Inicio muestra el día como 4 filas compactas estilo diario (MyFitnessPal) en vez de 4 tarjetas grandes: miniatura de 56 px con la ilustración de plato de [0026-C-b], primera línea «nombre · ración · kcal» y segunda línea con proteína, hidratos, grasas y minutos; el anillo y los totales del día no cambian. Desde cada fila se puede cambiar la receta (mismo panel de candidatas), marcar comer fuera en comida/cena (enlaza al Calendario, donde se marca como hasta ahora) y ver el detalle de la receta (el título enlaza a Recetas con `?receta=<id>`, y la URL sigue a la receta elegida). Sin días libres el plan no se mueve respecto a [0026-C-b] (Pasivo 2150,7 kcal, 206,03 €; resto de modos idénticos) y el escenario Burger King día 1 sigue intacto (2622 kcal, al quitarlo base exacto). Las filas no pierden información respecto a las tarjetas: misma receta, mismas kcal y mismos macros los 30 días (medido y con tests). Tests 105 → 116 (11 nuevos de filas y enlace profundo).
## Arranque local

```bash
npm install
npm run dev
```

## Build de produccion

```bash
npm run build
```

## Dependencias y configuracion actual

- Dependencias runtime declaradas en `package.json`: `react`, `react-dom`, `react-router-dom`.
- Dependencias de desarrollo: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`.
- Scripts disponibles:
  - `npm run dev`
  - `npm run build`
  - `npm run preview`
  - `npm test`
- Configuracion relevante:
  - `index.html` con metadatos base SEO y responsive.
  - `tsconfig.json` y `tsconfig.node.json` para compilacion TypeScript.
  - `vite.config.ts` para la configuracion del bundler.
  - `.gitignore` preparado para excluir `node_modules`, `dist`, `.vercel`, archivos `*.tsbuildinfo` y entornos locales `*.env.local`.

## Estructura clave

- `src/App.tsx`: router principal con carga diferida de paginas.
- `src/app/PlannerProvider.tsx`: estado compartido del plan mensual y parametros del generador.
- `src/app/usePageMeta.ts`: metadatos por ruta y precarga de recursos criticos.
- `src/components/MainLayout.tsx`: layout global con menu principal en escritorio y barra inferior fija en movil.
- `src/data/catalog.ts`: catalogo local de alimentos, precios, disponibilidad y recetas.
- `src/lib/generator.ts`: motor de generacion de menus, validacion, boosters y compra.
- `src/lib/media.ts`: ilustraciones SVG locales para paginas y recetas.
- `src/lib/nutrition.ts`: objetivos diarios, agregacion y utilidades nutricionales.
- `src/pages/HomePage.tsx`: generacion del plan.
- `src/pages/RecipesPage.tsx`: buscador, filtros por tipo y dieta, detalle con porciones escalables y video cuando existe.
- `src/pages/CalendarPage.tsx`: plan mensual por dias.
- `src/pages/ShoppingPage.tsx`: lista de la compra agrupada por secciones.
- `src/types.ts`: tipos compartidos del dominio.
- `docs/tecnica.md`: detalle tecnico de arquitectura y algoritmo.
- `docs/manual-usuario.md`: guia funcional para uso diario.
- `docs/mantenimiento.md`: proceso de actualizacion de precios y surtido.
- `docs/registro-continuidad.md`: bitacora de continuidad del trabajo.
- `CHANGELOG.md`: historial resumido y enlazado.

## Proximos pasos pendientes

- Persistir cambios manuales del calendario y del carrito entre sesiones. (Hecho: el carrito, la semana elegida y los cambios de recetas del calendario se guardan en `localStorage`.)
- Evaluar persistencia de datos y cuentas de usuario.
- Definir una estrategia de actualizacion semiautomatica del catalogo de supermercados.
- Valorar exportacion a PDF del plan mensual y de la lista de compra. (Hecho: botones «Imprimir plan mensual» e «Imprimir lista de la compra» con CSS de impresión dedicado.)
- Revisar si conviene separar el catalogo nutricional y el de precios en archivos independientes.

