import { SITE_URL } from "@/lib/analytics";
import { AUTHOR_ID } from "@/lib/author";
import { SITE_NAME, SOCIAL_LINKS } from "@/lib/site";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/brand/logo.svg`,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
    founder: { "@id": AUTHOR_ID },
  };
}
