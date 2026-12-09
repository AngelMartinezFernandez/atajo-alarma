// Convierte el fragmento de la URL («#AAAA-MM-DD HH:MM|etiqueta») en el enlace al Atajo de iOS
// «Crear alarma». El fragmento nunca sale del navegador: el servidor que aloja la página no lo recibe.
//
// El texto lleva la fecha porque, con «HH:MM» a secas, Atajos elige la próxima vez que el reloj
// marca esa hora en 12 horas: «11:45» tocado por la tarde creó una alarma a las 23:45.

export const ATAJO = "Crear alarma";
const FORMA = /^(\d{4})-(\d{2})-(\d{2}) ([01]\d|2[0-3]):([0-5]\d)$/;

function fechaReal(a, m, d) {
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
}

export function leer(hash) {
  let texto;
  try {
    texto = decodeURIComponent((hash || "").replace(/^#/, ""));
  } catch {
    return null;
  }
  const [cuando, ...resto] = texto.split("|");
  const etiqueta = resto.join("|").trim();
  const p = FORMA.exec(cuando);
  if (!p || !etiqueta || !fechaReal(+p[1], +p[2], +p[3])) return null;
  const enlace =
    "shortcuts://run-shortcut?name=" + encodeURIComponent(ATAJO) +
    "&input=text&text=" + encodeURIComponent(`${cuando}|${etiqueta}`);
  return { fecha: `${p[1]}-${p[2]}-${p[3]}`, hora: `${p[4]}:${p[5]}`, etiqueta, enlace };
}
