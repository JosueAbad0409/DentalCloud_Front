import { Component } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { Page, ui } from "@shared/ui";
@Component({
  imports: ui,
  templateUrl: "./login.component.html",
  styleUrl: "./login.component.css",
})
export class LoginComponent extends Page {
  constructor() {
    super();
    this.auth.wake();
  }
  email = new FormControl("", {
    nonNullable: true,
    validators: [Validators.email, Validators.required],
  });
  password = "";
  again = "";
  show = false;
  step = 0;
  code = "";
  resetToken = "";
  titles = [
    "Iniciar sesión",
    "Recupera tu contraseña",
    "Revisa tu correo",
    "Nueva contraseña",
  ];
  actions = [
    "Ingresar al sistema",
    "Enviar código",
    "Verificar código",
    "Cambiar contraseña",
  ];
  change(n: number) {
    this.step = n;
    this.password = this.again = this.code = "";
    this.show = false;
  }
  submit() {
    this.save(async () => {
      const email = this.email.value;
      if (this.email.invalid) throw Error("Escribe un correo válido");
      if (!this.step) return this.auth.login(email, this.password);
      if (this.step === 1) {
        await this.auth.forgot(email);
        this.change(2);
      } else if (this.step === 2) {
        this.resetToken = (await this.auth.verify(email, this.code)).resetToken;
        this.change(3);
      } else {
        if (this.again !== this.password)
          throw Error("Las contraseñas no coinciden");
        await this.auth.reset(this.resetToken, this.password);
        this.change(0);
        this.a.notify("Contraseña actualizada");
      }
    }, "");
  }
}
