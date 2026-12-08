import { type ReactNode, useState } from 'react';
import { cx } from '../../../shared/ui/class-names';
import { getBusinessInitial } from '../domain/business-preview';

export type BusinessPreviewPhotoVariant = 'thumbnail' | 'card' | 'detail';

type BusinessPreviewPhotoProps = {
  photoUrl: string | null;
  businessName: string;
  variant: BusinessPreviewPhotoVariant;
  children?: ReactNode;
};

const containerVariants: Record<BusinessPreviewPhotoVariant, string> = {
  thumbnail: 'size-24 rounded-card sm:size-28',
  card: 'aspect-16/10 w-full rounded-none',
  detail: 'aspect-4/3 w-full rounded-card',
};

const initialVariants: Record<BusinessPreviewPhotoVariant, string> = {
  thumbnail: 'text-4xl',
  card: 'text-7xl',
  detail: 'text-7xl',
};

// Foto del negocio con marcador por defecto cuando falta o falla la carga (D-58).
export function BusinessPreviewPhoto({
  photoUrl,
  businessName,
  variant,
  children,
}: BusinessPreviewPhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const activePhotoUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null;
  const altText =
    variant === 'card'
      ? ''
      : variant === 'thumbnail'
        ? `Vista previa de la foto de ${businessName}`
        : `Foto de ${businessName}`;

  return (
    <div
      className={cx(
        'relative flex shrink-0 items-center justify-center overflow-hidden bg-mint',
        containerVariants[variant],
      )}
    >
      {activePhotoUrl ? (
        <img
          src={activePhotoUrl}
          alt={altText}
          onError={() => setFailedUrl(activePhotoUrl)}
          className="size-full object-cover"
        />
      ) : (
        <>
          <span
            aria-hidden="true"
            className={cx('font-display text-brand', initialVariants[variant])}
          >
            {getBusinessInitial(businessName)}
          </span>
          <span
            aria-hidden={variant === 'card' ? true : undefined}
            className={cx(
              'caps-label absolute text-brand',
              variant === 'thumbnail' ? 'bottom-2 text-center' : 'bottom-3.5 left-4',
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
