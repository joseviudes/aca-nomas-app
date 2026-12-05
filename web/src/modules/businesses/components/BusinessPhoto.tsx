'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { CategoryIcon } from './CategoryIcon';

type BusinessPhotoProps = {
  photoUrl: string | null;
  businessName: string;
  categorySlug?: string;
  categoryName?: string;
  variant: 'card' | 'detail';
  children?: ReactNode;
};

// Foto del negocio (US-11) con marcador editorial del rubro cuando falta o falla la carga (D-58).
// Si el navegador reporta error antes de la hidratación, el efecto detecta naturalWidth === 0.
export function BusinessPhoto({
  photoUrl,
  businessName,
  categorySlug,
  categoryName,
  variant,
  children,
}: BusinessPhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const activePhotoUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null;
  const placeholderLabel = categoryName
    ? `Imagen ilustrativa de ${categoryName}`
    : `Sin foto de ${businessName}`;

  useEffect(() => {
    const img = imgRef.current;
    if (photoUrl && img && img.complete && img.naturalWidth === 0) {
      setFailedUrl(photoUrl);
    }
  }, [photoUrl]);

  return (
    <div
      className={cx(
        'relative flex shrink-0 items-center justify-center overflow-hidden bg-mint',
        variant === 'card'
          ? 'aspect-16/9 w-full rounded-none sm:aspect-16/10'
          : 'h-48 w-full sm:h-60',
      )}
    >
      {activePhotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- ver D-58: URLs de foto dinámicas sin remotePatterns fijos en el MVP
        <img
          ref={imgRef}
          src={activePhotoUrl}
          alt={variant === 'detail' ? `Foto de ${businessName}` : ''}
          loading={variant === 'card' ? 'lazy' : 'eager'}
          decoding="async"
          onError={() => setFailedUrl(activePhotoUrl)}
          className={cx(
            'size-full object-cover',
            variant === 'card' &&
              'motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.03]',
          )}
        />
      ) : (
        /* En tarjeta lleva aria-hidden: el enlace ya se anuncia por el nombre del negocio. */
        <div
          data-testid="business-photo-placeholder"
          role={variant === 'detail' ? 'img' : undefined}
          aria-label={variant === 'detail' ? placeholderLabel : undefined}
          aria-hidden={variant === 'card' ? true : undefined}
          className={cx(
            'flex items-center justify-center rounded-full bg-surface/65',
            variant === 'card' ? 'p-4' : 'p-5',
          )}
        >
          <CategoryIcon
            slug={categorySlug ?? 'negocio'}
            className={variant === 'card' ? 'size-10 text-brand/45' : 'size-14 text-brand/40'}
          />
        </div>
      )}
      {children}
    </div>
  );
}
