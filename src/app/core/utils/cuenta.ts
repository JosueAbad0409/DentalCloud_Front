import type { Row } from "../models/registro.model";
export function datosCuenta(f: Row) {
  const body: Row = { nombre: f.nombre.trim(), email: f.email.trim() };
  if (!f.id) Object.assign(body, { rol: f.rol, password: f.password });
  if (f.rol === "doctor") {
    Object.assign(body, {
      especialidad_id: f.especialidad_id,
      color: f.color,
      telefono: f.telefono?.trim() || "",
    });
    if (!f.id && f.doctor_id) body.doctor_id = f.doctor_id;
  }
  return body;
}
