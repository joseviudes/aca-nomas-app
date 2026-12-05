import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalStorageService } from '../../../src/infrastructure/storage/local-storage.service.js';

describe('LocalStorageService', () => {
  let directory: string;
  let storage: LocalStorageService;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'aca-nomas-storage-'));
    storage = new LocalStorageService({ directory, publicUrl: 'http://localhost:3000/uploads/' });
  });

  afterEach(() => rm(directory, { recursive: true, force: true }));

  it('guarda el archivo en la carpeta, creando las subcarpetas de la clave', async () => {
    const body = Buffer.from('contenido');

    await storage.upload({ key: 'businesses/panaderia/a.jpg', body, contentType: 'image/jpeg' });

    expect(await readFile(join(directory, 'businesses', 'panaderia', 'a.jpg'))).toEqual(body);
  });

  it('reemplaza el archivo si la clave ya existía', async () => {
    const key = 'businesses/panaderia/a.jpg';
    await storage.upload({ key, body: Buffer.from('uno'), contentType: 'image/jpeg' });
    await storage.upload({ key, body: Buffer.from('dos'), contentType: 'image/jpeg' });

    expect((await readFile(join(directory, key))).toString()).toBe('dos');
  });

  it('borra el archivo, y borrar uno que no existe no es un error', async () => {
    const key = 'businesses/panaderia/a.jpg';
    await storage.upload({ key, body: Buffer.from('x'), contentType: 'image/jpeg' });

    await storage.delete(key);
    await expect(storage.delete(key)).resolves.toBeUndefined();

    expect(existsSync(join(directory, key))).toBe(false);
  });

  it('arma la URL pública con la dirección configurada, sin barras de más', () => {
    expect(storage.getUrl('businesses/panaderia/a.jpg')).toBe(
      'http://localhost:3000/uploads/businesses/panaderia/a.jpg',
    );
  });

  it('codifica en la URL los caracteres especiales de la clave', () => {
    expect(storage.getUrl('businesses/a b/c#d.jpg')).toBe(
      'http://localhost:3000/uploads/businesses/a%20b/c%23d.jpg',
    );
  });

  it.each(['../fuera.jpg', 'businesses/../../fuera.jpg', '/etc/passwd'])(
    'no deja salir de la carpeta con la clave %s',
    async (key) => {
      await expect(
        storage.upload({ key, body: Buffer.from('x'), contentType: 'image/jpeg' }),
      ).rejects.toThrow(/inválida/);
      await expect(storage.delete(key)).rejects.toThrow(/inválida/);
    },
  );
});
