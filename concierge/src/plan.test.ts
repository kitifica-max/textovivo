import { test } from "node:test";
import assert from "node:assert/strict";
import { avisoPendiente, diasRestantes, extenderVencimiento, limiteConsultas, planEfectivo } from "./plan.ts";

const hoy = "2026-11-24T12:00:00.000Z";

test("el plan vence a la fecha y el otorgado a mano no vence", () => {
  assert.equal(planEfectivo("pro", "2026-12-01T00:00:00.000Z", hoy), "pro");
  assert.equal(planEfectivo("pro", "2026-11-20T00:00:00.000Z", hoy), "gratis");
  assert.equal(planEfectivo("pro", null, hoy), "pro");
  assert.equal(planEfectivo("gratis", "2030-01-01T00:00:00.000Z", hoy), "gratis");
});

test("renovar antes de vencer suma los 30 días al final, sin perder los que quedaban", () => {
  assert.equal(extenderVencimiento(null, hoy), "2026-12-24T12:00:00.000Z");
  // Regla del acceso a la biblioteca: el pago suma 30 días sobre los que quedan (30 gratis + 30 pagados ≈ 60).
  assert.equal(extenderVencimiento("2026-12-24T12:00:00.000Z", hoy, 30), "2027-01-23T12:00:00.000Z");
  assert.equal(extenderVencimiento("2026-12-01T12:00:00.000Z", hoy), "2026-12-31T12:00:00.000Z");
  assert.equal(extenderVencimiento("2026-11-01T12:00:00.000Z", hoy), "2026-12-24T12:00:00.000Z"); // ya vencido: cuenta desde hoy
  assert.equal(diasRestantes("2026-12-01T12:00:00.000Z", hoy), 7);
});

test("los avisos de vencimiento salen una vez cada uno y solo avanzan", () => {
  assert.equal(avisoPendiente("2026-12-10T12:00:00.000Z", 0, hoy), 0);          // faltan 16 días
  assert.equal(avisoPendiente("2026-11-30T12:00:00.000Z", 0, hoy), 1);          // faltan 6
  assert.equal(avisoPendiente("2026-11-30T12:00:00.000Z", 1, hoy), 0);          // ya se avisó
  assert.equal(avisoPendiente("2026-11-25T06:00:00.000Z", 1, hoy), 2);          // falta menos de 1 día
  assert.equal(avisoPendiente("2026-11-25T06:00:00.000Z", 2, hoy), 0);
  assert.equal(avisoPendiente("2026-11-20T00:00:00.000Z", 0, hoy), 0);          // ya venció
});

test("el plan Pro vigente triplica las consultas y el vencido vuelve al tope gratis", () => {
  const hoy = "2026-11-24T12:00:00.000Z";
  assert.equal(limiteConsultas("gratis", null, 150, hoy), 150);
  assert.equal(limiteConsultas("pro", "2026-12-24T12:00:00.000Z", 150, hoy), 450);
  assert.equal(limiteConsultas("pro", "2026-11-01T12:00:00.000Z", 150, hoy), 150); // venció
});
