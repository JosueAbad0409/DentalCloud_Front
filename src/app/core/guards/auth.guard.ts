import { inject } from "@angular/core";
import { CanActivateChildFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { allow } from "./permisos";
export const authGuard: CanActivateChildFn = async (route) => {
  const auth = inject(AuthService),
    router = inject(Router);
  if (!(await auth.restore())) return router.parseUrl("/login");
  const user = auth.user();
  if (!user) return router.parseUrl("/login");
  return allow(user.rol, route.url[0]?.path) || router.parseUrl("/dashboard");
};
