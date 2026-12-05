import { describe, expect, it } from 'vitest';
import {
  buildContactLinks,
  directionsUrl,
  instagramUrl,
  whatsappUrl,
  WHATSAPP_GREETING,
} from '../../../src/modules/businesses/domain/contact-links.js';

const whatsapp = { type: 'whatsapp', value: '+5493794123456', isPublic: true } as const;
const instagram = { type: 'instagram', value: 'laespiga.ctes', isPublic: true } as const;

describe('whatsappUrl', () => {
  it('arma el enlace de wa.me con el número sin el + y el mensaje inicial', () => {
    expect(whatsappUrl('+5493794123456')).toBe(
      `https://wa.me/5493794123456?text=${encodeURIComponent(WHATSAPP_GREETING)}`,
    );
  });

  it('codifica el mensaje para que viaje entero en la URL', () => {
    const url = new URL(whatsappUrl('+5493794123456'));

    expect(url.searchParams.get('text')).toBe(WHATSAPP_GREETING);
  });

  it('da el mismo enlace con el número guardado sin el +', () => {
    expect(whatsappUrl('5493794123456')).toBe(whatsappUrl('+5493794123456'));
  });
});

describe('instagramUrl', () => {
  it('arma el enlace al perfil con el usuario', () => {
    expect(instagramUrl('laespiga.ctes')).toBe('https://www.instagram.com/laespiga.ctes');
  });

  it('saca el @ si el usuario se guardó con uno', () => {
    expect(instagramUrl('@laespiga.ctes')).toBe('https://www.instagram.com/laespiga.ctes');
  });

  it('codifica el usuario: nada guardado puede cambiar la ruta del enlace', () => {
    expect(instagramUrl('a/../b?x=1')).toBe('https://www.instagram.com/a%2F..%2Fb%3Fx%3D1');
  });
});

describe('directionsUrl', () => {
  it('abre Google Maps con las coordenadas del negocio como destino', () => {
    expect(directionsUrl(-28.7506, -58.6537)).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
    );
  });

  it('respeta las coordenadas en cero, que son un punto válido del mapa', () => {
    expect(directionsUrl(0, 0)).toBe('https://www.google.com/maps/dir/?api=1&destination=0,0');
  });

  it('es null si el negocio no tiene ubicación', () => {
    expect(directionsUrl(null, null)).toBeNull();
  });

  it('es null si falta una de las dos coordenadas', () => {
    expect(directionsUrl(-28.7506, null)).toBeNull();
    expect(directionsUrl(null, -58.6537)).toBeNull();
  });
});

describe('buildContactLinks', () => {
  it('arma el enlace de cada canal visible, sin el interruptor', () => {
    const links = buildContactLinks({
      channels: [whatsapp, instagram],
      latitude: -28.7506,
      longitude: -58.6537,
    });

    expect(links.channels).toEqual([
      { type: 'whatsapp', value: '+5493794123456', url: whatsappUrl('+5493794123456') },
      { type: 'instagram', value: 'laespiga.ctes', url: 'https://www.instagram.com/laespiga.ctes' },
    ]);
    expect(links.directionsUrl).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
    );
  });

  it('deja afuera un canal oculto (RN-06): ni su valor ni su enlace salen', () => {
    const links = buildContactLinks({
      channels: [{ ...whatsapp, isPublic: false }, instagram],
      latitude: null,
      longitude: null,
    });

    expect(links.channels).toEqual([
      { type: 'instagram', value: 'laespiga.ctes', url: 'https://www.instagram.com/laespiga.ctes' },
    ]);
    expect(JSON.stringify(links)).not.toContain('5493794123456');
  });

  it('no trae canales si todos están ocultos o no hay ninguno', () => {
    const hidden = [
      { ...whatsapp, isPublic: false },
      { ...instagram, isPublic: false },
    ];

    expect(
      buildContactLinks({ channels: hidden, latitude: null, longitude: null }).channels,
    ).toEqual([]);
    expect(buildContactLinks({ channels: [], latitude: null, longitude: null }).channels).toEqual(
      [],
    );
  });

  it('"Cómo llegar" no depende de los canales: sale aunque todos estén ocultos', () => {
    const links = buildContactLinks({
      channels: [{ ...whatsapp, isPublic: false }],
      latitude: -28.7506,
      longitude: -58.6537,
    });

    expect(links.channels).toEqual([]);
    expect(links.directionsUrl).not.toBeNull();
  });

  it('"Cómo llegar" es null sin ubicación, aunque haya canales', () => {
    const links = buildContactLinks({ channels: [whatsapp], latitude: null, longitude: null });

    expect(links.directionsUrl).toBeNull();
    expect(links.channels).toHaveLength(1);
  });
});
