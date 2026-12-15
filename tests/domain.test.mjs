import test from "node:test";
import assert from "node:assert/strict";
import { allow } from "../src/app/core/guards/permisos.ts";
import { dateEC, shift } from "../src/app/core/utils/fechas.ts";
import { cents } from "../src/app/core/utils/dinero.ts";
import { validId } from "../src/app/core/utils/identificacion.ts";
import { jaws } from "../src/app/core/utils/odontograma.ts";
test("Acceso por rol", () => {
  assert.ok(!allow("doctor", "caja"));
  assert.ok(!allow("recepcion", "consultas"));
  assert.ok(allow("admin", "reportes"));
  assert.ok(!allow("recepcion", "reportes"));
});
test("USD por línea, descuento e impuesto", () => {
  const rows = [
    { precio_unitario: "10.05", porcentaje_descuento: 10, cantidad: 2 },
  ];
  assert.equal(cents(rows), 1809);
  assert.equal(cents(rows, 15), 2080);
});
test("FDI por arcada", () => {
  assert.equal(jaws(true).flat().length, 20);
  assert.equal(new Set(jaws(false).flat()).size, 32);
  assert.deepEqual(jaws(true)[1], [85, 84, 83, 82, 81, 71, 72, 73, 74, 75]);
});
test("Zona clínica y año bisiesto", () => {
  assert.equal(dateEC("2026-01-01T02:00:00Z"), "2025-12-31T21:00");
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
});
test("Identificación ecuatoriana", () => {
  assert.ok(validId("cedula", "1700000001"));
  assert.ok(!validId("cedula", "1700000002"));
  assert.ok(validId("ruc", "1792348571001"));
});
test("Rechaza provincia inválida", () =>
  assert.equal(validId("cedula", "0000000000"), false));
