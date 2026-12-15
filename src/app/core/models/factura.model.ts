export interface Factura {
  id: string;
  numero_factura: string;
  fecha: string;
  paciente_id: string;
  paciente: string;
  total: number | string;
  saldo: number | string;
  estado: string;
  monto_pagado: number | string;
}
export interface Pago {
  monto: number;
  metodo: string;
  referencia?: string;
  cuotas: number;
}
