import { useState } from 'react';
import { Card } from '../../../shared/ui/Card';
import { cx } from '../../../shared/ui/class-names';
import { buildBusinessPreviewModel, type BusinessPreviewStatus } from '../domain/business-preview';
import type { BusinessProfileFormValues, Category } from '../schemas/business-profile.schema';
import { BusinessPreviewPhoto } from './BusinessPreviewPhoto';

export type BusinessLivePreviewProps = {
  values: BusinessProfileFormValues;
  categories: readonly Category[];
  photoUrl: string | null;
  isPaused: boolean;
};

type PreviewMode = 'card' | 'detail';

function PreviewStatusBadge({ status }: { status: BusinessPreviewStatus }) {
  return (
    <span
      className={cx(
        'caps-label inline-flex items-center rounded-full px-3 py-1 text-ink',
        status === 'paused' ? 'border border-dashed border-ink bg-alert' : 'bg-accent',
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
  photoUrl,
  isPaused,
}: BusinessLivePreviewProps) {
  const [mode, setMode] = useState<PreviewMode>('card');
  const model = buildBusinessPreviewModel({ values, categories, photoUrl, isPaused });

  return (
    <Card
      tone="mint"
      as="aside"
      aria-labelledby="business-live-preview-title"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <span className="caps-label text-brand">Vista previa</span>
        <h2 id="business-live-preview-title" className="font-display text-2xl leading-tight">
          Así te ven los vecinos
        </h2>
      </div>

      <div
        role="tablist"
        aria-label="Modo de vista previa"
        className="inline-flex w-fit gap-1 rounded-full bg-sand p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'card'}
          onClick={() => setMode('card')}
          className={cx(
            'inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-bold',
            mode === 'card' ? 'bg-brand text-paper' : 'text-ink',
          )}
        >
          Tarjeta
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'detail'}
          onClick={() => setMode('detail')}
          className={cx(
            'inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-bold',
            mode === 'detail' ? 'bg-brand text-paper' : 'text-ink',
          )}
        >
          Ficha
        </button>
      </div>

      {mode === 'card' ? (
        <div role="tabpanel" className="flex flex-col gap-3 rounded-card bg-surface p-4">
          <BusinessPreviewPhoto photoUrl={model.photoUrl} businessName={model.name} variant="card">
            <div className="absolute top-3 left-3">
              <PreviewStatusBadge status={model.status} />
            </div>
          </BusinessPreviewPhoto>

          <div className="flex min-w-0 flex-col gap-1 break-words">
            <h3 className="text-lg leading-tight font-bold text-ink">{model.name}</h3>
            <p className="text-sm text-muted">{model.categoryName}</p>
            <span aria-hidden="true" className="pt-1 text-sm font-bold text-brand">
              Ver ficha →
            </span>
          </div>
        </div>
      ) : (
        <div role="tabpanel" className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 rounded-card bg-sand p-4">
            <BusinessPreviewPhoto
              photoUrl={model.photoUrl}
              businessName={model.name}
              variant="detail"
            >
              <div className="absolute top-3 left-3">
                <PreviewStatusBadge status={model.status} />
              </div>
            </BusinessPreviewPhoto>

            <div className="flex min-w-0 flex-col gap-2 break-words">
              <p className="caps-label text-brand">{model.categoryName}</p>
              <h3 className="font-display text-2xl leading-tight text-ink">{model.name}</h3>
              {model.description && (
                <p className="text-sm text-muted-strong">{model.description}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-card bg-brand p-4 text-paper">
            <p className="caps-label text-accent">Contacto</p>
            <p className="font-display text-xl leading-tight">Hablá directo con el local</p>

            {model.hasWhatsapp && (
              <span className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-4 text-sm font-bold text-ink">
                Escribir por WhatsApp
              </span>
            )}

            {model.hasInstagram && (
              <span className="inline-flex min-h-11 w-full items-center justify-center rounded-full border-2 border-paper px-4 text-sm font-bold text-paper">
                Ver Instagram
              </span>
            )}

            {!model.hasWhatsapp && !model.hasInstagram && (
              <p className="text-sm text-paper">Sin canales públicos visibles.</p>
            )}
          </div>

          {model.hasPaymentOrDelivery && (
            <div className="flex flex-col gap-3 rounded-card bg-surface p-4">
              <p className="font-display text-xl leading-tight text-ink">Pagos y entregas</p>
              <ul className="flex flex-wrap gap-2">
                {model.paymentLabels.map((label) => (
                  <li
                    key={label}
                    className="inline-flex items-center rounded-full border border-ink bg-paper px-3.5 py-1.5 text-sm font-bold text-ink"
                  >
                    {label}
                  </li>
                ))}
                {model.offersDelivery && (
                  <li className="inline-flex items-center rounded-full bg-brand px-3.5 py-1.5 text-sm font-bold text-paper">
                    Hace entregas
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-muted-strong">
        El estado real de apertura depende de tus horarios en la sección Horarios.
      </p>
    </Card>
  );
}
