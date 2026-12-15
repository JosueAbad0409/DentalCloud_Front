import { inject } from "@angular/core";
import { ReportesService } from "@core/services/reportes.service";
import { ClinicaService } from "@core/services/clinica.service";
import { Component, effect } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { BuscadorPacienteComponent } from "@shared/components/buscador-paciente/buscador-paciente.component";
import { Row } from "@core/domain";
@Component({
  selector: "dc-shell",
  imports: [...ui, BuscadorPacienteComponent],
  templateUrl: "./layout.component.html",
  styleUrl: "./layout.component.css",
})
export class LayoutComponent extends Page {
  private reportes = inject(ReportesService);
  private clinica = inject(ClinicaService);
  open = false;
  bell = false;
  alerts: Row = {};
  docs: Row[] = [];
  constructor() {
    super();
    effect(() => {
      this.a.revision();
      this.fetchData(async () => {
        [this.alerts, this.docs] = await Promise.all([
          this.reportes.avisos(),
          this.clinica.doctores().then((rows) => rows.filter((d) => d.activo)),
        ]);
        this.a.clinic.set(await this.clinica.datos());
      });
    });
  }
  async logout() {
    if (await this.ask("¿Cerrar la sesión y salir de la clínica?"))
      this.a.run(() => this.auth.logout());
  }
  get title() {
    return (
      this.nav.find(({ ruta }) => this.router.url.startsWith("/" + ruta))
        ?.titulo || "Nueva consulta"
    );
  }
}
