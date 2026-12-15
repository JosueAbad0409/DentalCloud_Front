import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

@Injectable({ providedIn: "root" })
export class OdontogramaService {
  private api = inject(ApiService);

  versiones(id: string) {
    return this.api.req<Row[]>("patients/" + id + "/odontograms");
  }
  guardar(id: string, body: Row) {
    return this.api.req<Row>("patients/" + id + "/odontograms", "POST", body);
  }
}
