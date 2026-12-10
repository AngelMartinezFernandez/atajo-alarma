// Convierte el fragmento de la URL en el enlace a un Atajo de iOS. El fragmento nunca sale del
// navegador: el servidor que aloja la página no lo recibe.
//
// - De un día: «#AAAA-MM-DD HH:MM|etiqueta» abre «Crear alarma».
// - Semanal: «#AAAA-MM-DD HH:MM|etiqueta|cada:lunes,jueves» (exactamente tres segmentos, días sin
//   tildes y en minúscula, la fecha es la de la primera vez) abre «Crear alarma semanal» con
//   «AAAA-MM-DD HH:MM|etiqueta|lunes,jueves»: sin «cada:», porque son las palabras que compara
//   cada «Si» del Atajo. «Repetir» de «Crear alarma» no acepta los días desde una variable.
//
// El texto lleva la fecha porque, con «HH:MM» a secas, Atajos elige la próxima vez que el reloj
// marca esa hora en 12 horas: «11:45» tocado por la tarde creó una alarma a las 23:45.

export const ATAJO = "Crear alarma";
export const ATAJO_SEMANAL = "Crear alarma semanal";
const FORMA = /^(\d{4})-(\d{2})-(\d{2}) ([01]\d|2[0-3]):([0-5]\d)$/;
const DIA = "(lunes|martes|miercoles|jueves|viernes|sabado|domingo)";
const DIAS = new RegExp(`^${DIA}(,${DIA})*$`);
const CON_TILDE = { miercoles: "miércoles", sabado: "sábado" };

function fechaReal(a, m, d) {
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
}

function enlaceAtajo(nombre, texto) {
  return "shortcuts://run-shortcut?name=" + encodeURIComponent(nombre) +
    "&input=text&text=" + encodeURIComponent(texto);
}

export function leer(hash) {
  let texto;
  try {
    texto = decodeURIComponent((hash || "").replace(/^#/, ""));
  } catch {
    return null;
  }
  const segmentos = texto.split("|");
  const [cuando, ...resto] = segmentos;
  const p = FORMA.exec(cuando);
  if (!p || !fechaReal(+p[1], +p[2], +p[3])) return null;
  const fecha = `${p[1]}-${p[2]}-${p[3]}`;
  const hora = `${p[4]}:${p[5]}`;

  if (segmentos.length === 3 && segmentos[2].startsWith("cada:")) {
    const etiqueta = segmentos[1].trim();
    const lista = segmentos[2].slice("cada:".length);
    if (!etiqueta || !DIAS.test(lista)) return null;
    return {
      fecha, hora, etiqueta,
      dias: lista.split(","),
      enlace: enlaceAtajo(ATAJO_SEMANAL, `${cuando}|${etiqueta}|${lista}`),
    };
  }

  const etiqueta = resto.join("|").trim();
  if (!etiqueta) return null;
  return { fecha, hora, etiqueta, dias: null, enlace: enlaceAtajo(ATAJO, `${cuando}|${etiqueta}`) };
}

// «cada jueves», «cada lunes y jueves», «cada lunes, miércoles y viernes»; con los siete, «cada día».
export function textoDias(dias) {
  if (new Set(dias).size === 7) return "cada día";
  const nombres = dias.map((d) => CON_TILDE[d] || d);
  const ultimo = nombres.pop();
  return "cada " + (nombres.length ? `${nombres.join(", ")} y ${ultimo}` : ultimo);
}
