import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";
import type { Row } from "../models/registro.model";

import type { Doctor, Tratamiento } from "../models/clinica.model";

@Injectable({ providedIn: "root" })
export class ClinicaService {
  private api = inject(ApiService);

  datos() {
    return this.api.req<Row>("settings");
  }
  doctores() {
    return this.api.req<Doctor[]>("doctors");
  }
  tratamientos() {
    return this.api.req<Tratamiento[]>("treatments");
  }
  categorias() {
    return this.api.req<Row[]>("treatment-categories");
  }
  codigos() {
    return this.api.req<Row[]>("cie10");
  }
  plantillas() {
    return this.api.req<Row[]>("consent-templates");
  }
}
