import { computed } from "@angular/core";
import { EsqueletoComponent } from "./components/esqueleto/esqueleto.component";
import {
  inject,
  signal,
  Component,
  Directive,
  HostListener,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { LucideDynamicIcon } from "@lucide/angular";
import { input } from "@angular/core";
import { EstadoService } from "@core/services/estado.service";
import { AuthService } from "@core/services/auth.service";
import { menu } from "@core/config/menu";
import { Row, age, dateEC, money, allow } from "@core/domain";
@Component({
  selector: "lucide-icon",
  standalone: true,
  imports: [LucideDynamicIcon],
  template: '<svg [lucideIcon]="name()" aria-hidden="true"></svg>',
})
export class Icono {
  readonly name = input.required<string>();
}

export const ui = [
  EsqueletoComponent,
  CommonModule,
  ReactiveFormsModule,
  FormsModule,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  Icono,
];
@Directive()
export class Page {
  a = inject(EstadoService);
  auth = inject(AuthService);
  router = this.a.router;
  user = this.auth.user()!;
  admin = this.user?.rol === "admin";
  clinic = this.user?.rol !== "recepcion";
  billing = this.user?.rol !== "doctor";
  nav = menu.filter(({ ruta }) => allow(this.user?.rol, ruta));
  money = money;
  age = age;
  date = dateEC;
  today = dateEC().slice(0, 10);
  busy = signal(false);
  private loads = signal(0);
  pending = computed(() => this.loads() > 0);
  protected async fetchData(work: () => Promise<unknown>) {
    this.loads.update((n) => n + 1);
    try {
      await this.a.run(work);
    } finally {
      this.loads.update((n) => n - 1);
    }
  }
  dirty = false;
  @HostListener("window:beforeunload", ["$event"]) leave(e: BeforeUnloadEvent) {
    if (this.dirty) e.preventDefault();
  }
  async save(fn: () => Promise<unknown>, msg = "Cambios guardados") {
    if (this.busy()) return;
    this.busy.set(true);
    await this.a.run(async () => {
      await fn();
      this.dirty = false;
      this.a.revision.update((n) => n + 1);
      if (msg) this.a.notify(msg);
    });
    this.busy.set(false);
  }
  go(path: string) {
    this.router.navigateByUrl("/" + path);
  }
  consult(id = "", appt: Row = {}) {
    this.a.target = id;
    this.a.appointment = appt;
    this.go("consultas/nueva");
  }
  async ask(text: string) {
    return this.a.alerts.confirmar(text);
  }
  print() {
    window.print();
  }
}
export { EsqueletoComponent };
