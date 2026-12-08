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
3. Se genera una rotacion mensual de cuatro comidas al dia: desayuno, comida, merienda y cena. La media manana existe como tipo de receta en el catalogo, pero no entra en el plan generado. [0022] Todas las recetas se cocinan en airfryer (cada paso indica temperatura en °C y minutos, en una sola capa y removiendo a mitad) y el desayuno es ligero (~150-200 kcal de media, 184 kcal; antes ~500 kcal): los pesos por franja del presupuesto diario son 7/34/24/35 (desayuno/comida/merienda/cena), derivados de las medias reales del catálogo (184/866/618/887 kcal).
4. Cada receta se escala automaticamente por numero de personas.
5. Se recalculan macronutrientes y micronutrientes del dia.
6. Si algún nutriente queda por debajo del 90% de su objetivo mensual, se añade un booster a la comida de cada día ([0022] antes iba al desayuno; con desayunos de ~184 kcal la reserva no cabía en el desayuno, así que se mueve a la comida, la franja mayor, y se descuenta su kcal del presupuesto de comida). La dosis ya no es un gramaje fijo: se calcula desde el déficit real y los nutrientes por 100 g del catálogo (`nutrientBoosterCandidates` y `calculateBoosterGramsPerPerson` en `src/lib/generator.ts`):
   - déficit diario por persona = (objetivo mensual − total actual) / (días × personas);
   - gramos para cubrir el déficit = déficit diario por persona / (nutriente por 100 g / 100);
   - tope conservador: el booster no aporta en un día más del 25% del objetivo diario por persona de ese nutriente (tope definido desde el propio repo; no hay límites superiores de fuentes externas en el catálogo);
   - dosis = mínimo entre ambos, redondeada hacia abajo a múltiplos de 5 g, y omitida si queda por debajo de 10 g por persona y día (cantidad impracticable);
   - la dosis se escala por personas y, si la comida ya lleva ese alimento, se fusiona en la misma línea (sin duplicar el mismo alimento en un día);
   - cada alimento solo se usa una vez como booster en todo el mes y solo si respeta la dieta y las alergias; cada nutriente tiene una lista de alimentos candidatos en orden de preferencia, todos con ese nutriente en el catálogo (por ejemplo, la vitamina K ya no usa lechuga, que tiene 0 mcg/100 g, sino espinacas o brócoli; la vitamina D vegana usa champiñones UV; la B12 vegana, bebida de soja).
   - topes de energía [0021, subidos en [0022]]: un booster no aporta más de 90 kcal/día por persona (antes 50) y todos juntos no más de 170 kcal/día (antes 100); con 50 el calcio quedaba fuera (leche 200 g = 84 kcal no cabía tras vitamina C + D + E, ~84 kcal/día) y el calcio final era 54 % en Pasivo; con 90/170 cabe y sube al 76 %.
7. Se agregan todos los dias para obtener el informe mensual y la lista de la compra.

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
