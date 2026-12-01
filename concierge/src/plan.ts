// Plan con vencimiento y verificación de firmas de Wompi: funciones puras (se prueban sin base de datos ni red).
export const DIAS_PLAN = 30;
const DIA_MS = 86_400_000;

/** Plan que vale hoy: el contratado, salvo que haya vencido. Sin fecha de vencimiento = otorgado a mano, no vence. */
export function planEfectivo(plan: string, venceAt: string | null, ahora = new Date().toISOString()) {
  if (!plan || plan === "gratis") return "gratis";
  return venceAt && venceAt <= ahora ? "gratis" : plan;
}

/** Consultas por acceso de 30 días con plan Pro vigente (el plan Gratis usa CALLS_PER_TOKEN): el triple. */
export const CONSULTAS_PRO = 450;
export const limiteConsultas = (plan: string, venceAt: string | null, gratis: number, ahora = new Date().toISOString()) =>
  planEfectivo(plan, venceAt, ahora) === "gratis" ? gratis : Math.max(gratis, CONSULTAS_PRO);

/** Cada pago suma 30 días; si todavía queda plan vigente, se suman al final (renovar antes no pierde días). */
export function extenderVencimiento(venceAt: string | null, ahora = new Date().toISOString(), dias = DIAS_PLAN) {
  const base = venceAt && venceAt > ahora ? venceAt : ahora;
  return new Date(new Date(base).getTime() + dias * DIA_MS).toISOString();
}

export const diasRestantes = (venceAt: string | null, ahora = new Date().toISOString()) =>
  venceAt ? Math.max(0, Math.ceil((new Date(venceAt).getTime() - new Date(ahora).getTime()) / DIA_MS)) : null;

/** Qué aviso toca enviar: 1 a 7 días del vencimiento, 2 a 1 día. Solo avanza (nunca repite). */
export function avisoPendiente(venceAt: string | null, avisoEnviado: number, ahora = new Date().toISOString()): 0 | 1 | 2 {
  if (!venceAt || venceAt <= ahora) return 0;
  const d = (new Date(venceAt).getTime() - new Date(ahora).getTime()) / DIA_MS;
  if (d <= 1 && avisoEnviado < 2) return 2;
  if (d <= 7 && avisoEnviado < 1) return 1;
  return 0;
}
