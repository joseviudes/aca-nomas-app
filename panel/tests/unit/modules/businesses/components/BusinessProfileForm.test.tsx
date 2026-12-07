// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LeafletMapProps } from '../../../../../src/shared/ui/LeafletMap';
import { BusinessLivePreview } from '../../../../../src/modules/businesses/components/BusinessLivePreview';
import { BusinessProfileForm } from '../../../../../src/modules/businesses/components/BusinessProfileForm';
import { EMPTY_BUSINESS_FORM } from '../../../../../src/modules/businesses/domain/business-profile-mapper';
import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

vi.mock('../../../../../src/shared/ui/LeafletMap', () => ({
  LeafletMap: (props: LeafletMapProps) => (
    <div
      data-testid="leaflet-map-mock"
      role="region"
      aria-label={props.ariaLabel}
      onClick={() => props.onMapClick?.({ lat: -28.7506123, lng: -58.6537456 })}
    />
  ),
}));

const CATEGORIES_FIXTURE: Category[] = [
  { slug: 'almacen', name: 'Almacén' },
  { slug: 'cafeteria', name: 'Cafetería' },
  { slug: 'ferreteria', name: 'Ferretería' },
  { slug: 'kiosco', name: 'Kiosco' },
  { slug: 'panaderia', name: 'Panadería' },
  { slug: 'verduleria', name: 'Verdulería' },
];

const LOCALITIES_FIXTURE: LocalityOption[] = [
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    lat: -28.7514,
    lng: -58.6531,
  },
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    lat: -28.5082,
    lng: -59.0445,
  },
];

afterEach(() => {
  cleanup();
});

const initialValues: BusinessProfileFormValues = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  localitySlug: 'mantilla',
  description: 'Pan casero y facturas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: true,
  paymentMethods: ['cash'],
  offersDelivery: false,
  lat: null,
  lng: null,
};

describe('BusinessProfileForm', () => {
  it('renders initial values, live description counter, contact visibility, payment options, and delivery toggle', () => {
    render(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        localities={LOCALITIES_FIXTURE}
        isCreating={false}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={vi.fn()}
      />,
    );

    expect((screen.getByLabelText('Nombre') as HTMLInputElement).value).toBe('Panadería La Espiga');
    expect((screen.getByLabelText('Rubro') as HTMLSelectElement).value).toBe('panaderia');
    expect((screen.getByLabelText('Localidad') as HTMLSelectElement).value).toBe('mantilla');
    expect(screen.getByText('22 / 80')).toBeTruthy();
    expect((screen.getByLabelText('Efectivo') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Mercado Pago') as HTMLInputElement).checked).toBe(false);
    expect((screen.getByLabelText('Hago entregas a domicilio') as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it('validates required and malformed fields without calling onSubmit', () => {
    const onSubmit = vi.fn();
    render(
      <BusinessProfileForm
        initialValues={EMPTY_BUSINESS_FORM}
        categories={CATEGORIES_FIXTURE}
        isCreating={true}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText('Descripción corta'), {
      target: { value: 'a'.repeat(81) },
    });
    fireEvent.change(screen.getByLabelText('WhatsApp'), {
      target: { value: '123' },
    });
    fireEvent.change(screen.getByLabelText('Instagram'), {
      target: { value: 'usuario con espacio' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear ficha' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresá el nombre de tu negocio')).toBeTruthy();
    expect(screen.getByText('Elegí un rubro', { selector: 'p' })).toBeTruthy();
    expect(screen.getByText('Elegí una localidad', { selector: 'p' })).toBeTruthy();
    expect(screen.getByText('La descripción no puede superar los 80 caracteres')).toBeTruthy();
    expect(screen.getByText('81 / 80')).toBeTruthy();
  });

  it('normalizes instagram @ and submits updated fields, contact visibility, payment methods, and delivery', () => {
    const onSubmit = vi.fn();
    render(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        localities={LOCALITIES_FIXTURE}
        isCreating={false}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText('Localidad'), {
      target: { value: 'bella-vista' },
    });
    fireEvent.change(screen.getByLabelText('Instagram'), {
      target: { value: '@laespiga.ok' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: /Instagram/i }));
    fireEvent.click(screen.getByLabelText('Mercado Pago'));
    fireEvent.click(screen.getByLabelText('Hago entregas a domicilio'));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      ...initialValues,
      localitySlug: 'bella-vista',
      instagram: 'laespiga.ok',
      instagramPublic: false,
      paymentMethods: ['cash', 'mercado_pago'],
      offersDelivery: true,
    });
  });

  it('reverts changes and clears errors when clicking Descartar', () => {
    const onInteraction = vi.fn();
    render(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        isCreating={false}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={vi.fn()}
        onInteraction={onInteraction}
      />,
    );

    const nameInput = screen.getByLabelText('Nombre') as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(screen.getByText('Ingresá el nombre de tu negocio')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));

    expect(nameInput.value).toBe('Panadería La Espiga');
    expect(screen.queryByText('Ingresá el nombre de tu negocio')).toBeNull();
    expect(onInteraction).toHaveBeenCalled();
  });

  it('shows accessible error and success banners and disables controls while saving', () => {
    const { rerender } = render(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        isCreating={false}
        isSaving={true}
        saveError="No pudimos conectar con el servidor."
        saveSuccess={null}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert').textContent).toBe('No pudimos conectar con el servidor.');
    expect((screen.getByLabelText('Nombre') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Guardando…' }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    rerender(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        isCreating={false}
        isSaving={false}
        saveError={null}
        saveSuccess="Guardamos los cambios de tu ficha."
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('status').textContent).toBe('Guardamos los cambios de tu ficha.');
  });

  it('updates live preview as the owner edits fields and reverts preview on Descartar', () => {
    function FormWithLivePreview() {
      const [draft, setDraft] = useState<BusinessProfileFormValues>(initialValues);
      return (
        <>
          <BusinessProfileForm
            initialValues={initialValues}
            categories={CATEGORIES_FIXTURE}
            localities={LOCALITIES_FIXTURE}
            isCreating={false}
            isSaving={false}
            saveError={null}
            saveSuccess={null}
            onSubmit={vi.fn()}
            onDraftChange={setDraft}
            photoSection={<section>Bloque de foto</section>}
          />
          <BusinessLivePreview
            values={draft}
            categories={CATEGORIES_FIXTURE}
            localities={LOCALITIES_FIXTURE}
            photoUrl={null}
            isPaused={false}
          />
        </>
      );
    }

    render(<FormWithLivePreview />);

    expect(screen.getByText('Bloque de foto')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Panadería La Espiga' })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Panadería El Horno' },
    });
    expect(screen.getByRole('heading', { level: 3, name: 'Panadería El Horno' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Panadería La Espiga' })).toBeTruthy();
  });

  it('shows creation hint instead of map when isCreating is true and supports setting, clearing, and discarding location when editing', () => {
    const onSubmit = vi.fn();
    const { rerender } = render(
      <BusinessProfileForm
        initialValues={EMPTY_BUSINESS_FORM}
        categories={CATEGORIES_FIXTURE}
        isCreating={true}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByText('Guardá tu ficha primero para marcar la ubicación de tu local en el mapa.'),
    ).toBeTruthy();
    expect(screen.queryByTestId('leaflet-map-mock')).toBeNull();

    rerender(
      <BusinessProfileForm
        initialValues={initialValues}
        categories={CATEGORIES_FIXTURE}
        isCreating={false}
        isSaving={false}
        saveError={null}
        saveSuccess={null}
        onSubmit={onSubmit}
      />,
    );

    // Al cambiar de modo creación a edición en el mismo mount, descartar sincroniza con initialValues.
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    fireEvent.click(screen.getByTestId('leaflet-map-mock'));
    expect(screen.getByText('Ubicación marcada')).toBeTruthy();
    expect(screen.getByText('Los vecinos podrán ver cómo llegar desde el mapa.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(onSubmit).toHaveBeenCalledWith({
      ...initialValues,
      lat: -28.7506123,
      lng: -58.6537456,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Quitar ubicación' }));
    expect(screen.getByText('Todavía no marcaste la ubicación en el mapa.')).toBeTruthy();

    fireEvent.click(screen.getByTestId('leaflet-map-mock'));
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.getByText('Todavía no marcaste la ubicación en el mapa.')).toBeTruthy();
  });
});
