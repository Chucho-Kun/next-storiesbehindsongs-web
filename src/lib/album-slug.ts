/**
 * Slug estable para la URL pública de un álbum.
 *
 * minúsculas → sin apóstrofes → acentos a ASCII → cualquier secuencia que no
 * sea `[a-z0-9]` a `-` → recorte de extremos → 80 caracteres máximo.
 */
const ASCII_FALLBACKS: Record<string, string> = {
  ð: "d",
  þ: "th",
  ß: "ss",
  æ: "ae",
  ø: "o",
  ł: "l",
  đ: "d",
  œ: "oe",
};

export function albumSlugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    // Letras que no se descomponen en NFD y sí deben ser ASCII.
    .replace(/[ðþßæøłđœ]/g, (letter) => ASCII_FALLBACKS[letter] ?? letter)
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

  return slug || "album";
}
