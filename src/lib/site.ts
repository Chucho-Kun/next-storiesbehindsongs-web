export const SITE_NAME = "Stories Behind Songs";

export type SocialLink = { label: string; href: string };

/** Única fuente de las redes: la usan el footer y el JSON-LD del sitio. */
export const SOCIAL_LINKS: SocialLink[] = [
  { label: "Facebook", href: "https://www.facebook.com/storiesinsongs" },
  { label: "Instagram", href: "https://www.instagram.com/storiesbehindsongs" },
  { label: "YouTube", href: "https://www.youtube.com/@StoriesBehindTheSongs" },
  { label: "X", href: "https://x.com/SBehindTheSongs" },
  { label: "Reddit", href: "https://www.reddit.com/r/TheOriginOfTheSongs/" },
  { label: "Quora", href: "https://storiesbehindthesongs.quora.com/" },
  { label: "TikTok", href: "https://www.tiktok.com/@whatashowmexico" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/stories-behind-songs-927a8b342/",
  },
  { label: "Pinterest", href: "https://mx.pinterest.com/StoriesBehindSongs/" },
];
