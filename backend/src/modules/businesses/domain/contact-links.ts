import type { ChannelType } from '../../../shared/contract/constants.js';
import type { ContactChannelEntry } from '../../../shared/ports/business.repository.js';

// US-10: arma los enlaces de contacto de la ficha pública (D-67). Es una función pura: no lee la
// base ni la hora, así que se prueba sin nada armado.

export interface ContactLinksInput {
  // Todos los canales guardados, con su interruptor de visibilidad (RN-06).
  channels: ContactChannelEntry[];
  // La base los guarda juntos (D-22): los dos o ninguno. Hasta US-18 solo vienen del seed.
  latitude: number | null;
  longitude: number | null;
}

export interface ContactLinks {
  channels: { type: ChannelType; value: string; url: string }[];
  directionsUrl: string | null;
}

// Mensaje con el que se abre el chat de WhatsApp (ERS, "Servicios externos"): el visitante lo puede
// editar antes de mandarlo.
export const WHATSAPP_GREETING = 'Hola, vi tu negocio en AcáNomás y quiero hacerte una consulta.';

// wa.me quiere solo los dígitos, con el código de país y sin el +. Sacar todo lo que no sea un dígito
// sirve también para un número guardado sin el + (como el del seed).
export function whatsappUrl(value: string): string {
  const digits = value.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;
}

// El usuario se guarda sin @ (D-65). Se saca igual por si llegara con uno, y se codifica para que
// ningún valor guardado pueda cambiar la ruta del enlace.
export function instagramUrl(value: string): string {
  const username = value.replace(/^@/, '');
  return `https://www.instagram.com/${encodeURIComponent(username)}`;
}

// "Cómo llegar": el enlace universal de Google Maps con el negocio como destino. Abre la app en el
// celular y el sitio en la computadora. Sin las dos coordenadas no hay a dónde llevar: null.
export function directionsUrl(latitude: number | null, longitude: number | null): string | null {
  if (latitude === null || longitude === null) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

const CHANNEL_URL: Record<ChannelType, (value: string) => string> = {
  whatsapp: whatsappUrl,
  instagram: instagramUrl,
};

// RN-06: un canal oculto no sale de la API pública. Se filtra acá, en el único lugar que arma los
// enlaces, y no se manda el interruptor: lo que llega es visible por definición.
export function buildContactLinks({
  channels,
  latitude,
  longitude,
}: ContactLinksInput): ContactLinks {
  return {
    channels: channels
      .filter((channel) => channel.isPublic)
      .map(({ type, value }) => ({ type, value, url: CHANNEL_URL[type](value) })),
    directionsUrl: directionsUrl(latitude, longitude),
  };
}
