import type { Role } from "../models/auth.model";
const todos: Role[] = ["admin", "doctor", "recepcion"];
export const permisos: Record<string, Role[]> = {
  dashboard: todos,
  agenda: todos,
  pacientes: todos,
  tratamientos: todos,
  configuracion: todos,
  consultas: ["admin", "doctor"],
  caja: ["admin", "recepcion"],
  reportes: ["admin"],
  usuarios: ["admin"],
};
export function allow(r: Role, p: string) {
  return permisos[p]?.includes(r) ?? false;
}
