# Estrategia para mejorar el ingreso por AdSense — enfoque mixto (C)

> **Estado:** Aprobado tras grilling y builder check (2026-12-21); implementación ejecutada el 2026-12-21 en la rama `spec-35-ingresos-adsense-estrategia-enfoque-mixto` (Carriles 0–1, capacidad genérica de tamaño fijo en `AdSlot`, protocolo semanal y docs); estrategia abierta con pendientes manuales de UI y carriles 2–3 por ventana (ver «Registro de implementación»).
> **Última actualización:** 2026-12-21
> **Responsable:** producto / monetización / SEO

## Contexto

Lectura semanal del sitio nuevo con los MCP del proyecto (GA4/AdSense vía
propiedad `443516093`, GSC `https://storiesbehindsongs.com/` y YouTube
Analytics de `stories` y `what-a-show`). Cobertura de datos al 2026-12-21:
**GA4/AdSense hasta el 2026-12-20; GSC hasta el 2026-12-19; YouTube hasta el
2026-12-18**. GSC y YouTube publican con rezago; no se extrapola el 20 de
diciembre en GSC ni el fin de semana en YouTube.

El 2026-12-21 se eligió el **enfoque C (mixto)** tras comparar tres caminos:
unidades/formato primero (A), tráfico cualificado y distribución primero (B) y
el híbrido recomendado (C). Este documento fija el alcance, los KPIs, las
ventanas y lo que queda para el builder. No modifica código, contenido ni
unidades de anuncio por sí mismo.

### Evidencia del fin de semana y de la semana

**GA4/AdSense (MXN, vínculo AdSense–GA4):**

| Dato | 19 dic | 20 dic | Fin de semana | Fin de semana previo (12–13) |
| --- | ---: | ---: | ---: | ---: |
| Sesiones brutas | 19 | 26 | **45** | 52 |
| Sesiones sin Singapur/China | 13 | 22 | **35** | — |
| Con interacción | 6 | 11 | **17** (48,6 % limpio) | 19 |
| Páginas vistas (brutas / limpias) | 29 / 23 | 28 / 24 | **57 / 47** | 70 |
| Impresiones AdSense | 14 | 5 | **19** | 22 |
| Clics AdSense | 0 | 0 | **0** | 0 |
| Ingreso | 0,04549 | 0,02186 | **MXN 0,06735** | MXN 0,26766 |
| eCPM implícito | 3,25 | 4,37 | **MXN 3,55** | MXN 12,17 |
| `ad_slot_view` / fill | 26 / 53,8 % | 12 / 41,7 % | **38 / 50,0 %** | 77 / 28,6 % |

> Las cifras del fin de semana previo (12–13 dic) son brutas; no se consultó su
> corte limpio. Las del fin de semana actual se reportan brutas y limpias donde
> aplica.

Semana 14–20 dic frente a 7–13 dic (corte bruto de sesiones/PV; el corte limpio
de la semana 14–20 es 144 sesiones, 82 con interacción, 241 PV):

| Dato | 14–20 dic | 7–13 dic | Variación |
| --- | ---: | ---: | ---: |
| Sesiones brutas | 182 | 229 | −20,5 % |
| Páginas vistas | 279 | 392 | −28,8 % |
| Impresiones AdSense | **78** | 68 | **+14,7 %** |
| Clics AdSense | 0 | 0 | — |
| Ingreso | **MXN 0,6908** | MXN 0,9288 | **−25,6 %** |
| eCPM implícito | MXN 8,86 | MXN 13,66 | −35,1 % |
| Fill limpio (`ad_impression ÷ ad_slot_view`) | **39,2 % (78/199)** | — | Base limpia 34,5 % / congelada 32,7 % |

- **El fill mejora, el ingreso no.** Se quitó `localhost` del 14 dic (11
  `ad_slot_view`): quedan 199 vistas y 78 impresiones = 39,2 %, frente a 34,5 %
  (12–17 dic limpio) y 32,7 % (línea base congelada con todos los hosts). Las
  impresiones semanales subieron 14,7 %, pero el ingreso cayó 25,6 % por mezcla
  geográfica/eCPM.
- **El eCPM depende de pocos países.** El 19 dic una sola sesión de Italia
  produjo 9 de las 14 impresiones del día con eCPM ~MXN 1,6; EE. UU. y Reino
  Unido aportaron sus impresiones a ~MXN 13,6–15,9. El fin de semana, Organic
  Search generó 9 impresiones y MXN 0,0522 (eCPM MXN 5,80); Direct generó 10
  impresiones y MXN 0,0151 (eCPM MXN 1,51). En la semana 14–20, **en corte
  limpio** (sin Singapur/China), Organic Search suma **47 sesiones / 30 con
  interacción / 106 PV / 63 impresiones / MXN 0,6628 (96 % del ingreso
  semanal)**; Direct suma **93 sesiones / 49 con interacción / 120 PV / 11
  impresiones / MXN 0,0187**; Unassigned suma 3 sesiones / 3 con interacción /
  14 PV / 4 impresiones / MXN 0,0094 y Organic Video 1 sesión / 1 PV. El
  corte bruto de la tabla (182 sesiones / 279 PV) incluye 36 sesiones y 36 PV
  de bot en Direct y 2/2 en Organic Search; no se usa para leer canales.
- **Cero clics no es concluyente:** 0 clics sobre 19 impresiones del fin de
  semana, 78 de la semana y 169 en 28 días (23 nov–20 dic: MXN 2,0305). Con un
  CTR display típico de 0,1–0,5 %, el valor esperado sigue siendo 0–1 clics.
- **GSC muestra una caída de visibilidad a vigilar.** Datos hasta el 19 dic:
  el 19 dic hubo 4 clics / 1.025 impresiones / CTR 0,39 % / posición 10,78.
  La semana 14–19 (6 días) suma 41 clics / 9.336 impresiones / posición
  ponderada ≈9,64; la semana 7–13 suma 68 clics / 17.834 impresiones / posición
  ~8,8. Impresiones/día: ~2.548 → ~1.556 (−39 %); clics/día: 9,7 → 6,8. Por
  día, la posición media pasa de 9,22 (14 dic) y 9,20 (15) a 9,35 (16), 9,73
  (17), **10,85 (18)** y **10,78 (19)**, con 930–1.136 impresiones/día del 17
  al 19; el deterioro marcado se concentra el 18–19 dic. Coincide con la
  aplicación de metadatos del 16 dic, pero **la causa no está establecida**:
  puede ser reporte, estacionalidad, cambio de ranking o efecto de metadatos.
  No se atribuye sin triage.
- **YouTube sigue sin enviar tráfico al sitio.** Última semana completa
  disponible (12–18 dic): `stories` 9.247 vistas / 3.031 minutos; `what-a-show`
  7.132 vistas / 10.087 minutos; 16.379 vistas combinadas y ~1 sesión orgánica
  de vídeo en GA4 en la semana 14–20, con 0 impresiones/ingreso atribuibles.
  El piloto UTM de 5 vídeos (SPEC 25) seguía pendiente en esa lectura; se
  etiquetó el **2026-12-28** (ver actualización en el registro de
  implementación).

### Límites de la lectura

- `requests` y `matched` de AdSense no existen en la Data API de GA4; se leen
  con el MCP `sbs-adsense` (API de AdSense, dominio aislado) desde el
  2026-12-28: 21–27 dic, 267 solicitudes / 72 coincidentes (26,97 %) / 68
  impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad. El vínculo
  AdSense–GA4 da cifras distintas (47 impresiones y MXN 0,6044 en la misma
  ventana) y no se mezcla.
- Las dimensiones personalizadas de evento `ad_slot`, `ad_format` y `ad_layout`
  quedaron registradas y validadas el **2026-12-28** (`customEvent:*` responde
  200; valores desde el 2026-12-23; 211/211 `ad_slot_view` en 23–28 dic). No
  rellenan historial y `ad_impression` no las incluye, así que el desglose por
  bloque/formato solo existe en `ad_slot_view` desde el 23 dic.
- El volumen mensual sigue por debajo de 1.000 impresiones: el ingreso se
  reporta como observación y no se usa como umbral estadístico.
- GSC publica con ~2 días de rezago y YouTube con ~2–3 días; falta el 20 dic en
  GSC y el fin de semana en YouTube.

## Decisión / estrategia

**Enfoque C — mixto, en dos carriles y con ventanas explícitas:**

1. **Carril inmediato (21–23 dic): cerrar medición y diagnosticar la caída de
   GSC.** Sin tocar anuncios ni páginas en ventana activa.
2. **Carril principal (desde ya, en paralelo): tráfico cualificado y
   distribución.** Continuar la Fase 2 de CTR de SPEC 34 en las ventanas que
   abren, ejecutar el piloto UTM de YouTube de SPEC 25 y medir la cadena hasta
   impresiones/ingreso. Es la palanca que mueve el ingreso de forma material:
   `Ingreso = PV × (impresiones / PV) × eCPM / 1000`, y hoy el orgánico de
   EE. UU./Reino Unido es el que monetiza.
3. **Carril de unidades (desde 2027-01-14, tras la lectura del 13 ene, o con
   dispensa explícita y ventana propia):** un experimento de unidad/formato
   por ventana para subir fill y RPM sin añadir densidad. Orden propuesto:
   validar `layoutKey` in-feed → sidebar de escritorio con tamaño/formato fijo
   (requiere extender `AdSlot` y sus tests) → separar la unidad `SLOT_HOME`
   reutilizada en seis familias → revisar páginas con `ad_slot_view` sin
   impresión.
4. **Cadencia semanal:** cada lunes (o primer día con datos completos) lectura
   con los tres MCP y registro en `docs/medicion/04`; la lectura base es la de
   hoy.

Se descartan como línea principal **A** (solo unidades/formato: con ~170
impresiones/mes mueve céntimos y arriesga UX/CWV) y **B puro** (solo tráfico:
deja sin cerrar la medición y sin plan de fill). **C** combina ambas con el
orden que impone el tamaño del problema.

### Goals, non-goals y anti-goals

**Goals:**

- Cerrar la medición que falta (dimensiones GA4, UI de AdSense, filtro
  loopback) y dejar una lectura semanal reproducible con MCP.
- Diagnosticar la caída de impresiones/posición de GSC del 17–19 dic y decidir
  con evidencia si requiere acción técnica, de contenido o solo espera.
- Aumentar tráfico orgánico cualificado y sesiones atribuibles a YouTube:
  continuar la meta vigente de CTR no-home ≥0,50 % a 60 días y ≥0,80–1,00 % a
  90 días; llevar la cadena YouTube → sesiones → impresiones/ingreso a
  medición con UTM.
- Subir el fill visible limpio desde 39,2 % hacia ≥45–50 % con cambios de
  unidad uno por ventana, sin degradar engagement ni Core Web Vitals. Es un
  objetivo operativo de trabajo **condicionado a que la auditoría/UI
  identifique causa accionable**; no es un umbral de aceptación ni se fija si
  no hay causa (coherente con SPEC 33 decisión 11 y SPEC 34).
- Reportar ingreso, eCPM y RPM como observación; no usarlos como umbral con
  <1.000 impresiones/mes.

**Non-goals:**

- No añadir bloques en home, `/read/*`, bandas, álbumes, tags ni vídeos.
- No activar Auto Ads, anclas, sticky ni NPA por defecto; no construir CMP
  propia ni tocar `ads.txt`.
- No tocar páginas/unidades en ventana activa antes de su fecha de lectura
  (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene; SPEC 18, 30, 32, 33).
- No reimplementar el piloto UTM de YouTube (SPEC 25) ni la infraestructura
  push (SPEC 26); no crear páginas TOP nuevas.
- No traducir contenido ni reescribir cuerpos de SPEC 18 antes de su cierre.

**Anti-goals:**

- Comprar tráfico para inflar impresiones.
- Cambiar varias unidades o varias páginas en la misma ventana y perder la
  atribución.
- Declarar éxito por un pico de impresiones o por un día de eCPM alto.
- Presentar la caída de GSC como «core update» o «zero-click» sin verificación.

## Approaches considerados

| Enfoque | Qué hace | Trade-off | Veredicto |
| --- | --- | --- | --- |
| **A — Unidades/formato primero** | Mide por bloque, cambia sidebar/layoutKey/unidades; foco en fill y RPM | Rápido de acotar; impacto en dinero mínimo con ~170 imp/mes; riesgo UX/CWV; restricciones de ventana hasta 13 ene | Descartado como línea principal; sus cambios van en el carril 3 |
| **B — Tráfico y distribución primero** | Triage GSC, CTR cualificado, UTM YouTube, push | Única palanca material (orgánico EE. UU./UK monetiza); tarda 60–90 días y depende de contenido/YouTube | Descartado en solitario; es el carril principal |
| **C — Mixto (elegido)** | Cierre de medición + triage GSC ahora; tráfico/distribución como carril principal; unidades después del 13 ene | Requiere disciplina de ventanas y dos ritmos de trabajo | **Elegido el 2026-12-21** |

## Diseño por carriles

### Carril 0 — Triage de la caída de GSC (21–23 dic)

Objetivo: saber si la caída de impresiones (2.548 → 1.556/día) y posición
(8,8 → ~10,8) del 17–19 dic es reporte/estacionalidad, pérdida real de
ranking o efecto de los metadatos del 16 dic.

- Comparar GSC 7–13 dic vs 14–19 dic por `page`, `query`, `device` y `country`
  (con los MCP; esperar el 20 dic cuando GSC lo publique).
- Revisar las URLs con mayor caída de impresiones y su `inspect_url` (estado de
  indexación y canónica). Separar queries de intención (significado/historia)
  de álbum/nav/ad-lib para ver dónde se concentra la caída.
- Salida: nota breve en `docs/medicion/` con la comparación, hipótesis
  descartadas y decisión. Si es reporte/estacionalidad, no se toca nada. Si hay
  problema técnico o de contenido claro, se propone corrección puntual fuera de
  páginas con ventana activa o con dispensa explícita registrada. **No** se
  revierten metadatos del lote del 16 dic sin evidencia.

### Carril 1 — Cierre de medición (21–23 dic, tareas manuales de UI)

- ~~Registrar en GA4 las **dimensiones personalizadas de evento** `ad_slot`,
  `ad_format` y `ad_layout` (ámbito evento; no rellena historial).~~
  **Hecho y validado el 2026-12-28:** existen las tres, la Data API responde
  200 y devuelve valores desde el 2026-12-23; 211/211 `ad_slot_view` con las
  tres dimensiones en 23–28 dic (`docs/medicion/04`).
- ~~Validar/activar `internal_dev_loopback` en GA4 y registrar su estado.~~
  **Hecho (2026-12-28):** el usuario confirmó que ya estaba **Activo** (el
  registro del 16 dic lo daba como Pruebas); no verificable por API.
- ~~Leer en la UI de AdSense la fila `storiesbehindsongs.com` del informe Sites
  (7 días): `requests`, `matched`, `impressions`, clicks, ingreso, visibilidad;
  si la vista permite, por unidad. Anotar la fecha y la limitación de la API.~~
  **Hecho (2026-12-28) vía `sbs-adsense.run_report`:** 21–27 dic, 267
  solicitudes / 72 coincidentes (26,97 %) / 68 impresiones / 0 clics / MXN 0,74
  / 74,63 % visibilidad, con desglose por `AD_UNIT_NAME` (`docs/medicion/04`).
- Actualizar `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y
  `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md` con la lectura del
  fin de semana/semana y los pendientes cerrados.
- Sin cambios de código ni de anuncios.

### Carril 2 — Tráfico cualificado y distribución (desde ya)

**Llamada del diseño (builder check + decisión del usuario 2026-12-21):** este
plan **coordina y referencia** las specs y runbooks existentes; no duplica ni
reescribe sus procedimientos de edición. Incluye fechas, gates, medición,
verificación y actualización de docs; las ediciones manuales concretas
(metadatos/Quick answer, enlaces internos, UTM/CTA de YouTube, dispensa SERP)
siguen siendo propiedad de SPEC 18, 25, 30, 32, 33 y 34 y de sus runbooks. El
plan nombra la tarea y el runbook que la posee, sin reimplementarla.

- **CTR cualificado (SPEC 34 Fase 2):** mantener preparación; aplicar lotes
  solo cuando abran ventanas (29/30 dic lote 14 dic; 31 dic SPEC 18 lote 1;
  7 ene SPEC 30; 30 dic/13 ene SPEC 33). Verificación SERP de EE. UU. con
  intento documentado y dispensa explícita registrada si no puede hacerse.
  Priorizar consultas de significado/historia/autoría con posición 4–10; no
  perseguir letras, ad-libs ni nombres de álbum sin clic. El resultado del
  triage del carril 0 puede reordenar la cola, no saltarse ventanas.
- **YouTube (SPEC 25):** ejecutar el piloto de 5 vídeos con UTM, comentario
  fijado y CTA en el outro; ventana de lectura a 14 días con la puerta de
  0,1 % sesiones/vista. Medir sesiones `utm_campaign` → `ad_impression` /
  `totalAdRevenue`, no solo vistas de YouTube; en el corte actual las vistas no
  atribuyen sesiones al sitio.
- **Páginas TOP (SPEC 30/32):** respetar sus lecturas (7 ene para SPEC 30);
  no crear TOP nuevas hasta el gate (≥25 clics continúa, ≥100 expande).
- **Push (SPEC 26):** solo si está verificado en producción y hay ≥3
  suscripciones activas con señal de uso; si no, queda en backlog.
- **Enlazado interno:** desde páginas con impresiones hacia fichas/TOP con
  demanda, sin editar páginas en ventana activa (después de cada lectura).

### Carril 3 — Unidades y fill (desde 2027-01-14, tras lectura del 13 ene)

Un cambio por ventana de 14 días, con causa escrita, copia/reversión y lectura
a 14/28 días. Antes de tocar nada: cerrar las ventanas activas (13 ene para
SPEC 33) o dispensa explícita con ventana propia. `AdSlot` hoy solo acepta
`auto|fluid|autorelaxed`; un tamaño fijo del sidebar exige extenderlo con
tests (`src/lib/ad-slot.test.ts` y relacionados).

**Llamada del diseño (builder check):** esta estrategia **no autoriza crear
nuevas unidades de AdSense, variables de entorno ni bloques nuevos**. El plan
entrega la capacidad genérica de tamaño fijo en `AdSlot` con tests y deja que
el gate del 2027-01-13 (auditoría de fill + lectura de UI) decida si algún
experimento necesita una unidad nueva y con qué tamaño/formato; si la decisión
requiere tocar el panel de AdSense/Railway, se pide aprobación explícita antes.

Orden propuesto (se decide con la auditoría de fill y la lectura de UI):

1. Confirmar que el `layoutKey` in-feed de producción es válido y entender su
   fill (requiere dimensiones/UI; no medible hoy por evento).
2. Sidebar de escritorio: formato/tamaño fijo con demanda; medir fill,
   impresiones/PV y CLS/LCP.
3. Separar `SLOT_HOME` (hoy reutilizado en home, álbumes, bandas, tags, vídeos
   y TOP) o asumir lectura por `page_path` + `ad_slot`; permite saber qué
   familia monetiza y evita agregar unidades con comportamientos distintos.
4. Revisar páginas con `ad_slot_view` sin impresión pero muestra suficiente
   (`yesterday`, `dont-stop-me-now`, `polly`, `top-the-beatles-songs` cuando
   abran sus ventanas).
5. Colapso de huecos `unfilled`: sigue **descartado por ahora** por riesgo de
   CLS; solo si los datos de engagement lo justifican y con predicado testeado
   sin desplazar contenido visible.
6. Ancla inferior (experimento #4 de `02-monetizacion-adsense.md`): fuera del
   alcance; no se aprueba aquí.

### Cadencia semanal

Cada lunes (o primer día hábil con datos): consultar GA4/AdSense, GSC y
YouTube con los MCP del proyecto; registrar en `docs/medicion/04` ventana,
corte limpio, fill, eCPM/RPM, GSC y YouTube con sus fechas reales de
disponibilidad. Las cifras de ingreso se reportan como observación. La primera
lectura quedó registrada el 2026-12-21 en este documento.

**Llamada del diseño (builder check):** la cadencia semanal es un **protocolo
documentado** (plantilla de consultas reproducibles + checklist recurrente en
`docs/medicion/04`) que se ejecuta a mano o con un agente usando los MCP del
proyecto. No añade scripts, comandos ni tareas programadas en esta iteración;
si más adelante se quiere automatizar, se decide aparte.

## Medición (KPIs, gates y guardarraíles)

**KPIs principales:**

- **GSC:** clics, impresiones, CTR no-home y posición media; meta vigente de
  SPEC 34: CTR no-home ≥0,50 % a 60 días (~430–460 clics totales/mes) y
  ≥0,80–1,00 % a 90 días (~600–800 clics totales/mes). Salida del carril 0:
  magnitud y causa de la caída 17–19 dic.
- **Sesiones limpias y atribución:** sesiones sin Singapur/China; sesiones
  `utm_campaign` de YouTube y su cadena a impresiones/ingreso; puerta 0,1 %
  sesiones/vista a 14 días.
- **AdSense/fill:** impresiones, fill `ad_impression ÷ ad_slot_view` limpio
  (base 39,2 % 14–20 dic; base histórica 34,5 % limpio / 32,7 % congelada),
  objetivo operativo ≥45–50 % si la auditoría/UI confirma causa accionable;
  eCPM y RPM por PV reportados.
- **Comportamiento:** engagement sin centro de datos ≥20 % (hoy 48,6 % fin de
  semana / 56,9 % semana 14–20); páginas/sesión ≥1,27.

**Guardarraíles:** CLS ≤0,05 absoluto. Para los experimentos de unidad desde
el 2027-01-14, y mientras no exista CrUX/otra lectura de campo, el guardarraíl
de LCP es **relativo al mismo entorno**: `npm run perf:audit` antes y después
(mediana de 3) contra una línea base local de la misma plantilla, con
tolerancia máxima del mayor entre **+10 % o +100 ms** (un empeoramiento que
supere ambos umbrales es regresión). El umbral absoluto LCP ≤2,5 s se evalúa
con datos de campo/CrUX cuando existan. La decisión de LCP de SPEC 33 quedó
registrada el 2026-12-28: mantener la Fase 2 con waiver del umbral absoluto. Otros guardarraíles:
sin tres días seguidos con `ad_slot_view > 0` y `ad_impression = 0`; sin caída
del CTR de la home por debajo de 6 %; reversión inmediata de cualquier cambio
de unidad si empeora un guardarraíl; sesiones/ingreso siempre sin
Singapur/China y sin `localhost`/`127.0.0.1`; GSC sin `pagePath` `/admin/*`.

**Gates heredados:** SERP EE. UU. (intento documentado + dispensa explícita si
no puede hacerse); YouTube 0,1 % sesiones/vista a 14 días; TOP ≥25 clics a 28
días continúa y ≥100 expande; push solo con SPEC 26 verificada y ≥3
suscripciones activas; cambios de anuncio desde 14 ene, uno por ventana.

**Ventanas y fechas:**

| Hito | Fecha | Salida |
| --- | --- | --- |
| Lectura base y decisión de enfoque | 2026-12-21 | Este documento; métricas del fin de semana registradas |
| Triage GSC | 2026-12-21 → 23 | Comparativa 7–13 vs 14–19, inspección de URLs y decisión |
| Cierre de medición (UI) | 2026-12-21 → 23 | Dimensiones GA4, loopback, lectura AdSense UI, docs actualizados |
| Piloto UTM YouTube (5 vídeos) | Etiquetado 2026-12-28; lectura 2027-01-13 (ventana 28 dic–10 ene) | Sesiones atribuidas y cadena a ingreso; gate 0,1 % |
| Lectura lote 14 dic | 29/30 dic | Decisión por URL (SPEC 30/33) |
| Lectura 14 días lote SPEC 33 + Fase 2 álbumes/bandas | 2026-12-30 | CTR, `ad_slot_view`, CWV |
| Cierre lote 1 SPEC 18 | 2026-12-31 | Decisión de lotes 2–4 |
| Lectura 28 días SPEC 30 | 2027-01-07 | Decisión TOP |
| Lectura 28 días SPEC 33 + Fase 2 | 2027-01-13 | Fin del bloqueo de unidades en home/`/read/*` |
| Primer experimento de unidad | Desde 2027-01-14 | One change per window; lectura 14 d = 28 ene; 28 d = 11 feb |
| Revisión 90 días SPEC 34 | 2027-03-18 | Continuar, ajustar o cerrar |

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| La caída de GSC es real y reduce sesiones/impresiones | Triage inmediato por página/query/device/índice; no culpar a una causa sin evidencia; priorizar páginas afectadas cuando abran ventanas |
| El ingreso sigue siendo ruido de céntimos | Reportar ingreso como observación; usar CTR, sesiones limpias, fill y eCPM como señales; no prometer metas de ingreso |
| Un cambio de unidad contamina ventanas activas | No tocar hasta 13 ene o dispensa explícita; un cambio por ventana; backup/reversión |
| La UI de AdSense mezcla dos sitios | Leer siempre la fila `storiesbehindsongs.com`; si no se aísla, documentar y no inventar `requests`/`matched` |
| El piloto UTM no convierte | Puerta de 0,1 % sesiones/vista a 14 días; si no pasa, no se escala y se corrige CTA/descripción |
| Token OAuth de YouTube en Testing caduca | Renovación periódica documentada en `docs/medicion/03-youtube.md` |
| Demasiados frentes abiertos | Ventanas explícitas por carril; la cadencia semanal es el único punto de lectura |

## Relación con SPEC 33 y SPEC 34 / cierre (2026-12-21)

SPEC 35 es la estrategia paraguas de coordinación; **no reemplaza, no archiva
ni cierra** SPEC 33 ni SPEC 34. Esas specs siguen siendo dueñas de sus
experimentos y ventanas, y sus archivos permanecen en `specs/` (no en
`specs/implementados/`) hasta que se cumplan sus criterios.

- **Modificación prospectiva de SPEC 34:** el guardarraíl de LCP para los
  experimentos de unidad desde el 2027-01-14 es el acordado aquí (relativo
  local + CLS, con umbral absoluto de campo/CrUX cuando exista). SPEC 34
  criterio 8 y su línea de guardarraíles se actualizan con una nota que
  referencia a SPEC 35. El criterio 8 de SPEC 33 (reubicación del 16 dic) no
  se cambia y quedó cerrado el 2026-12-28 con la decisión explícita de
  mantener con waiver (sin datos de campo; el control no tocado incumple).
- **Carril 1 de SPEC 35** cierra los pendientes de Fase 0 de SPEC 34
  (loopback, lectura de AdSense, dimensiones GA4, docs) y el pendiente de
  loopback de SPEC 33, pero no satisface los criterios ligados a ventanas o
  fechas futuras.

| Spec | ¿Cerrable al implementar SPEC 35? | Qué requiere para pasar a `specs/implementados/` | Primera fecha posible |
| --- | --- | --- | --- |
| **SPEC 33** | **No automáticamente.** Depende de lecturas con fecha y de dos criterios abiertos. | Lectura 14 días (2026-12-30) y 28 días (2027-01-13) del lote de CTR y de la Fase 2 de álbumes/bandas con decisión escrita; criterio 8 cerrado el 2026-12-28 (mantener con waiver; PSI sin datos de campo, control incumple en producción); cerrar criterio 4 (verificación SERP de 10 consultas **o** waiver explícito documentado que enmiende el criterio); `internal_dev_loopback` confirmado Activo el 2026-12-28; actualizar docs, `CLAUDE.md` y `specs/TODO.md`. | **2027-01-13** (tras lectura de 28 días y decisión) |
| **SPEC 34** | **No automáticamente.** SPEC 35 coordina y mide, pero los gates y la revisión a 90 días siguen abiertos. | Cerrar Fase 0 manual (lectura UI de AdSense con fecha; `internal_dev_loopback` ya confirmado Activo el 2026-12-28, `docs/medicion/04` actualizado); auditoría de fill con causa definitiva cuando existan UI/dimensiones; aplicar los lotes de CTR que correspondan con su gate (SERP/waiver, URLs, antes/después, control, backup y fecha); ejecutar los experimentos de unidad desde el 14 ene con el guardarraíl de LCP actualizado y lecturas a 14/28 días; ejecutar el piloto UTM de YouTube de SPEC 25 y medir sesiones atribuidas y cadena hasta impresiones/ingreso; mantener push solo si SPEC 26 está verificada y con ≥3 suscripciones activas; documentar la revisión a 90 días; actualizar docs/README/TODO. | **2027-03-18** (revisión a 90 días) |

Si se prefiere retirar SPEC 34 como «reemplazada por SPEC 35» en lugar de
esperar al 2027-03-18, es una decisión explícita del usuario que debe
registrarse; no se hace en este grilling porque SPEC 34 conserva criterios y
ventanas propias que SPEC 35 no absorbe.

## Cotejo del grilling (2026-12-21)

Consultas ejecutadas el 2026-12-21 con GA4/AdSense de la propiedad `443516093`
(MXN), GSC `https://storiesbehindsongs.com/` y YouTube Analytics de `stories` y
`what-a-show`, más revisión de `specs/33`, `specs/34`, `docs/medicion/04`,
`docs/medicion/06`, `docs/estrategia/08` y el código de `AdSlot`.

| Afirmación / hueco del borrador | Dato real / verificación | Veredicto |
| --- | --- | --- |
| Semana 14–20: «Organic Search 49 sesiones / 108 PV; Direct 129 sesiones brutas / 156 PV» | El corte bruto incluye 36 sesiones y 36 PV de bot en Direct y 2/2 en Organic Search. Corte limpio verificado: Organic Search **47 sesiones / 30 con interacción / 106 PV / 63 imp / MXN 0,6628**; Direct **93 / 49 / 120 PV / 11 imp / MXN 0,0187**; Unassigned 3/3/14 PV/4 imp/MXN 0,0094; Organic Video 1/0/1 PV. | **Corregido:** el reparto por canal se reporta en corte limpio; el bruto queda solo en la tabla semanal etiquetada. |
| «Últimos tres días (17–19 dic) … posición ~10,8» | Posición media diaria: 9,73 (17), 10,85 (18) y 10,78 (19); ponderada 17–19 ≈10,41; 14–19 ≈9,64. El deterioro marcado está el 18–19. | **Corregido** con la serie diaria y la precisión de que 17 dic aún está en 9,73. |
| Carril 3 «desde 2027-01-13» frente a «primer experimento 2027-01-14» | La lectura de 28 días de SPEC 33 es el 13 ene; el primer experimento solo puede empezar después. | **Corregido:** el carril y la decisión pasan a «desde 2027-01-14 (tras lectura del 13 ene)». |
| Guardarraíl LCP relativo local + CLS frente a SPEC 34 criterio 8 (LCP ≤2,5 s absoluto) | SPEC 34 exige un umbral local que ya falla en páginas no tocadas; SPEC 33 tenía pendiente la decisión de LCP de la reubicación. | **Resuelto:** SPEC 34 criterio 8 y guardarraíles se anotan con la regla de SPEC 35 para experimentos desde el 14 ene; el criterio 8 de SPEC 33 no se modifica y se cerró el 2026-12-28 con waiver (mantener la Fase 2). |
| Meta de fill «≥45–50 %» en Goals | SPEC 33 decisión 11 prohíbe fijar umbral de fill inventado; SPEC 34 lo condiciona a causa accionable. | **Matizado:** objetivo operativo condicionado a auditoría/UI, no umbral de aceptación ni de cierre. |
| «Ejecutar el piloto UTM» / enlaces internos en Carril 2 frente a «no reimplementar SPEC 25» y «no duplicar specs» | Las ediciones manuales pertenecen a SPEC 18/25/30/32/33/34 y sus runbooks; este plan coordina fechas, gates, medición y docs. | **Aclarado:** Carril 2 coordina y referencia; no duplica procedimientos de edición. |
| Cobertura de datos y ventanas | Confirmado: GA4/AdSense completo hasta el 20 dic; GSC disponible hasta el 19 dic (falta el 20); YouTube hasta el 18 dic (faltan 19–20). El corte de 28 días 23 nov–20 dic (169 imp / MXN 2,0305) es una ventana nueva y no sobrescribe la base de SPEC 34 (20 nov–17 dic: 138 imp / MXN 1,8186). | **Confirmado y delimitado:** no se extrapolan días ausentes ni se sobrescriben baselines. |
| Aritmética de ingreso/eCPM/fill | Weekend 0,067351 / 19 = MXN 3,55; semana 0,690795 / 78 = MXN 8,86; fin de semana previo 0,267663 / 22 = MXN 12,17; fill limpio 78/199 = 39,2 %; fin de semana 19/38 = 50,0 %. | **Verificado.** |

### Decisiones cerradas en el grilling (2026-12-21)

1. **SPEC 35 es paraguas de coordinación; no reemplaza ni cierra SPEC 33/34.**
   Las tres siguen abiertas con dueños y fechas propios; el cierre de 33/34 se
   rige por sus criterios y la tabla anterior.
2. **Medición limpia obligatoria:** todo reparto de sesiones, engagement o
   canales usa el corte sin Singapur/China; el bruto solo se muestra en tablas
   explícitamente etiquetadas.
3. **Fill como objetivo operativo condicionado**, no umbral inventado ni
   criterio de aceptación.
4. **LCP desde el 14 ene:** regla relativa local + CLS de este documento;
   modificación prospectiva de SPEC 34; criterio 8 de SPEC 33 intacto hasta su
   propia decisión.
5. **Carril 2 coordina y referencia** las specs/runbooks existentes; no
   duplica ediciones manuales.
6. **Sin unidades nuevas de AdSense, variables de entorno ni bloques nuevos;**
   cadencia semanal como protocolo documentado sin automatización nueva.
7. **Cierre de SPEC 33 y SPEC 34:** no se mueven a `specs/implementados/` en
   este grilling; primeras fechas posibles 2027-01-13 y 2027-03-18
   respectivamente, con los requisitos de la tabla. Cualquier retiro anticipado
   por reemplazo exige decisión explícita registrada.

## Builder check (2026-12-21)

Check de un builder fresco sobre este documento. Preguntas respondidas por el
proyecto, decididas por el diseño o resueltas por el usuario:

- **Alcance de Carril 2 (ejecución vs. coordinación):** resuelto por el
  usuario el 2026-12-21: **coordinar y referenciar** las specs/runbooks
  existentes; el plan fija fechas, gates, medición y docs, sin duplicar las
  ediciones manuales de SPEC 18/25/30/32/33/34.
- **Nuevas unidades AdSense/env vars:** decidido arriba en Carril 3: no se
  autorizan en esta estrategia; el gate del 13 ene decide y pide aprobación
  explícita si hace falta una unidad nueva.
- **Regla de LCP para los experimentos del 14 ene:** resuelta por el usuario
  el 2026-12-21: **relativo local + CLS** (tolerancia del mayor entre +10 % o
  +100 ms contra línea base del mismo entorno, CLS ≤0,05 absoluto; 2,5 s se
  evalúa con campo/CrUX cuando exista y se incorpora la decisión de SPEC 33).
- **Cadencia semanal:** decidida arriba: protocolo documentado + checklist
  ejecutada con MCP, sin script ni automatización nueva.

No quedan preguntas abiertas del builder check.

## Approvals y siguientes pasos

- **Aprobado por el usuario:** enfoque C (mixto), 2026-12-21; alcance de
  Carril 2 y guardarraíl de LCP, 2026-12-21.
- **Grilling aplicado:** 2026-12-21; correcciones y decisiones registradas
  arriba. Estado de cierre de SPEC 33 y SPEC 34 evaluado sin archivar.
- **Aprobación final e implementación:** el 2026-12-21 el usuario invocó
  `/spec-impl` para esta spec y creó la rama
  `spec-35-ingresos-adsense-estrategia-enfoque-mixto`; el plan se guardó en
  `docs/superpowers/plans/2026-12-21-ingresos-adsense-enfoque-mixto.md` y se
  ejecutó la parte no bloqueada por ventanas ni por UI (ver «Registro de
  implementación»).

## Registro de implementación (2026-12-21)

> **Estado de esta pasada:** implementados el Carril 0 (triage GSC), la parte
> documental del Carril 1 (lectura semanal, protocolo y estado de pendientes
> manuales de UI), la capacidad genérica de tamaño fijo en `AdSlot` con tests y
> la actualización de docs/estrategia. **Sin cambios de anuncios, bloques,
> unidades, variables de entorno, contenido ni páginas en ventana activa.** La
> spec no se archiva: los pendientes manuales de UI, las ventanas, el Carril 2
> y el Carril 3 siguen abiertos.

### Hecho

- **Carril 0 — triage GSC (2026-12-21):**
  `docs/medicion/07-triage-gsc-2026-12-21.md`. Cobertura GSC hasta el
  2026-12-19 (20 dic no publicado al consultar). Serie diaria, comparativa
  7–13 (68 clics / 17.834 imp / posición 8,86) vs 14–19 (41 / 9.336 / 9,64),
  secciones (`/read/*` −58,0 %), páginas (top caídas), dispositivo, país,
  intención de consulta (significado/historia −60,1 %; letra/ad-lib −74,8 %;
  álbum/navegación −28,1 %), inspección de 6 URLs (`PASS`, indexadas, canónica
  propia) y cotejo del lote del 16 dic (lote −26,4 % vs control −29,1 %;
  `/read/*` sin lote −58,8 %; `better-man` cayó el 11–12 dic). **Decisión:** no
  hay evidencia de problema técnico ni de metadatos del lote; no se revierte ni
  se tocan páginas en ventana activa; reconsultar el 20 dic y vigilar la
  siguiente semana; si persiste, SERP de EE. UU. y matriz página × consulta.
- **Carril 1 — medición:**
  - `docs/medicion/04-adsense-ga4-y-trafico-interno.md`: nueva sección
    «Lectura 2026-12-21 (SPEC 35)» (fin de semana 19–20, semana 14–20, 28 días
    23 nov–20 dic, reparto limpio por canal, límites y estado del Carril 1) y
    nueva sección «Cadencia semanal (SPEC 35)» con checklist y plantilla de
    consultas reproducibles para GA4/AdSense, GSC, YouTube y UI de AdSense,
    **sin scripts ni automatización nueva**.
  - `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`: actualización
    2026-12-21 (fill limpio semanal 39,2 % = 78/199; fin de semana 50,0 % =
    19/38; bases históricas intactas), estado de la fila #3 (capacidad de
    `AdSlot` lista, experimento pendiente del gate del 13 ene) y guardarraíl
    LCP relativo local + CLS desde el 14 ene.
  - **Cerrados el 2026-12-28:** dimensiones de evento
    `ad_slot`/`ad_format`/`ad_layout` registradas y validadas (valores desde el
    2026-12-23), `internal_dev_loopback` confirmado **Activo** por el usuario
    (no verificable por API) y lectura de AdSense hecha con `sbs-adsense`
    (21–27 dic: 267 solicitudes / 72 coincidentes / 68 impresiones / 0 clics /
    MXN 0,74 / 74,63 % visibilidad; por unidad en `docs/medicion/04`).
- **Carril 2 — coordinación:** se mantiene como carril principal de tráfico
  cualificado y distribución; no se duplican ediciones de SPEC 18/25/30/32/33/
  34 ni se tocan sus páginas/ventanas (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene).
  El piloto UTM de YouTube de SPEC 25 quedó **etiquetado el 2026-12-28**
  (5 vídeos, descripción + enlace clicable al final) y se medirá por sesiones
  atribuidas y cadena a impresiones/ingreso con lectura a 14 días el
  **2027-01-13**.
- **Carril 3 — capacidad de tamaño fijo en `AdSlot`:**
  - `src/lib/ad-slot.ts`: nuevo helper puro `adSlotLayout({ format, layout,
    minHeight, width, height })` que devuelve estilos de contenedor/`<ins>` y
    `fullWidthResponsive`. Con `width` y `height` positivos finitos activa caja
    fija (`inline-block`, ancho/alto en px, `minHeight` = alto) y
    `data-full-width-responsive="false"`; sin ambos (o con valores inválidos)
    conserva el layout responsive actual (`minHeight`, `auto` a ancho completo,
    centrado `in-article`). No cambia `ad_slot_view` ni sus parámetros.
  - `src/shared/analytics/AdSlot.tsx`: props opcionales `width` y `height` y uso
    del helper; mismo `IntersectionObserver`, `push` diferido y reserva de
    altura. Ninguna página ni unidad se ha modificado para usar tamaño fijo.
  - `src/lib/ad-slot.test.ts`: 6 tests nuevos (layout `auto`, `in-article`+
    `fluid`, tamaño fijo exacto, centrado con tamaño fijo, tamaño parcial cae a
    responsive y valores no positivos/no finitos caen a responsive).
- **Documentación de estrategia:** `docs/estrategia/00-objetivos-y-kpis.md`,
  `01-seo.md`, `02-monetizacion-adsense.md`, `07-adquisicion-youtube-y-search.md`,
  `docs/README.md`, `CLAUDE.md`, `specs/TODO.md` y esta spec actualizados con la
  lectura, el triage, el enfoque
  mixto, la capacidad de `AdSlot` y el guardarraíl de LCP. Plan:
  `docs/superpowers/plans/2026-12-21-ingresos-adsense-enfoque-mixto.md`.
- **Verificación:** `npm test` (231/231), `npx tsc --noEmit`, `npm run lint` y
  `git diff --check` en verde. Sin credenciales/secretos nuevos.

### Pendientes al cerrar esta pasada

1. **UI (Carril 1):** ~~dimensiones de evento `ad_slot`/`ad_format`/`ad_layout`
   en GA4~~ (**hecho y validado 2026-12-28**); ~~validar/activar
   `internal_dev_loopback`~~ (**confirmado Activo el 2026-12-28**);
   ~~leer `requests`/`matched`/impresiones/clics/ingreso/visibles de
   `storiesbehindsongs.com` en AdSense Sites~~ (**hecho vía `sbs-adsense` el
   2026-12-28**: 21–27 dic, 267/72/68 imp/0 clics/MXN 0,74/74,63 %
   visibilidad).
2. **Triage (Carril 0):** **actualización 2026-12-22** — GSC ya publicó el
   20 dic y se comparó 14–20 vs 7–13 con matriz página × consulta en
   `docs/medicion/07-triage-gsc-2026-12-21.md`: 44 clics / 10.164 impresiones
   / posición 9,74 frente a 68 / 17.834 / 8,86; la caída persiste (20 dic:
   3 clics / 828 impresiones / posición 10,83) y se extiende a `/read/*`
   (−54,3 %) y `/bands/*` (−42,9 %). Sin evidencia técnica ni de metadatos; no
   se toca contenido, páginas ni anuncios. Queda **pendiente la comprobación
   SERP de EE. UU. (manual) con intento documentado o dispensa explícita**; la
   próxima lectura semanal es el lunes 28 dic.
3. **Carril 2:** piloto UTM de 5 vídeos de SPEC 25 **etiquetado el 2026-12-28**
   (descripción + enlace clicable al final); medir a 14 días (**lectura
   2027-01-13**) la cadena hasta impresiones/ingreso; confirmar comentario
   fijado y no tocar los 25 restantes hasta esa lectura. Respetar gates y
   ventanas de SPEC 18/30/32/33/34 y push solo con SPEC 26 verificada y ≥3
   suscripciones activas.
4. **Carril 3:** a partir del 2027-01-14, tras lectura del 13 ene, decidir con
   auditoría/UI si se usa la capacidad de tamaño fijo de `AdSlot` en el sidebar
   u otro experimento; un cambio por ventana, con causa, copia/reversión,
   `perf:audit` y lectura a 14/28 días; cualquier unidad/variable nueva requiere
   aprobación explícita.
5. **SPEC 33 y SPEC 34:** siguen abiertas y dueñas de sus ventanas/cierre; no se
   mueven a `specs/implementados/`.

## Referencias

- `docs/estrategia/00-objetivos-y-kpis.md`
- `docs/estrategia/01-seo.md`
- `docs/estrategia/02-monetizacion-adsense.md`
- `docs/estrategia/07-adquisicion-youtube-y-search.md`
- `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`
- `docs/medicion/04-adsense-ga4-y-trafico-interno.md`
- `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`
- `specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md`
- `specs/implementados/25-adquisicion-youtube-y-search.md`
- `specs/implementados/26-notificaciones-push-manuales.md`
- `specs/implementados/30-ctr-y-top-20-nirvana.md`
- `specs/implementados/32-top-the-beatles-songs.md`
- `specs/33-crecimiento-organico-ctr-fill-medicion.md`
