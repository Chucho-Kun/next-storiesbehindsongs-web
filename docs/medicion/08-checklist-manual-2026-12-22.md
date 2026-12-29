# Checklist de actividades manuales pendientes (SPEC 35 y ventanas abiertas)

> **Estado:** Abierto
> **Fecha:** 2026-12-22
> **Responsable:** usuario (UI de GA4, AdSense, GSC, YouTube y SERP) con registro en repo por analítica/SEO
> **Origen:** SPEC 35 (Carril 0, Carril 1 y Carril 2), SPEC 25, SPEC 33 y SPEC 34

Actividades que requieren acceso a interfaces o comprobaciones manuales y que
**no pueden ejecutarse por API/MCP**. Marcar cada casilla al completarla y
anotar fecha y resultado en la tabla de registro final; después actualizar los
documentos indicados en cada bloque.

- [ ] Marcar `[x]` solo cuando la tarea esté verificada en la UI o ejecutada.
- [ ] Anotar siempre **fecha real** de la comprobación y, si aplica, la
      limitación (anti-bot, vista no disponible, etc.).
- [ ] No inventar valores ausentes de la API (p. ej. `requests`/`matched` de
      AdSense).

---

## 1. Carril 1 — Cierre de medición en GA4 (prioridad alta, ventana 21–23 dic)

### 1.1 Dimensiones personalizadas de evento — **Hecho (2026-12-28)**

- [x] GA4 → Administrar → Definiciones personalizadas → Crear dimensión personalizada.
- [x] Crear `ad_slot` (ámbito **Evento**, parámetro `ad_slot`).
- [x] Crear `ad_format` (ámbito **Evento**, parámetro `ad_format`).
- [x] Crear `ad_layout` (ámbito **Evento**, parámetro `ad_layout`).
- [x] Confirmar que las tres aparecen en la lista de dimensiones personalizadas.
- [x] Pasadas 24–48 h, validar que `customEvent:ad_slot` ya no devuelve 400 y
      que aparecen valores en eventos `ad_slot_view`/`ad_impression`.

**Validación 2026-12-28 (vía `sbs-google-analytics`):** las tres dimensiones
existen con ámbito evento; `run_report` con `customEvent:ad_slot`,
`customEvent:ad_format` y `customEvent:ad_layout` responde 200 y devuelve
valores desde el **2026-12-23**. Ventana 23–28 dic: **211/211** `ad_slot_view`
con las tres informadas (0 `(not set)`). `ad_impression` no lleva parámetros
del sitio, así que el desglose por bloque/formato solo se lee en
`ad_slot_view`. Detalle en `docs/medicion/04`.

**Resultado esperado:** dimensiones registradas; no rellenan historial (solo
eventos nuevos). Registro en `docs/medicion/04`.

### 1.2 Filtro `internal_dev_loopback` — **Hecho (2026-12-28)**

- [x] GA4 → Administrar → Filtros de datos → `internal_dev_loopback` (`127.0.0.1`).
- [x] Validar el filtro en estado **Pruebas** (revisar tráfico de prueba/entorno).
- [x] Cambiar el filtro a **Activo**.
- [x] Anotar fecha y estado final (último documentado: Pruebas).

**Estado 2026-12-28:** el usuario confirmó que `internal_dev_loopback` **ya
estaba Activo** (no en Pruebas como decía el registro del 16 dic). El estado de
los filtros de datos no es verificable por API/MCP; queda como reportado por el
usuario. No hizo falta generar tráfico de validación: el hit de prueba desde
`http://127.0.0.1:3000/read/pearl-jam/alive/` del 28 dic queda cubierto por el
filtro al estar activo.

**Resultado esperado:** filtro activo o decisión registrada de mantenerlo en
Pruebas. Registro en `docs/medicion/04`.

---

## 2. AdSense — fila del sitio y por unidad (hecho vía MCP `sbs-adsense`, 2026-12-28)

- [x] AdSense → Informes → **Sites** → últimos **7 días** (lectura real por
      `sbs-adsense.run_report`, dominio aislado `storiesbehindsongs.com`).
- [x] Localizar la fila `storiesbehindsongs.com` y anotar:
  - [x] fecha de lectura: **2026-12-28** (ventana **2026-12-21 → 2026-12-27**)
  - [x] `requests`: **267**
  - [x] `matched`: **72** (cobertura 26,97 %)
  - [x] `impressions`: **68**
  - [x] `clicks`: **0**
  - [x] `revenue` (MXN): **0,74**
  - [x] `visibility` (%): **74,63 %** (`ACTIVE_VIEW_VIEWABILITY`)
  - [x] desglose por unidad (`AD_UNIT_NAME`): `in-article-sbs` 66/34/30/MXN
        0,31/51,52 %/82,76 %; `Display Vertical` 49/20/20/MXN 0,27/40,82 %/70 %;
        `multiplex-sbs` 145/17/17/MXN 0,17/11,72 %/64,71 %; `in-feed-sbs`
        7/1/1/MXN 0/14,29 %/100 %; `Multiplex Vertical` (sidebar `1528336569`)
        sin filas en la ventana
- [x] Registrar la limitación de la API (`requests`/`matched` no están en la
      Data API de GA4; sí en la API de AdSense vía `sbs-adsense`).

**Lectura anterior (2026-12-16, UI):** 417 solicitudes / 98 coincidentes
(23,50 %) / 96 impresiones / 0 clics / MXN 0,87 / 55,43 % visibles.
**Lectura 2026-12-28 vía MCP:** 267 / 72 (26,97 %) / 68 / 0 / MXN 0,74 /
74,63 % visibles; semana previa 14–20 dic: 269 / 97 (36,06 %) / 94 / 0 /
MXN 0,82 / 50,00 %. El vínculo AdSense–GA4 de la misma ventana da 47
impresiones y MXN 0,6044: son fuentes distintas y no se mezclan.

**Resultado esperado:** fila leída y registrada en `docs/medicion/04`,
`docs/medicion/06`, `docs/medicion/10` y esta checklist.

---

## 3. Carril 0 — Comprobación SERP de EE. UU. (prioridad alta, ventana 21–23 dic)

Activada por la actualización del triage del 2026-12-22 (la caída persiste en
14–20 y en el 20 dic).

- [ ] Ejecutar búsquedas con `gl=us&hl=en` (o VPN/incógnito de EE. UU.) el
      mismo día y hora aproximada para:
  - [ ] `another one bites the dust meaning`
  - [ ] `annie are you ok`
  - [ ] `physical graffiti`
  - [ ] `polly nirvana meaning`
  - [ ] `smooth criminal meaning`
  - [ ] `better man pearl jam meaning`
- [ ] Por cada consulta, anotar:
  - [ ] fecha y hora
  - [ ] si aparece la URL de storiesbehindsongs.com
  - [ ] posición aproximada en la SERP
  - [ ] si hay AI Overview / zero-click u otro bloqueo
- [ ] Si Google bloquea por anti-bot o no puede ejecutarse:
  - [x] documentar el intento (fecha, método, resultado): intento del
        **2026-12-18** con Google.com `gl=us&hl=en` bloqueado por anti-bot,
        registrado en `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`.
  - [x] registrar **dispensa explícita** por escrito para cumplir el gate.

**Dispensa explícita del usuario (2026-12-29):** el usuario solicitó y concedió
la dispensa explícita de la comprobación SERP de EE. UU.: «Para el tema del
SERP de EEUU solicito la dispensa de forma explícita». Queda registrada en
`docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`, SPEC 34, SPEC 33
(criterio 4), `CLAUDE.md` y `specs/TODO.md`. No afirma que la verificación se
haya hecho: cubre el gate para aplicar los lotes de CTR/metadatos/Quick answer
por ventanas, manteniendo documentada la limitación (anti-bot y ausencia de
verificación SERP real).

**Resultado esperado:** nota con resultados o dispensa en
`docs/medicion/07-triage-gsc-2026-12-21.md`. Esta comprobación también cubre
el criterio 4 de cierre de SPEC 33 (verificación SERP o waiver), **cumplido
por dispensa explícita el 2026-12-29**.

---

## 4. GSC UI — acciones manuales y seguridad — **Hecho (2026-12-28)**

- [x] Search Console → `storiesbehindsongs.com` → **Seguridad y acciones manuales**.
- [x] Confirmar que no hay acciones manuales ni problemas de seguridad.
- [x] Anotar fecha y resultado (la API no consulta este dato; en el triage del
      21–22 dic quedaba como «no verificado»).

**Resultado 2026-12-28 (reportado por el usuario):** «No se ha detectado ningún
problema». No hay acciones manuales ni problemas de seguridad. La API/MCP de
Search Console no expone esta sección, así que el estado queda como reportado
por el usuario.

**Resultado esperado:** confirmación registrada en `docs/medicion/07`.

---

## 5. SPEC 25 — Piloto UTM de YouTube (inicio inmediato; lectura a 14 días)

- [x] Elegir los **5 vídeos** del piloto (3 EN, 2 ES; ver `10-lista-30-videos.md`).
- [x] Crear enlaces con UTM para cada vídeo (ver `docs/operacion/09-adquisicion-utm.md`).
- [x] Publicar el enlace en la **descripción** (2026-12-28).
- [x] Añadir el mismo enlace como **enlace clicable en la sección final del vídeo**
      (pantalla final/tarjeta; 2026-12-28).
- [x] Colocar el enlace UTM de la **portada/links de cada canal** con
      `utm_medium=channel&utm_content=channel-links` (reportado por el usuario
      el 2026-12-28; ver `docs/operacion/09-adquisicion-utm.md`).
- [x] Confirmar el **comentario fijado** en Studio (reportado por el usuario el
      2026-12-28: fijados en el canal EN y en el canal ES).
- [ ] Añadir CTA en el outro del vídeo.
- [x] Anotar: IDs de vídeo, URLs UTM, campaña/UTM usados y fecha de inicio
      (**2026-12-28**; registro en `docs/operacion/10-lista-30-videos.md` y
      `docs/medicion/03-youtube.md`).
- [x] Programar lectura a 14 días (**2027-01-13**; ventana 2026-12-28 →
      2027-01-10): sesiones atribuidas por `utm_campaign` → `ad_impression` /
      `totalAdRevenue` (puerta: 0,1 % sesiones/vista).

**Resultado esperado:** lista de vídeos/URLs y fecha de inicio entregada a
analítica para la lectura a 14 días. Registro en `docs/medicion/03` y
`docs/medicion/04`.

**Estado 2026-12-28:** piloto etiquetado (5/5) en descripción y enlace final;
el MCP de YouTube no expone descripción ni pantalla final, así que el estado
queda como reportado por el usuario. El mismo día quedó puesto en los dos
canales el enlace de portada con `utm_medium=channel` y
`utm_content=channel-links` (se lee aparte de la métrica puente por vídeo).
Comentario fijado confirmado en el canal EN y en el canal ES (reportado por el
usuario el 2026-12-28). CTA en el outro sigue pendiente de confirmar.

---

## 6. SPEC 33 — Guardarraíl de LCP de campo (antes del gate 2027-01-13)

- [x] Leer LCP de campo/CrUX para las plantillas de álbum y banda (o registrar
      que no hay datos de campo disponibles). **2026-12-28:** PageSpeed
      Insights móvil sin datos de campo («No hay datos») para álbum
      `/albums/guns-n-roses/use-your-illusion-i/`, banda
      `/bands/guns-n-roses/` y control `/read/guns-n-roses/patience/`.
- [x] Re-medición de laboratorio en producción (2026-12-28, `npm run
      perf:audit`, 3 corridas, móvil simulado): `/read/guns-n-roses/patience/`
      (control no tocado por la Fase 2) **Performance 46, LCP 5.890 ms, TBT
      3.575 ms, CLS 0,095, peso 0,89 MiB, 59 peticiones**; incumple los
      presupuestos. La corrida de la home se interrumpió por timeout de
      DevTools (`CSS.enable`), así que no hay dato válido de home en esta
      pasada. Confirma en producción el fallo de LCP/CLS que ya se veía en
      local el 16 dic y no es atribuible a la reubicación del `AdSlot`.
- [x] Si no hay lectura de campo, tomar decisión explícita y registrada:
      - [x] mantener la reubicación de `AdSlot` (Fase 2) con waiver, o
      - [ ] revertirla con justificación.
- [x] Anotar fecha, fuente y decisión.

**Decisión criterio 8 (2026-12-28, decisión del usuario):** **mantener** la
reubicación del `AdSlot` de la Fase 2 (commit `7007983`) con **waiver** del
umbral absoluto LCP ≤ 2,5 s. Fuentes: PSI móvil sin datos de campo en álbum,
banda y control; `npm run perf:audit` en producción con el control `patience`
incumpliendo (Performance 46, LCP 5.890 ms, TBT 3.575 ms, CLS 0,095, 59
peticiones); local 16 dic con CLS 0,003 en álbum/banda y LCP fallido también
en el control. Condiciones: guardarraíl relativo local (+10 % o +100 ms, el
mayor) + CLS ≤ 0,05 absoluto desde el 2027-01-14; revertir si CLS > 0,05, si
el LCP relativo empeora o si CrUX muestra LCP > 2,5 s atribuible. Revisión:
cuando CrUX tenga datos o el 2027-03-18.

**Resultado esperado:** criterio 8 de SPEC 33 cerrado con medición o decisión
explícita; actualizar `specs/33-crecimiento-organico-ctr-fill-medicion.md`.

---

## 7. Condicional — Push (SPEC 26)

- [ ] Mantener en espera mientras no esté verificado en producción.
- [ ] Solo si se activa: confirmar que hay **≥3 suscripciones activas** con
      señal de uso antes de cualquier envío.

---

## Registro de avances

| Fecha | Ítem | Resultado / valores | Doc actualizado |
| --- | --- | --- | --- |
| 2026-12-28 | Carril 1 · 1.1 Dimensiones de evento `ad_slot`/`ad_format`/`ad_layout` | Existen (ámbito evento); API responde 200; valores desde 2026-12-23; 211/211 `ad_slot_view` con las tres dimensiones en 23–28 dic | `docs/medicion/04` |
| 2026-12-28 | Carril 1 · 1.2 Filtro `internal_dev_loopback` | Reportado por el usuario: ya estaba **Activo** (no Pruebas); no verificable por API | `docs/medicion/04` |
| 2026-12-28 | Carril 1 · 2 AdSense Sites vía `sbs-adsense` | 21–27 dic: 267 solicitudes / 72 coincidentes (26,97 %) / 68 impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad; desglose por 4 unidades | `docs/medicion/04`, `06`, `10` |
| 2026-12-28 | GSC · 4 Seguridad y acciones manuales | «No se ha detectado ningún problema» (reportado por el usuario; no verificable por API/MCP) | `docs/medicion/07`, `09` |
| 2026-12-28 | SPEC 25 · 5 Comentario fijado en Studio | Fijados en el canal EN y en el canal ES (reportado por el usuario; no verificable por API/MCP) | `docs/medicion/03`, `04`, `operacion/09`, `10` |
| 2026-12-28 | SPEC 33 · 6 Lectura LCP de campo/CrUX | PageSpeed Insights móvil: «No hay datos» para álbum, banda y control (`patience`). `perf:audit` en producción: control `patience` incumple (LCP 5.890 ms, CLS 0,095, TBT 3.575 ms, 59 peticiones, Performance 46); home interrumpida por timeout de DevTools. Decisión 2026-12-28: mantener con waiver | `specs/33-...md` |
| 2026-12-28 | SPEC 33 · 6 Decisión criterio 8 (LCP) | **Mantener la Fase 2 con waiver** del LCP ≤ 2,5 s (decisión del usuario); condiciones: guardarraíl relativo local + CLS ≤ 0,05 desde 2027-01-14, revisión cuando haya CrUX o el 2027-03-18 | `specs/33-...md`, `estrategia/02` |
| 2026-12-29 | Carril 0 · 3 Comprobación SERP de EE. UU. | **Dispensa explícita concedida por el usuario** («Para el tema del SERP de EEUU solicito la dispensa de forma explícita»). Verificación no ejecutada; intento anti-bot del 2026-12-18 documentado; cubre el criterio 4 de SPEC 33 y el gate SERP de SPEC 34 | `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`, `specs/33`, `specs/34`, `CLAUDE.md`, `specs/TODO.md` |
| | | | |
