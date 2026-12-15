import { inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import {
  throwError,
  firstValueFrom,
  timeout,
  takeUntil,
  catchError,
  shareReplay,
  finalize,
  Observable,
  tap,
  Subject,
} from "rxjs";
import { base } from "@env";
import { User, Tokens, Row } from "@core/domain";
import { ApiService } from "./api.service";
import { EstadoService } from "./estado.service";
@Injectable({ providedIn: "root" })
export class AuthService {
  private api = inject(ApiService);
  private state = inject(EstadoService);
  http = inject(HttpClient);
  router = inject(Router);
  user = signal<User | null>(null);
  tokens?: Tokens;
  renew?: Observable<Tokens>;
  cancel = new Subject<void>();

  forgot(email: string) {
    return this.api.req("auth/forgot-password", "POST", { email });
  }
  verify(email: string, code: string) {
    return this.api.req<{ resetToken: string }>(
      "auth/verify-reset-code",
      "POST",
      { email, code },
    );
  }
  reset(resetToken: string, newPassword: string) {
    return this.api.req("auth/reset-password", "POST", {
      resetToken,
      newPassword,
    });
  }
  change(body: Row) {
    return this.api.req("auth/change-password", "PATCH", body);
  }
  wake() {
    void fetch(new URL(base, location.origin).origin + "/health", {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(210000),
    }).catch(() => {});
  }
  private tabKey = "dental.tab.v1";
  restoring = signal(false);
  private restoreTask?: Promise<boolean>;
  private tab() {
    try {
      return sessionStorage.getItem(this.tabKey);
    } catch {
      return null;
    }
  }
  private send<T>(action: string, body: Row = {}, access?: string) {
    return this.http
      .post<T>("/session/" + action, body, {
        headers: {
          "X-Dental-Tab": this.tab() || "",
          ...(access ? { Authorization: "Bearer " + access } : {}),
        },
      })
      .pipe(timeout(210000));
  }
  private accept(t: Tokens) {
    if (!t?.accessToken || !t.user?.id)
      throw Error("Comprueba la configuración de sesión del servidor.");
    this.tokens = t;
    this.user.set(t.user);
  }
  async login(email: string, password: string) {
    sessionStorage.setItem(
      this.tabKey,
      crypto.randomUUID().replaceAll("-", ""),
    );
    try {
      this.accept(
        await firstValueFrom(
          this.send<Tokens>("login", { email: email.trim(), password }),
        ),
      );
    } catch (e) {
      sessionStorage.removeItem(this.tabKey);
      throw e;
    }
    await this.router.navigateByUrl("/dashboard", { replaceUrl: true });
  }
  refresh() {
    return (this.renew ??= this.send<Tokens>("refresh").pipe(
      takeUntil(this.cancel),
      tap((t) => this.accept(t)),
      catchError((e) => {
        if (e.status === 401) {
          this.forget();
          if (!this.restoring())
            void this.router.navigateByUrl("/login", { replaceUrl: true });
        }
        return throwError(() => e);
      }),
      finalize(() => (this.renew = undefined)),
      shareReplay(1),
    ));
  }
  async restore(): Promise<boolean> {
    if (this.user()) return true;
    if (!this.tab()) return false;
    if (this.restoreTask) return this.restoreTask;
    this.restoring.set(true);
    this.restoreTask = firstValueFrom(this.refresh())
      .then(() => true)
      .catch((e) => {
        if (e.status !== 401)
          this.state.notify(
            "No se pudo verificar la sesión. Revisa tu conexión y recarga para reintentar.",
            true,
          );
        return false;
      })
      .finally(() => {
        this.restoring.set(false);
        this.restoreTask = undefined;
      });
    return this.restoreTask;
  }
  private forget() {
    this.cancel.next();
    try {
      sessionStorage.removeItem(this.tabKey);
    } catch {}
    this.state.reset();
    this.tokens = undefined;
    this.user.set(null);
  }
  clear() {
    this.forget();
    void this.router.navigateByUrl("/login", { replaceUrl: true });
  }
  async logout() {
    const request = firstValueFrom(
      this.send("logout", {}, this.tokens?.accessToken),
    );
    this.clear();
    try {
      await request;
    } catch {
      this.state.notify(
        "Saliste en este equipo. No se pudo confirmar el cierre en el servidor.",
        true,
      );
    }
  }
}
