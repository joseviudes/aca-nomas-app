import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessDetailFixture } from '@/modules/businesses/api/businesses.fixtures';
import { businessDetailMetadata } from '@/modules/businesses/metadata/business-detail.metadata';
import { ApiError } from '@/shared/api/api-error';

const getBusiness = vi.fn();

vi.mock('@/modules/businesses/api/businesses.api', () => ({
  getBusiness: (...args: unknown[]) => getBusiness(...args),
}));

afterEach(() => {
  vi.clearAllMocks();
});

const baseBusiness = businessDetailFixture('panaderia-la-espiga')!;

describe('businessDetailMetadata', () => {
  it('includes openGraph.images when photoUrl is set', async () => {
    const photoUrl = 'https://cdn.example.com/businesses/panaderia-la-espiga.jpg';
    getBusiness.mockResolvedValue({ ...baseBusiness, photoUrl });

    const metadata = await businessDetailMetadata(baseBusiness.slug);

    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      images: [{ url: photoUrl, alt: baseBusiness.name }],
    });
  });

  it('omits openGraph.images when photoUrl is null', async () => {
    getBusiness.mockResolvedValue({ ...baseBusiness, photoUrl: null });

    const metadata = await businessDetailMetadata(baseBusiness.slug);

    expect(metadata.openGraph).toBeDefined();
    expect(metadata.openGraph).not.toHaveProperty('images');
  });

  it('returns the not-found title when the business does not exist', async () => {
    getBusiness.mockRejectedValue(new ApiError(404, 'BUSINESS_NOT_FOUND', 'No existe'));

    const metadata = await businessDetailMetadata('no-existe');

    expect(metadata).toEqual({ title: 'Negocio no encontrado | AcáNomás' });
  });
});
