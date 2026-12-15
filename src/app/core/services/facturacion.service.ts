import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

import type { Factura, Pago } from "../models/factura.model";
@Injectable({ providedIn: "root" })
export class FacturacionService {
  private api = inject(ApiService);

  listar(metodo = "") {
    return this.api.req<Factura[]>(
      "invoices" + (metodo ? "?metodo=" + encodeURIComponent(metodo) : ""),
    );
  }
  caja(date: string) {
    return this.api.req<Row>("billing/cash-register?date=" + date);
  }
  obtener(id: string) {
    return this.api.req<Factura & Row>("invoices/" + id);
  }
  pagar(id: string, body: Pago) {
    return this.api.req("invoices/" + id + "/payments", "POST", body);
  }
  anular(id: string, body: { motivo_anulacion: string }) {
    return this.api.req("invoices/" + id + "/void", "POST", body);
  }
}
