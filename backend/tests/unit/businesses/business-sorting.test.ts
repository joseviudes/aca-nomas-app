import { describe, expect, it } from 'vitest';
import {
  byName,
  openFirstThenDistance,
  type SortableBusiness,
} from '../../../src/modules/businesses/domain/business-sorting.js';

function business(
  slug: string,
  overrides: Partial<Omit<SortableBusiness, 'slug'>> & { state?: string } = {},
): SortableBusiness {
  const { state = 'open', ...rest } = overrides;
  return { slug, name: slug, status: { state }, distanceMeters: null, ...rest };
}

const slugsSortedWith = (strategy: typeof byName, businesses: SortableBusiness[]): string[] =>
  [...businesses].sort(strategy).map(({ slug }) => slug);

describe('byName', () => {
  it('ordena de la A a la Z', () => {
    expect(slugsSortedWith(byName, [business('c'), business('a'), business('b')])).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('no distingue mayúsculas ni tildes: Álamo va con la A', () => {
    const businesses = [
      business('cafe', { name: 'Café' }),
      business('alamo', { name: 'Álamo' }),
      business('bar', { name: 'bar' }),
    ];

    expect(slugsSortedWith(byName, businesses)).toEqual(['alamo', 'bar', 'cafe']);
  });

  it('con el mismo nombre, desempata por slug para que el orden sea siempre el mismo', () => {
    const businesses = [
      business('panaderia-2', { name: 'Panadería' }),
      business('panaderia-1', { name: 'Panadería' }),
    ];

    expect(slugsSortedWith(byName, businesses)).toEqual(['panaderia-1', 'panaderia-2']);
  });
});

describe('openFirstThenDistance', () => {
  it('pone primero los abiertos, aunque los cerrados estén más cerca', () => {
    const businesses = [
      business('cerrado-cerca', { state: 'closed', distanceMeters: 10 }),
      business('abierto-lejos', { distanceMeters: 5000 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'abierto-lejos',
      'cerrado-cerca',
    ]);
  });

  it.each(['closed', 'closed_today', 'paused'])(
    'un negocio %s va después de los abiertos',
    (state) => {
      const businesses = [business('no-abierto', { state }), business('abierto')];

      expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['abierto', 'no-abierto']);
    },
  );

  it('dentro de cada grupo, del más cercano al más lejano', () => {
    const businesses = [
      business('abierto-100', { distanceMeters: 100 }),
      business('cerrado-30', { state: 'closed', distanceMeters: 30 }),
      business('abierto-20', { distanceMeters: 20 }),
      business('cerrado-10', { state: 'paused', distanceMeters: 10 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'abierto-20',
      'abierto-100',
      'cerrado-10',
      'cerrado-30',
    ]);
  });

  it('sin distancia, los abiertos van primero y el resto por nombre', () => {
    const businesses = [
      business('b-cerrado', { state: 'closed' }),
      business('c-abierto'),
      business('a-cerrado', { state: 'paused' }),
      business('a-abierto'),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'a-abierto',
      'c-abierto',
      'a-cerrado',
      'b-cerrado',
    ]);
  });

  it('con distancia, los que no la tienen van después de los que sí, en su grupo', () => {
    const businesses = [
      business('a-sin-distancia'),
      business('z-con-distancia', { distanceMeters: 900 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'z-con-distancia',
      'a-sin-distancia',
    ]);
  });

  it('con la misma distancia, desempata por nombre', () => {
    const businesses = [
      business('b', { distanceMeters: 200 }),
      business('a', { distanceMeters: 200 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['a', 'b']);
  });

  it('da el mismo orden sin importar cómo lleguen los negocios', () => {
    const businesses = [
      business('a', { distanceMeters: 300 }),
      business('b', { state: 'closed', distanceMeters: 100 }),
      business('c', { distanceMeters: 100 }),
      business('d'),
      business('e', { state: 'paused' }),
    ];

    const forward = slugsSortedWith(openFirstThenDistance, businesses);
    const backward = slugsSortedWith(openFirstThenDistance, [...businesses].reverse());

    expect(backward).toEqual(forward);
    expect(forward).toEqual(['c', 'a', 'd', 'b', 'e']);
  });
});
