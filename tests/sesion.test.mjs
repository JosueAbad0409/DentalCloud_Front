import test from "node:test";
import assert from "node:assert/strict";
import worker from "../public/_worker.js";
const origin = "https://dental.example";
function call(op, headers = {}) {
  return worker.fetch(
    new Request(origin + "/session/" + op, {
      method: "POST",
      headers: { "X-Dental-Tab": "a".repeat(32), origin, ...headers },
      body: "{}",
    }),
    {},
  );
}
test("Rechaza solicitudes de otro origen", async () =>
  assert.equal(
    (await call("login", { origin: "https://invalid.example" })).status,
    403,
  ));
test("Sin cookie no hay sesión", async () =>
  assert.equal((await call("refresh")).status, 401));
test("La renovación se queda en una cookie protegida y rota", async (t) => {
  let current = "token1";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/refresh")) {
      assert.equal(JSON.parse(options.body).refreshToken, "token1");
      current = "token2";
    }
    return Response.json({
      accessToken: "access",
      refreshToken: current,
      user: { id: "1" },
    });
  });
  const r = await call("login");
  const cookie = r.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly; SameSite=Strict; Secure/);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.ok(!("refreshToken" in (await r.json())));
  const renewed = await call("refresh", { cookie: cookie.split(";")[0] });
  assert.match(renewed.headers.get("set-cookie"), /token2/);
  assert.equal((await renewed.json()).user.id, "1");
  const out = await call("logout", { authorization: "Bearer access" });
  assert.match(out.headers.get("set-cookie"), /Max-Age=0/);
});
