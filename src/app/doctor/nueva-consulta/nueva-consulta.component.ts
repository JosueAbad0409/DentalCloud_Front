import { inject } from "@angular/core";
import { HistoriaService } from "@core/services/historia.service";
import { ClinicaService } from "@core/services/clinica.service";
import { PacientesService } from "@core/services/pacientes.service";
import { Component, input, output } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { BuscadorPacienteComponent } from "@shared/components/buscador-paciente/buscador-paciente.component";
import { OdontogramaComponent } from "@shared/components/odontograma/odontograma.component";
import { Row, cents } from "@core/domain";
@Component({
  selector: "dc-visit",
  imports: [...ui, BuscadorPacienteComponent, OdontogramaComponent],
  templateUrl: "./nueva-consulta.component.html",
  styleUrl: "./nueva-consulta.component.css",
})
export class NuevaConsultaComponent extends Page {
  private historia = inject(HistoriaService);
  private clinica = inject(ClinicaService);
  private pacientes = inject(PacientesService);
  mode = input("visit");
  subject = input<Row>();
  entry = input<Row>();
  done = output<void>();
  changed = output<boolean>();
  p?: Row;
  docs: Row[] = [];
  get validDoctor() {
    return this.docs.some((d) => d.id === this.form.doctor_id);
  }
  codes: Row[] = [];
  list: Row[] = [];
  cart: Row[] = [];
  t = "";
  piece?: number;
  form: Row = {};
  chart?: Row;
  checkout = false;
  pay = 0;
  method = "efectivo";
  ref = "";
  months = 1;
  appt: Row = {};
  submitted = false;
  get clinical() {
    return ["visit", "event"].includes(this.mode());
  }
  get sale() {
    return ["visit", "invoice"].includes(this.mode());
  }
  get tax() {
    return Number(this.a.clinic().porcentaje_impuesto);
  }
  get net() {
    return cents(this.cart) / 100;
  }
  get total() {
    return cents(this.cart, this.sale ? this.tax : 0) / 100;
  }
  ngOnInit() {
    this.p = this.subject();
    const orig = this.entry() || {};
    if (this.mode() === "visit") {
      this.appt = this.a.appointment;
      if (this.a.target) this.pick({ id: this.a.target });
      this.a.target = "";
      this.a.appointment = {};
    }
    this.form = {
      doctor_id: this.user.doctor_id || this.appt.doctor_id || "",
      motivo: this.appt.motivo,
      ...orig,
    };
    this.cart = (orig.items || orig.procedimientos || []).map(
      ({
        tratamiento_id,
        descripcion,
        pieza,
        cantidad,
        precio_unitario,
        porcentaje_descuento,
      }: Row) => ({
        tratamiento_id,
        descripcion,
        pieza,
        cantidad,
        precio_unitario,
        porcentaje_descuento,
      }),
    );
    this.fetchData(async () => {
      this.list = (await this.clinica.tratamientos()).filter((t) => t.activo);
      if (this.clinical) {
        this.docs = (await this.clinica.doctores()).filter(
          (d) =>
            d.activo && (!this.user.doctor_id || this.user.doctor_id === d.id),
        );
        this.codes = await this.clinica.codigos();
      }
    });
  }
  pick(p: Row) {
    this.fetchData(async () => (this.p = await this.pacientes.obtener(p.id)));
  }
  touch() {
    this.dirty = true;
    this.changed.emit(true);
  }
  add() {
    const t = this.list.find((t) => t.id === this.t);
    if (!t) return;
    this.cart.push({
      tratamiento_id: t.id,
      descripcion: t.nombre,
      pieza: this.piece,
      cantidad: 1,
      precio_unitario: +t.precio,
      porcentaje_descuento: 0,
    });
    this.t = "";
    this.piece = undefined;
    this.touch();
  }
  async del(i: number) {
    if (await this.ask("¿Quitar este procedimiento?")) {
      this.cart.splice(i, 1);
      this.touch();
    }
  }
  proceed() {
    if (
      !this.cart.length ||
      this.cart.some(
        (x) =>
          !Number.isInteger(x.cantidad) ||
          x.cantidad < 1 ||
          x.porcentaje_descuento == null ||
          x.porcentaje_descuento < 0 ||
          x.porcentaje_descuento > 100,
      )
    )
      return this.a.notify(
        "Agrega procedimientos con cantidades y descuentos válidos",
        true,
      );
    if (this.clinical && !this.validDoctor)
      return this.a.notify("Selecciona el odontólogo", true);
    if (this.sale) {
      this.pay = this.total;
      this.checkout = true;
    } else this.finish();
  }
  finish() {
    if (this.submitted || !this.p) return;
    if (
      this.sale &&
      Math.abs(this.pay * 100 - Math.round(this.pay * 100)) > 0.000001
    )
      return this.a.notify("Usa como máximo dos decimales", true);
    this.save(async () => {
      const id = this.p!.id,
        mode = this.mode(),
        f = this.form;
      let body: Row = {};
      if (this.clinical) {
        for (const k of [
          "doctor_id",
          "motivo",
          "diagnostico",
          "cie10",
          "notas",
          "receta",
          "fecha",
        ])
          if (f[k]) body[k] = f[k];
        body.procedimientos = this.cart;
      }
      if (this.sale) {
        if (this.pay == null || this.pay < 0 || this.pay > this.total)
          throw Error("Monto inválido");
        Object.assign(body, {
          paciente_id: id,
          monto_pagado: this.pay,
          metodo: this.method,
          cuotas: this.method === "tarjeta" ? this.months : 1,
          referencia: this.ref || undefined,
        });
        if (this.clinical) {
          body.cita_id = this.appt.id;
          body.odontograma = this.chart;
        } else {
          body.detalles = this.cart;
        }
      } else if (mode === "plan") {
        if (!f.nombre) throw Error("Falta el nombre del plan");

        body = { nombre: f.nombre, notas: f.notas, items: this.cart };
      }
      const r = await this.historia.guardar(id, mode, f.id, body);
      this.submitted = true;
      this.dirty = false;
      this.changed.emit(false);
      this.checkout = false;
      if (this.sale)
        this.a.receipt.set({
          ...(r.factura || r),
          paciente: this.p!.nombres + " " + this.p!.apellidos,
        });
      if (mode === "visit") this.go("pacientes/" + id);
      else this.done.emit();
    });
  }
}
