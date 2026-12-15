import { AlertasService } from "../services/alertas.service";
import { inject } from "@angular/core";
import { CanDeactivateFn } from "@angular/router";
import { AuthService } from "../services/auth.service";
export const cambiosGuard: CanDeactivateFn<{ dirty: boolean }> = (c) =>
  !inject(AuthService).user() ||
  !c.dirty ||
  inject(AlertasService).confirmar(
    "¿Salir y descartar los cambios pendientes?",
  );
