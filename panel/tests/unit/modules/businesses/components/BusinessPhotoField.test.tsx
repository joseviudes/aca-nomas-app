// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessPhotoField } from '../../../../../src/modules/businesses/components/BusinessPhotoField';

afterEach(() => {
  cleanup();
});

describe('BusinessPhotoField', () => {
  it('shows placeholder without photo, resets input value on change, and calls onSelectFile', () => {
    const onSelectFile = vi.fn();
    render(
      <BusinessPhotoField
        businessName="Panadería La Espiga"
        photoUrl={null}
        hasPendingFile={false}
        canUpload={true}
        isUploading={false}
        validationError={null}
        uploadError={null}
        uploadSuccess={null}
        onSelectFile={onSelectFile}
        onRemovePhoto={vi.fn()}
        onUploadPhoto={vi.fn()}
      />,
    );

    expect(screen.getByText('Sin foto')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Elegir foto' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Quitar' })).toBeNull();

    const fileInput = screen.getByLabelText('Foto del local') as HTMLInputElement;
    const file = new File(['img'], 'frente.jpg', { type: 'image/jpeg' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(onSelectFile).toHaveBeenCalledWith(file);
    expect(fileInput.value).toBe('');
  });

  it('renders Cambiar foto, Quitar, Subir foto when canUpload is true, and falls back on broken image', () => {
    const onRemovePhoto = vi.fn();
    const onUploadPhoto = vi.fn();

    render(
      <BusinessPhotoField
        businessName="Panadería La Espiga"
        photoUrl="https://cdn.example.com/broken.jpg"
        hasPendingFile={true}
        canUpload={true}
        isUploading={false}
        validationError={null}
        uploadError={null}
        uploadSuccess="Actualizamos la foto de tu negocio."
        onSelectFile={vi.fn()}
        onRemovePhoto={onRemovePhoto}
        onUploadPhoto={onUploadPhoto}
      />,
    );

    expect(screen.getByRole('button', { name: 'Cambiar foto' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Actualizamos la foto de tu negocio.');

    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    expect(onRemovePhoto).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Subir foto' }));
    expect(onUploadPhoto).toHaveBeenCalledTimes(1);

    const img = screen.getByAltText('Vista previa de la foto de Panadería La Espiga');
    fireEvent.error(img);
    expect(screen.getByText('Sin foto')).toBeTruthy();
  });

  it('shows save-first notice when business does not exist yet and shows alert on error', () => {
    render(
      <BusinessPhotoField
        businessName="Tu negocio"
        photoUrl="blob:preview-1"
        hasPendingFile={true}
        canUpload={false}
        isUploading={false}
        validationError="La foto no puede superar los 5 MB."
        uploadError={null}
        uploadSuccess={null}
        onSelectFile={vi.fn()}
        onRemovePhoto={vi.fn()}
        onUploadPhoto={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Subir foto' })).toBeNull();
    expect(screen.getByText('Guardá tu ficha primero para poder subir la foto.')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('La foto no puede superar los 5 MB.');
  });

  it('hides Quitar button when photo is already saved on server and hasPendingFile is false', () => {
    render(
      <BusinessPhotoField
        businessName="Panadería La Espiga"
        photoUrl="https://cdn.example.com/saved.jpg"
        hasPendingFile={false}
        canUpload={true}
        isUploading={false}
        validationError={null}
        uploadError={null}
        uploadSuccess={null}
        onSelectFile={vi.fn()}
        onRemovePhoto={vi.fn()}
        onUploadPhoto={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Cambiar foto' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Quitar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Subir foto' })).toBeNull();
  });
});
