import { Component, input } from "@angular/core";
@Component({
  selector: "dc-skeleton",
  templateUrl: "./esqueleto.component.html",
  styleUrl: "./esqueleto.component.css",
})
export class EsqueletoComponent {
  tipo = input<
    | "lista"
    | "resumen"
    | "ficha"
    | "formulario"
    | "agenda"
    | "dientes"
    | "busqueda"
    | "equipo"
  >("lista");
  filas = input(5);
  protected readonly items = Array.from({ length: 12 }, (_, n) => n);
}
