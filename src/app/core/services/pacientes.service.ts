import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";
import type { Paciente, PaginaPacientes } from "../models/paciente.model";

@Injectable({ providedIn: "root" })
export class PacientesService {
  private api = inject(ApiService);

  buscar$(q: string) {
    return this.api.get$<PaginaPacientes>(
      "patients?limit=8&q=" + encodeURIComponent(q.trim()),
    );
  }
  listar(page = 1, q = "", estado = "", limit = 8) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      q,
    });
    if (estado) params.set("estado", estado);
    return this.api.req<PaginaPacientes>("patients?" + params);
  }
  obtener(id: string) {
    return this.api.req<Paciente & Row>("patients/" + id);
  }
  guardar(id: string | undefined, b: Row) {
    return this.api.req<Paciente>(
      id ? "patients/" + id : "patients",
      id ? "PUT" : "POST",
      b,
    );
  }
  desactivar(id: string) {
    return this.api.req("patients/" + id, "DELETE");
  }
}
