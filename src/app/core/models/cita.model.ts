export interface Cita {
  id: string;
  paciente_id: string;
  doctor_id: string;
  paciente: string;
  doctor: string;
  inicia_el: string;
  duracion_minutos: number;
  estado: string;
  motivo: string;
  notas?: string;
}
