import { inject } from "@angular/core";
import { ReportesService } from "@core/services/reportes.service";
import { ClinicaService } from "@core/services/clinica.service";
import { PacientesService } from "@core/services/pacientes.service";
import { Component } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { Row } from "@core/domain";
@Component({
  imports: ui,
  templateUrl: "./dashboard.component.html",
  styleUrl: "./dashboard.component.css",
})
export class DashboardComponent extends Page {
  private reportes = inject(ReportesService);
  private clinica = inject(ClinicaService);
  private pacientes = inject(PacientesService);
  data: Row = {};
  alert: Row = {};
  period = 0;
  patients = 0;
  treatments = 0;
  constructor() {
    super();
    this.load();
  }
  load() {
    this.fetchData(async () => {
      const [data, alert, patients, treatments] = await Promise.all([
        this.reportes.panel(),
        this.reportes.avisos(),
        this.pacientes.listar(),
        this.clinica.tratamientos(),
      ]);
      this.data = data;
      this.alert = alert;
      this.patients = patients.total;
      this.treatments = treatments.length;
    });
  }
  get visits() {
    return this.data.citasHoy || [];
  }
  count(state: string) {
    return this.visits.filter((v: Row) => v.estado === state).length;
  }
  get served() {
    return new Set(
      this.visits
        .filter((v: Row) => v.estado === "Atendida")
        .map((v: Row) => v.paciente_id),
    ).size;
  }
  get debts() {
    return new Set(this.alert.facturas?.map((f: Row) => f.paciente_id)).size;
  }
  ratio(r: Row) {
    return (
      (100 * r.total) /
      Math.max(1, ...this.data.ingresos.map((i: Row) => i.total))
    );
  }
}
