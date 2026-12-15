import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const code = (file) => readFileSync("src/app/" + file, "utf8");
const files = readdirSync("src/app", { recursive: true });
test("Confirmaciones e ingreso de texto centralizados", () => {
  for (const f of files.filter((f) => f.endsWith(".ts")))
    assert.doesNotMatch(code(f), /\b(?:alert|confirm|prompt)\s*\(/, f);
  assert.match(code("core/services/alertas.service.ts"), /sweetalert2/);
});
test("Las vistas de datos muestran esqueletos locales", () => {
  for (const name of [
    "dashboard",
    "usuarios",
    "reportes",
    "tratamientos",
    "agenda",
    "pacientes",
    "caja",
    "ficha-paciente",
    "odontograma",
    "nueva-consulta",
    "configuracion",
  ]) {
    const file = files.find((f) => f.endsWith("/" + name + ".component.html"));
    assert.match(code(file), /dc-skeleton/, name);
    assert.match(code(file.replace(".html", ".ts")), /fetchData\(/, name);
  }
});
test("La política de Pages permite el origen de la API configurada", () => {
  const env = readFileSync("src/environments/environment.ts", "utf8");
  const origin = new URL(env.match(/https:[^"]+/)[0]).origin;
  const headers = readFileSync("public/_headers", "utf8");
  assert.ok(headers.includes("connect-src 'self' " + origin));
});
