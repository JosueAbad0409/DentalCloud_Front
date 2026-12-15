export function validId(t: string, n: string) {
  if (t === "ruc") return /^\d{10}001$/.test(n);
  if (t !== "cedula") return !!n.trim();
  return (
    /^(0[1-9]|1[0-9]|2[0-4]|30)[0-5]\d{7}$/.test(n) &&
    [...n].reduce((s, a, i) => {
      const v = Number(a) * (i % 2 ? 1 : 2);
      return s + v - (v > 9 ? 9 : 0);
    }, 0) %
      10 ===
      0
  );
}
