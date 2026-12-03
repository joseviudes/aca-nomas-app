import { describe, expect, it } from 'vitest';
import {
  hasDirectContact,
  resolveContactLinks,
  safeExternalUrl,
} from '@/modules/businesses/domain/business-contact';

describe('business-contact', () => {
  it('accepts valid https URLs and trims surrounding whitespace', () => {
    expect(safeExternalUrl('https://wa.me/5493794000000')).toBe('https://wa.me/5493794000000');
    expect(safeExternalUrl('  https://instagram.com/panaderialaespiga  ')).toBe(
      'https://instagram.com/panaderialaespiga',
    );
    expect(safeExternalUrl('https://maps.google.com/?q=-28.73,-58.65')).toBe(
      'https://maps.google.com/?q=-28.73,-58.65',
    );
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

  it('resolves partial or missing contact links safely', () => {
    expect(resolveContactLinks()).toEqual({
      whatsappUrl: null,
      instagramUrl: null,
      mapsUrl: null,
    });

    expect(
      resolveContactLinks({
        whatsappUrl: 'https://wa.me/5493794000000',
        instagramUrl: 'http://instagram.com/inseguro',
        mapsUrl: 'https://maps.google.com/?q=-28.73,-58.65',
      }),
    ).toEqual({
      whatsappUrl: 'https://wa.me/5493794000000',
      instagramUrl: null,
      mapsUrl: 'https://maps.google.com/?q=-28.73,-58.65',
    });
  });

  it('reports whether at least one direct contact channel is available', () => {
    expect(hasDirectContact({ whatsappUrl: null, instagramUrl: null, mapsUrl: null })).toBe(false);
    expect(
      hasDirectContact({
        whatsappUrl: 'https://wa.me/5493794000000',
        instagramUrl: null,
        mapsUrl: null,
      }),
    ).toBe(true);
    expect(
      hasDirectContact({
        whatsappUrl: null,
        instagramUrl: 'https://instagram.com/local',
        mapsUrl: null,
      }),
    ).toBe(true);
    expect(
      hasDirectContact({
        whatsappUrl: null,
        instagramUrl: null,
        mapsUrl: 'https://maps.google.com/?q=-28.73,-58.65',
      }),
    ).toBe(true);
  });
});
