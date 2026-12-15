import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import { Row } from "../models/registro.model";
@Injectable({ providedIn: "root" })
export class TratamientosService {
  private api = inject(ApiService);
  guardar({ id, codigo, nombre, precio, categoria_id, activo }: Row) {
    return this.api.req(
      id ? "treatments/" + id : "treatments",
      id ? "PUT" : "POST",
      { codigo, nombre, precio, categoria_id, activo },
    );
  }
  cambiar(id: string, remove: boolean) {
    return remove
      ? this.api.req("treatments/" + id, "DELETE")
      : this.api.req("treatments/" + id + "/toggle", "PATCH");
  }
}
