# SPEC 27 — Visibilidad en asistentes de IA (ChatGPT, Perplexity, Gemini, AI Overviews)

> **Estado:** Implementado revisado tras grilling (2026-12-08). Contrastado con la
> guía oficial de Google y con la ayuda del informe de IA generativa.
> **Depende de:** SPEC 17 (plataforma SEO y capa de IA), SPEC 18 (contenido
> editorial), SPEC 22 (medición), SPEC 25 (adquisición y tráfico válido)
> **Fecha:** 2026-12-08
> **Objetivo:** Pasar de la instrumentación sin datos a una señal medible y
> repetible en asistentes de IA, sin comprar «GEO», sin generar contenido para
> máquinas y sin romper la medición de búsqueda en curso. **No se crean páginas
> nuevas por variante de pregunta, no se cambia el idioma y no se toca la
> plantilla durante la ventana del lote 1.**

## Por qué existe esta spec

El sitio tiene la capa técnica para agentes (robots por tipo de bot,
`/llms.txt`, `ai_referral`, JSON-LD completo) y **cero señal medida**:

| Dato | Valor | Fuente y ventana |
| --- | ---: | --- |
| Sesiones con `sessionSource` de asistente | **0** | GA4, 180 días |
| Eventos `ai_referral` emitidos | **0** | GA4, `eventName`, 180 días |
| Clics del informe de IA generativa de GSC | sin leer | Requiere interfaz; no está en la API del MCP |

El cero de GA4 es un **piso, no un censo**: los asistentes y las apps móviles
suelen eliminar el referrer, y esas visitas caen en `Direct`. Parte de las 1.982
sesiones directas de 180 días podría ser tráfico de IA sin atribuir. La spec no
asume que ahí haya nada; lo mide.

## Qué dice Google (y qué no hace falta)

Fuente: [guía de optimización para IA generativa](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide),
[controles de IA](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
y [ayuda del informe de IA generativa](https://support.google.com/webmasters/answer/16984139),
consultadas el 2026-12-08.

Lo que **sí** importa:

- Las funciones de IA se apoyan en el índice y el ranking de Search (RAG y
  *query fan-out*). Sin indexación y elegibilidad de snippet no hay nada.
- Contenido **no commodity**: punto de vista propio, experiencia de primera mano,
  hechos actualizados y verificables.
- Estructura técnica clara, HTML semántico, sin duplicados.
- Estar **incluido** en el control de IA generativa de Search Console.
- Medir con el informe de IA generativa (clics, impresiones y CTR por página,
  país, fecha y dispositivo; **sin dimensión de consulta**) y con la impresión
  compartida de los grupos del informe Insights.

Lo que Google dice que **no** hace falta:

| Práctica extendida | Qué dice Google |
| --- | --- |
| `llms.txt` u otros archivos para máquinas | Search **no los usa**. No ayudan ni perjudican. |
| Trocear el contenido en «chunks» | No hay requisito. |
| Schema.org especial para IA | No existe. |
| Reescribir el contenido «para IA» | Innecesario. |
| Menciones inauténticas | Es spam y no funciona. |
| Una página por variante de pregunta | Abuso de contenido a escala. |

## Evidencia del sitio (comprobada el 2026-12-08)

| Comprobación | Resultado | Lectura |
| --- | --- | --- |
| `<h1>` por ficha | 1 | Correcto |
| `<h2>` por ficha (`patience`) | 10 | Estructura suficiente |
| `<article>` en la ficha | **0** | Falta el contenedor semántico |
| `<main>` y `<time>` | 1 y 1 | Correcto |
| `nosnippet` / `max-snippet` | ninguno; solo `max-image-preview: large` | Elegible para snippet y *grounding* |
| `googsrc=ai-uk` en un enlace | El 308 de barra final **conserva** el parámetro | Segmentable sin tocar código |
| `/llms.txt` | 200, con bandas, álbumes e historias | Útil para otros agentes; irrelevante para Google |
| `Google-Extended` | **Bloqueado** | Sin *grounding* en la app Gemini (decisión 5) |
| `ai_referral` (`source`, `landing_path`) | Evento existe; parámetros **sin registrar** | No se puede analizar aunque dispare |
| Tráfico de Singapur/China | 789 sesiones en 90 días, 3,25 % interacción, 0,6 s | Bot con JS; **no se asume que sea de IA** |
| `fact_sheet` aplicado | 5 fichas según manifiesto (22 planificadas en SPEC 18) | La cifra se lee del manifiesto, no se fija a mano |
| Bing | 21 sesiones orgánicas en 180 días; sin constancia de Bing Webmaster Tools | Copilot se apoya en Bing |

## Lo que el grilling corrigió de la primera redacción

1. **«El informe de IA solo muestra impresiones» era falso.** La ayuda oficial
   lista **clics, impresiones y CTR**, con páginas, países, fechas y
   dispositivos. Lo que no tiene es dimensión de consulta. Cambia la línea base y
   los criterios.
2. **El cero de sesiones de IA se presentaba como censo.** Es un piso: sin
   referrer, la visita cae en `Direct`. Se declara en la tabla y en los límites.
3. **«Probar el evento con una visita real desde `chatgpt.com`» no es
   ejecutable.** No se puede fabricar `document.referrer`. El criterio pasa a ser
   que la dimensión responda sin error, más la prueba unitaria existente.
4. **El `<article>` chocaba con la decisión 2 de la SPEC 25** («no se toca la
   plantilla» durante la ventana del lote 1). Se mueve a después del
   **2026-12-31** y se declara como higiene, no como palanca.
5. **Los criterios 7 y 8 dependían de la suerte.** Que un modelo cite el sitio no
   es un entregable de ingeniería. Se separan: criterios de aceptación
   controlables y resultados monitorizados que no bloquean el cierre.
6. **El paso 0.6 etiquetaba el tráfico como «crawler de IA» sin base.** Puede ser
   scraping, una herramienta SEO o un proxy. Se investiga sin prejuicio y la
   decisión no depende de que sea IA.
7. **Los 20 prompts no estaban definidos.** Ahora salen de las 20 consultas no
   marcarias con más impresiones en GSC, con condiciones fijas de ejecución.
8. **Faltaba Bing/Copilot.** Copilot se alimenta de Bing y el sitio ya recibe
   tráfico de ahí; se verifica la propiedad antes de dar por cubierta la
   superficie.
9. **Las dimensiones personalizadas de GA4 no son retroactivas.** La serie de
   `ai_referral` empieza el día del registro; no se compara con los 180 días
   anteriores.
10. **El informe de GSC no incluye la app Gemini ni Search Labs.** El tráfico de
    Gemini solo se ve en GA4, lo que refuerza la decisión sobre `Google-Extended`.

## Decisiones cerradas

1. **No se compra «GEO» ni monitorización de terceros.** El presupuesto va a
   contenido, entidad y medición propia.
2. **No se generan páginas por *fan-out*.** Una URL por canción y banda.
3. **`/llms.txt` se mantiene pero no se vende como palanca.** Google lo ignora;
   sirve a otros agentes. Se le añade fecha de actualización.
4. **El trabajo real es contenido no commodity y entidad**, no trucos técnicos.
5. **`Google-Extended` se queda bloqueado por ahora.** Coste explícito: sin
   *grounding* en la app Gemini. AI Overviews y AI Mode no se ven afectados
   (dependen del control de Search Console). Se revisa con `__usage_ai-training`
   (principios de 2027).
6. **La medición es mixta y se declara incompleta.** Informe de GSC (sin
   consultas, sin app Gemini), `googsrc=ai-uk` (solo Reino Unido) y
   `ai_referral` (solo con referrer). Ninguna fuente es el total.
7. **Un prompt no es un dato.** La auditoría es una muestra manual con varianza;
   se registra con fecha y no se presenta como ranking.
8. **No se bloquea a ningún crawler de recuperación nuevo sin probarlo antes**
   con `User-Agent` real.
9. **Cambios de plantilla, cero, hasta el 2026-12-31.** El `<article>` espera a
   que cierre la ventana del lote 1 de la SPEC 18.
10. **El éxito de ingeniería no depende de que un modelo cite el sitio.** Se
    entrega medición y contenido; la citación se observa, no se promete.
11. **Bing se verifica, no se asume.** Copilot usa su índice; sin Bing Webmaster
    Tools no hay forma de saber qué ve.

## Alcance

### Fase 0 — Línea base y permisos (días 0–7)

| # | Tarea | Tipo | Verificación |
| --- | --- | --- | --- |
| 0.1 | Verificar que el sitio está **incluido** en el control de IA generativa de Search Console | Consola | Captura del ajuste |
| 0.2 | Abrir el informe de IA generativa y exportar el CSV (clics, impresiones, CTR por página, país, fecha y dispositivo), más los grupos con impresión compartida de Insights | Consola | CSV con fecha; si el informe no aparece por falta de impresiones, captura de esa ausencia |
| 0.3 | Registrar `source` y `landing_path` como dimensiones de evento en GA4 | Consola | `customEvent:source` responde sin error 400 |
| 0.4 | Crear la exploración «IA»: `pagePathPlusQueryString` con `googsrc=ai-uk` y las fuentes de asistentes | Consola | Exploración guardada y documentada |
| 0.5 | Probar con `User-Agent` real `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot` y `Bingbot` | Consola + `curl` | 4/4 con 200 y contenido |
| 0.6 | Identificar qué es el tráfico de Singapur/China en los logs (user-agent, rutas, frecuencia) | Logs | Nota con la identificación; **sin asumir IA** |
| 0.7 | Verificar la propiedad en Bing Webmaster Tools y el estado de indexación | Consola | Propiedad verificada o motivo documentado |
| 0.8 | Definir y ejecutar la auditoría de 20 prompts | Manual | Tabla con citado, enlace o solo mención, y fuente |

Condiciones de la auditoría de prompts: sesión cerrada, mismo país e idioma,
una sola pasada por motor, el mismo día, y los 20 prompts extraídos de las
consultas no marcarias con más impresiones en GSC. Se registra la fecha porque la
respuesta de un modelo cambia entre ejecuciones.

### Fase 1 — Elegibilidad y semántica (días 8–30)

| # | Tarea | Tipo | Verificación |
| --- | --- | --- | --- |
| 1.1 | Confirmar que el HTML inicial trae título, subtítulo y cuerpo (SSG) y que no hay *cloaking* entre usuario y crawler | `curl` | Mismo HTML con y sin UA de bot |
| 1.2 | Verificar que el CMP de AdSense no tapa el contenido a un agente sin JS ni a un lector de pantalla | Manual | Revisión con JS desactivado |
| 1.3 | Revisar el árbol de accesibilidad de una ficha: roles, nombres y un solo `h1` | Manual | DevTools, sin hallazgos graves |
| 1.4 | Añadir a `/llms.txt` fecha de actualización y una línea de alcance | **Código** | `curl` con la línea nueva |
| 1.5 | Comprobar si faltan *fetchers* de usuario (`Perplexity-User` u otros) en `robots.txt`, contra la documentación vigente | **Código** | Lista actualizada y probada |
| 1.6 | **Después del 2026-12-31:** envolver el contenido en `<article>` con `<header>` en el hero | **Código** | 1 `<article>` por ficha, sin cambio visual |

### Fase 2 — Contenido citable y entidad (días 30–90)

| # | Tarea | Tipo | Verificación |
| --- | --- | --- | --- |
| 2.1 | Fichas con `fact_sheet` del manifiesto: primer párrafo autocontenido que responda «quién, cuándo, por qué» | Contenido | Revisión por ficha |
| 2.2 | Bloque **Sources** visible en las fichas con `fact_sheet` (hoy 5 de 22) | Contenido | Fuente enlazada en cada una |
| 2.3 | Mostrar la etiqueta **Updated** cuando `content_updated_at` exista | **Código** | Fecha visible y en `dateModified` |
| 2.4 | Ficha de autor con credenciales y foto (pendiente de SPEC 17) | Contenido | `/author/jesus-peralta/` con bio verificable |
| 2.5 | Agrupar sitio y canal de YouTube en un grupo de propiedades de GSC | Consola | Grupo con datos combinados |
| 2.6 | No crear páginas por variante de consulta; anotar la decisión en el manifiesto de contenido | Decisión | Nota por lote |

### Fase 3 — Medición y decisión (días 90–180)

| # | Tarea | Cadencia | Entregable |
| --- | --- | --- | --- |
| 3.1 | Exportar el CSV del informe de IA (clics e impresiones) | Mensual | Serie por página |
| 3.2 | Repetir los 20 prompts y registrar citación, enlace y fuente | Mensual | Tabla con evolución |
| 3.3 | Leer `ai_referral` por `source` y `landing_path` | Semanal | Sesiones atribuidas |
| 3.4 | Decidir sobre `Google-Extended` cuando exista `__usage_ai-training` | Al publicarse | Nota de decisión |

## Plan de implementación

> **Estado de la rama (2026-12-08):** el código ejecutable hoy está hecho
> (1.4 y 1.5) y verificados 0.5 y 1.1 contra producción. Lo que exige consola
> (0.1–0.4, 0.7, 0.8), contenido (2.1–2.6) o la ventana del lote 1 (1.6 y 2.3)
> sigue pendiente. Runbook: `docs/operacion/11-visibilidad-asistentes-ia.md`.

- [ ] **0.1** Control de IA verificado como «incluido».
- [ ] **0.2** CSV del informe de IA guardado (o captura de su ausencia).
- [ ] **0.3** Dimensiones `source` y `landing_path` registradas.
- [ ] **0.4** Exploración «IA» creada.
- [x] **0.5** Cuatro crawlers probados con UA real (2026-12-08: 4/4 con 200).
- [ ] **0.6** Tráfico de Singapur/China identificado.
- [ ] **0.7** Bing verificado.
- [ ] **0.8** Auditoría inicial de 20 prompts.
- [x] **1.1** HTML sin cloaking (2026-12-08: mismo hash con UA de bot).
- [ ] **1.2–1.3** CMP y árbol de accesibilidad.
- [x] **1.4–1.5** `llms.txt` con fecha/alcance y `robots.txt` revisado.
- [ ] **1.6** `<article>` después del 2026-12-31.
- [ ] **2.1–2.6** Contenido citable, autor, YouTube en GSC.
- [ ] **3.1–3.4** Tres lecturas mensuales y decisión de tokens.

## Criterios de aceptación

Todos controlables. Si uno depende de la respuesta de un modelo, no es criterio:
va a «resultados monitorizados».

1. El ajuste de IA generativa de Search Console está **incluido** y hay captura
   con fecha.
2. Existe el CSV (o la captura de ausencia) del informe de IA, con la lectura
   anotada.
3. `customEvent:source` y `customEvent:landing_path` responden sin error en un
   reporte de GA4 (dimensión registrada).
4. Cuatro crawlers de recuperación reciben 200 con contenido y sin challenge.
5. La propiedad de Bing está verificada, o se documenta por qué no hace falta.
6. Las fichas con `fact_sheet` tienen primer párrafo respondón y fuente visible.
7. `/llms.txt` incluye fecha de actualización y línea de alcance; `robots.txt`
   incluye los *fetchers* de usuario que falten.
8. Las fichas sirven **1 `<article>`**, 1 `<h1>` y el cuerpo completo en el HTML
   inicial (a partir del 2027-01-01).
9. No se ha publicado ninguna URL nueva por variante de consulta.
10. La línea base de la Fase 0 no se compara con los 180 días anteriores de
    `ai_referral` (dimensión nueva, no retroactiva).

## Resultados monitorizados (no bloquean el cierre)

| Horizonte | Observación | Si no hay datos |
| --- | --- | --- |
| 90 días | ≥1 clic del informe de IA **o** ≥1 sesión `ai_referral`/`googsrc` | Se documenta y la palanca pasa a contenido y entidad |
| 180 días | Citado en ≥2 de 20 prompts; tendencia de impresiones de IA | Se decide si se sigue invirtiendo |

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El informe de IA no aparece por falta de impresiones | La ausencia es un hallazgo y se documenta; se mide con `ai_referral` y prompts |
| Los asistentes citan sin enlace o sin referrer | Auditoría de prompts (mención vs enlace) y `googsrc`; se declara el límite |
| Copiar «hacks GEO» de terceros desvía el trabajo | La guía oficial y la lista de mitos son la referencia |
| Añadir contenido para *fan-out* se vuelve granja | Decisión 2 y criterio 9 |
| El `<article>` contamina la lectura del lote 1 | Se ejecuta después del 2026-12-31 (decisión 9) |
| Bloquear un crawler nuevo corta una fuente de citas | Probar con UA real antes de tocar `robots.txt` |
| El tráfico de IA es insignificante y no paga el esfuerzo | Las Fases 1–2 son baratas y mejoran accesibilidad y lectura; la Fase 3 decide |

## Lo que **no** entra en esta spec

- Herramientas de «visibilidad en IA» ni monitorización de terceros.
- `/llms-full.txt`, versiones Markdown de las fichas o APIs para agentes.
- Traducción al español (decisión del 2027-03-07 en SPEC 25).
- WebMCP, Universal Commerce Protocol o protocolos transaccionales.
- Cambiar la política de entrenamiento más allá de la decisión 5.
- Rediseñar la plantilla de ficha (solo el envoltorio `<article>`).

## Verificación

```text
# Sesiones atribuidas a asistentes (0 hoy; piso, no censo)
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "180daysAgo", end_date: "yesterday" }],
  dimensions: ["sessionSource", "sessionMedium"],
  metrics: ["sessions"]
})

# Evento ai_referral
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "28daysAgo", end_date: "yesterday" }],
  dimensions: ["eventName"],
  metrics: ["eventCount"],
  dimension_filter: { filter: { field_name: "eventName",
    string_filter: { match_type: 1, value: "ai_referral" } } }
})

# Dimensión registrada (no debe devolver 400)
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "7daysAgo", end_date: "yesterday" }],
  dimensions: ["customEvent:source"],
  metrics: ["eventCount"],
  dimension_filter: { filter: { field_name: "eventName",
    string_filter: { match_type: 1, value: "ai_referral" } } }
})

# googsrc (solo Reino Unido)
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "28daysAgo", end_date: "yesterday" }],
  dimensions: ["pagePathPlusQueryString"],
  metrics: ["screenPageViews"],
  dimension_filter: { filter: { field_name: "pagePathPlusQueryString",
    string_filter: { match_type: 2, value: "googsrc=" } } }
})
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  -A "Mozilla/5.0 (compatible; OAI-SearchBot/1.0)" \
  https://storiesbehindsongs.com/read/guns-n-roses/patience/
```

Límites de los datos: el informe de IA de GSC muestra clics, impresiones y CTR
pero **no consultas**, y no incluye la app Gemini ni Search Labs; la API del MCP
expone seis tipos de búsqueda (web, imagen, vídeo, noticias, Discover y Google
News) y ninguno cubre IA generativa, así que la exportación es manual.
`googsrc=ai-uk` solo existe para usuarios del Reino Unido. `ai_referral` depende
del referrer. Ninguna fuente es el total y así se reporta.

## Referencias

- [Guía oficial de Google para IA generativa en Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Controles de contenido para IA generativa](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
- [Informe de rendimiento de IA generativa (Search)](https://support.google.com/webmasters/answer/16984139)
- [Identificar tráfico de Google Search en analítica y logs](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic)
- [Buenas prácticas para sitios amigables con agentes (web.dev)](https://web.dev/articles/ai-agent-site-ux)
- `docs/operacion/05-indices-y-capa-ia.md`
- `docs/medicion/01-taxonomia-eventos.md`
- [`specs/25-adquisicion-youtube-y-search.md`](implementados/25-adquisicion-youtube-y-search.md)
