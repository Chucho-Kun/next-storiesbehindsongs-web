# Visibilidad en asistentes de IA (ChatGPT, Perplexity, Gemini, Copilot)

> **Estado:** Vigente (código implementado en la rama `spec-27-seo-agentes-ia`;
> pasos de consola pendientes)
> **Última actualización:** 2026-12-08
> **Responsable:** Desarrollo web / SEO
> **Spec:** [`specs/27-seo-agentes-ia.md`](../../specs/27-seo-agentes-ia.md)

## Contexto

El sitio ya tenía la capa técnica para agentes (robots por tipo de bot,
`/llms.txt`, `ai_referral`, JSON-LD completo) y **cero señal medida**. La
SPEC 27 separa dos cosas:

1. **Código controlable:** fecha y alcance en `/llms.txt`; fetchers de usuario y
   de búsqueda de IA en `robots.txt`.
2. **Operación en consola:** activar el informe de IA de Search Console,
   registrar dimensiones de GA4, verificar Bing y correr la auditoría de
   prompts.

Lo que Google dice que **no** hace falta (`llms.txt` para Search, *chunks*,
schema especial, páginas por variante de pregunta) no se implementa. Google
ignora `llms.txt`; el archivo se mantiene por los demás agentes.

## Verificación de código

```bash
# 1) Los cuatro crawlers de recuperación reciben 200 con contenido
for ua in "OAI-SearchBot/1.0" "PerplexityBot/1.0" "Claude-SearchBot/1.0" "Bingbot/2.0"; do
  curl -sS -o /dev/null -w "%{http_code}  $ua\n" \
    -A "Mozilla/5.0 (compatible; $ua)" \
    https://storiesbehindsongs.com/read/guns-n-roses/patience/
done

# 2) Sin cloaking: el HTML es idéntico con UA de bot y de navegador
url=https://storiesbehindsongs.com/read/guns-n-roses/patience/
curl -s -A "Mozilla/5.0 (compatible; OAI-SearchBot/1.0)" "$url" | shasum
curl -s -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36" "$url" | shasum

# 3) llms.txt declara alcance y fecha; robots.txt lista los fetchers nuevos
curl -s https://storiesbehindsongs.com/llms.txt | grep -E '^- (Scope|Last updated):'
curl -s https://storiesbehindsongs.com/robots.txt | grep -E 'Perplexity-User|DuckAssistBot|meta-webindexer|meta-externalfetcher'
```

Resultado del **2026-12-08**: 4/4 crawlers con 200, los dos hashes del HTML
coinciden (`5419d146…`), inyección de `Last updated` y `Scope` confirmada en
local, y `robots.txt` generado desde `src/lib/robots.ts`.

Pruebas unitarias: `src/lib/llms.test.ts` y `src/lib/robots.test.ts`, incluidas
en `npm test`.

## Pasos manuales de consola (Fase 0)

| # | Qué hacer | Dónde | Entregable |
| --- | --- | --- | --- |
| 0.1 | Confirmar que el sitio está **incluido** en el control de IA generativa | Search Console → Configuración → Rastreo → IA generativa | Captura con fecha |
| 0.2 | Abrir el informe de IA generativa y exportar el CSV (clics, impresiones, CTR por página, país, fecha y dispositivo), más los grupos con impresión compartida de Insights | Search Console → Rendimiento → IA generativa | CSV o captura de su ausencia |
| 0.3 | Registrar `source` y `landing_path` como dimensiones de evento | GA4 → Administrar → Definiciones personalizadas | `customEvent:source` sin error 400 |
| 0.4 | Guardar la exploración «IA» con `pagePathPlusQueryString` y `googsrc=ai-uk` | GA4 → Explorar | Exploración guardada |
| 0.7 | Verificar la propiedad y el estado de indexación | Bing Webmaster Tools | Propiedad verificada o motivo |
| 0.8 | Correr la auditoría de 20 prompts | ChatGPT, Perplexity, Gemini (y Copilot) | Tabla de la sección siguiente |

### Condiciones de la auditoría de prompts

- Los 20 prompts salen de las **20 consultas no marcarias con más impresiones**
  en Search Console (ventana de 90 días). No se inventan.
- Sesión cerrada, mismo país e idioma, una sola pasada por motor y el mismo día.
- Se registra la fecha: la respuesta de un modelo cambia entre ejecuciones.
- Un prompt no es un dato: es una muestra manual con varianza y **no se
  presenta como ranking**.

Plantilla de registro (una fila por prompt y motor):

| # | Prompt (consulta de GSC) | Motor | Citado | Enlace | Solo mención | Fuente de la respuesta | Fecha |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | … | ChatGPT | Sí/No | Sí/No | Sí/No | URL | 2026-12-__ |

## Límites que se declaran siempre

- El cero de sesiones de IA en GA4 es un **piso, no un censo**: sin referrer, la
  visita cae en `Direct`.
- El informe de IA de GSC muestra clics, impresiones y CTR, **sin consultas**, y
  no incluye la app Gemini ni Search Labs.
- `googsrc=ai-uk` solo existe para usuarios del Reino Unido.
- `ai_referral` depende del referrer. Las dimensiones personalizadas de GA4 **no
  son retroactivas**: la serie empieza el día del registro.
- `Google-Extended` sigue bloqueado (decisión 5). AI Overviews y AI Mode no se
  ven afectados; la app Gemini sí. Se revisa con `__usage_ai-training` a
  principios de 2027.

## Siguientes pasos

1. Ejecutar 0.1–0.4, 0.7 y 0.8 y guardar las capturas/CSV.
2. Repetir la auditoría de prompts cada mes y anotar la evolución.
3. Leer `ai_referral` por `source` y `landing_path` cada semana.
4. No crear páginas por variante de consulta (decisión 2 y criterio 9).
