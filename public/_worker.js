// Cloudflare Pages, modo avanzado. Solo las operaciones de sesión pasan por aquí.
const api = "https://dentalcloud-di80.onrender.com";
async function session(request, origin = api) {
  const url = new URL(request.url);
  const action = url.pathname.slice("/session/".length);
  const tab = request.headers.get("X-Dental-Tab") || "";
  const reply = (status, data, cookie) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "application/json",
        "X-Content-Type-Options": "nosniff",
        ...(cookie ? { "Set-Cookie": cookie } : {}),
      },
    });
  if (
    request.method !== "POST" ||
    request.headers.get("origin") !== url.origin ||
    !/^[a-f0-9]{32}$/.test(tab) ||
    !["login", "refresh", "logout"].includes(action)
  )
    return reply(403, { error: "Solicitud de sesión inválida" });
  const name = "dc_" + tab + "=";
  const token = (request.headers.get("cookie") || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(name))
    ?.slice(name.length);
  const cookie = (value) =>
    name +
    value +
    "; Path=/session; HttpOnly; SameSite=Strict" +
    (url.protocol === "https:" ? "; Secure" : "") +
    (value ? "" : "; Max-Age=0");
  const expired = () =>
    reply(401, { error: "La sesión venció. Ingresa de nuevo." }, cookie(""));
  const send = (route, body, bearer) =>
    fetch(origin + "/api/v1/auth/" + route, {
      method: body ? "POST" : "GET",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  try {
    if (action === "logout") {
      let auth = request.headers.get("authorization");
      if (auth?.startsWith("Bearer ")) {
        let res = await send("logout", {}, auth.slice(7));
        if (res.status === 401 && token) {
          const renew = await send("refresh", { refreshToken: token });
          if (renew.ok)
            res = await send("logout", {}, (await renew.json()).accessToken);
        }
        if (!res.ok && res.status !== 401) throw Error();
      }
      return reply(200, { ok: true }, cookie(""));
    }
    if (action === "refresh" && !token) return expired();
    const body =
      action === "login" ? await request.json() : { refreshToken: token };
    const res = await send(action, body);
    if (!res.ok) {
      if (action === "refresh" && res.status === 401) return expired();
      return reply(res.status, {
        error:
          res.status === 401
            ? "Credenciales inválidas o cuenta bloqueada"
            : res.status === 429
              ? "Demasiados intentos. Espera un minuto."
              : "No se pudo iniciar la sesión. Intenta nuevamente.",
      });
    }
    const { accessToken, refreshToken, user } = await res.json();
    if (!accessToken || !refreshToken) throw Error();
    const profile =
      user ||
      (await (async () => {
        const me = await send("me", null, accessToken);
        if (!me.ok) throw Error();
        return me.json();
      })());
    return reply(200, { accessToken, user: profile }, cookie(refreshToken));
  } catch {
    return reply(
      502,
      { error: "No se pudo contactar con DentalCloud. Inténtalo de nuevo." },
      action === "logout" ? cookie("") : undefined,
    );
  }
}
export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    return path.startsWith("/session/")
      ? session(
          request,
          new URL(request.url).protocol === "http:"
            ? env.DENTAL_LOCAL_API
            : api,
        )
      : env.ASSETS.fetch(request);
  },
};
