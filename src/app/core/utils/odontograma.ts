export function jaws(child: boolean) {
  const line = (n: number) =>
    Array.from({ length: child ? 5 : 8 }, (_, i) => n * 10 + i + 1);
  let q = child ? 5 : 1;
  return [
    [...line(q).reverse(), ...line(q + 1)],
    [...line(q + 3).reverse(), ...line(q + 2)],
  ];
}
