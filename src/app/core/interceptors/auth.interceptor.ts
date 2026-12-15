import { inject } from "@angular/core";
import { HttpInterceptorFn } from "@angular/common/http";

import {
  throwError,
  catchError,
  switchMap,
  finalize,
  takeUntil,
  timeout,
} from "rxjs";
import { base } from "@env";

import { AuthService } from "../services/auth.service";
import { EstadoService } from "../services/estado.service";
export const secure: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(base)) return next(req);
  const api = inject(AuthService),
    state = inject(EstadoService),
    token = api.tokens?.accessToken,
    open =
      /^auth\/(login|refresh|forgot-password|verify-reset-code|reset-password)$/.test(
        req.url.slice(base.length),
      );
  const send = (t?: string) =>
    next(
      t && !open
        ? req.clone({ setHeaders: { Authorization: "Bearer " + t } })
        : req,
    );
  state.loading.update((n) => n + 1);
  return send(token).pipe(
    catchError((e) => {
      if (e.status !== 401 || !token || open || req.url.endsWith("/logout"))
        return throwError(() => e);
      const again = (t: string) =>
        send(t).pipe(
          catchError((err) => {
            if (err.status === 401) api.clear();
            return throwError(() => err);
          }),
        );
      return api.tokens && api.tokens.accessToken !== token
        ? again(api.tokens.accessToken)
        : api.refresh().pipe(switchMap((t) => again(t.accessToken)));
    }),
    timeout(210000),
    takeUntil(api.cancel),
    finalize(() => state.loading.update((n) => n - 1)),
  );
};
