import { Component, inject } from "@angular/core";
import { EquipoService } from "@core/services/equipo.service";
import { Page, ui } from "@shared/ui";
import type { Row } from "@core/domain";

@Component({
  selector: "dc-usuarios",
  imports: ui,
  templateUrl: "./usuarios.component.html",
  styleUrl: "./usuarios.component.css",
})
export class UsuariosComponent extends Page {
  private equipo = inject(EquipoService);
  rows: Row[] = [];
  specialties: Row[] = [];
  previous: Row[] = [];
  roles: Row = {
    admin: "Administrador",
    recepcion: "Recepción",
    doctor: "Odontólogo",
  };
  edit?: Row;
  q = "";
  ready = false;
  constructor() {
    super();
    this.fetchData(() => this.load());
  }
  async load() {
    [this.rows, this.specialties, this.previous] = await this.equipo.cargar();
    this.ready = true;
  }
  get list() {
    return this.rows.filter((r) =>
      [r.nombre, r.email, this.roles[r.rol], r.especialidad]
        .join(" ")
        .toLowerCase()
        .includes(this.q.trim().toLowerCase()),
    );
  }
  start(r?: Row) {
    this.a.notify("");
    this.edit = {
      rol: "recepcion",
      color: "#0d9488",
      doctor_id: "",
      especialidad_id: "",
      ...r,
    };
  }
  link(id: string) {
    const old = this.previous.find((x) => x.id === id);
    Object.assign(this.edit!, {
      doctor_id: id,
      nombre: old?.nombre || "",
      email: old?.email || "",
      telefono: old?.telefono || "",
      color: old?.color || "#0d9488",
      especialidad_id: old?.especialidad_id || "",
    });
  }
  async submit(f: Row) {
    if (!f.nombre.trim())
      return this.a.notify("Escribe el nombre completo", true);
    if (
      f.doctor_id &&
      !f.id &&
      f.rol === "doctor" &&
      !(await this.ask(
        "¿Vincular esta cuenta al perfil elegido y conservar su historial clínico?",
      ))
    )
      return;
    this.save(async () => {
      await this.equipo.guardar(f);
      this.edit = undefined;
      if (f.id === this.user.id) {
        if (f.email.trim().toLowerCase() !== this.user.email.toLowerCase()) {
          this.auth.clear();
          return;
        }
        this.auth.user.set({ ...this.user, nombre: f.nombre.trim() });
      }
      await this.load();
    });
  }
  async change(r: Row) {
    if (
      await this.ask(
        "¿" +
          (r.activo ? "Desactivar" : "Activar") +
          " la cuenta de " +
          r.nombre +
          "?",
      )
    )
      this.save(async () => {
        await this.equipo.estado(r);
        await this.load();
      });
  }
}
