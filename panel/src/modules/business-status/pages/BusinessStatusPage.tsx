import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { env } from '../../../config/env';
import { Button } from '../../../shared/ui/Button';
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  StoreIcon,
} from '../../../shared/ui/PanelIcons';
import { BusinessStatusBadge } from '../components/BusinessStatusBadge';
import { BusinessStatusCard } from '../components/BusinessStatusCard';
import {
  useOptionalOwnerBusinessContext,
  type OwnerBusinessContextValue,
} from '../hooks/owner-business-context';
import { useBusinessStatus } from '../hooks/use-business-status';

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AN';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
}

function ListingPreviewThumbnail({
  name,
  photoUrl,
}: {
  name: string;
  photoUrl: string | null | undefined;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const activeUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null;

  return (
    <div className="flex aspect-[16/11] w-24 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-brand/15 bg-brand/15 font-display text-lg font-bold text-brand sm:w-28 dark:border-brand-light/25 dark:bg-mint dark:text-mint-light">
      {activeUrl ? (
        <img
          src={activeUrl}
          alt=""
          onError={() => setFailedUrl(activeUrl)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
}

const COPY_FEEDBACK_MS = 2000;

function formatRatingSummary(average: number, count: number): string {
  const formattedAverage = average.toFixed(1).replace('.', ',');
  const countLabel = count === 1 ? '1 calificación' : `${count} calificaciones`;
  return `${formattedAverage} · ${countLabel}`;
}

function BusinessStatusView({ state }: { state: OwnerBusinessContextValue }) {
  const {
    viewState,
    snapshot,
    loadError,
    actionError,
    actionSuccess,
    pendingAction,
    saveStatusChanges,
    clearFeedback,
    retry,
  } = state;

  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isApproved = snapshot?.business.approvalStatus === 'approved';
  const publicBusinessUrl =
    snapshot && isApproved
      ? `${env.VITE_WEB_URL}/negocios/${encodeURIComponent(snapshot.business.slug)}`
      : null;

  async function handleCopyPublicLink() {
    if (!publicBusinessUrl || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(publicBusinessUrl);
      setCopiedLink(true);
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedLink(false);
        copyTimerRef.current = null;
      }, COPY_FEEDBACK_MS);
    } catch {
      // Si el navegador bloquea el portapapeles, no rompemos la vista.
    }
  }

  const localityName = snapshot?.business.locality?.name ?? null;
  const cardMetaParts = [
    localityName,
    snapshot?.business.offersDelivery ? 'Entregas a domicilio' : null,
  ].filter((part): part is string => Boolean(part));

  const ratingCount = snapshot?.business.ratingCount ?? 0;
  const ratingAverage = snapshot?.business.ratingAverage ?? null;
  const hasRating = ratingCount > 0 && ratingAverage !== null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="caps-label text-muted-strong">Inicio</span>
          <h1 className="mt-0.5 font-display text-3xl leading-tight font-bold tracking-tight text-ink">
            {snapshot ? snapshot.business.name : 'Tu panel'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Controlá si estás abierto hoy y mantené tu ficha al día.
          </p>
        </div>

        {publicBusinessUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyPublicLink()}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-field border border-line/40 bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand"
            >
              {copiedLink ? (
                <CheckIcon className="text-brand dark:text-brand-light" />
              ) : (
                <CopyIcon />
              )}
              <span>{copiedLink ? 'Enlace copiado' : 'Copiar enlace'}</span>
            </button>
            {copiedLink && (
              <span role="status" className="sr-only">
                Enlace copiado
              </span>
            )}
            <a
              href={publicBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-field border border-line/40 bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand"
            >
              <span>Ver ficha pública</span>
              <ExternalLinkIcon />
            </a>
          </div>
        )}
      </div>

      {viewState === 'loading' && (
        <div
          role="status"
          className="rounded-card border border-line/25 bg-surface p-6 shadow-card"
        >
          <p className="text-base text-muted">Cargando el estado de tu negocio…</p>
        </div>
      )}

      {viewState === 'error' && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-surface p-6 shadow-card">
          <div
            role="alert"
            className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
          >
            {loadError ?? 'No pudimos cargar el estado de tu negocio.'}
          </div>
          <Button variant="brand" onClick={retry} className="rounded-field!">
            Reintentar
          </Button>
        </div>
      )}

      {viewState === 'empty' && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-sand/50 p-6 shadow-card">
          <p className="text-base text-ink">
            Todavía no creaste la ficha de tu negocio. Cargá tus datos para empezar a aparecer en
            AcáNomás y controlar tu estado desde acá.
          </p>
          <Link
            to="/mi-ficha"
            className="inline-flex min-h-11 items-center justify-center rounded-field bg-brand px-5 text-base font-bold text-on-brand transition-opacity hover:opacity-90 dark:bg-accent dark:text-accent-ink"
          >
            Crear mi ficha
          </Link>
        </div>
      )}

      {viewState === 'ready' && snapshot && (
        <>
          {snapshot.business.approvalStatus === 'pending' && (
            <section
              aria-label="Estado de revisión"
              className="flex flex-col gap-1.5 rounded-card border border-brand/20 bg-sand/70 p-5 shadow-card"
            >
              <span className="caps-label text-brand dark:text-brand-light">En revisión</span>
              <h2 className="font-display text-xl leading-tight font-bold text-ink">
                Tu negocio está en revisión
              </h2>
              <p className="text-sm leading-relaxed text-muted-strong">
                Revisamos cada comercio antes de publicarlo en AcáNomás. Mientras tanto podés
                completar tus horarios, foto y medios de pago.
              </p>
            </section>
          )}

          {snapshot.business.approvalStatus === 'rejected' && (
            <section
              role="alert"
              className="flex flex-col items-start gap-3 rounded-card border border-ink/20 bg-alert/80 p-5 shadow-card"
            >
              <div className="flex flex-col gap-1.5">
                <span className="caps-label text-ink">Acción requerida</span>
                <h2 className="font-display text-xl leading-tight font-bold text-ink">
                  Tu negocio necesita ajustes antes de publicarse
                </h2>
                {snapshot.business.rejectionReason && (
                  <p className="text-sm leading-relaxed text-ink">
                    <strong>Motivo:</strong> {snapshot.business.rejectionReason}
                  </p>
                )}
              </div>
              <Link
                to="/mi-ficha"
                className="inline-flex min-h-11 items-center justify-center rounded-field bg-brand px-4 text-sm font-bold text-on-brand transition-opacity hover:opacity-90 dark:bg-accent dark:text-accent-ink"
              >
                Editar datos y volver a enviar
              </Link>
            </section>
          )}

          <BusinessStatusCard
            status={snapshot.status}
            pendingAction={pendingAction}
            actionError={actionError}
            actionSuccess={actionSuccess}
            onSaveChanges={(changes) => void saveStatusChanges(changes)}
            onClearFeedback={clearFeedback}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="listing-preview-heading"
              className="flex flex-col justify-between gap-4 rounded-card border border-line/25 bg-surface p-5 shadow-card sm:p-6 lg:col-span-7"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id="listing-preview-heading" className="caps-label text-muted-strong">
                  Tu tarjeta en el listado
                </h2>
                {snapshot.business.category?.name && (
                  <span className="text-xs text-muted">{snapshot.business.category.name}</span>
                )}
              </div>

              <div className="flex items-start gap-4 rounded-field border border-line/20 bg-paper/60 p-3.5">
                <ListingPreviewThumbnail
                  name={snapshot.business.name}
                  photoUrl={snapshot.business.photoUrl}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-display text-lg font-bold text-ink">
                      {snapshot.business.name}
                    </h3>
                    <BusinessStatusBadge state={snapshot.status.state} size="compact" />
                  </div>

                  {snapshot.business.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted">
                      {snapshot.business.description}
                    </p>
                  )}

                  {cardMetaParts.length > 0 && (
                    <p className="mt-2 text-xs font-medium text-muted-strong">
                      {cardMetaParts.join(' · ')}
                    </p>
                  )}

                  {hasRating && publicBusinessUrl && (
                    <a
                      href={`${publicBusinessUrl}#calificaciones`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ver calificaciones en tu ficha pública"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline"
                    >
                      <span aria-hidden="true" className="text-brand dark:text-accent">
                        ★
                      </span>
                      <span>{formatRatingSummary(ratingAverage, ratingCount)}</span>
                      <span className="sr-only"> — Ver calificaciones en tu ficha pública</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted">
                <span>¿Querés cambiar la foto o descripción?</span>
                <Link
                  to="/mi-ficha"
                  className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline dark:text-brand-light"
                >
                  Ir a Mi ficha →
                </Link>
              </div>
            </section>

            <section
              aria-labelledby="shortcuts-heading"
              className="flex flex-col overflow-hidden rounded-card border border-line/25 bg-surface shadow-card lg:col-span-5"
            >
              <div className="border-b border-line/20 px-5 py-4">
                <h2 id="shortcuts-heading" className="caps-label text-muted-strong">
                  Qué podés actualizar
                </h2>
              </div>

              <div className="flex-1 divide-y divide-line/20">
                <Link
                  to="/mi-ficha"
                  className="group flex min-h-11 w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-mint/35"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-field bg-mint/70 text-brand dark:text-mint-light">
                      <StoreIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">Datos, foto y contacto</p>
                      <p className="truncate text-xs text-muted">Nombre, WhatsApp, pagos y mapa</p>
                    </div>
                  </div>
                  <ChevronRightIcon className="text-muted-strong transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to="/horarios"
                  className="group flex min-h-11 w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-mint/35"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-field bg-mint/70 text-brand dark:text-mint-light">
                      <ClockIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">Horarios de la semana</p>
                      <p className="truncate text-xs text-muted">Turnos de lunes a domingo</p>
                    </div>
                  </div>
                  <ChevronRightIcon className="text-muted-strong transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function StandaloneBusinessStatusPage() {
  const localState = useBusinessStatus();
  return <BusinessStatusView state={localState} />;
}

export function BusinessStatusPage() {
  const sharedState = useOptionalOwnerBusinessContext();
  if (sharedState) {
    return <BusinessStatusView state={sharedState} />;
  }
  return <StandaloneBusinessStatusPage />;
}
