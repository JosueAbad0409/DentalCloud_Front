import { Component, inject } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { ClinicaService } from "@core/services/clinica.service";
import { TratamientosService } from "@core/services/tratamientos.service";
import { Row } from "@core/domain";
import type { Tratamiento } from "@core/models/clinica.model";
@Component({
  imports: ui,
  templateUrl: "./tratamientos.component.html",
  styleUrl: "./tratamientos.component.css",
})
export class TratamientosComponent extends Page {
  private clinica = inject(ClinicaService);
  private service = inject(TratamientosService);
  categories: Row[] = [];
  rows: Tratamiento[] = [];
  q = "";
  filter = "";
  edit?: Row;
  constructor() {
    super();
    this.load();
  }
  load() {
    this.fetchData(async () => {
      [this.categories, this.rows] = await Promise.all([
        this.clinica.categorias(),
        this.clinica.tratamientos(),
      ]);
    });
  }
  get list() {
    return this.rows.filter(
      (t) =>
        (!this.filter || this.filter === t.categoria_id) &&
        [t.codigo, t.nombre, this.category(t)]
          .join(" ")
          .toLowerCase()
          .includes(this.q.trim().toLowerCase()),
    );
  }
  category(t: Tratamiento) {
    return this.categories.find((c) => c.id === t.categoria_id)?.nombre;
  }
  start(t: Tratamiento) {
    this.edit = { ...t };
  }
  submit() {
    const f = this.edit;
    if (!f) return;
    this.save(async () => {
      await this.service.guardar(f);
      this.edit = undefined;
      this.load();
    });
  }
  async change(t: Tratamiento, remove = false) {
    if (
      await this.ask(
        "¿" +
          (remove ? "Retirar" : t.activo ? "Desactivar" : "Activar") +
          " " +
          t.nombre +
          "?",
      )
    )
      this.save(async () => {
        await this.service.cambiar(t.id, remove);
        this.load();
      });
  }
}
