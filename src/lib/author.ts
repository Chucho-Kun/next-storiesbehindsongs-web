import { SITE_URL } from "@/lib/analytics";

export type Author = {
  name: string;
  slug: string;
  role: string;
  bio: string;
  /** Vacío en esta ronda: el avatar se dibuja con iniciales. */
  photo?: string;
  /** Vacío en esta ronda: no se publican credenciales. */
  credentials?: string[];
  sameAs: string[];
  knowsAbout: string[];
};

export const AUTHOR: Author = {
  name: "Jesus Peralta",
  slug: "jesus-peralta",
  role: "Founder & Editor",
  bio: "Researcher and YouTube creator of content about the stories behind songs. He founded Stories Behind Songs to document who wrote, recorded and inspired the rock and pop songs people keep searching for.",
  sameAs: [],
  // Los 9 perfiles del footer son de marca, no personales: viven solo en
  // Organization.sameAs hasta que existan perfiles reales de la persona.
  knowsAbout: [
    "Songwriting history",
    "Music history",
    "Rock music",
    "YouTube music documentaries",
  ],
};

export const AUTHOR_PATH = `/author/${AUTHOR.slug}/`;
export const AUTHOR_ID = `${SITE_URL}${AUTHOR_PATH}#person`;

/** "Jesus Peralta" → "JP"; un solo nombre devuelve su inicial. */
export function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";

  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";

  return `${first}${last}`.toUpperCase();
}

/** Person sin `image`: la foto no se publica en esta ronda. */
export function buildPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": AUTHOR_ID,
    name: AUTHOR.name,
    url: `${SITE_URL}${AUTHOR_PATH}`,
    jobTitle: AUTHOR.role,
    description: AUTHOR.bio,
    sameAs: AUTHOR.sameAs,
    knowsAbout: AUTHOR.knowsAbout,
  };
}

export function buildProfilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}${AUTHOR_PATH}`,
    mainEntity: { "@id": AUTHOR_ID },
  };
}
