// Convierte el fragmento de la URL («#HH:MM|etiqueta») en el enlace al Atajo de iOS «Crear alarma».
// El fragmento nunca sale del navegador: el servidor que aloja la página no lo recibe.

export const ATAJO = "Crear alarma";
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export function leer(hash) {
  let texto;
  try {
    texto = decodeURIComponent((hash || "").replace(/^#/, ""));
  } catch {
    return null;
  }
  const [hora, ...resto] = texto.split("|");
  const etiqueta = resto.join("|").trim();
  if (!HORA.test(hora) || !etiqueta) return null;
  const enlace =
    "shortcuts://run-shortcut?name=" + encodeURIComponent(ATAJO) +
    "&input=text&text=" + encodeURIComponent(`${hora}|${etiqueta}`);
  return { hora, etiqueta, enlace };
}
