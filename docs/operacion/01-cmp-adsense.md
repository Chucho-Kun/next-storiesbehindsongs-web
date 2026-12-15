# Runbook: CMP de AdSense para EEE, Reino Unido y Suiza

> **Estado:** Publicado y verificado (2026-12-15): el mensaje europeo está
> **Publicado** en AdSense desde antes de la migración al sitio actual.
> **Última actualización:** 2026-12-15
> **Responsable:** monetización

## Por qué es obligatorio

Desde el 16 de enero de 2024 (EEE y Reino Unido) y el 31 de julio de 2024
(Suiza), Google exige una **CMP certificada** que cumpla el TCF de IAB para
servir anuncios personalizados a usuarios de esos territorios. Sin CMP, el
tráfico europeo recibe anuncios no personalizados o ninguno, y el RPM de esa
región cae.

La CMP propia de Google (ID de CMP del TCF: **300**) es gratuita, está
certificada y se configura desde AdSense. Es la opción recomendada para este
sitio: no requiere código ni un proveedor externo.

## Requisitos previos

| Requisito | Estado actual |
| --- | --- |
| Código de AdSense publicado en el sitio | ✅ Activo: el vínculo AdSense–GA4 registra impresiones desde el 2026-12-02. |
| Política de privacidad real | ✅ Implementada en `/notice-of-privacy/` con datos del responsable, cookies, GA4, AdSense, YouTube, traducción y derechos. Incluye botón «Open privacy settings» para reabrir la CMP. |
| `Referrer-Policy` que comparta el referer cross-origin | ✅ Añadido en `next.config.ts`: `strict-origin-when-cross-origin`. |
| Sitio verificado en AdSense | ✅ `storiesbehindsongs.com` |
| Mensaje europeo publicado | ✅ **Publicado** desde antes de la migración; verificado el 2026-12-15 con sesión del EEE (`cmpId: 300`, aceptar y rechazar). |

**Punto cerrado (2026-12-15):** el mensaje europeo está **Publicado** en
AdSense desde antes de la migración al sitio actual. La prueba con sesión real
del EEE confirmó el mensaje, `cmpId: 300` y las opciones aceptar y rechazar; la
fecha de publicación es anterior a la ventana de fill de la SPEC 31 y no la
reinicia.

## Pasos en AdSense

1. Entrar a <https://adsense.google.com> con la cuenta `ca-pub-1429265610923949`.
2. Ir a **Privacidad y mensajes**.
3. En la tarjeta **Reglamentos europeos**, pulsar **Crear** (o **Gestionar >
   Crear mensaje** si ya existe uno).
4. **Sitios:** seleccionar `storiesbehindsongs.com`.
5. **Idiomas:**
   - Predeterminado: **Inglés** (el sitio está en inglés).
   - Adicionales: **Español** y, si se quiere cubrir el Reino Unido, **Inglés
     (Reino Unido)**. Editar el texto de cada idioma por separado.
6. **Opciones del usuario:**
   - **«No consentir»: Activado.** Es la opción conforme para el EEE y facilita
     que el usuario rechace con un clic.
   - **Cerrar (no consentir):** opcional. Recomendado dejarlo desactivado para
     que la decisión sea explícita.
7. **Optimizar mi mensaje de solicitud de consentimiento:** activado.
8. **Nombre del mensaje:** `SBS – EU consent – Web`.
9. **URL de la política de privacidad:**
   `https://storiesbehindsongs.com/notice-of-privacy/` (solo cuando ya tenga
   contenido real).
10. Revisar el texto y la vista previa en cada idioma.
11. Pulsar **Publicar**. El estado debe quedar en **Publicado**.

### Partners publicitarios

Por defecto se usa el conjunto habitual de proveedores de tecnología
publicitaria. Es lo recomendado para empezar. Si se personaliza la lista:

1. **Privacidad y mensajes > Reglamentos europeos > Configuración**.
2. **Revisar los partners publicitarios > Editar**.
3. Seleccionar hasta 700 partners.
4. **Confirmar** y luego **Guardar** (son dos pasos; sin «Guardar» no se
   aplica).

## Modo intermedio sin CMP: anuncios no personalizados

Si se quiere mostrar anuncios ya, sin esperar a publicar la CMP:

- **Automático (sin código):** AdSense sirve NPA a usuarios del EEE, Reino
  Unido y Suiza mientras no haya consentimiento. Es lo que hace el sitio legacy.
- **Forzado (con código):** definir `NEXT_PUBLIC_ADSENSE_NPA=true` y
  redesplegar. El layout marca `requestNonPersonalizedAds=1` antes de cargar el
  script, así que todo el tráfico recibe NPA. Reduce el RPM fuera del EEE.

NPA no elimina la obligación de consentimiento para cookies en el EEE según
Google. La CMP sigue siendo el objetivo; este modo solo desbloquea ingreso
mientras se publica.

## Verificación

### En AdSense

- **Privacidad y mensajes** muestra el mensaje como **Publicado**.
- En **Reglamentos europeos**, la auditoría de consentimiento no reporta
  infracciones.
- En **Anuncios**, los bloques siguen activos.

### En el sitio

1. Abrir el sitio en una ventana de incógnito con una IP del EEE (VPN).
2. Debe aparecer el mensaje antes de cargar anuncios personalizados.
3. En la consola del navegador:

   ```js
   __tcfapi("getTCData", 2, (data, success) => console.log(data, success));
   ```

   Debe devolver `cmpId: 300` y el estado de consentimiento.
4. Aceptar: los anuncios deben servirse personalizados.
5. Rechazar: deben servirse no personalizados o no mostrarse.
6. Comprobar la cabecera:

   ```bash
   curl -sI https://storiesbehindsongs.com/ | grep -i referrer-policy
   # Referrer-Policy: strict-origin-when-cross-origin
   ```

### Fuera del EEE

Un usuario de México o EE. UU. no debería ver el mensaje europeo. Si aparece,
revisar la segmentación geográfica del mensaje.

## Mantenimiento

- Si cambia la política de privacidad, actualizar la URL o el texto del mensaje.
- Si se añade un nuevo proveedor o una nueva finalidad, revisar los partners y
  volver a solicitar consentimiento si corresponde.
- Revisar la auditoría de consentimiento cada trimestre.
- No usar mensajes europeos en AMP: no son compatibles (el sitio no usa AMP).

## Notas

- La CMP no se configura por API ni con el publisher ID: es una acción manual en
  la cuenta de AdSense.
- El publisher ID solo activa el código de anuncios; no crea el mensaje de
  consentimiento.
- Si en el futuro se migra a una CMP de terceros, actualizar esta página y la
  sección de monetización.
