import { describe, expect, it } from 'vitest';
import { toAuthorLabel } from '../../../src/modules/reviews/domain/author-label.js';

describe('toAuthorLabel', () => {
  it('anonymizes standard emails keeping the first two characters and domain', () => {
    expect(toAuthorLabel('customer1@example.com')).toBe('cu***@example.com');
    expect(toAuthorLabel('juan.perez@gmail.com')).toBe('ju***@gmail.com');
  });

  it('anonymizes short local parts keeping at most one character', () => {
    expect(toAuthorLabel('a@example.com')).toBe('a***@example.com');
    expect(toAuthorLabel('ab@example.com')).toBe('a***@example.com');
  });

  it('handles malformed strings without @ safely', () => {
    expect(toAuthorLabel('invalid-email')).toBe('***');
    expect(toAuthorLabel('@example.com')).toBe('***');
  });
});
