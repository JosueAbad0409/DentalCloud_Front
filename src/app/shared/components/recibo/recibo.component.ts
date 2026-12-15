import { Component } from "@angular/core";
import { Page, ui } from "@shared/ui";
@Component({
  selector: "receipt-view",
  imports: ui,
  templateUrl: "./recibo.component.html",
  styleUrl: "./recibo.component.css",
})
export class ReciboComponent extends Page {}
