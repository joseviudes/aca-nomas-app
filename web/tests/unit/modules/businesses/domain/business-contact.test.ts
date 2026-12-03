import { describe, expect, it } from 'vitest';
import { resolveContactLinks, safeExternalUrl } from '@/modules/businesses/domain/business-contact';

describe('business-contact', () => {
  it('accepts valid https URLs and trims surrounding whitespace', () => {
    expect(safeExternalUrl('https://wa.me/5493794000000')).toBe('https://wa.me/5493794000000');
    expect(safeExternalUrl('  https://www.instagram.com/panaderialaespiga  ')).toBe(
      'https://www.instagram.com/panaderialaespiga',
    );
    expect(
      safeExternalUrl('https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537'),
    ).toBe('https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537');
  });

  it('rejects non-https protocols, empty values, and malformed URLs', () => {
    expect(safeExternalUrl(null)).toBeNull();
    expect(safeExternalUrl(undefined)).toBeNull();
    expect(safeExternalUrl('')).toBeNull();
    expect(safeExternalUrl('   ')).toBeNull();
    expect(safeExternalUrl('http://wa.me/5493794000000')).toBeNull();
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeExternalUrl('not-a-valid-url')).toBeNull();
  });

  it('resolves empty channels and null directionsUrl to nulls', () => {
    expect(resolveContactLinks([], null)).toEqual({
      whatsappUrl: null,
      instagramUrl: null,
      directionsUrl: null,
    });
  });

  it('uses the API-provided channel URLs and directionsUrl directly when HTTPS', () => {
    const whatsappUrl =
      'https://wa.me/5493794123456?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta.';
    const instagramUrl = 'https://www.instagram.com/laespiga.ctes';
    const directionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537';

    expect(
      resolveContactLinks(
        [
          { type: 'whatsapp', value: '+5493794123456', url: whatsappUrl },
          { type: 'instagram', value: 'laespiga.ctes', url: instagramUrl },
        ],
        directionsUrl,
      ),
    ).toEqual({
      whatsappUrl,
      instagramUrl,
      directionsUrl,
    });
  });

  it('drops channels or directionsUrl with unsafe protocols', () => {
    expect(
      resolveContactLinks(
        [
          { type: 'whatsapp', value: '+5493794123456', url: 'javascript:alert(1)' },
          { type: 'instagram', value: 'laespiga.ctes', url: 'http://www.instagram.com/inseguro' },
        ],
        'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      ),
    ).toEqual({
      whatsappUrl: null,
      instagramUrl: null,
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
    });
  });
});
