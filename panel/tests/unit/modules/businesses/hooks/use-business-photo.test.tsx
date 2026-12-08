// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import type { BusinessPhotoAdapter } from '../../../../../src/modules/businesses/api/business-photo.api';
import { useBusinessPhoto } from '../../../../../src/modules/businesses/hooks/use-business-photo';

function createImageFile(name = 'local.jpg', type = 'image/jpeg', size = 1024): File {
  const file = new File(['x'.repeat(Math.min(size, 16))], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('useBusinessPhoto', () => {
  let createObjectUrlSpy: ReturnType<typeof vi.fn>;
  let revokeObjectUrlSpy: ReturnType<typeof vi.fn>;
  let objectUrlCounter = 0;

  beforeEach(() => {
    objectUrlCounter = 0;
    createObjectUrlSpy = vi.fn(() => `blob:preview-${++objectUrlCounter}`);
    revokeObjectUrlSpy = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrlSpy,
      revokeObjectURL: revokeObjectUrlSpy,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates selected files, creates local preview URLs, and revokes on replace, remove, and unmount', () => {
    const { result, unmount } = renderHook(() =>
      useBusinessPhoto({
        slug: 'panaderia-la-espiga',
        savedPhotoUrl: 'https://cdn.example.com/saved.jpg',
      }),
    );

    expect(result.current.photoUrl).toBe('https://cdn.example.com/saved.jpg');

    const invalidFile = createImageFile('doc.pdf', 'application/pdf', 500);
    act(() => {
      result.current.selectFile(invalidFile);
    });
    expect(result.current.validationError).toContain('JPG, PNG o WebP');
    expect(createObjectUrlSpy).not.toHaveBeenCalled();

    const firstFile = createImageFile('primera.jpg', 'image/jpeg', 1024);
    act(() => {
      result.current.selectFile(firstFile);
    });
    expect(result.current.validationError).toBeNull();
    expect(result.current.photoUrl).toBe('blob:preview-1');
    expect(result.current.selectedFile).toBe(firstFile);

    const secondFile = createImageFile('segunda.png', 'image/png', 2048);
    act(() => {
      result.current.selectFile(secondFile);
    });
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:preview-1');
    expect(result.current.photoUrl).toBe('blob:preview-2');

    act(() => {
      result.current.removePhoto();
    });
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:preview-2');
    expect(result.current.photoUrl).toBeNull();
    expect(result.current.selectedFile).toBeNull();

    const thirdFile = createImageFile('tercera.webp', 'image/webp', 1024);
    act(() => {
      result.current.selectFile(thirdFile);
    });
    expect(result.current.photoUrl).toBe('blob:preview-3');

    unmount();
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:preview-3');
  });

  it('uploads selected file via adapter, revokes local preview URL, and reports success', async () => {
    const adapter: BusinessPhotoAdapter = {
      uploadPhoto: vi.fn().mockResolvedValue({ photoUrl: 'https://cdn.example.com/uploaded.jpg' }),
    };

    const { result } = renderHook(() =>
      useBusinessPhoto({
        slug: 'panaderia-la-espiga',
        savedPhotoUrl: null,
        adapter,
      }),
    );

    const file = createImageFile('frente.jpg', 'image/jpeg', 1024);
    act(() => {
      result.current.selectFile(file);
    });

    let uploaded = false;
    await act(async () => {
      uploaded = await result.current.uploadPhoto();
    });

    expect(uploaded).toBe(true);
    expect(adapter.uploadPhoto).toHaveBeenCalledWith('panaderia-la-espiga', file);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:preview-1');
    expect(result.current.photoUrl).toBe('https://cdn.example.com/uploaded.jpg');
    expect(result.current.selectedFile).toBeNull();
    expect(result.current.uploadSuccess).toContain('Actualizamos la foto');
    expect(result.current.uploadError).toBeNull();
  });

  it('maps upload ApiError by code and skips upload when slug is null', async () => {
    const adapter: BusinessPhotoAdapter = {
      uploadPhoto: vi
        .fn()
        .mockRejectedValue(new ApiError(413, 'FILE_TOO_LARGE', 'File exceeds max size')),
    };

    const { result: noSlugResult } = renderHook(() =>
      useBusinessPhoto({ slug: null, savedPhotoUrl: null, adapter }),
    );
    act(() => {
      noSlugResult.current.selectFile(createImageFile());
    });
    let uploaded = true;
    await act(async () => {
      uploaded = await noSlugResult.current.uploadPhoto();
    });
    expect(uploaded).toBe(false);
    expect(adapter.uploadPhoto).not.toHaveBeenCalled();

    const { result } = renderHook(() =>
      useBusinessPhoto({ slug: 'panaderia-la-espiga', savedPhotoUrl: null, adapter }),
    );
    act(() => {
      result.current.selectFile(createImageFile());
    });
    await act(async () => {
      uploaded = await result.current.uploadPhoto();
    });
    expect(uploaded).toBe(false);
    expect(result.current.uploadError).toContain('5 MB');
    expect(result.current.uploadSuccess).toBeNull();
  });

  it('ignores late upload responses after unmount', async () => {
    let resolveUpload!: (value: { photoUrl: string }) => void;
    const adapter: BusinessPhotoAdapter = {
      uploadPhoto: vi.fn(
        () =>
          new Promise<{ photoUrl: string }>((resolve) => {
            resolveUpload = resolve;
          }),
      ),
    };

    const { result, unmount } = renderHook(() =>
      useBusinessPhoto({ slug: 'panaderia-la-espiga', savedPhotoUrl: null, adapter }),
    );

    act(() => {
      result.current.selectFile(createImageFile());
    });

    let uploadPromise!: Promise<boolean>;
    act(() => {
      uploadPromise = result.current.uploadPhoto();
    });

    unmount();
    resolveUpload({ photoUrl: 'https://cdn.example.com/late.jpg' });
    expect(await uploadPromise).toBe(false);
  });

  it('resets uploaded photo, local preview, and errors when slug changes to null after soft delete', async () => {
    const adapter: BusinessPhotoAdapter = {
      uploadPhoto: vi.fn().mockResolvedValue({ photoUrl: 'https://cdn.example.com/uploaded.jpg' }),
    };

    const { result, rerender } = renderHook(
      ({ slug, savedPhotoUrl }: { slug: string | null; savedPhotoUrl: string | null }) =>
        useBusinessPhoto({ slug, savedPhotoUrl, adapter }),
      {
        initialProps: {
          slug: 'panaderia-la-espiga' as string | null,
          savedPhotoUrl: null as string | null,
        },
      },
    );

    act(() => {
      result.current.selectFile(createImageFile('frente.jpg', 'image/jpeg', 1024));
    });
    await act(async () => {
      await result.current.uploadPhoto();
    });
    expect(result.current.uploadedPhotoUrl).toBe('https://cdn.example.com/uploaded.jpg');
    expect(result.current.photoUrl).toBe('https://cdn.example.com/uploaded.jpg');

    // Selecciona otra foto pendiente para verificar que también revoca el object URL al cambiar el slug.
    act(() => {
      result.current.selectFile(createImageFile('pendiente.png', 'image/png', 1024));
    });
    expect(result.current.localPreviewUrl).toBe('blob:preview-2');

    rerender({ slug: null, savedPhotoUrl: null });

    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:preview-2');
    expect(result.current.uploadedPhotoUrl).toBeNull();
    expect(result.current.selectedFile).toBeNull();
    expect(result.current.localPreviewUrl).toBeNull();
    expect(result.current.validationError).toBeNull();
    expect(result.current.uploadError).toBeNull();
    expect(result.current.uploadSuccess).toBeNull();
    expect(result.current.photoUrl).toBeNull();
  });
});
