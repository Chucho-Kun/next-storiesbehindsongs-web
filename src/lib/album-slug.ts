/**
 * Slug estable para la URL pública de un álbum.
 *
 * minúsculas → sin apóstrofes → acentos a ASCII → cualquier secuencia que no
 * sea `[a-z0-9]` a `-` → recorte de extremos → 80 caracteres máximo.
 */
export function albumSlugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

  return slug || "album";
}
