import { readFileSync } from "node:fs";
import { handleSession } from "./session-local.mjs";
const config = JSON.parse(
  readFileSync(new URL("./proxy.json", import.meta.url), "utf8"),
);
for (const entry of Object.values(config))
  if (process.env.DENTAL_LOCAL_API) entry.target = process.env.DENTAL_LOCAL_API;
export default {
  ...config,
  "^/session/": { target: "http://127.0.0.1:1", bypass: handleSession },
};
