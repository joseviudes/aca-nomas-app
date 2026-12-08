import { describe, expect, it, vi } from 'vitest';
import { SupabaseStorageService } from '../../../src/infrastructure/storage/supabase-storage.service.js';

// Valores de prueba: no son una clave real.
const OPTIONS = {
  url: 'https://proyecto.supabase.co/',
  serviceRoleKey: 'clave-de-servicio-de-prueba',
  bucket: 'business-photos',
};

function serviceWith(response: Response) {
  const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(response);
  return { fetchFn, storage: new SupabaseStorageService({ ...OPTIONS, fetchFn }) };
}

describe('SupabaseStorageService', () => {
  it('sube el archivo a la API de Storage con la clave de servicio', async () => {
    const { fetchFn, storage } = serviceWith(new Response('{}', { status: 200 }));
    const body = Buffer.from('imagen');

    await storage.upload({ key: 'businesses/panaderia/a.jpg', body, contentType: 'image/jpeg' });

    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe(
      'https://proyecto.supabase.co/storage/v1/object/business-photos/businesses/panaderia/a.jpg',
    );
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({
      Authorization: `Bearer ${OPTIONS.serviceRoleKey}`,
      apikey: OPTIONS.serviceRoleKey,
      'Content-Type': 'image/jpeg',
    });
    expect(Buffer.from(init?.body as Uint8Array)).toEqual(body);
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('si Supabase rechaza la subida, falla con el motivo para el log', async () => {
    const { storage } = serviceWith(new Response('Bucket not found', { status: 404 }));

    await expect(
      storage.upload({ key: 'a.jpg', body: Buffer.from('x'), contentType: 'image/jpeg' }),
    ).rejects.toThrow(/subir a\.jpg: 404 Bucket not found/);
  });

  it('borra el archivo con DELETE', async () => {
    const { fetchFn, storage } = serviceWith(new Response('{}', { status: 200 }));

    await storage.delete('businesses/panaderia/a.jpg');

    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe(
      'https://proyecto.supabase.co/storage/v1/object/business-photos/businesses/panaderia/a.jpg',
    );
    expect(init?.method).toBe('DELETE');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('borrar un archivo que no existe no es un error', async () => {
    const { storage } = serviceWith(new Response('not found', { status: 404 }));

    await expect(storage.delete('a.jpg')).resolves.toBeUndefined();
  });

  it('cualquier otro error al borrar se propaga', async () => {
    const { storage } = serviceWith(new Response('boom', { status: 500 }));

    await expect(storage.delete('a.jpg')).rejects.toThrow(/borrar a\.jpg: 500/);
  });

  it('arma la URL pública del bucket sin consultar la red', () => {
    const { fetchFn, storage } = serviceWith(new Response('{}'));

    expect(storage.getUrl('businesses/panaderia/a b.jpg')).toBe(
      'https://proyecto.supabase.co/storage/v1/object/public/business-photos/businesses/panaderia/a%20b.jpg',
    );
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
