import { describe, expect, it } from 'vitest';
import { createOpenApiDocument } from '../../src/openapi.js';

describe('createOpenApiDocument', () => {
  it('generates the OpenAPI 3.1 document without database or server', () => {
    const document = createOpenApiDocument();

    expect(document.openapi).toBe('3.1.0');
    expect(document.servers).toEqual([{ url: '/api' }]);

    expect(document.paths?.['/health']?.get).toBeDefined();
    expect(document.paths?.['/auth/register']?.post).toBeDefined();
    expect(document.paths?.['/businesses']?.get).toBeDefined();
    expect(document.paths?.['/businesses/{slug}']?.get).toBeDefined();
    expect(document.paths?.['/businesses/{slug}']?.delete).toBeDefined();
    expect(document.paths?.['/categories']?.get).toBeDefined();
    expect(document.paths?.['/admin/businesses']?.get).toBeDefined();
    expect(document.paths?.['/admin/businesses/{slug}/approve']?.post).toBeDefined();
    expect(document.paths?.['/admin/businesses/{slug}/reject']?.post).toBeDefined();

    const schemas = document.components?.schemas ?? {};
    expect(schemas.RegisterBody).toBeDefined();
    expect(schemas.RegisterResponse).toBeDefined();
    expect(schemas.BusinessListResponse).toBeDefined();
    expect(schemas.BusinessDetail).toBeDefined();
    expect(schemas.CategoryListResponse).toBeDefined();
    expect(schemas.AdminBusinessListResponse).toBeDefined();
    expect(schemas.AdminBusinessActionResponse).toBeDefined();
    expect(schemas.RejectBusinessBody).toBeDefined();
    expect(schemas.ErrorResponse).toBeDefined();
  });
});
