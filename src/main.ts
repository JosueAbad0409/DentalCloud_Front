import { registerLocaleData } from "@angular/common";
import es from "@angular/common/locales/es-EC";
registerLocaleData(es);
import { bootstrapApplication } from "@angular/platform-browser";
import { App } from "./app/app";
import { appConfig } from "./app/app.config";
bootstrapApplication(App, appConfig).catch((e) =>
  console.error("Fallo al iniciar Angular", e),
);
