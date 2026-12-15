import { inject } from "@angular/core";
import { ReportesService } from "@core/services/reportes.service";
import { Component } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { Row } from "@core/domain";
@Component({
  imports: ui,
  templateUrl: "./reportes.component.html",
  styleUrl: "./reportes.component.css",
})
export class ReportesComponent extends Page {
  private reportes = inject(ReportesService);
  docs: Row[] = [];
  sums = [0, 0, 0];
  states: Row = {};
  count = 0;
  constructor() {
    super();
    this.fetchData(async () => {
      const [docs, inv, appointments] = await this.reportes.resumen();
      this.docs = docs;
      this.count = appointments.length;
      for (let f of inv)
        if (f.estado !== "Anulada")
          ["total", "monto_pagado", "saldo"].forEach(
            (k, i) => (this.sums[i] += Math.round(f[k] * 100)),
          );
      for (let v of appointments)
        this.states[v.estado] = (this.states[v.estado] || 0) + 1;
    });
  }
  csv(k: string) {
    this.a.run(() => this.reportes.exportar(k));
  }
}
