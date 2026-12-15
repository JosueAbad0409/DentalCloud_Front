import type { Row } from "../models/registro.model";
export const money = (x: unknown) =>
  Number(x ?? 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
export function cents(rows: Row[], tax = 0) {
  const net = rows.reduce(
    (s, r) =>
      s +
      Math.round(
        (Math.round(+r.precio_unitario * 100) *
          r.cantidad *
          (10000 - Math.round(r.porcentaje_descuento * 100))) /
          10000,
      ),
    0,
  );
  return net + Math.round((net * Math.round(tax * 100)) / 10000);
}
