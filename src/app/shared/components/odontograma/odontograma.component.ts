import { inject } from "@angular/core";
import { OdontogramaService } from "@core/services/odontograma.service";
import { Component, input, output } from "@angular/core";
import { Page, ui } from "@shared/ui";
import { Row, jaws } from "@core/domain";
@Component({
  selector: "dental-chart",
  imports: ui,
  templateUrl: "./odontograma.component.html",
  styleUrl: "./odontograma.component.css",
})
export class OdontogramaComponent extends Page {
  private odontograma = inject(OdontogramaService);
  id = input.required<string>();
  embedded = input(false);
  changed = output<Row>();
  saved = output<void>();
  versions: Row[] = [];
  type = "adulto";
  tool = "caries";
  teeth: Row = {};
  notes = "";
  undo: Row[] = [];
  version = "";
  palette: Row = {
    sano: "#ffffff",
    caries: "#fa607b",
    resina: "#58affb",
    sellante: "#2dd4bf",
    fractura: "#fb923c",
    endodoncia: "#c084fc",
    corona: "#facc15",
    implante: "#94a3b8",
    extraccion: "#e11d48",
    ausente: "#334155",
    puente: "#22c55e",
    protesis: "#818cf8",
  };
  names = Object.keys(this.palette);
  groups = [
    ["caries"],
    ["resina", "sellante"],
    ["corona", "implante", "protesis", "puente"],
    ["ausente", "extraccion"],
  ];
  paths = [
    "2,2 58,2 43,17 17,17",
    "58,2 58,58 43,43 43,17",
    "2,58 58,58 43,43 17,43",
    "2,2 17,17 17,43 2,58",
    "17,17 43,17 43,43 17,43",
  ];
  get rows() {
    return jaws(this.type === "infantil");
  }
  faces(p: number) {
    let right = [1, 4, 5, 8].includes(Math.floor(p / 10));
    let top = [1, 2, 5, 6].includes(Math.floor(p / 10));
    return [
      top ? "vestibular" : "lingual",
      right ? "mesial" : "distal",
      top ? "lingual" : "vestibular",
      right ? "distal" : "mesial",
      "oclusal",
    ];
  }
  ngOnInit() {
    this.fetchData(async () => {
      this.versions = await this.odontograma.versiones(this.id());
      if (!this.dirty) this.load(this.versions[0]);
    });
  }
  load(v?: Row) {
    this.type = v?.denticion || this.type;
    this.version = v?.id || "";
    this.notes = v?.observaciones || "";
    this.teeth = {};
    this.undo = [];
    for (let t of v?.dientes || []) {
      let r: Row = { estado: t.estado, notas: t.notas };
      for (let f of t.superficies || []) r[f.superficie] = f.estado;
      this.teeth[t.pieza] = r;
    }
    this.dirty = false;
  }
  async switch(t: string, id = "") {
    if (this.dirty && !(await this.ask("¿Descartar cambios del odontograma?")))
      return;
    this.type = t;
    this.load(
      this.versions.find((v) => (id ? v.id === id : v.denticion === t)),
    );
    this.changed.emit(this.body());
  }
  shade(p: number, f: string) {
    const t = this.teeth[p];
    return t?.[f] && t[f] !== "sano" ? t[f] : t?.estado || "sano";
  }
  count(g: string[]) {
    return Object.values(this.teeth).filter((t) =>
      Object.values(t).some((x) => g.includes(String(x))),
    ).length;
  }
  mark(p: number, f = "estado") {
    this.undo.push(structuredClone(this.teeth));
    const whole =
      f === "estado" || ["ausente", "extraccion"].includes(this.tool);
    if (whole)
      this.teeth[p] = { estado: this.tool, notas: this.teeth[p]?.notas };
    else {
      let t = (this.teeth[p] ??= { estado: "sano" });
      if (["ausente", "extraccion"].includes(t.estado)) t.estado = "sano";
      t[f] = this.tool;
    }
    this.emit();
  }
  emit() {
    this.dirty = true;
    this.changed.emit(this.body());
  }
  async clear() {
    if (
      await this.ask(
        "¿Limpiar este borrador? Las versiones anteriores se conservan.",
      )
    ) {
      this.undo.push(this.teeth);
      this.teeth = {};
      this.emit();
    }
  }
  body() {
    return {
      denticion: this.type,
      observaciones: this.notes,
      dientes: Object.entries(this.teeth).map(([p, t]) => ({
        pieza: +p,
        estado: t.estado,
        notas: t.notas,
        superficies: this.faces(+p).map((superficie) => ({
          superficie,
          estado: t[superficie] || "sano",
        })),
      })),
    };
  }
  persist() {
    this.save(async () => {
      const v = await this.odontograma.guardar(this.id(), this.body());
      this.saved.emit();
      this.versions.unshift(v);
      this.load(v);
    });
  }
}
