import { UsuariosComponent } from "../usuarios/usuarios.component";
import { inject } from "@angular/core";
import { ConfiguracionService } from "@core/services/configuracion.service";
import { titles } from "./titles";
import { types } from "./types";
import { labels } from "./labels";
import { fields } from "./fields";
import { Component } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { Row } from "@core/domain";
@Component({
  imports: [...ui, UsuariosComponent],
  templateUrl: "./configuracion.component.html",
  styleUrl: "./configuracion.component.css",
})
export class ConfiguracionComponent extends Page {
  private configuracion = inject(ConfiguracionService);
  tab = "settings";
  labels = labels;
  tabs = Object.keys(this.labels).filter(
    (k) =>
      this.admin ||
      ["settings", "settings/schedule", "auth/change-password"].includes(k),
  );
  fields = fields;
  titles = titles;
  types = types;
  rows: Row[] = [];
  hours: Row[] = [];
  q = "";
  edit?: Row;
  stamp = 0;
  constructor() {
    super();
    this.load(this.tab);
  }
  get list() {
    return this.rows.filter((r) =>
      [r.codigo, r.nombre, r.email, r.accion, r.entidad]
        .join(" ")
        .toLowerCase()
        .includes(this.q.toLowerCase()),
    );
  }
  load(t: string) {
    this.tab = t;
    this.a.notify("");
    this.q = "";
    this.rows = [];
    this.edit = undefined;
    this.dirty = false;
    const k = ++this.stamp;
    if (t === "users") return;
    this.fetchData(async () => {
      if (t === "auth/change-password") {
        this.edit = {};
        return;
      }
      const data = await this.configuracion.datos(t);
      if (k !== this.stamp) return;
      if (t === "settings") this.edit = data as Row;
      else if (t === "settings/schedule")
        this.hours = [
          "Lunes",
          "Martes",
          "Miércoles",
          "Jueves",
          "Viernes",
          "Sábado",
          "Domingo",
        ].map((nombre, i) => {
          const h = (data as Row).horarios.find((r: Row) => r.dia === i + 1);
          return {
            dia: i + 1,
            nombre,
            activo: !!h,
            apertura: h?.apertura || "08:00",
            cierre: h?.cierre || "17:00",
          };
        });
      else this.rows = data as Row[];
    });
  }
  start(r: Row) {
    this.a.notify("");
    this.edit = { ...r };
  }
  get inline() {
    return ["settings", "auth/change-password"].includes(this.tab);
  }

  submit() {
    const t = this.tab,
      f = this.edit || {};
    this.save(async () => {
      if (t === "settings/schedule") {
        await this.configuracion.horarios({
          horarios: this.hours
            .filter((h) => h.activo)
            .map(({ dia, apertura, cierre }) => ({ dia, apertura, cierre })),
        });
      } else {
        const b: Row = {};
        for (let k of this.fields[t].split(" "))
          if (k !== "confirm") b[k] = f[k] === "" ? null : f[k];
        if (t === "specialties") {
          b.nombre = f.nombre.trim();
          if (!b.nombre) throw Error("Escribe el nombre de la especialidad");
        }
        if (t === "auth/change-password") {
          if (f.newPassword !== f.confirm)
            throw Error("Las contraseñas no coinciden");
          await this.auth.change(b);
          this.auth.clear();
          return;
        }
        await this.configuracion.guardar(t, f.id, b);
      }
      this.load(t);
    });
  }
  async change(r: Row, remove = false) {
    if (await this.ask("¿Retirar " + r.nombre + "?"))
      this.save(async () => {
        await this.configuracion.cambiar(this.tab, r, remove);
        this.load(this.tab);
      });
  }
}
