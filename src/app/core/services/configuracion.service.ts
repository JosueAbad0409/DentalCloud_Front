import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

@Injectable({ providedIn: "root" })
export class ConfiguracionService {
  private api = inject(ApiService);

  datos(t: string) {
    return this.api.req<Row | Row[]>(t);
  }
  horarios(body: Row) {
    return this.api.req("settings/schedule", "PUT", body);
  }
  guardar(t: string, id: string | undefined, b: Row) {
    return this.api.req(
      t + (id && t !== "settings" ? "/" + id : ""),
      id || t === "settings" ? "PUT" : "POST",
      b,
    );
  }
  cambiar(t: string, r: Row, remove: boolean) {
    const url = t + "/" + r.id;
    return remove
      ? this.api.req(url, "DELETE")
      : this.api.req(url + "/status", "PATCH", { activo: !r.activo });
  }
}
