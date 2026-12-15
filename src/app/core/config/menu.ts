export interface MenuItem {
  ruta: string;
  titulo: string;
  icono: string;
}
export const menu: MenuItem[] = [
  { ruta: "dashboard", titulo: "Inicio", icono: "layout-dashboard" },
  { ruta: "agenda", titulo: "Agenda de citas", icono: "calendar-days" },
  { ruta: "pacientes", titulo: "Pacientes", icono: "users" },
  { ruta: "tratamientos", titulo: "Tratamientos", icono: "stethoscope" },
  { ruta: "caja", titulo: "Facturación y caja", icono: "wallet" },
  { ruta: "reportes", titulo: "Reportes", icono: "chart-column" },
  { ruta: "configuracion", titulo: "Configuración", icono: "settings" },
];
