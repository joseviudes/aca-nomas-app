'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { businessInitial } from '../domain/business-display';

type BusinessPhotoProps = {
  photoUrl: string | null;
  businessName: string;
  variant: 'card' | 'detail';
  children?: ReactNode;
};

// Foto del negocio (US-11) con marcador por defecto cuando falta o falla la carga (D-58).
// Si el navegador reporta error antes de la hidratación, el efecto detecta naturalWidth === 0.
export function BusinessPhoto({ photoUrl, businessName, variant, children }: BusinessPhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const activePhotoUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null;

  useEffect(() => {
    const img = imgRef.current;
    if (photoUrl && img && img.complete && img.naturalWidth === 0) {
      setFailedUrl(photoUrl);
    }
  }, [photoUrl]);

  return (
    <div
      className={cx(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-card bg-mint',
        variant === 'card'
          ? 'size-23 sm:aspect-square sm:size-auto sm:w-full'
          : 'aspect-4/3 w-full sm:w-1/2',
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
          className="size-full object-cover"
        />
      ) : (
        <>
          <span
            aria-hidden="true"
            className={cx(
              'font-display text-brand',
              variant === 'card' ? 'text-5xl sm:text-8xl' : 'text-8xl',
            )}
          >
            {businessInitial(businessName)}
          </span>
          {/* En tarjeta lleva aria-hidden: el enlace ya se anuncia por el nombre del negocio. */}
          <span
            aria-hidden={variant === 'card' ? true : undefined}
            className={cx(
              'caps-label absolute bottom-3.5 left-4 text-brand',
              variant === 'card' && 'hidden sm:block',
            )}
          >
            Sin foto
          </span>
        </>
      )}
      {children}
    </div>
  );
}
