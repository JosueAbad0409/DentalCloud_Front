import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";

@Injectable({ providedIn: "root" })
export class ArchivosService {
  private api = inject(ApiService);

  subir(id: string, f: { file: File; nombre: string; categoria: string }) {
    const data = new FormData();
    data.append("files", f.file);
    return this.api.req(
      "patients/" +
        id +
        "/files?" +
        new URLSearchParams({ nombre: f.nombre, categoria: f.categoria }),
      "POST",
      data,
    );
  }
  renombrar(id: string, nombre: string) {
    return this.api.req("files/" + id, "PATCH", { nombre });
  }
  ver(id: string, name: string, preview: boolean) {
    return this.api.file(
      "files/" + id + (preview ? "/preview" : "/download"),
      name,
      preview,
    );
  }
}
