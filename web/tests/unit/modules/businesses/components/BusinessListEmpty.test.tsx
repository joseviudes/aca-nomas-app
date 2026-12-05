// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessListEmpty } from '@/modules/businesses/components/BusinessListEmpty';

afterEach(() => {
  cleanup();
});

describe('BusinessListEmpty', () => {
  it('shows the openNow empty state without other filters', () => {
    render(<BusinessListEmpty total={0} openNow />);

    expect(screen.getByText('Nada abierto por ahora.')).toBeTruthy();
    expect(screen.getByText('Podés probar más tarde o ver todos los negocios.')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).getAttribute('href'),
    ).toBe('/');
  });

  it('shows locality-specific empty state and offers viewing all localities', () => {
    render(<BusinessListEmpty total={0} locality="goya" localityName="Goya" />);

    expect(screen.getByText('Todavía no hay negocios cargados en Goya.')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Ver todas las localidades' }).getAttribute('href'),
    ).toBe('/');
  });

  it('preserves locality in links that clear other filters', () => {
    render(<BusinessListEmpty total={0} locality="goya" openNow search="cafe" />);

    expect(
      screen.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).getAttribute('href'),
    ).toBe('/?locality=goya&q=cafe');
    expect(screen.getByRole('link', { name: 'Borrar la búsqueda' }).getAttribute('href')).toBe(
      '/?locality=goya&abierto=si',
    );
  });

  it('shows the openNow empty state combined with category', () => {
    render(<BusinessListEmpty total={0} openNow category="panaderia" />);

    expect(screen.getByText('No hay negocios de este rubro abiertos ahora.')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).getAttribute('href'),
    ).toBe('/?rubro=panaderia');
    expect(
      screen.getByRole('link', { name: 'Ver abiertos en todos los rubros' }).getAttribute('href'),
    ).toBe('/?abierto=si');
  });

  it('shows the openNow empty state combined with search', () => {
    render(<BusinessListEmpty total={0} openNow search="cafe" />);

    expect(screen.getByText('No encontramos negocios abiertos ahora para «cafe».')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).getAttribute('href'),
    ).toBe('/?q=cafe');
    expect(screen.getByRole('link', { name: 'Borrar la búsqueda' }).getAttribute('href')).toBe(
      '/?abierto=si',
    );
  });

  it('shows the openNow empty state combined with search and category', () => {
    render(<BusinessListEmpty total={0} openNow search="cafe" category="cafeteria" />);

    expect(screen.getByText('No encontramos «cafe» abierto ahora en este rubro.')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).getAttribute('href'),
    ).toBe('/?q=cafe&rubro=cafeteria');
    expect(
      screen.getByRole('link', { name: 'Buscar en todos los rubros' }).getAttribute('href'),
    ).toBe('/?q=cafe&abierto=si');
  });

  it('preserves openNow when the requested page is out of range', () => {
    render(<BusinessListEmpty total={12} openNow category="cafeteria" search="cafe" />);

    expect(screen.getByText('Esta página no tiene negocios.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ir a la primera página' }).getAttribute('href')).toBe(
      '/?q=cafe&rubro=cafeteria&abierto=si',
    );
  });
});
