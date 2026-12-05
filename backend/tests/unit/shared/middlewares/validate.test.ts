import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ValidationError } from '../../../../src/shared/errors/http-errors.js';
import { findControlCharIssues, validate } from '../../../../src/shared/middlewares/validate.js';

function run(middleware: ReturnType<typeof validate>, req: Partial<Request>) {
  const next = vi.fn();
  middleware(req as Request, {} as Response, next);
  return next;
}

describe('findControlCharIssues', () => {
  it('detects control characters in strings, nested objects and arrays', () => {
    const issues = findControlCharIssues(
      {
        title: 'ok',
        nested: { note: 'hola\u0000mundo' },
        tags: ['valido', 'con\tsalto'],
      },
      'body',
    );

    expect(issues).toEqual([
      { path: 'body.nested.note', message: 'No puede contener caracteres de control' },
      { path: 'body.tags.1', message: 'No puede contener caracteres de control' },
    ]);
  });

  it('allows valid Unicode characters and regular spaces', () => {
    const issues = findControlCharIssues(
      { name: 'Café Ñandú', tags: ['Panadería artesanal', '100% casero'] },
      'body',
    );

    expect(issues).toEqual([]);
  });
});

describe('validate', () => {
  const schemas = {
    body: z.object({ name: z.string().trim().min(1) }),
    params: z.object({ slug: z.string() }),
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      q: z.string().trim().optional(),
    }),
  };

  it('replaces body, params and query with the parsed values', () => {
    const req: Partial<Request> = {
      body: { name: 'Café Ñandú' },
      params: { slug: 'cafe-nandu' },
      query: { q: 'pan casero' },
    };

    const next = run(validate(schemas), req);

    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ name: 'Café Ñandú' });
    expect(req.params).toEqual({ slug: 'cafe-nandu' });
    expect(req.query).toEqual({ page: 1, q: 'pan casero' });
  });

  it('collects the issues of every location in a ValidationError', () => {
    const next = run(validate(schemas), {
      body: { name: '' },
      params: { slug: 'ok' },
      query: { page: '0' },
    });

    const error = next.mock.calls[0]?.[0] as ValidationError;
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.statusCode).toBe(400);
    expect(error.details).toEqual([
      expect.objectContaining({ path: 'body.name' }),
      expect.objectContaining({ path: 'query.page' }),
    ]);
  });

  it.each([
    ['null byte', '\u0000'],
    ['newline', '\n'],
    ['tab', '\t'],
    ['delete char', '\u007f'],
  ])('rejects %s in query, params and body before trim()', (_label, char) => {
    const next = run(validate(schemas), {
      body: { name: `${char}Kiosco` },
      params: { slug: `kiosco${char}` },
      query: { q: `pan${char}` },
    });

    const error = next.mock.calls[0]?.[0] as ValidationError;
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.statusCode).toBe(400);
    expect(error.details).toEqual([
      { path: 'body.name', message: 'No puede contener caracteres de control' },
      { path: 'params.slug', message: 'No puede contener caracteres de control' },
      { path: 'query.q', message: 'No puede contener caracteres de control' },
    ]);
  });

  it('does not duplicate issues when a field with control chars also fails the Zod schema', () => {
    const next = run(validate(schemas), {
      body: { name: '\t' },
      params: { slug: 'ok' },
      query: {},
    });

    const error = next.mock.calls[0]?.[0] as ValidationError;
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.details).toEqual([
      { path: 'body.name', message: 'No puede contener caracteres de control' },
    ]);
  });
});
