import { test } from "node:test";
import assert from "node:assert/strict";
import { leer, textoDias } from "../alarma.mjs";

// El texto lleva la fecha: con «HH:MM» a secas, Atajos elige la próxima vez que el reloj marca
// esa hora en 12 horas (11:45 tocado por la tarde dio una alarma a las 23:45). Con fecha acierta.

test("fecha, hora y etiqueta válidas dan el enlace del Atajo con el texto entero", () => {
  assert.deepEqual(leer("#2026-12-10%2011%3A45%7CPrueba%20Hermes"), {
    fecha: "2026-12-10",
    hora: "11:45",
    etiqueta: "Prueba Hermes",
    dias: null,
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

// Alarma semanal: «#AAAA-MM-DD HH:MM|etiqueta|cada:lunes,jueves», con exactamente tres segmentos.
// Abre «Crear alarma semanal» con el texto sin «cada:»: el Atajo compara esas palabras en cada «Si».

test("un enlace semanal abre «Crear alarma semanal» con los días sin «cada:»", () => {
  assert.deepEqual(leer("#2026-12-17%2018%3A00%7CP%C3%A1del%7Ccada%3Ajueves"), {
    fecha: "2026-12-17",
    hora: "18:00",
    etiqueta: "Pádel",
    dias: ["jueves"],
    enlace:
      "shortcuts://run-shortcut?name=Crear%20alarma%20semanal&input=text&text=" +
      encodeURIComponent("2026-12-17 18:00|Pádel|jueves"),
  });
});

test("un enlace semanal con varios días los da en lista", () => {
  const r = leer("#2026-12-14 07:00|Gimnasio|cada:lunes,jueves");
  assert.deepEqual(r.dias, ["lunes", "jueves"]);
  assert.equal(
    r.enlace,
    "shortcuts://run-shortcut?name=Crear%20alarma%20semanal&input=text&text=" +
      encodeURIComponent("2026-12-14 07:00|Gimnasio|lunes,jueves"),
  );
});

test("un día con tilde no da enlace: el Atajo compara «miercoles» sin tilde", () => {
  assert.equal(leer("#2026-12-16 07:00|X|cada:miércoles"), null);
});

test("un enlace semanal mal formado no da enlace", () => {
  assert.equal(leer("#2026-12-17 18:00|Pádel|cada:"), null);
  assert.equal(leer("#2026-12-17 18:00|Pádel|cada:Jueves"), null);
  assert.equal(leer("#2026-12-17 18:00|Pádel|cada:jueves,"), null);
  assert.equal(leer("#2026-12-17 18:00|Pádel|cada:lunes jueves"), null);
  assert.equal(leer("#2026-12-17 18:00| |cada:jueves"), null);
  assert.equal(leer("#2026-02-30 18:00|Pádel|cada:jueves"), null);
  assert.equal(leer("#2026-12-17 24:00|Pádel|cada:jueves"), null);
});

test("con cuatro segmentos no es semanal: es de un día con la etiqueta entera, como hasta ahora", () => {
  assert.deepEqual(leer("#2026-12-17 18:00|a|b|cada:jueves"), {
    fecha: "2026-12-17",
    hora: "18:00",
    etiqueta: "a|b|cada:jueves",
    dias: null,
    enlace:
      "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=" +
      encodeURIComponent("2026-12-17 18:00|a|b|cada:jueves"),
  });
  assert.equal(leer("#2026-12-17 18:00|a|cada:jueves|b").etiqueta, "a|cada:jueves|b");
});

test("sin «cada:» no es semanal: es de un día con la etiqueta entera, como hasta ahora", () => {
  assert.deepEqual(leer("#2026-12-10 11:45|Llamar|jueves"), {
    fecha: "2026-12-10",
    hora: "11:45",
    etiqueta: "Llamar|jueves",
    dias: null,
    enlace:
      "shortcuts://run-shortcut?name=Crear%20alarma&input=text&text=" +
      encodeURIComponent("2026-12-10 11:45|Llamar|jueves"),
  });
});

test("textoDias dice los días en español, con tildes, y «cada día» con los siete", () => {
  assert.equal(textoDias(["jueves"]), "cada jueves");
  assert.equal(textoDias(["lunes", "jueves"]), "cada lunes y jueves");
  assert.equal(textoDias(["lunes", "miercoles", "viernes"]), "cada lunes, miércoles y viernes");
  assert.equal(textoDias(["sabado"]), "cada sábado");
  assert.equal(
    textoDias(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]),
    "cada día",
  );
});
