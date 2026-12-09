import { test } from "node:test";
import assert from "node:assert/strict";
import { leer } from "../alarma.mjs";

test("hora y etiqueta válidas dan el enlace del Atajo", () => {
  assert.deepEqual(leer("#11%3A45%7CPrueba%20Hermes"), {
    hora: "11:45",
    etiqueta: "Prueba Hermes",
    enlace: "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=11%3A45%7CPrueba%20Hermes",
  });
});

test("acepta el fragmento sin codificar y con acentos", () => {
  const r = leer("#07:05|Cita médica de Joel");
  assert.equal(r.etiqueta, "Cita médica de Joel");
  assert.equal(r.enlace, "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=07%3A05%7CCita%20m%C3%A9dica%20de%20Joel");
});

test("una hora fuera de rango no da enlace", () => {
  assert.equal(leer("#24:00|Algo"), null);
  assert.equal(leer("#7:05|Algo"), null);
  assert.equal(leer("#11:60|Algo"), null);
});

test("sin etiqueta no da enlace", () => {
  assert.equal(leer("#11:45|"), null);
  assert.equal(leer("#11:45"), null);
  assert.equal(leer(""), null);
});

test("un fragmento mal codificado no rompe la página", () => {
  assert.equal(leer("#11:45|%E0%A4%A"), null);
});
