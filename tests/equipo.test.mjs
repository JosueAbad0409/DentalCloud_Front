import test from "node:test";
import assert from "node:assert/strict";
import { datosCuenta } from "../src/app/core/utils/cuenta.ts";
import { fields } from "../src/app/admin/configuracion/fields.ts";
const f = {
  nombre: " Eva ",
  email: " eva@example.org ",
  rol: "doctor",
  password: "temporal",
  especialidad_id: "a",
  telefono: " 123 ",
  color: "#0d9488",
};
test("El catálogo solo acepta el nombre", () => {
  assert.equal(fields.specialties, "nombre");
  assert.ok(!fields.doctors);
});
test("Crear un odontólogo no requiere un perfil anterior", () => {
  const b = datosCuenta(f);
  assert.equal(b.especialidad_id, "a");
  assert.equal(b.nombre, "Eva");
  assert.ok(!("doctor_id" in b));
  assert.equal(datosCuenta({ ...f, doctor_id: "d" }).doctor_id, "d");
});
test("Cambiar a recepción o administración descarta datos clínicos", () => {
  for (const rol of ["admin", "recepcion"])
    assert.deepEqual(
      Object.keys(datosCuenta({ ...f, doctor_id: "d", rol })).sort(),
      ["email", "nombre", "password", "rol"],
    );
});
test("Editar no envía rol, clave ni vínculo de otro perfil", () => {
  assert.deepEqual(
    Object.keys(datosCuenta({ ...f, id: "u", doctor_id: "d" })).sort(),
    ["color", "email", "especialidad_id", "nombre", "telefono"],
  );
});
