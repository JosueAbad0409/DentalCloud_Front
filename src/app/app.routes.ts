import { Routes } from "@angular/router";
import { authGuard } from "@core/guards/auth.guard";
import { cambiosGuard } from "@core/guards/cambios.guard";
import { LayoutComponent } from "./admin/layout/layout.component";
export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "dashboard" },
  {
    path: "login",
    loadComponent: () =>
      import("./auth/login/login.component").then((m) => m.LoginComponent),
  },
  {
    path: "",
    component: LayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: "dashboard",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./admin/dashboard/dashboard.component").then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: "agenda",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./recepcion/agenda/agenda.component").then(
            (m) => m.AgendaComponent,
          ),
      },
      {
        path: "pacientes",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./recepcion/pacientes/pacientes.component").then(
            (m) => m.PacientesComponent,
          ),
      },
      {
        path: "pacientes/:id",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./doctor/ficha-paciente/ficha-paciente.component").then(
            (m) => m.FichaPacienteComponent,
          ),
      },
      {
        path: "consultas/nueva",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./doctor/nueva-consulta/nueva-consulta.component").then(
            (m) => m.NuevaConsultaComponent,
          ),
      },
      {
        path: "caja",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./recepcion/caja/caja.component").then(
            (m) => m.CajaComponent,
          ),
      },
      {
        path: "reportes",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./admin/reportes/reportes.component").then(
            (m) => m.ReportesComponent,
          ),
      },
      {
        path: "configuracion",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./admin/configuracion/configuracion.component").then(
            (m) => m.ConfiguracionComponent,
          ),
      },
      {
        path: "tratamientos",
        canDeactivate: [cambiosGuard],
        loadComponent: () =>
          import("./admin/tratamientos/tratamientos.component").then(
            (m) => m.TratamientosComponent,
          ),
      },
    ],
  },
  { path: "**", redirectTo: "dashboard" },
];
