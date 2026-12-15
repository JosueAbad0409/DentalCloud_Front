import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

@Injectable({ providedIn: "root" })
export class HistoriaService {
  private api = inject(ApiService);

  listar(id: string, seccion: string) {
    return this.api.req<Row[]>(
      seccion === "invoices"
        ? "invoices?paciente_id=" + id
        : "patients/" + id + "/" + seccion,
    );
  }
  firmar(id: string, body: Row) {
    return this.api.req("patients/" + id + "/consents", "POST", body);
  }
  modificar(id: string, seccion: string, item: string, aprobar: boolean) {
    const path =
      seccion === "files" ? "files/" : "patients/" + id + "/" + seccion + "/";
    return this.api.req(
      path + item + (aprobar ? "/approve" : ""),
      aprobar ? "POST" : "DELETE",
    );
  }
  guardar(patient: string, mode: string, id: string | undefined, body: Row) {
    const section = mode === "plan" ? "treatment-plans" : "clinical-entries";
    const path =
      mode === "visit"
        ? "consultations"
        : mode === "invoice"
          ? "invoices"
          : "patients/" + patient + "/" + section;
    return this.api.req<Row>(
      path + (id ? "/" + id : ""),
      id ? "PUT" : "POST",
      body,
    );
  }
}
