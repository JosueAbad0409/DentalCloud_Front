export interface Doctor {
  id: string;
  nombre: string;
  color: string;
  especialidad: string;
  activo: boolean;
}
export interface Tratamiento {
  id: string;
  codigo: string;
  nombre: string;
  precio: number | string;
  activo: boolean;
  categoria_id: string;
}
