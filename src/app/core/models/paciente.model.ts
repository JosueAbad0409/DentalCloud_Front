export interface Paciente {
  id: string;
  nombres: string;
  apellidos: string;
  numero_expediente: string;
  numero_identificacion: string;
  fecha_nacimiento: string;
  telefono?: string;
  estado: string;
  saldo: string | number;
}
export interface PaginaPacientes {
  data: Paciente[];
  page: number;
  limit: number;
  total: number;
}
