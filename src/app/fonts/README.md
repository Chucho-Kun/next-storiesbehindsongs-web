# Fuentes locales

Estas fuentes se sirven desde el repositorio para que `next build` no dependa de
Google Fonts. El motivo está en [vercel/next.js#99114](https://github.com/vercel/next.js/issues/99114):
Google a veces responde con URLs sin extensión (`/l/font?kit=...&skey=...`) y
Turbopack falla con `next/font/google queries have exactly one entry`. Pasaba en
~1,7 % de los builds y tumbó el deploy del 2026-12-11.

| Archivo | Familia | Peso / estilo | Subset |
| --- | --- | --- | --- |
| `montserrat-700.woff2` | Montserrat | 700 normal | latin |
| `montserrat-700-italic.woff2` | Montserrat | 700 italic | latin |
| `open-sans-variable.woff2` | Open Sans | 300–800 variable | latin |

`open-sans-variable.woff2` cubre 400, 600 y 700 con un solo archivo, que es lo
que sirve Google para esta familia.

## Licencia

Ambas familias se distribuyen bajo **SIL Open Font License 1.1**, que permite
usarlas, modificarlas y redistribuirlas siempre que se conserve esta nota:

- Montserrat — © Julieta Ulanovsky, Sol Matas, Juan Pablo del Peral, Jacques Le
  Bailly. <https://fonts.google.com/specimen/Montserrat>
- Open Sans — © Steve Matteson / Google. <https://fonts.google.com/specimen/Open+Sans>
- Texto de la licencia: <https://openfontlicense.org/open-font-license-official-text/>

## Cómo se regeneraron

Se descargaron del subset `latin` con el User-Agent de Chrome que usa Next y se
verificó la firma `wOF2` de cada archivo. Para actualizarlas, cambia el peso o
la familia en la hoja de Google Fonts, descarga el `.woff2` del bloque
`/* latin */` y sustituye el archivo con el mismo nombre.
