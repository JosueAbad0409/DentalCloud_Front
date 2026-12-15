import { FacturacionService } from "@core/services/facturacion.service";
import { PacientesService } from "@core/services/pacientes.service";
import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { Page, ui } from "@shared/ui";
import { Row } from "@core/domain";
import { NuevaConsultaComponent } from "@doctor/nueva-consulta/nueva-consulta.component";
@Component({
  imports: [...ui, NuevaConsultaComponent],
  templateUrl: "./caja.component.html",
  styleUrl: "./caja.component.css",
})
export class CajaComponent extends Page {
  private facturacion = inject(FacturacionService);
  private pacientes = inject(PacientesService);
  rows: Row[] = [];
  cash: Row = {};
  keys = ["cobrado", "efectivo", "tarjeta", "transferencia", "por_cobrar"];
  term = "";
  method = "";
  status = "";
  selected?: Row;
  amount = 0;
  via = "efectivo";
  ref = "";
  create = false;
  stamp = 0;
  constructor() {
    super();
    const q = inject(ActivatedRoute).snapshot.queryParams;
    this.term = q["numero"] || "";
    this.load();
    if (q["factura"]) this.open(q["factura"]);
  }
  load() {
    let k = ++this.stamp;
    this.fetchData(async () => {
      const [r, cash] = await Promise.all([
        this.facturacion.listar(this.method),
        this.facturacion.caja(this.today),
      ]);
      if (k === this.stamp) {
        this.rows = r;
        this.cash = cash;
      }
    });
  }
  async closeNew() {
    if (
      !this.dirty ||
      (await this.ask("¿Descartar los cambios de la factura?"))
    ) {
      this.create = false;
      this.dirty = false;
    }
  }
  get list() {
    return this.rows.filter(
      (f) =>
        (!this.status || f.estado === this.status) &&
        (f.numero_factura + " " + f.paciente)
          .toLowerCase()
          .includes(this.term.toLowerCase()),
    );
  }
  open(id: string) {
    this.a.run(async () => {
      const f = await this.facturacion.obtener(id);
      const p = await this.pacientes.obtener(f.paciente_id);
      this.a.receipt.set({ ...f, paciente: p.nombres + " " + p.apellidos });
    });
  }
  pay(f: Row) {
    this.save(async () => {
      if (!this.amount || this.amount < 0 || this.amount > f.saldo)
        throw Error("Revisa el valor");
      await this.facturacion.pagar(f.id, {
        monto: this.amount,
        metodo: this.via,
        referencia: this.ref || undefined,
        cuotas: 1,
      });
      this.selected = undefined;
      this.load();
      this.open(f.id);
    });
  }
  async cancel(f: Row) {
    const reason = await this.a.alerts.pedir(
      "Motivo para anular " + f.numero_factura,
    );
    if (reason?.trim() && (await this.ask("¿Confirmas la anulación?")))
      this.save(async () => {
        await this.facturacion.anular(f.id, {
          motivo_anulacion: reason,
        });
        this.load();
      });
  }
}
