import { inject } from "@angular/core";
import { PacientesService } from "@core/services/pacientes.service";
import { Component, output, input } from "@angular/core";
import { FormControl } from "@angular/forms";
import {
  startWith,
  timer,
  distinctUntilChanged,
  switchMap,
  of,
  catchError,
} from "rxjs";
import { Page, ui } from "@shared/ui";
import { Row } from "@core/domain";

@Component({
  selector: "patient-search",
  imports: ui,
  templateUrl: "./buscador-paciente.component.html",
  styleUrl: "./buscador-paciente.component.css",
})
export class BuscadorPacienteComponent extends Page {
  private pacientes = inject(PacientesService);
  pick = output<Row>();
  navigate = input(false);
  q = new FormControl("", { nonNullable: true });
  focus = false;
  results = this.q.valueChanges.pipe(
    distinctUntilChanged(),
    switchMap((q) =>
      q.trim()
        ? timer(250).pipe(
            switchMap(() => this.pacientes.buscar$(q)),
            startWith(null),
            catchError(() => {
              this.a.notify("No se pudo buscar", true);
              return of({ data: [] });
            }),
          )
        : of({ data: [] }),
    ),
  );
  select(p: Row) {
    this.focus = false;
    this.q.setValue("");
    this.pick.emit(p);
    if (this.navigate()) this.go("pacientes/" + p.id);
  }
  hide() {
    setTimeout(() => (this.focus = false), 180);
  }
}
