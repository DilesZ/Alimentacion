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
