import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

@Injectable({ providedIn: "root" })
export class ReportesService {
  private api = inject(ApiService);

  panel() {
    return this.api.req<Row>("dashboard/summary");
  }
  avisos() {
    return this.api.req<Row>("notifications/summary");
  }
  resumen() {
    return Promise.all(
      ["reports/production", "invoices", "appointments"].map((path) =>
        this.api.req<Row[]>(path),
      ),
    );
  }
  exportar(k: string) {
    return this.api.file("reports/export/" + k + ".csv", k + ".csv");
  }
}
