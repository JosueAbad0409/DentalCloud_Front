import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

import type { Cita } from "../models/cita.model";

@Injectable({ providedIn: "root" })
export class CitasService {
  private api = inject(ApiService);

  listar(from: string, to: string) {
    return this.api.req<Cita[]>("appointments?from=" + from + "&to=" + to);
  }
  guardar(id: string | undefined, body: Row) {
    return this.api.req<Cita>(
      id ? "appointments/" + id : "appointments",
      id ? "PUT" : "POST",
      body,
    );
  }
  cancelar(id: string) {
    return this.api.req("appointments/" + id, "DELETE");
  }
}
