export type Role = "admin" | "doctor" | "recepcion";
export interface User {
  id: string;
  nombre: string;
  rol: Role;
  doctor_id: string | null;
  email: string;
}
export interface Tokens {
  accessToken: string;
  user: User;
}
