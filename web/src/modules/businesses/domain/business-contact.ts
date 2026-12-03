import type { ContactChannel } from '../schemas/business-detail.schema';

export type BusinessContactLinks = {
  whatsappUrl: string | null;
  instagramUrl: string | null;
  directionsUrl: string | null;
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

// Toma los enlaces ya armados por la API (D-67) y los deja listos para el bloque de contacto.
export function resolveContactLinks(
  channels: readonly ContactChannel[],
  directionsUrl: string | null,
): BusinessContactLinks {
  const whatsapp = channels.find((channel) => channel.type === 'whatsapp');
  const instagram = channels.find((channel) => channel.type === 'instagram');

  return {
    whatsappUrl: safeExternalUrl(whatsapp?.url),
    instagramUrl: safeExternalUrl(instagram?.url),
    directionsUrl: safeExternalUrl(directionsUrl),
  };
}
