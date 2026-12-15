import { Injectable } from "@angular/core";
import Swal from "sweetalert2/dist/sweetalert2.esm.all.js";

@Injectable({ providedIn: "root" })
export class AlertasService {
  private dialog = Swal.mixin({
    confirmButtonColor: "#087e74",
    cancelButtonColor: "#536778",
    cancelButtonText: "Cancelar",
    reverseButtons: true,
    focusCancel: true,
    heightAuto: false,
    customClass: { popup: "dc-dialog" },
    allowOutsideClick: false,
  });
  async confirmar(text: string, label = "Confirmar") {
    const result = await this.dialog.fire({
      titleText: "Confirmar acción",
      text,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: label,
    });
    return result.isConfirmed;
  }
  async pedir(titleText: string, inputValue = "", label = "Continuar") {
    const result = await this.dialog.fire({
      titleText,
      input: "text",
      inputValue,
      showCancelButton: true,
      confirmButtonText: label,
      focusCancel: false,
      inputAttributes: { maxlength: "250", autocomplete: "off" },
      inputValidator: (value) =>
        value.trim() ? undefined : "Completa este campo para continuar.",
    });
    return result.isConfirmed ? String(result.value).trim() : null;
  }
  avisar(text: string, bad = false) {
    if (!text) {
      if (Swal.getPopup()?.classList.contains("swal2-toast")) Swal.close();
      return;
    }
    if (Swal.isVisible() && !Swal.getPopup()?.classList.contains("swal2-toast"))
      return;
    if (bad) {
      void this.dialog.fire({
        titleText: "Revisa la operación",
        text,
        icon: "error",
        focusCancel: false,
        confirmButtonText: "Entendido",
      });
      return;
    }
    void Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      titleText: text,
      timer: 2800,
      timerProgressBar: true,
      showConfirmButton: false,
      showCloseButton: true,
      closeButtonAriaLabel: "Cerrar aviso",
      customClass: { popup: "dc-success" },
    });
  }
}
