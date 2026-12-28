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

### 1.1 Dimensiones personalizadas de evento

- [ ] GA4 → Administrar → Definiciones personalizadas → Crear dimensión personalizada.
- [ ] Crear `ad_slot` (ámbito **Evento**, parámetro `ad_slot`).
- [ ] Crear `ad_format` (ámbito **Evento**, parámetro `ad_format`).
- [ ] Crear `ad_layout` (ámbito **Evento**, parámetro `ad_layout`).
- [ ] Confirmar que las tres aparecen en la lista de dimensiones personalizadas.
- [ ] Pasadas 24–48 h, validar que `customEvent:ad_slot` ya no devuelve 400 y
      que aparecen valores en eventos `ad_slot_view`/`ad_impression`.

**Resultado esperado:** dimensiones registradas; no rellenan historial (solo
eventos nuevos). Registro en `docs/medicion/04`.

### 1.2 Filtro `internal_dev_loopback`

- [ ] GA4 → Administrar → Filtros de datos → `internal_dev_loopback` (`127.0.0.1`).
- [ ] Validar el filtro en estado **Pruebas** (revisar tráfico de prueba/entorno).
- [ ] Cambiar el filtro a **Activo**.
- [ ] Anotar fecha y estado final (último documentado: Pruebas).

**Resultado esperado:** filtro activo o decisión registrada de mantenerlo en
Pruebas. Registro en `docs/medicion/04`.

---

## 2. AdSense UI — fila del sitio en informe Sites (prioridad alta)

- [ ] AdSense → Informes → **Sites** → últimos **7 días**.
- [ ] Localizar la fila `storiesbehindsongs.com` y anotar:
  - [ ] fecha de lectura
  - [ ] `requests`
  - [ ] `matched`
  - [ ] `impressions`
  - [ ] `clicks`
  - [ ] `revenue` (MXN)
  - [ ] `visibility` (%)
  - [ ] desglose por unidad, si la vista lo permite
- [ ] Registrar la limitación de la API (`requests`/`matched` no están en la
      Data API de GA4).

**Última lectura conocida (2026-12-16):** 417 solicitudes / 98 coincidentes
(23,50 %) / 96 impresiones / 0 clics / MXN 0,87 / 55,43 % visibles.

**Resultado esperado:** fila leída y registrada en `docs/medicion/04`,
`docs/medicion/06` y esta checklist.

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
  - [ ] documentar el intento (fecha, método, resultado)
  - [ ] registrar **dispensa explícita** por escrito para cumplir el gate.

**Resultado esperado:** nota con resultados o dispensa en
`docs/medicion/07-triage-gsc-2026-12-21.md`. Esta comprobación también cubre
el criterio 4 de cierre de SPEC 33 (verificación SERP o waiver).

---

## 4. GSC UI — acciones manuales y seguridad (prioridad alta)

- [ ] Search Console → `storiesbehindsongs.com` → **Seguridad y acciones manuales**.
- [ ] Confirmar que no hay acciones manuales ni problemas de seguridad.
- [ ] Anotar fecha y resultado (la API no consulta este dato; en el triage del
      21–22 dic quedó como «no verificado»).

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
- [ ] Confirmar el **comentario fijado** en Studio (no confirmado en el reporte
      del 2026-12-28).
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
Comentario fijado y CTA en el outro pendientes de confirmar.

---

## 6. SPEC 33 — Guardarraíl de LCP de campo (antes del gate 2027-01-13)

- [ ] Leer LCP de campo/CrUX para las plantillas de álbum y banda (o registrar
      que no hay datos de campo disponibles).
- [ ] Si no hay lectura de campo, tomar decisión explícita y registrada:
      - [ ] mantener la reubicación de `AdSlot` (Fase 2) con waiver, o
      - [ ] revertirla con justificación.
- [ ] Anotar fecha, fuente y decisión.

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
| | | | |
| | | | |
| | | | |
