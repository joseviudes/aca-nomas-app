export type BusinessContactLinks = {
  whatsappUrl: string | null;
  instagramUrl: string | null;
  mapsUrl: string | null;
};

// Acepta solo enlaces externos con HTTPS para evitar esquemas inseguros (javascript:, data:, http:).
export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveContactLinks(
  links?: Partial<BusinessContactLinks> | null,
): BusinessContactLinks {
  return {
    whatsappUrl: safeExternalUrl(links?.whatsappUrl),
    instagramUrl: safeExternalUrl(links?.instagramUrl),
    mapsUrl: safeExternalUrl(links?.mapsUrl),
  };
}

export function hasDirectContact(links: BusinessContactLinks): boolean {
  return Boolean(links.whatsappUrl || links.instagramUrl || links.mapsUrl);
}
