# Experimentos de contenido

> **Estado:** Vigente
> **Última actualización:** 2026-12-04
> **Responsable:** lead editorial / implementador

## Regla

Cada lote de la SPEC 18 se registra aquí antes de aplicar y se cierra a los 28
días completos. Sin ventana completa no hay decisión. Un lote no se solapa con el
siguiente hasta que su medición esté cerrada. El procedimiento operativo
—comandos, backup, fuentes, auditoría y reversión— vive en
[../operacion/04-contenido-editorial-lotes.md](../operacion/04-contenido-editorial-lotes.md).

## Plantilla por lote

```md
### Lote N — YYYY-MM-DD

- **Fichas:** lista de `banda/canción`.
- **Álbumes:** lista de `banda/álbum`.
- **Cambio aplicado:** título, descripción, cuerpo, FAQ, `fact_sheet`, enlaces
  internos y fuentes.
- **Baseline:** CTR, posición e impresiones por URL en los 28 días anteriores
  (GSC, ventana exacta y fecha de exportación).
- **Resultado a 28 días:** misma tabla, con la ventana exacta.
- **Decisión por URL:** mantener / revertir / revisar sin revertir.
- **Decisión de lote:** continuar o pausar y revisar el estándar.
- **Backup usado para revertir:** ruta en `content/seo/backup/`.
```

Regla de decisión, por URL:

- **Mantener:** el CTR mejora, o la posición mejora ≥ 2 puestos sin perder CTR.
- **Revertir:** el CTR cae ≥ 20 % relativo y la posición no mejora.
- **Revisar sin revertir:** las impresiones cambian > 30 % (estacionalidad o
  cambio del universo de consultas).

Si menos de la mitad de las URLs del lote mejoran, se pausa el lote siguiente y
se revisa el estándar antes de continuar. La reversión se hace con el backup
exportado y el manifiesto de `content/seo/manifest.json`.

## Lote 1 — 2026-12-03

- **Fichas (5):**
  - `guns-n-roses/patience`
  - `guns-n-roses/estranged`
  - `guns-n-roses/dont-cry`
  - `michael-jackson/we-are-the-world`
  - `pearl-jam/better-man`
- **Cambio aplicado:** `seo_title`, `seo_description`, cuerpo completo, FAQ de 4
  respuestas, `fact_sheet` con fuentes primaria y secundaria, y 2–3 enlaces
  contextuales dentro del cuerpo. Aplicado con `apply-seo-content.ts --apply`,
  con backup previo.
- **Backup:** `content/seo/backup/2026-12-03T23-55-48-820Z/stories.json`.
- **Baseline:** las cinco URLs forman parte del grupo A de la exportación de GSC
  del 2026-11-01 al 2026-11-30 (22 clics, 1.708 impresiones, CTR 1,29 %,
  posición media 20,2 en el sitio). El desglose por URL debe exportarse de GSC
  con esa misma ventana y guardarse junto a este registro antes de cerrar la
  medición.
- **Resultado a 28 días:** pendiente. Ventana objetivo: 2026-12-04 a
  2026-12-31.
- **Decisión:** pendiente de la ventana completa.
- **Estado:** en medición. No se aplica el lote 2 hasta cerrar este.

## Lotes pendientes

| Lote | Fichas | Álbumes | Estado |
| --- | ---: | ---: | --- |
| 2 | 6 | 7 | No iniciado; espera cierre del lote 1 |
| 3 | 6 | 7 | No iniciado |
| 4 | 5 | 6 | No iniciado |

Las 53 historias fuera de la SPEC 18 no se reescriben en estos lotes.

## Para continuar

1. Exportar de GSC el desglose por URL de la ventana 2026-11-01 → 2026-11-30 y
   completar **Baseline** del lote 1.
2. No tocar el lote 2 antes del 2026-12-31.
3. Elegir la sexta ficha del lote 2 con la exportación de GSC: las 5 del grupo B
   más una del grupo A pendiente.
4. Seguir el runbook
   [../operacion/04-contenido-editorial-lotes.md](../operacion/04-contenido-editorial-lotes.md).
5. Rellenar `albums.sources` en `/admin/albums/`; hoy los 32 están sin fuentes.
