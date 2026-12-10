// Tests de que navegar entre vistas no enseña «Cargando vista...»
// (src/App.tsx) [0044 línea 3].
//
// Causa (observación pendiente desde la [0037]): las 4 páginas se
// cargaban con React.lazy y el Suspense enseñaba su fallback
// («Cargando vista...») en la primera navegación a cada ruta, hasta
// que el chunk llegaba. La app es pequeña (un solo bundle principal)
// y el ahorro de partirla en 4 chunks no compensa ese parpadeo, así
// que las páginas se importan en estático y ya no hay lazy ni
// fallback que enseñar.
//
// Como es cableado de imports y no hay DOM en estos tests, la
// regresión se vigila en el código, como test/swapCancel.test.ts.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (relative: string): string => readFileSync(join(root, relative), "utf8");

describe("navegación sin «Cargando vista...» [0044 línea 3]", () => {
  it("App.tsx no usa React.lazy ni Suspense con fallback", () => {
    const source = read("src/App.tsx");
    assert.ok(!source.includes("lazy("), "App.tsx sigue cargando páginas con React.lazy");
    assert.ok(!source.includes("Suspense"), "App.tsx sigue teniendo un Suspense con fallback");
    assert.ok(!source.includes("Cargando vista"), "App.tsx sigue teniendo el texto «Cargando vista...»");
  });

  it("las 4 páginas se importan en estático y se montan en sus rutas", () => {
    const source = read("src/App.tsx");
    for (const page of ["HomePage", "RecipesPage", "CalendarPage", "ShoppingPage"]) {
      assert.ok(
        source.includes(`import ${page} from "./pages/${page}"`),
        `App.tsx no importa ${page} en estático`
      );
      assert.ok(source.includes(`<${page} />`), `App.tsx no monta <${page} />`);
    }
    for (const path of ['path="/"', 'path="/recetas"', 'path="/calendario"', 'path="/compras"']) {
      assert.ok(source.includes(path), `App.tsx no define la ruta ${path}`);
    }
  });

  it("ningún otro sitio de src enseña «Cargando vista...»", () => {
    // El esqueleto de 150 ms al cambiar de día/semana (HomePage,
    // CalendarPage, .skeleton) es otra cosa: amortigua el cambio de
    // contenido, no es el fallback de navegación, y se queda.
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((entry) => {
        const full = join(dir, entry);
        return statSync(full).isDirectory() ? walk(full) : [full];
      });
    for (const file of walk(join(root, "src"))) {
      if (!/\.(tsx?|css)$/.test(file)) continue;
      assert.ok(!readFileSync(file, "utf8").includes("Cargando vista"), `${file} aún enseña «Cargando vista...»`);
    }
  });
});
