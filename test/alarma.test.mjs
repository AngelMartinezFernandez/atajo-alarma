import { test } from "node:test";
import assert from "node:assert/strict";
import { leer } from "../alarma.mjs";

// El texto lleva la fecha: con «HH:MM» a secas, Atajos elige la próxima vez que el reloj marca
// esa hora en 12 horas (11:45 tocado por la tarde dio una alarma a las 23:45). Con fecha acierta.

test("fecha, hora y etiqueta válidas dan el enlace del Atajo con el texto entero", () => {
  assert.deepEqual(leer("#2026-12-10%2011%3A45%7CPrueba%20Hermes"), {
    fecha: "2026-12-10",
    hora: "11:45",
    etiqueta: "Prueba Hermes",
    enlace: "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=2026-12-10%2011%3A45%7CPrueba%20Hermes",
  });
});

test("acepta el fragmento sin codificar y con acentos", () => {
  const r = leer("#2026-12-15 07:05|Cita médica de Joel");
  assert.equal(r.etiqueta, "Cita médica de Joel");
  assert.equal(
    r.enlace,
    "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=2026-12-15%2007%3A05%7CCita%20m%C3%A9dica%20de%20Joel",
  );
});

test("la hora sola, sin fecha, ya no da enlace", () => {
  assert.equal(leer("#11:45|Prueba Hermes"), null);
});

test("una hora fuera de rango no da enlace", () => {
  assert.equal(leer("#2026-12-10 24:00|Algo"), null);
  assert.equal(leer("#2026-12-10 7:05|Algo"), null);
  assert.equal(leer("#2026-12-10 11:60|Algo"), null);
});

test("una fecha imposible no da enlace", () => {
  assert.equal(leer("#2026-13-10 11:45|Algo"), null);
  assert.equal(leer("#2026-02-30 11:45|Algo"), null);
  assert.equal(leer("#10/12/2026 11:45|Algo"), null);
});

test("sin etiqueta no da enlace", () => {
  assert.equal(leer("#2026-12-10 11:45|"), null);
  assert.equal(leer("#2026-12-10 11:45"), null);
  assert.equal(leer(""), null);
});

test("un fragmento mal codificado no rompe la página", () => {
  assert.equal(leer("#2026-12-10 11:45|%E0%A4%A"), null);
});
