import { useState } from 'react';
import { cx } from '../../../shared/ui/class-names';
import { buildBusinessPreviewModel, type BusinessPreviewStatus } from '../domain/business-preview';
import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
} from '../schemas/business-profile.schema';
import { BusinessPreviewPhoto } from './BusinessPreviewPhoto';

export type BusinessLivePreviewProps = {
  values: BusinessProfileFormValues;
  categories: readonly Category[];
  localities?: readonly Pick<LocalityOption, 'slug' | 'name'>[];
  photoUrl: string | null;
  isPaused: boolean;
};

type PreviewMode = 'card' | 'detail';

function PreviewStatusBadge({ status }: { status: BusinessPreviewStatus }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-[6px] px-2 py-0.5 text-xs font-bold',
        status === 'paused'
          ? 'border border-ink/25 bg-alert text-ink'
          : 'bg-accent text-accent-ink',
      )}
    >
      {status === 'paused' ? 'Pausado' : 'Abierto'}
    </span>
  );
}

// Vista previa en vivo (US-20): no navega ni dispara envío del formulario.
export function BusinessLivePreview({
  values,
  categories,
  localities = [],
  photoUrl,
  isPaused,
}: BusinessLivePreviewProps) {
  const [mode, setMode] = useState<PreviewMode>('card');
  const model = buildBusinessPreviewModel({ values, categories, localities, photoUrl, isPaused });

  return (
    <aside aria-labelledby="business-live-preview-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="business-live-preview-title" className="caps-label text-muted-strong">
          Vista previa en vivo
        </h2>

        <div
          role="tablist"
          aria-label="Modo de vista previa"
          className="inline-flex gap-1 rounded-field border border-line/20 bg-sand/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'card'}
            onClick={() => setMode('card')}
            className={cx(
              'inline-flex min-h-11 cursor-pointer items-center rounded-[8px] px-3 text-xs font-semibold transition-colors',
              mode === 'card' ? 'bg-surface text-ink shadow-card' : 'text-muted-strong',
            )}
          >
            En el listado
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'detail'}
            onClick={() => setMode('detail')}
            className={cx(
              'inline-flex min-h-11 cursor-pointer items-center rounded-[8px] px-3 text-xs font-semibold transition-colors',
              mode === 'detail' ? 'bg-surface text-ink shadow-card' : 'text-muted-strong',
            )}
          >
            Página del negocio
          </button>
        </div>
      </div>

      <p className="text-xs text-muted">
        {mode === 'card'
          ? 'Así aparece tu negocio junto a los demás en la pantalla principal.'
          : 'Así ven tu página completa cuando tocan tu negocio para ver horarios y contacto.'}
      </p>

      {mode === 'card' ? (
        <div
          role="tabpanel"
          className="flex flex-col overflow-hidden rounded-card border border-line/20 bg-surface shadow-card"
        >
          <BusinessPreviewPhoto photoUrl={model.photoUrl} businessName={model.name} variant="card">
            <div className="absolute top-3 left-3">
              <PreviewStatusBadge status={model.status} />
            </div>
          </BusinessPreviewPhoto>

          <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 pb-3 break-words">
            <p className="text-xs font-semibold text-muted">{model.categoryName}</p>
            <h3 className="font-display text-lg leading-snug font-bold text-ink">{model.name}</h3>
            {model.localityName && (
              <p className="text-xs font-medium text-muted">{model.localityName}</p>
            )}
            <span
              className={cx(
                'mt-1 w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold',
                model.offersDelivery
                  ? 'bg-mint text-brand dark:text-mint-light'
                  : 'bg-paper text-muted',
              )}
            >
              {model.offersDelivery ? 'Hace envíos' : 'Solo en local'}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-line/15 px-3.5 py-2.5">
            <span aria-hidden="true" className="text-sm font-bold text-brand dark:text-brand-light">
              Ver ficha →
            </span>
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          className="overflow-hidden rounded-card border border-line/25 bg-surface shadow-card"
        >
          <div className="bg-brand p-4 text-on-brand dark:bg-hero-dark">
            <BusinessPreviewPhoto
              photoUrl={model.photoUrl}
              businessName={model.name}
              variant="detail"
            >
              <div className="absolute top-3 left-3">
                <PreviewStatusBadge status={model.status} />
              </div>
            </BusinessPreviewPhoto>

            <div className="mt-3 flex min-w-0 flex-col gap-1 break-words">
              <h3 className="font-display text-xl leading-tight font-bold">{model.name}</h3>
              <p className="text-xs text-on-brand/80">
                {model.localityName
                  ? `${model.categoryName} · ${model.localityName}`
                  : model.categoryName}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-4 text-sm">
            {model.description && <p className="text-muted">{model.description}</p>}

            {model.hasPaymentOrDelivery && (
              <div className="flex flex-col gap-2">
                <p className="caps-label text-muted-strong">Pagos y entregas</p>
                <ul className="flex flex-wrap gap-1.5">
                  {model.paymentLabels.map((label) => (
                    <li
                      key={label}
                      className="inline-flex items-center rounded-[6px] border border-line/35 bg-paper/60 px-2.5 py-1 text-xs font-semibold text-ink"
                    >
                      {label}
                    </li>
                  ))}
                  {model.offersDelivery && (
                    <li className="inline-flex items-center rounded-[6px] bg-mint px-2.5 py-1 text-xs font-bold text-brand dark:text-mint-light">
                      Hace entregas
                    </li>
                  )}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-2 border-t border-line/20 pt-3">
              <p className="caps-label text-muted-strong">Contacto</p>
              {model.hasWhatsapp || model.hasInstagram ? (
                <div className="flex flex-wrap gap-2">
                  {model.hasWhatsapp && (
                    <span className="inline-flex items-center rounded-field bg-brand px-3 py-2 text-xs font-semibold text-on-brand dark:bg-accent dark:text-accent-ink">
                      Escribir por WhatsApp
                    </span>
                  )}
                  {model.hasInstagram && (
                    <span className="inline-flex items-center rounded-field border border-line/40 px-3 py-2 text-xs font-semibold text-ink">
                      Ver Instagram
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted">Sin canales públicos visibles.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="px-1 text-xs text-muted">
        El estado real de apertura depende de tus horarios en la sección Horarios.
      </p>
    </aside>
  );
}
