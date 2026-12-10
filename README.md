# atajo-alarma

Página estática que convierte el fragmento de la URL en un botón que abre un Atajo de iOS.
El fragmento tras `#` no sale del navegador.

- **De un día:** `#AAAA-MM-DD HH:MM|etiqueta` abre «Crear alarma». La fecha va siempre: con
  `HH:MM` a secas, Atajos elige la próxima vez que el reloj marca esa hora en 12 horas.
- **Semanal:** `#AAAA-MM-DD HH:MM|etiqueta|cada:lunes,jueves` abre «Crear alarma semanal».
  Exactamente tres segmentos; la etiqueta no lleva `|`; los días, en minúscula y sin tildes
  (`lunes`, `martes`, `miercoles`, `jueves`, `viernes`, `sabado`, `domingo`), separados por comas.
  La fecha es la de la primera vez que suena. Al Atajo le llega `AAAA-MM-DD HH:MM|etiqueta|lunes,jueves`,
  sin `cada:`. Cada toque crea otra alarma: el enlace se toca una sola vez.

Tests: `npm test` (Node 20 o posterior, sin dependencias).
