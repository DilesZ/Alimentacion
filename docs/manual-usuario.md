# Manual de usuario

## Objetivo

Crear un plan mensual de alimentacion saludable para una o varias personas, con recetas, validacion nutricional y compra organizada.

## Pasos de uso

1. Indicar el numero de personas.
2. Elegir si el mes tiene 30 o 31 dias.
3. Introducir el presupuesto mensual maximo.
4. Marcar restricciones:
   - vegetariano;
   - vegano;
   - sin gluten.
5. Escribir alergias separadas por comas si existen.
6. Elegir el modo de vida (Pasivo, Poco activo, Activo o Muy activo; por defecto Pasivo).
7. Marcar preferencias si quieres: Mediterránea, Alto en proteína, Rápido o Vegetal. El plan prefiere recetas que encajen con lo que marques; no cambia nada más.
8. Pulsar `Generar nuevo plan`.

Las preferencias se cambian en `Configura tu plan`, al final de Inicio (o con el botón `Configurar plan` del hero, arriba del todo). Si generas un plan nuevo con cambios en la configuración y tienes recetas cambiadas a mano, la app te pregunta antes de generar: al aceptar, esos cambios se pierden (el plan nuevo los sustituye). Si generas sin cambiar nada, no se pierde nada y no se pregunta.

La primera vez que abres la app en este navegador, antes del plan te hace 3 preguntas: cuántas personas, qué modo de vida y cuánto presupuesto. Al terminar, genera el plan con esos valores. Dice «Puedes cambiarlo luego en Configura tu plan»: todo se puede cambiar después, en «Configura tu plan» al final de Inicio. Si ya tienes un plan (porque ya usabas la app), no aparece: tu plan no se borra ni se regenera. También se puede saltar sin responder.

## Modo de vida

El modo de vida ajusta el plan a tu nivel de actividad habitual. Cambia el objetivo diario por persona y el orden en que aparecen las recetas; no cambia la dieta, las alergias, el presupuesto ni el número de personas. Hay que pulsar `Generar plan` para aplicarlo.

| Modo de vida | kcal/día | Proteína | Hidratos | Grasa |
| --- | ---: | ---: | ---: | ---: |
| Pasivo / Sedentario (sin ejercicio, trabajo de despacho) | 2150 | 95 g | 280 g | 72 g |
| Poco activo (paseos y 1-2 días de ejercicio ligero a la semana) | 2380 | 105 g | 310 g | 80 g |
| Activo (ejercicio 3-5 días a la semana) | 2690 | 119 g | 351 g | 90 g |
| Muy activo (entrenamiento intenso casi a diario) | 3070 | 136 g | 400 g | 103 g |

La fibra (30 g al día) y los micronutrientes tienen el mismo objetivo en todos los modos. En cuanto a las recetas: en modo Pasivo el menú no cambia; en Poco activo aparecen antes las recetas más energéticas; en Activo y Muy activo aparecen antes las recetas con más proteína por cada 100 kcal **y recetas más energéticas con el tag «alta-energia» que solo existen para esos dos modos** (50 recetas densas: desayunos de 272-548 kcal, comidas de hasta 873 kcal y cenas de hasta 874 kcal; en Pasivo y Poco activo nunca se sirven, así que el desayuno sigue siendo ligero). El modo activo se muestra en la parte superior de Inicio y del Calendario.

## Comer fuera (día libre)

Si un día vas a comer fuera (chino, Burger King, Telepizza...), no hace falta romper el plan del mes: en el Calendario, en el día elegido, pulsa `Comer fuera` en la comida o en la cena, elige el sitio y guarda. Solo se puede marcar la comida o la cena, no el desayuno ni la merienda.

- **Sitios y kcal**: Chino · 900 kcal, Burger King · 1100 kcal, Telepizza · 1000 kcal, o Personalizado con las kcal a mano (entre 300 y 2500 por persona).
- **La comida externa no se compra**: desaparece de la lista de la compra y la app lo avisa en Compras.
- **Reequilibrio**: el objetivo mensual no cambia. Los días que quedan después del día libre bajan (o suben, si comiste menos de lo planeado) para compensarlo: el Calendario avisa «Los N días restantes bajan a una media de X kcal/día por persona para compensar». Ejemplo real (Pasivo, cena Burger King de 1100 kcal el día 10): el día 10 queda en 2707 kcal (126 % del objetivo) y los días 11–30 bajan a una media de 2111 kcal/día, así que el mes entero queda en 64501 de 64500 kcal (100,0 %).
- **Solo cambia la comida sustituida**: al marcar un día libre, las demás comidas de ese día no cambian (antes, en la versión anterior, la comida del día podía bajar sin avisar). El exceso que se reparte es exacto: las kcal de comer fuera menos las de la receta sustituida (con la cena Burger King del día 1 en Pasivo: 1100 − 636 = 464 kcal).
- **Objetivo propio de cada día**: cada casilla de la tira semanal muestra su propio objetivo reequilibrado («Objetivo 2134 kcal») cuando es distinto del objetivo del modo de vida, así se ve por qué un día baja (o no baja). El detalle del día también dice su objetivo y si está reequilibrado.
- **Macros no estimados**: la comida externa solo aporta kcal. Sus proteínas, hidratos, grasas y micronutrientes quedan a 0 en ese día — la app no inventa valores que no conoce — y la tarjeta lo dice. Ese día la proteína baja (con la cena Burger King en Pasivo, 66,6 g de 95 g; si es la comida, 43,0 g, porque la comida es la franja con más proteína). La cobertura mensual apenas se mueve (proteína de 111,9 % a 107,4 % con un solo día libre).
- **Límites**: el objetivo reequilibrado nunca baja de 1500 kcal/día por persona. Si el exceso es tan grande que ni con ese suelo se compensa, el mes quedará por encima del objetivo y el Calendario lo dirá («Te pasas X kcal en el mes»). Si el día libre es el último del mes, no hay días para compensar: el mes se pasa en lo que sobre (con una cena Burger King el día 30, 601 kcal de más, 100,9 %).
- **Cambiar o quitar**: en la misma tarjeta, `Cambiar comer fuera` cambia el sitio o las kcal y `Quitar comer fuera` devuelve la receta del plan. Los días libres se guardan entre sesiones. Al quitar un día libre el plan vuelve exactamente al plan base, día a día (mismas recetas y mismas kcal).
- **Restablecer cambios manuales**: el botón se activa cuando hay días libres y/o cambios manuales de receta, y al pulsarlo quita ambos y deja el plan exactamente como el base.
- **Con «Cambiar receta»**: si marcas un día libre, tus cambios manuales de otros días se conservan. Una comida externa no se puede cambiar por otra receta (primero hay que quitar el día libre).

## Fechas reales del plan

El plan tiene fechas de verdad: el día 1 es el día en que empezaste el plan (normalmente hoy) y cada día lleva su fecha. El Calendario muestra en cada casilla «mar 8 dic» y «Hoy» solo en el día de hoy; al abrirlo, aterrizas directamente en la semana de hoy. En Inicio, cada pastilla de la tira muestra su fecha y el título dice la fecha larga («Hoy · martes, 8 de diciembre de 2026»). Las semanas de Compras también llevan su rango («Semana 1 · 8–14 dic»).

- **El plan avanza con el calendario**: mañana, «Hoy» será el día siguiente sin que tengas que mover nada. El ciclo dura 30 o 31 días, del día 1 al último (por ejemplo, del 8 de diciembre de 2026 al 6 de enero de 2027); el Calendario dice las dos fechas en la parte superior.
- **Regenerar no mueve las fechas**: si cambias el presupuesto, el modo de vida o las restricciones y pulsas `Generar nuevo plan`, el plan se replantea sobre el mismo ciclo: el día 1 sigue siendo el mismo día. Y si regeneras sin cambiar nada, tus recetas cambiadas a mano ya no se borran (antes se perdían en silencio). Si cambias algo y tienes recetas cambiadas a mano, la app te pregunta antes de generar y te dice qué se perderá; si el plan nuevo tiene menos días, también te dice qué días libres quedarían fuera.
- **Empezar el plan hoy**: si el plan empezó hace días y quieres que el día 1 sea hoy, en el Calendario hay un botón `Empezar el plan hoy`. Antes de mover nada, la app te pregunta y te dice qué se conserva y qué se pierde: los días de comer fuera y las recetas cambiadas a mano se conservan EN SU FECHA (un Burger King del 17 de diciembre sigue siendo el 17 de diciembre, aunque pase del día 10 al día 5), y lo que ya pasó se pierde porque queda fuera del nuevo ciclo. Después te avisa del resultado.
- **Cuando el plan termina**: si hoy ya pasó del último día del ciclo, la app lo dice («Tu plan terminó el 6 de enero de 2027») y te ofrece `Empezar un plan nuevo hoy`. Como el ciclo viejo ya pasó entero, al empezar de nuevo se pierden los días libres y cambios manuales viejos: el diálogo lo dice antes de que aceptes.
- **Si tu plan es de antes de las fechas**: la primera vez que abras la app después de este cambio, tu día 1 se ancla a hoy. El plan no cambia (las mismas recetas y kcal), solo se le ponen fechas empezando hoy.

## Ilustraciones de plato

Cada receta lleva su ilustración en la parte superior de su tarjeta (en Inicio, en el Calendario y en Recetas) y presidiendo el detalle de la receta: un plato con un dibujo sencillo de su ingrediente principal (una tostada, un huevo, unos garbanzos, un muslo de pollo…) sobre el color de su hueco (desayuno, comida, merienda o cena).

- **Son ilustraciones, no fotos**: se dibujan en la propia app, así que todas las recetas tienen la suya y no hace falta descargar nada. Un día libre de comer fuera no lleva un plato, lleva una bolsa de comida para llevar, porque el plato de fuera no es uno concreto (puede ser chino, Burger King, Telepizza o lo que pongas a mano).
- **El dibujo es del ingrediente principal**: si una receta es «Tostada en airfryer con huevo y tomate», el dibujo es una tostada (el pan es su ingrediente principal), no un huevo.
- **Fotos reales**: de momento no hay. Solo unos pocos platos genéricos (tortilla de patatas, hummus) tienen foto libre, y ninguna se parece al plato concreto tal como se cocina en airfryer; por eso se optó por la ilustración para las 117 por igual. Si algún día se añaden fotos, serán de esos platos primero.

## Galería por pasos y vídeo

En el detalle de cada receta (Recetas), la Preparación muestra cada paso con su miniatura al lado: la ilustración del plato con el número del paso en grande y, junto a la miniatura, el número visible en una pastilla. Son las 117 recetas (905 pasos; cada paso lleva su miniatura hasta el paso 6 y los pasos 7 a 10 muestran solo el número en una pastilla, sin imagen). No son fotos: son las ilustraciones que ya genera la propia app. Antes la miniatura llevaba el texto del paso dentro, pero a ese tamaño no se leía y los 4 pasos se veían iguales; ahora cada paso se distingue por su número.

- **Vídeo**: de momento ninguna receta tiene vídeo. El catálogo traía un único vídeo de YouTube, pero se comprobó que es un vídeo privado y no se puede ver, así que no se muestra ningún reproductor ni ningún botón que no funcione. Cuando haya un vídeo público y adecuado, aparecerá en el detalle con un botón «Ver vídeo»: el vídeo solo se cargará al pulsarlo, no al abrir la receta.
- **Llegar al detalle**: al pulsar una tarjeta de receta, la página baja sola hasta su detalle. Al entrar en Recetas o al usar los filtros no se mueve nada.
- **Panel lateral**: en ordenador, al pulsar una tarjeta el detalle se abre a la derecha de la lista, sin bajar por la página; en móvil sigue bajando al detalle como siempre. El enlace profundo (`?receta=...`) sigue funcionando igual, y al pulsar una tarjeta el navegador guarda ese paso: con Atrás vuelves a la receta anterior y con Adelante avanzas.
- **Modo cocina**: en el detalle, el botón «Modo cocina» enseña los pasos uno a uno en grande, con la ilustración del paso a ancho completo, la temperatura y el tiempo en el texto del paso, y los botones «Anterior», «Siguiente» y «Salir del modo cocina». Los pasos son los mismos de la receta, no cambian.

## El día en filas compactas

En Inicio, el día se lee de un vistazo como un diario: una fila por comida (desayuno, media mañana, comida, merienda y cena) con una miniatura del plato a la izquierda.

- **Primera línea**: el nombre de la receta, la ración («1 ración») y las kcal por persona a la derecha, en negrita.
- **Segunda línea**: ventana horaria («7:00–10:30», «10:30–13:00», «13:00–16:00», «17:00–19:30», «20:00–23:00»), proteína, hidratos, grasas y minutos de preparación.
- **Distintivos**: solo aparecen si aplican («Comer fuera», «Cambiada a mano», «Vegetariano», «Sin gluten»). Todas las recetas se cocinan en airfryer, así que eso se dice una sola vez encima de las filas y no en cada una.
- **Ver el detalle**: pulsa el nombre de la receta y se abre su detalle en Recetas (ingredientes, pasos con sus imágenes y, si lo tiene, vídeo). La dirección de la página lleva la receta (`?receta=...`), así que se puede compartir o recargar sin perderla.
- **Cambiar receta**: el botón «Cambiar» de cada fila abre la lista de recetas de ese hueco; al elegir una candidata, antes de confirmar se ve cuánto cambia el día (kcal, proteína, hidratos, grasas, minutos y precio por ración) y los botones «Cambiar por esta» / «Cancelar». «Cancelar» cierra el selector sin cambiar nada. Al confirmar cambia solo esa comida y la marca como «Cambiada a mano» (con «Volver a la original» para deshacerla); los demás cambios manuales no se tocan. En el Calendario, el detalle del día tiene el mismo cambio con vista previa.
- **Comer fuera**: en las filas de comida y cena hay un enlace «Comer fuera» que lleva al Calendario, donde se marca el día libre como siempre. Si la comida ya es comer fuera, la fila muestra su horario, sus kcal, «Macros no estimados» y el enlace para cambiarla o quitarla en el Calendario.
- **Lo que no se ve en la fila**: la lista de ingredientes. Sigue estando en el detalle de la receta, a un clic del nombre. El anillo, los totales del día, la tira de días y el resto de la página no cambian.

## En el móvil

En el móvil (hasta 640 px de ancho) la navegación principal es la barra inferior fija, con los 4 botones siempre visibles: Inicio, Recetas, Calendario y Compras. La página cabe a lo ancho sin desplazarse de lado: la fecha del plan en el pie y en el Calendario parte en dos líneas en vez de cortarse, y los botones de la copia de seguridad se apilan si no caben en una fila. La tira de días (Inicio y Calendario) y los filtros de Recetas se desplazan de lado a propósito, deslizando el dedo, sin que la página se ensanche. En pantallas más anchas la navegación vuelve a la cabecera superior.

## Lo que queda del día y qué toca ahora

En Inicio, el anillo ya no enseña lo consumido en grande, sino **lo que queda**: el número grande son las kcal que te quedan del día (y, en cada macro, los gramos que te quedan), y lo consumido va en pequeño debajo («2.158 / 2.150 kcal · 100 %»). Es la pregunta que se hace al mirar el plan: «¿puedo comer algo más?». Si el día va por encima del objetivo, el anillo lo dice tal cual («+8 kcal por encima del objetivo»): pasarse un día es un dato, no un fracaso, y no se marca en rojo. El texto del anillo cabe dentro del círculo con margen (anillo algo más grande y texto algo más compacto), y la pastilla superior separa la fecha de «Tu plan mensual» con una divisoria.

- **Qué toca ahora**: si el día que miras es hoy, la siguiente comida por hora lleva el distintivo «Ahora toca» en su fila (desayuno hasta las 10:30, media mañana hasta las 13:00, comida hasta las 16:00, merienda hasta las 19:30, cena hasta las 23:00) y un aviso encima de las filas dice cuál es. Después de la cena, el aviso dice que el día ha terminado.
- **Marcar como hecha**: cada fila tiene el botón «Marcar como hecha». Es solo una marca tuya en este navegador (por fecha, así que mañana empieza limpia): no cambia el plan, ni los totales, ni la lista de la compra. La fila marcada se atenúa y lleva el distintivo «Hecha»; el mismo botón la desmarca.
- **Tira de días por semanas**: en vez de 30 pastillas seguidas, Inicio enseña las semanas (Semana 1 a Semana 5) y los 7 días de la semana elegida, como en el Calendario. El botón «Hoy» vuelve siempre al día de hoy. El día y la semana que elijas se guardan al navegar: al volver a Inicio sigues donde estabas.
- **Cambio de día sin salto brusco**: al cambiar de día en Inicio o de semana en el Calendario, la página enseña un momento unas líneas grises (un esqueleto) en lugar de cambiar el contenido de golpe.

## Cobertura de nutrientes: qué vigilar

En Inicio, la sección «Cobertura de nutrientes» ya no es solo una media con un texto técnico: enseña sin desplegar los 3 nutrientes que más cuesta cubrir este mes (los más bajos entre la fibra y los micronutrientes; las kcal y los macros ya están en el anillo). Con el plan por defecto son la vitamina D, el calcio y la vitamina E. El detalle por nutriente sigue debajo, colapsado, con el botón «Ver detalle por nutriente».

Por qué quedan bajos: los alimentos que añaden vitaminas y minerales tienen un límite por día para no pasarse de kcal, así que algunos nutrientes quedan por debajo del objetivo. No es un error: es el equilibrio elegido entre kcal y nutrientes.

## Copia de seguridad

En el pie de página (abajo del todo, en las 4 vistas) está `Copia de seguridad`. Tus datos — tu plan, tus días de comer fuera, tus recetas cambiadas a mano y tu carrito — viven solo en este navegador: si borras los datos del navegador o cambias de dispositivo, se pierden. No hay cuentas ni sincronización; la copia es la forma gratuita de no perderlos.

- **Descargar copia (.json)**: baja un archivo con todo (se llama `alimentacion-copia-seguridad-AAAA-MM-DD.json`). Guárdalo donde no se pierda.
- **Copiar copia**: copia el mismo contenido al portapapeles, para pegarlo en un archivo de texto.
- **Importar copia…**: elige un archivo de copia. La app lo lee y te enseña un resumen de lo que trae (personas, días, presupuesto, modo de vida, fecha de inicio, días libres, recetas cambiadas y carrito) ANTES de tocar nada. Solo al pulsar `Restaurar esta copia` se sobrescribe lo que tienes ahora; la página se recarga y te avisa de que la copia se restauró.
- **Si el archivo no vale**: la app lo rechaza con un mensaje claro (no es una copia de Alimentación, es de una versión más nueva, el JSON está roto o la fecha de inicio no es válida) y no cambia nada.
- **Si la copia es de otra época**: lo que ya no existe (una receta o un alimento que ya no está en el catálogo, un día fuera del plan) se descarta y el resumen te avisa de cuántas cosas se descartaron. El resto se restaura tal cual.
- **La configuración sobrevive a la recarga**: si generas un plan con 2 personas y 300 €, al recargar la página sigue siendo ese plan (antes volvía a los valores por defecto).

## Compras: marcar comprados y exportar la lista

En Compras, cada producto tiene una casilla a la izquierda: al marcarla, el producto queda tachado y atenuado, como «comprado». La marca se guarda en este navegador y sobrevive a la recarga.

- **No cambia nada más**: marcar no cambia el total de la semana, ni el total del mes, ni el carrito (son cosas distintas: la casilla es solo para no perderte mientras compras).
- **Restablecer comprados**: el botón desmarca todos los productos de todas las semanas, sin tocar el carrito ni los totales.
- **La marca no entra en la copia de seguridad**: la copia (.json) del pie de página guarda el plan, los días libres, los cambios manuales y el carrito, pero no los comprados (el formato de la copia no cambia). Si restauras una copia en otro navegador, las marcas no vuelven.
- **Exportar lista**: en Compras, arriba, los botones «Exportar lista (.txt)» y «Exportar lista (.csv)» descargan la lista de la compra del mes entero (productos con cantidades y precios, y el total), para llevarla fuera o abrirla en una hoja de cálculo. No es la copia de seguridad: no guarda el plan ni los cambios, solo la lista; la app lo dice junto a los botones.

## Que muestra la aplicacion

- Resumen economico del mes (coste total estimado).
- Cobertura nutricional media del plan, con los 3 nutrientes a vigilar visibles sin desplegar.
- Detalle del dia seleccionado, con sus 5 comidas (desayuno, media mañana, comida, merienda y cena) y sus recetas, y su fecha real («martes, 8 de diciembre de 2026»).
- Las líneas de datos (días, personas, coste, preferencias, minutos, kcal, precio) separan los datos solo con espacios: ninguna línea empieza ni termina con un separador suelto al partir en dos líneas.
- El pie de página dice de qué plan se trata (del primer al último día del ciclo) y enlaza a la configuración.
- Todas las recetas se cocinan en airfryer: cada paso es una sola acción clara y en orden, y el tiempo de preparación es la suma de los minutos que dicen los pasos (como mucho 25 min). El desayuno es ligero (unas 150-200 kcal), pensado para quien apenas toma nada por la mañana.
- Cobertura por nutriente con barras simples y porcentajes frente al objetivo (no son graficos de recharts ni hay una tabla de validacion como tal).
- Disponibilidad del ingrediente en Mercadona y Consum de Paiporta.
- Lista de la compra agrupada por secciones (en la pagina de compras).

## Interpretacion del informe

- `Cobertura %`
  - 100% o mas significa que el plan alcanza o supera el objetivo configurado.
- `En presupuesto`
  - el coste estimado queda holgadamente bajo el limite.
- `Muy ajustado`
  - el plan entra dentro del presupuesto pero con poco margen.
- `Sobre presupuesto`
  - conviene reducir preferencias costosas o cambiar restricciones.

## Recomendaciones de salud

- El sistema sirve como apoyo de planificacion, no como diagnostico medico.
- El catálogo no lleva pescado (decisión de David): el omega-3 viene de fuentes vegetales (nueces, lino y chía) y aporta ALA, no EPA+DHA. Si se quiere EPA+DHA sin pescado, la opción es el aceite de algas (pendiente de decidir).
- Para embarazo, infancia, enfermedad renal, diabetes insulinodependiente o patologias digestivas complejas, validar con un dietista-nutricionista colegiado.
- Mantener hidratacion adecuada y actividad fisica regular.
