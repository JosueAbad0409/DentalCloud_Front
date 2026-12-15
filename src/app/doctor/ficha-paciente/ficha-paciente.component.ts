import { ArchivosService } from "@core/services/archivos.service";
import { HistoriaService } from "@core/services/historia.service";
import { ClinicaService } from "@core/services/clinica.service";
import { PacientesService } from "@core/services/pacientes.service";
import { Component, inject, OnDestroy } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { Page, ui } from "@shared/ui";
import { Row, cents } from "@core/domain";
import { OdontogramaComponent } from "@shared/components/odontograma/odontograma.component";
import { NuevaConsultaComponent } from "@doctor/nueva-consulta/nueva-consulta.component";
@Component({
  imports: [...ui, OdontogramaComponent, NuevaConsultaComponent],
  templateUrl: "./ficha-paciente.component.html",
  styleUrl: "./ficha-paciente.component.css",
})
export class FichaPacienteComponent extends Page implements OnDestroy {
  private pacientes = inject(PacientesService);
  private historia = inject(HistoriaService);
  private clinica = inject(ClinicaService);
  private archivos = inject(ArchivosService);
  p?: Row;
  docs: Row[] = [];
  tab = "";
  rows: Row[] = [];
  forms: Row[] = [];
  draft?: Row;
  mode = "";
  consent: Row = {};
  queue: { file: File; nombre: string; categoria: string }[] = [];
  filter = "";
  view?: { url: string; type: string };
  pdf?: SafeResourceUrl;
  safe = inject(DomSanitizer);
  stamp = 0;
  cats = [
    "Radiografía",
    "Panorámica",
    "PDF / Informe",
    "Foto clínica",
    "Examen de laboratorio",
    "Consentimiento",
    "Otro",
  ];
  tabs: Row = {
    Historial: "clinical-entries",
    Odontograma: "odontograms",
    Datos: "",
    Presupuestos: "treatment-plans",
    Pagos: "invoices",
    Archivos: "files",
    Consentimientos: "consents",
  };
  available = Object.keys(this.tabs).filter(
    (t) => t === "Datos" || (t === "Pagos" ? this.billing : this.clinic),
  );
  constructor() {
    super();
    inject(ActivatedRoute).params.subscribe((q) => {
      this.p = undefined;
      this.queue = [];
      this.consent = {};
      this.close();
      this.dirty = false;
      this.fetchData(async () => {
        const k = ++this.stamp;
        const p = await this.pacientes.obtener(q["id"]);
        if (k !== this.stamp) return;
        this.p = p;
        this.load(this.available[0]);
        this.docs = await this.clinica.doctores();
      });
    });
  }
  doctor(id: string) {
    return this.docs.find((d) => d.id === id)?.nombre;
  }
  async load(t = this.tab) {
    if (this.dirty && !(await this.ask("¿Descartar los cambios pendientes?")))
      return;
    this.dirty = false;
    this.mode = "";
    this.tab = t;
    this.rows = [];
    this.consent = {};
    this.queue = [];
    const k = ++this.stamp;
    this.fetchData(async () => {
      if (t === "Consentimientos") this.forms = await this.clinica.plantillas();
      if (!this.tabs[t] || t === "Odontograma") return;
      const rows = await this.historia.listar(this.p!.id, this.tabs[t]);
      if (this.stamp === k) this.rows = rows;
    });
  }
  get content() {
    return this.forms.find((v) => v.id === this.consent.plantilla_id)
      ?.contenido;
  }
  sign() {
    this.save(async () => {
      if (
        !this.content ||
        !this.consent.aceptante?.trim() ||
        !this.consent.firma?.trim()
      )
        throw Error("Completa los datos y la firma");
      await this.historia.firmar(this.p!.id, this.consent);
      this.dirty = false;
      this.load();
    });
  }
  start(mode: string, r?: Row) {
    this.mode = mode;
    this.draft = r;
  }
  total(r: Row) {
    return cents(r.items || r.procedimientos || []) / 100;
  }
  async action(r: Row, approve = false) {
    if (
      await this.ask(
        approve
          ? "¿Aprobar el presupuesto? Ya no podrás editarlo."
          : "¿Eliminar este registro?",
      )
    )
      this.save(async () => {
        await this.historia.modificar(
          this.p!.id,
          this.tabs[this.tab],
          r.id,
          approve,
        );
        this.load();
      });
  }
  add(files: FileList | null) {
    for (const f of Array.from(files || [])) {
      if (f.size > 25 * 1024 ** 2) {
        this.a.notify("Un archivo supera 25 MB", true);
        continue;
      }
      this.queue.push({ file: f, nombre: f.name, categoria: "Otro" });
      this.dirty = true;
    }
  }
  upload() {
    this.save(async () => {
      while (this.queue.length) {
        const f = this.queue[0];
        await this.archivos.subir(this.p!.id, f);
        this.queue.shift();
      }
      this.filter = "";
      this.dirty = false;
      this.load();
    });
  }
  async rename(r: Row) {
    const nombre = await this.a.alerts.pedir("Nombre del archivo", r.nombre);
    if (nombre?.trim())
      this.save(async () => {
        await this.archivos.renombrar(r.id, nombre);
        this.load();
      });
  }
  preview(r: Row, show = true) {
    this.a.run(async () => {
      const v = await this.archivos.ver(r.id, r.nombre, show);
      if (v) {
        this.view = v;
        if (v.type === "application/pdf")
          this.pdf = this.safe.bypassSecurityTrustResourceUrl(v.url);
      }
    });
  }
  close() {
    if (this.view) URL.revokeObjectURL(this.view.url);
    this.view = undefined;
    this.pdf = undefined;
  }
  ngOnDestroy() {
    this.close();
  }
}
