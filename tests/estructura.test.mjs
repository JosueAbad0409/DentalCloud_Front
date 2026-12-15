import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { menu } from "../src/app/core/config/menu.ts";
import { permisos, allow } from "../src/app/core/guards/permisos.ts";
const src = "src/app/";
test("Cada pantalla tiene sus tres archivos y delega el acceso HTTP", () => {
  const screens = readdirSync(src, { recursive: true }).filter((x) =>
    x.endsWith(".component.ts"),
  );
  assert.ok(screens.length >= 13);
  for (const path of screens) {
    const ts = readFileSync(src + path, "utf8");
    for (const ext of ["html", "css"])
      assert.ok(existsSync(src + path.slice(0, -2) + ext), path);
    assert.doesNotMatch(ts, /\bHttpClient\b|\.req\(|\bfetch\(/, path);
  }
});
test("Cada enlace del menú tiene ruta y permisos explícitos", () => {
  const routes = readFileSync(src + "app.routes.ts", "utf8");
  assert.equal(new Set(menu.map((n) => n.ruta)).size, menu.length);
  for (const { ruta } of menu) {
    assert.ok(permisos[ruta]?.length, ruta);
    assert.match(routes, new RegExp('path:\\s*["\\x27]' + ruta + '["\\x27]'));
  }
  assert.equal(allow("admin", "sin-registrar"), false);
});
test("Las pantallas restringidas no se muestran a roles incompatibles", () => {
  const visibles = (r) =>
    menu.filter((n) => allow(r, n.ruta)).map((n) => n.ruta);
  assert.deepEqual(visibles("doctor"), [
    "dashboard",
    "agenda",
    "pacientes",
    "tratamientos",
    "configuracion",
  ]);
  assert.deepEqual(visibles("recepcion"), [
    "dashboard",
    "agenda",
    "pacientes",
    "tratamientos",
    "caja",
    "configuracion",
  ]);
  assert.equal(visibles("admin").length, menu.length);
});
