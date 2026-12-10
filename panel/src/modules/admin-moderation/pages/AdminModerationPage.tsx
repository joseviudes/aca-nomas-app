import { useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { cx } from '../../../shared/ui/class-names';
import { useAdminModeration } from '../hooks/use-admin-moderation';
import {
  MAX_REJECTION_REASON_LENGTH,
  type AdminBusinessItem,
  type AdminContactChannel,
  type ApprovalStatus,
} from '../schemas/admin-moderation.schema';

const PAYMENT_METHOD_LABELS: Record<AdminBusinessItem['paymentMethods'][number], string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  mercado_pago: 'Transferencia',
  card: 'Tarjeta',
};

function formatPaymentMethodLabels(methods: AdminBusinessItem['paymentMethods']): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const method of methods) {
    const label = PAYMENT_METHOD_LABELS[method];
    if (!seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }

  return labels;
}

function buildContactChannelLink(channel: AdminContactChannel): { href: string; label: string } {
  if (channel.type === 'whatsapp') {
    const digits = channel.value.replace(/\D/g, '');
    return {
      href: `https://wa.me/${digits}`,
      label: `WhatsApp: ${channel.value}`,
    };
  }

  const handle = channel.value.replace(/^@/, '');
  return {
    href: `https://instagram.com/${handle}`,
    label: `@${handle}`,
  };
}

const STATUS_TABS: ReadonlyArray<{ value: ApprovalStatus; label: string }> = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'approved', label: 'Aprobados' },
  { value: 'rejected', label: 'Rechazados' },
];

const STATUS_PILL_CONFIG: Record<ApprovalStatus, { label: string; className: string }> = {
  pending: { label: 'Pendiente', className: 'bg-sand text-ink' },
  approved: { label: 'Aprobado', className: 'bg-mint text-brand dark:text-mint-light' },
  rejected: { label: 'Rechazado', className: 'bg-alert text-ink' },
};

const EMPTY_STATE_COPY: Record<ApprovalStatus, string> = {
  pending: 'No hay negocios pendientes de revisión.',
  approved: 'No hay negocios aprobados todavía.',
  rejected: 'No hay negocios rechazados.',
};

const DATE_FORMATTER = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatCreatedAt(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return DATE_FORMATTER.format(parsed);
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AN';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
}

function BusinessThumbnail({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const activeUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null;

  if (!activeUrl) {
    return (
      <div
        aria-hidden="true"
        className="flex aspect-[16/11] w-24 shrink-0 items-center justify-center rounded-field border border-brand/15 bg-brand/15 font-display text-lg font-bold text-brand sm:w-28 dark:border-brand-light/25 dark:bg-mint dark:text-mint-light"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <div className="aspect-[16/11] w-24 shrink-0 overflow-hidden rounded-field border border-brand/15 bg-paper sm:w-28">
      <img
        src={activeUrl}
        alt={`Foto de ${name}`}
        onError={() => setFailedUrl(activeUrl)}
        className="size-full object-cover"
      />
    </div>
  );
}

export function AdminModerationPage() {
  const {
    activeStatus,
    viewState,
    items,
    loadError,
    busySlug,
    actionError,
    statusMessage,
    selectStatus,
    retry,
    approve,
    reject,
    clearActionError,
  } = useAdminModeration();

  const [rejectingSlug, setRejectingSlug] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  function handleTabChange(nextStatus: ApprovalStatus) {
    if (nextStatus === activeStatus) return;
    setRejectingSlug(null);
    setRejectionReason('');
    selectStatus(nextStatus);
  }

  function handleOpenRejectForm(slug: string) {
    setRejectingSlug(slug);
    setRejectionReason('');
    clearActionError();
  }

  function handleCancelRejectForm() {
    setRejectingSlug(null);
    setRejectionReason('');
    clearActionError();
  }

  async function handleApprove(slug: string) {
    const ok = await approve(slug);
    if (ok && rejectingSlug === slug) {
      setRejectingSlug(null);
      setRejectionReason('');
    }
  }

  async function handleConfirmReject(slug: string) {
    const ok = await reject(slug, rejectionReason);
    if (ok) {
      setRejectingSlug(null);
      setRejectionReason('');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="caps-label text-muted-strong">Moderación</span>
        <h1 className="mt-0.5 font-display text-3xl leading-tight font-bold tracking-tight text-ink">
          Solicitudes de negocios
        </h1>
        <p className="mt-1 text-sm text-muted">
          Revisá y aprobá los comercios antes de que aparezcan en la web pública.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Filtrar solicitudes por estado"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const isSelected = activeStatus === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.value)}
              className={cx(
                'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-field border px-4 text-sm font-semibold transition-colors',
                isSelected
                  ? 'border-brand bg-brand text-on-brand dark:border-accent dark:bg-accent dark:text-accent-ink'
                  : 'border-line/35 bg-surface text-ink hover:border-brand',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-field border border-brand/20 bg-mint px-4 py-3 text-sm font-semibold text-brand dark:border-brand-light/25 dark:text-mint-light"
        >
          {statusMessage}
        </div>
      )}

      {actionError && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {actionError}
        </div>
      )}

      {viewState === 'loading' && (
        <div role="status" className="flex flex-col gap-4">
          <p className="sr-only">Cargando solicitudes…</p>
          {[0, 1].map((skeletonKey) => (
            <div
              key={skeletonKey}
              aria-hidden="true"
              className="flex animate-pulse flex-col gap-3 rounded-card border border-line/20 bg-surface p-5 shadow-card"
            >
              <div className="flex items-start gap-4">
                <div className="aspect-[16/11] w-24 shrink-0 rounded-field bg-sand/70 sm:w-28" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-5 w-48 rounded-field bg-sand/70" />
                  <div className="h-4 w-36 rounded-field bg-paper" />
                  <div className="h-4 w-64 rounded-field bg-paper" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewState === 'error' && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-surface p-6 shadow-card">
          <div
            role="alert"
            className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
          >
            {loadError ?? 'No pudimos cargar las solicitudes de negocios.'}
          </div>
          <Button variant="brand" type="button" onClick={retry} className="rounded-field!">
            Reintentar
          </Button>
        </div>
      )}

      {viewState === 'ready' && items.length === 0 && (
        <div className="rounded-card border border-line/25 bg-surface p-6 shadow-card">
          <p className="text-base text-muted-strong">{EMPTY_STATE_COPY[activeStatus]}</p>
        </div>
      )}

      {viewState === 'ready' && items.length > 0 && (
        <div className="flex flex-col gap-4">
          {items.map((item) => {
            const pill = STATUS_PILL_CONFIG[item.approvalStatus];
            const isBusy = busySlug === item.slug;
            const isRejectFormOpen = rejectingSlug === item.slug;
            const isApproved = item.approvalStatus === 'approved';
            const canApprove =
              item.approvalStatus === 'pending' || item.approvalStatus === 'rejected';
            const canReject =
              item.approvalStatus === 'pending' || item.approvalStatus === 'approved';
            const reasonInputId = `reject-reason-${item.slug}`;
            const paymentLabels = formatPaymentMethodLabels(item.paymentMethods);
            const hasCoordinates = item.lat !== null && item.lng !== null;

            return (
              <article
                key={item.slug}
                className="flex flex-col gap-4 rounded-card border border-line/25 bg-surface p-5 shadow-card"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <BusinessThumbnail name={item.name} photoUrl={item.photoUrl} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl leading-tight font-bold text-ink">
                        {item.name}
                      </h2>
                      <span
                        className={cx(
                          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold',
                          pill.className,
                        )}
                      >
                        {pill.label}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-medium text-muted-strong">
                      {item.category.name} · {item.locality.name}, {item.locality.province}
                    </p>

                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-ink">{item.description}</p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span>
                        Dueño:{' '}
                        <strong className="font-semibold text-ink">
                          {item.owner.name
                            ? `${item.owner.name} (${item.owner.email})`
                            : item.owner.email}
                        </strong>
                      </span>
                      <span>Alta: {formatCreatedAt(item.createdAt)}</span>
                    </div>

                    <div className="mt-3 flex flex-col gap-2 rounded-field border border-line/20 bg-paper/60 px-3.5 py-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {item.contactChannels.length === 0 ? (
                          <span className="text-muted">Sin canales de contacto</span>
                        ) : (
                          item.contactChannels.map((channel) => {
                            const { href, label } = buildContactChannelLink(channel);
                            return (
                              <span
                                key={`${channel.type}-${channel.value}`}
                                className="inline-flex items-center gap-1"
                              >
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:decoration-brand dark:text-brand-light dark:decoration-brand-light/40 dark:hover:decoration-brand-light"
                                >
                                  {label}
                                </a>
                                {!channel.isPublic && <span className="text-muted">(oculto)</span>}
                              </span>
                            );
                          })
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cx(
                            'inline-flex items-center rounded-full px-2 py-0.5 font-semibold',
                            item.offersDelivery
                              ? 'bg-mint text-brand dark:text-mint-light'
                              : 'border border-line/30 bg-surface text-muted-strong',
                          )}
                        >
                          {item.offersDelivery ? 'Hace envíos' : 'Solo en local'}
                        </span>

                        {paymentLabels.map((label) => (
                          <span
                            key={label}
                            className="inline-flex items-center rounded-full border border-line/30 bg-surface px-2 py-0.5 font-medium text-ink"
                          >
                            {label}
                          </span>
                        ))}

                        {hasCoordinates ? (
                          <a
                            href={`https://www.google.com/maps?q=${item.lat},${item.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:decoration-brand dark:text-brand-light dark:decoration-brand-light/40 dark:hover:decoration-brand-light"
                          >
                            Ver ubicación en Google Maps
                          </a>
                        ) : (
                          <span className="ml-auto text-muted">Sin ubicación en el mapa</span>
                        )}
                      </div>
                    </div>

                    {item.approvalStatus === 'rejected' && item.rejectionReason && (
                      <div className="mt-3 rounded-field border border-ink/15 bg-alert/50 px-3.5 py-2.5 text-sm text-ink">
                        <strong>Motivo de rechazo:</strong> {item.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t border-line/20 pt-4">
                  {canApprove && (
                    <Button
                      variant="brand"
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleApprove(item.slug)}
                      className="rounded-field!"
                    >
                      {isBusy ? 'Procesando…' : 'Aprobar'}
                    </Button>
                  )}

                  {canReject && !isRejectFormOpen && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleOpenRejectForm(item.slug)}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-field border border-line/45 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isApproved ? 'Dar de baja' : 'Rechazar'}
                    </button>
                  )}
                </div>

                {isRejectFormOpen && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void handleConfirmReject(item.slug);
                    }}
                    className="flex flex-col gap-3 rounded-field border border-line/30 bg-paper/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={reasonInputId} className="text-sm font-semibold text-ink">
                        Motivo (opcional)
                      </label>
                      <span className="text-xs text-muted">
                        {rejectionReason.length}/{MAX_REJECTION_REASON_LENGTH}
                      </span>
                    </div>

                    <input
                      id={reasonInputId}
                      type="text"
                      maxLength={MAX_REJECTION_REASON_LENGTH}
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      placeholder={
                        isApproved
                          ? 'Motivo para avisarle al dueño (opcional)'
                          : 'Ej. Falta completar los datos de contacto.'
                      }
                      disabled={isBusy}
                      className="min-h-11 w-full rounded-field border border-line/45 bg-surface px-3.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none disabled:opacity-50"
                    />

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-field bg-alert px-4 text-sm font-bold text-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isBusy
                          ? isApproved
                            ? 'Dando de baja…'
                            : 'Rechazando…'
                          : isApproved
                            ? 'Confirmar baja'
                            : 'Confirmar rechazo'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={handleCancelRejectForm}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-field border border-line/40 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
