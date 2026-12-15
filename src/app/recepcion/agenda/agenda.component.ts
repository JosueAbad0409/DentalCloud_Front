import { ClinicaService } from "@core/services/clinica.service";
import { CitasService } from "@core/services/citas.service";
import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { Page, ui } from "@shared/ui";
import { Row, dateEC, shift } from "@core/domain";
import { BuscadorPacienteComponent } from "@shared/components/buscador-paciente/buscador-paciente.component";
@Component({
  imports: [...ui, BuscadorPacienteComponent],
  templateUrl: "./agenda.component.html",
  styleUrl: "./agenda.component.css",
})
export class AgendaComponent extends Page {
  private clinica = inject(ClinicaService);
  private citas = inject(CitasService);
  route = inject(ActivatedRoute);
  day = this.today;
  week = false;
  doc = "";
  docs: Row[] = [];
  ready = false;
  get available() {
    return this.docs.some((d) => d.activo);
  }
  days: string[] = [];
  items: Row[] = [];
  edit?: Row;
  stamp = 0;
  all = false;
  states = [
    "Agendada",
    "Confirmada",
    "En Sala de Espera",
    "En Consulta",
    "Atendida",
    "Cancelada",
    "No asistió",
  ];
  constructor() {
    super();
    const loaded = this.fetchData(async () => {
      this.docs = (await this.clinica.doctores()).filter(
        (d) => !this.user.doctor_id || this.user.doctor_id === d.id,
      );
      this.ready = true;
    });
    this.route.queryParams.subscribe((q) => {
      this.day = q["fecha"] || this.day;
      this.load();
      if (q["nueva"])
        loaded.then(() => {
          if (this.available) this.open();
        });
    });
  }
  load(n = 0) {
    if (!this.day) return;
    this.day = shift(this.day, n * (this.week ? 7 : 1));
    const monday = shift(this.day, -((new Date(this.day).getUTCDay() + 6) % 7));
    this.days = this.week
      ? Array.from({ length: 7 }, (_, i) => shift(monday, i))
      : [this.day];
    const k = ++this.stamp;
    this.items = [];
    this.fetchData(async () => {
      const rows = await this.citas.listar(this.days[0], this.days.at(-1)!);
      if (k === this.stamp) this.items = rows;
    });
  }
  rows(d: string) {
    return this.items.filter(
      (c) =>
        (this.all || c.estado !== "Cancelada") &&
        dateEC(c.inicia_el).startsWith(d) &&
        (!this.doc || this.doc === c.doctor_id),
    );
  }
  open(c?: Row, d = this.day) {
    this.edit = c
      ? { ...c, time: dateEC(c.inicia_el) }
      : {
          doctor_id:
            this.user.doctor_id ||
            (this.docs.some((d) => d.activo && d.id === this.doc)
              ? this.doc
              : ""),
          time: d + "T09:00",
          estado: "Agendada",
          duracion_minutos: 30,
        };
  }
  submit(c: Row) {
    if (!c.paciente_id) return this.a.notify("Selecciona un paciente", true);
    this.save(async () => {
      const {
        paciente_id,
        doctor_id,
        duracion_minutos,
        estado,
        motivo,
        notas,
      } = c;
      await this.citas.guardar(c.id, {
        paciente_id,
        doctor_id,
        duracion_minutos,
        estado,
        motivo,
        notas,
        inicia_el: c.time.slice(0, 16) + ":00-05:00",
      });
      this.day = c.time.slice(0, 10);
      this.close();
      this.load();
    });
  }
  close() {
    this.edit = undefined;
    this.dirty = false;
    this.router.navigate(["/agenda"], { replaceUrl: true });
  }
  async remove(c: Row) {
    if (await this.ask("¿Cancelar la cita de " + c.paciente + "?"))
      this.save(async () => {
        await this.citas.cancelar(c.id);
        this.load();
      });
  }
}
