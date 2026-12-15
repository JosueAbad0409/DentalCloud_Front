import { PacientesService } from "@core/services/pacientes.service";
import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { FormControl } from "@angular/forms";
import { debounceTime, distinctUntilChanged } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Page, ui } from "@shared/ui";
import { Row, validId } from "@core/domain";
@Component({
  imports: ui,
  templateUrl: "./pacientes.component.html",
  styleUrl: "./pacientes.component.css",
})
export class PacientesComponent extends Page {
  private pacientes = inject(PacientesService);
  term = new FormControl("", { nonNullable: true });
  state = "";
  page = 1;
  total = 0;
  rows: Row[] = [];
  edit?: Row;
  step = 0;
  stamp = 0;
  risks = [
    "Embarazo",
    "Cardiopatía o hipertensión",
    "Anticoagulantes",
    "Trastorno de coagulación",
    "Hepatitis B o C",
    "Tabaquismo",
  ];
  tabs = this.clinic
    ? ["Datos personales", "Emergencia", "Anamnesis"]
    : ["Datos personales", "Emergencia"];
  constructor() {
    super();
    inject(ActivatedRoute).queryParams.subscribe((q) => {
      if (q["nuevo"]) this.open();
      if (q["editar"]) this.open(q["editar"]);
    });
    this.term.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.load(1));
    this.load();
  }
  load(n = 1) {
    this.page = n;
    const k = ++this.stamp;
    this.fetchData(async () => {
      const r = await this.pacientes.listar(n, this.term.value, this.state);
      if (k === this.stamp) {
        this.total = r.total;
        this.rows = r.data;
      }
    });
  }
  open(id = "") {
    this.a.run(async () => {
      const p: Row = id
        ? await this.pacientes.obtener(id)
        : { tipo_identificacion: "cedula", estado: "activo" };
      p.contacto_emergencia ??= {};
      p.anamnesis ??= {};
      this.step = 0;
      this.edit = p;
    });
  }
  close() {
    this.edit = undefined;
    this.dirty = false;
    this.router.navigate(["/pacientes"], { replaceUrl: true });
  }
  submit(p: Row) {
    if (!validId(p.tipo_identificacion, p.numero_identificacion)) {
      this.step = 0;
      return this.a.notify("Verifica el número de identificación", true);
    }
    this.save(async () => {
      const b: Row = {};
      for (const k of "tipo_identificacion numero_identificacion nombres apellidos fecha_nacimiento sexo telefono email direccion estado".split(
        " ",
      ))
        b[k] = p[k] || null;
      b.contacto_emergencia = Object.fromEntries(
        Object.entries(p.contacto_emergencia).filter(([k, v]) => !!v),
      );
      if (!Object.keys(b.contacto_emergencia).length)
        delete b.contacto_emergencia;
      else if (!b.contacto_emergencia.nombre || !b.contacto_emergencia.telefono)
        throw Error("Completa nombre y teléfono de emergencia");
      if (this.clinic) b.anamnesis = p.anamnesis;
      const r = await this.pacientes.guardar(p.id, b);
      this.dirty = false;
      this.edit = undefined;
      this.go("pacientes/" + (p.id || r.id));
    });
  }
  async remove(p: Row) {
    if (await this.ask("¿Dar de baja a " + p.nombres + " " + p.apellidos + "?"))
      this.save(async () => {
        await this.pacientes.desactivar(p.id);
        this.load();
      });
  }
}
