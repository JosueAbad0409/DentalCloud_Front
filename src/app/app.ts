import { AuthService } from "@core/services/auth.service";
import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { EstadoService } from "@core/services/estado.service";
import { ReciboComponent } from "./shared/components/recibo/recibo.component";
@Component({
  selector: "dc-root",
  imports: [RouterOutlet, ReciboComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  a = inject(EstadoService);
  auth = inject(AuthService);
}
