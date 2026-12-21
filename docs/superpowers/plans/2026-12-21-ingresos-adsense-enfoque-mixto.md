# Ingresos AdSense — enfoque mixto (SPEC 35) — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Ejecutar la parte entregable de SPEC 35: triage GSC documentado, lectura semanal/protocolo en `docs/medicion`, capacidad genérica de tamaño fijo en `AdSlot` con tests y actualización de la documentación de estrategia, sin tocar anuncios, contenido ni ventanas activas.

**Architecture:** La mayor parte es documentación operativa (nota de triage, lectura y protocolo semanal, estado de pendientes manuales). El único cambio de código es la extensión de `AdSlot` con un helper puro en `src/lib/ad-slot.ts` que calcula estilos/atributos para un tamaño fijo opcional y se prueba sin DOM; los usos actuales no cambian.

**Tech Stack:** Next.js 16, React 19, TypeScript, Node test runner (`npm test`), Markdown, MCP de Search Console/YouTube; GA4/AdSense solo como lectura documentada (sin automatización nueva).

**Spec:** `specs/35-ingresos-adsense-estrategia-enfoque-mixto.md`

## Global Constraints

- No crear unidades de AdSense, variables de entorno ni bloques nuevos.
- No tocar páginas/unidades en ventana activa (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene) ni el contenido/metadatos del lote del 16 dic.
- No activar Auto Ads, anclas, sticky ni NPA por defecto; no tocar `ads.txt`.
- No reimplementar SPEC 18/25/26/30/32/33/34; Carril 2 coordina y referencia.
- Cadencia semanal: protocolo documentado + checklist con MCP; sin scripts ni tareas programadas.
- Fill como objetivo operativo condicionado (39,2 % base 14–20 dic; 34,5 % limpio / 32,7 % congelada históricos); ingreso como observación (<1.000 imp/mes).
- Corte limpio sin Singapur/China; sin `localhost`/`127.0.0.1`; GSC sin `/admin/*`.
- Guardarraíl de LCP desde 2027-01-14: relativo local (+10 % o +100 ms, el mayor, contra línea base del mismo entorno) + CLS ≤0,05 absoluto; 2,5 s absoluto solo con campo/CrUX.
- No hacer commits automáticos; el usuario decide.

## Review Focus

- Pasar solo un ancho o solo un alto a `AdSlot` no debe activar el modo fijo ni romper la reserva `minHeight` actual.
- Valores no positivos, `NaN` o infinitos no deben generar estilos inválidos; caen al comportamiento responsive actual.
- El modo fijo debe reservar la altura exacta y desactivar `data-full-width-responsive` sin cambiar `ad_slot_view` ni sus parámetros.
- En modo no fijo, `format="auto"` mantiene `data-full-width-responsive="true"` y `layout="in-article"` conserva el centrado.
- El triage no debe extrapolar el 20 dic ausente en GSC ni presentar hipótesis no verificadas como hechos.

---

### Task 1: Triage de la caída de GSC (Carril 0)

**Files:**
- Create: `docs/medicion/07-triage-gsc-2026-12-21.md`

**Interfaces:**
- Consumes: datos GSC 7–19 dic vía `sbs-search-console` (por fecha, page, query, device, country e inspección de URLs).
- Produces: decisión documentada: no revertir metadatos, no tocar páginas; vigilar 20 dic y siguiente lectura.

- [x] **Step 1:** Redactar la nota con cobertura (GSC hasta 19 dic; 20 dic no publicado), serie diaria, comparativa 7–13 vs 14–19, secciones, páginas con mayor caída, device, country, intención de consulta, inspección de URLs, cotejo del lote del 16 dic e hipótesis/decisiones.
- [x] **Step 2:** Verificar que las cifras suman y que las limitaciones (consultas anonimizadas, 20 dic pendiente, sin verificación SERP) quedan explícitas.

### Task 2: Cierre de medición y protocolo semanal (Carril 1)

**Files:**
- Modify: `docs/medicion/04-adsense-ga4-y-trafico-interno.md`
- Modify: `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`

**Interfaces:**
- Consumes: lectura base de SPEC 35 (19–20 dic y semana 14–20 dic), estado manual de UI, calibración de guardarraíles de SPEC 35.
- Produces: sección «Lectura 2026-12-21 (SPEC 35)», protocolo «Cadencia semanal (SPEC 35)» y actualización de estado del plan de cambios de fill.

- [x] **Step 1:** Añadir a `04` la lectura del fin de semana/semana, 28 días (23 nov–20 dic), reparto limpio por canal, límites y estado de Carril 1 (pendientes manuales de UI registrados sin inventar valores).
- [x] **Step 2:** Añadir a `04` la plantilla de consultas y checklist de cadencia semanal (protocolo manual, sin scripts).
- [x] **Step 3:** Añadir a `06` la actualización 2026-12-21 (fill semanal 39,2 %, fin de semana 50,0 %, diferencia con bases históricas), estado del cambio #3 de `AdSlot` y regla LCP relativa desde 14 ene.

### Task 3: Capacidad genérica de tamaño fijo en `AdSlot` (Carril 3)

**Files:**
- Modify: `src/lib/ad-slot.ts`
- Test: `src/lib/ad-slot.test.ts`
- Modify: `src/shared/analytics/AdSlot.tsx`

**Interfaces:**
- Consumes: `AdSlot` actual con `slot`, `format`, `layout`, `layoutKey`, `className`, `label`, `minHeight`.
- Produces: props opcionales `width?: number` y `height?: number`; helper `adSlotLayout({ format, layout, minHeight, width, height })` que devuelve `{ containerStyle, insStyle, fullWidthResponsive }`.

- [x] **Step 1: Escribir tests primero** en `src/lib/ad-slot.test.ts` para: responsive actual (`auto` → `"true"`, `fluid` → `undefined`, `in-article` centra), tamaño fijo válido (estilos width/height, `minHeight` = alto, `"false"`), y entradas incompletas/inválidas caen a responsive.
- [x] **Step 2: Ejecutar tests y ver fallar** `node --import tsx --test src/lib/ad-slot.test.ts` (falla porque `adSlotLayout` no existe).
- [x] **Step 3: Implementar** `adSlotLayout` en `src/lib/ad-slot.ts` y consumirlo en `AdSlot.tsx` con props `width`/`height`; sin cambiar el efecto de observación ni los parámetros de `ad_slot_view`.
- [x] **Step 4: Verificar** tests, `npx tsc --noEmit`, `npm run lint`.

### Task 4: Alineación de documentación de estrategia y cierre de SPEC 35

**Files:**
- Modify: `docs/estrategia/00-objetivos-y-kpis.md`
- Modify: `docs/estrategia/01-seo.md`
- Modify: `docs/estrategia/02-monetizacion-adsense.md`
- Modify: `docs/README.md`
- Modify: `CLAUDE.md`
- Modify: `specs/TODO.md`
- Modify: `specs/35-ingresos-adsense-estrategia-enfoque-mixto.md`

**Interfaces:**
- Consumes: resultados de Tasks 1–3 y lectura base de SPEC 35.
- Produces: registro de la lectura/estrategia en docs y estado actualizado de SPEC 35 (abierta como estrategia; SPEC 33/34 siguen abiertas).

- [x] **Step 1:** Añadir la lectura 2026-12-21 y enlaces a `docs/medicion/04`, `06` y `07` en `00`, `01` y `02` (incluye guardarraíl LCP prospectivo desde 14 ene y enfoque mixto C).
- [x] **Step 2:** Actualizar `docs/README.md`, `CLAUDE.md`, `specs/TODO.md` y el estado/registro de implementación de SPEC 35 (incluye plan, pendientes manuales de UI y AdSlot con tests).
- [x] **Step 3: Verificación final:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `git diff --check` y revisar que no se tocaron `content/`, variables de anuncios ni páginas en ventana activa.
