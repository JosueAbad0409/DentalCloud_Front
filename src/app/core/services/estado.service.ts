import { AlertasService } from "./alertas.service";
import { inject, Injectable, signal } from "@angular/core";

import { Router } from "@angular/router";

import { Row } from "@core/domain";
@Injectable({ providedIn: "root" })
export class EstadoService {
  router = inject(Router);
  readonly alerts = inject(AlertasService);
  loading = signal(0);
  revision = signal(0);
  clinic = signal<Row>({});
  appointment: Row = {};
  target = "";
  receipt = signal<Row | null>(null);
  notify(m: string, bad = false) {
    this.alerts.avisar(m, bad);
  }
  async run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e: any) {
      if (e?.name === "EmptyError") return;
      this.notify(
        e?.error?.message ||
          e?.error?.detail ||
          e?.error?.error ||
          (
            {
              401: "Revisa tu correo y contraseña.",
              403: "Tu rol no tiene acceso.",
              409: "Conflicto de horario o registro duplicado.",
              413: "Archivo demasiado grande.",
              422: "Revisa los datos ingresados.",
              429: "Demasiados intentos. Espera y vuelve a intentar.",
            } as Row
          )[e.status] ||
          e?.message?.replace(
            /^Http failure.*/,
            "No se pudo completar la operación. Comprueba tu conexión y vuelve a intentar.",
          ) ||
          "Error de conexión",
        true,
      );
    }
  }
  reset() {
    this.notify("");
    this.appointment = {};
    this.target = "";
    this.receipt.set(null);
    this.clinic.set({});
  }
}
