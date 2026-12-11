import { SITE_URL } from "@/lib/analytics";
import { AUTHOR_ID } from "@/lib/author";
import { SITE_NAME, SOCIAL_LINKS } from "@/lib/site";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Logo rasterizado para datos estructurados (Google no usa SVG como logo de marca). */
export const ORGANIZATION_LOGO = {
  "@type": "ImageObject",
  url: `${SITE_URL}/brand/logo-512.png`,
  width: 512,
  height: 512,
} as const;

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: ORGANIZATION_LOGO,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
    founder: { "@id": AUTHOR_ID },
  };
}
