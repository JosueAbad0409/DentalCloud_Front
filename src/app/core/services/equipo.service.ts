import { datosCuenta } from "../utils/cuenta";
import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "@core/domain";

@Injectable({ providedIn: "root" })
export class EquipoService {
  private api = inject(ApiService);
  cargar() {
    return Promise.all([
      this.api.req<Row[]>("users"),
      this.api.req<Row[]>("specialties"),
      this.api.req<Row[]>("users/unlinked-doctors"),
    ]);
  }
  guardar(f: Row) {
    const body = datosCuenta(f);
    return this.api.req(
      f.id ? "users/" + f.id : "users",
      f.id ? "PUT" : "POST",
      body,
    );
  }
  estado(r: Row) {
    return this.api.req("users/" + r.id + "/status", "PATCH", {
      activo: !r.activo,
    });
  }
}
