import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

// Prueba de ejemplo: confirma que Vitest resuelve los imports ESM de src/.
describe('createApp', () => {
  it('returns an Express app ready to listen', () => {
    const app = createApp();

    expect(typeof app.listen).toBe('function');
  });

  it('sets Express trust proxy when trustProxy is greater than 0', () => {
    expect(createApp({ trustProxy: 1 }).get('trust proxy')).toBe(1);
    expect(createApp({ trustProxy: 2 }).get('trust proxy')).toBe(2);
    expect(createApp({ trustProxy: 0 }).get('trust proxy')).toBe(false);
  });
});
