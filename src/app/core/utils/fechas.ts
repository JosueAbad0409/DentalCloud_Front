export function dateEC(t: Date | string = new Date()) {
  return new Date(+new Date(t) - 18000000).toISOString().slice(0, 16);
}
export function shift(d: string, n: number) {
  return new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
}
export const age = (d: string) =>
  d
    ? +dateEC().slice(0, 4) -
      +d.slice(0, 4) -
      Number(dateEC().slice(5, 10) < d.slice(5, 10))
    : "—";
