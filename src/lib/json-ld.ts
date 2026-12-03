/** Serializa JSON-LD para un `<script>` inline; `<` se escapa para que el texto de la base no cierre la etiqueta. */
export function jsonLdString(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
