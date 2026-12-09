import { Card } from '@/shared/ui/Card';
import { resolveContactLinks } from '../domain/business-contact';
import type { ContactChannel } from '../schemas/business-detail.schema';

type BusinessContactCardProps = {
  channels: readonly ContactChannel[];
  directionsUrl: string | null;
};

function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.25" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Bloque de contacto de la ficha (US-10): muestra WhatsApp e Instagram juntos arriba y "Cómo
// llegar" separado abajo. Si no hay ningún enlace HTTPS válido, no se renderiza la tarjeta vacía.
export function BusinessContactCard({ channels, directionsUrl }: BusinessContactCardProps) {
  const {
    whatsappUrl,
    instagramUrl,
    directionsUrl: safeDirectionsUrl,
  } = resolveContactLinks(channels, directionsUrl);

  const hasDirectChannels = Boolean(whatsappUrl || instagramUrl);
  if (!hasDirectChannels && !safeDirectionsUrl) {
    return null;
  }

  return (
    <Card
      as="section"
      tone="sand"
      aria-labelledby="contacto-titulo"
      className="flex flex-col gap-3.5 border border-line/20 p-5 shadow-card md:p-5"
    >
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-bold tracking-wider text-brand uppercase dark:text-brand-light">
          Contacto
        </p>
        <h2 id="contacto-titulo" className="text-lg leading-snug font-bold tracking-tight">
          Hablá directo con el local
        </h2>
        <p className="text-sm text-muted-strong">
          Hacé tu consulta o tu pedido por el canal que prefieras.
        </p>
      </div>

      {hasDirectChannels && (
        <div className="flex flex-col gap-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 text-sm font-bold text-accent transition-[transform,opacity] duration-150 hover:opacity-90 motion-safe:active:scale-[0.98]"
            >
              <WhatsAppIcon />
              Escribir por WhatsApp
            </a>
          )}
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line/35 bg-surface px-4 text-sm font-bold text-ink transition-[transform,background-color,border-color] duration-150 hover:border-brand/40 hover:bg-paper motion-safe:active:scale-[0.98]"
            >
              <InstagramIcon />
              Ver Instagram
            </a>
          )}
        </div>
      )}

      {safeDirectionsUrl && (
        <div className={hasDirectChannels ? 'mt-1 border-t border-line/20 pt-3' : undefined}>
          <a
            href={safeDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-brand/30 bg-surface px-4 text-sm font-bold text-brand transition-[transform,background-color,border-color] duration-150 hover:border-brand hover:bg-paper motion-safe:active:scale-[0.98] dark:border-brand-light/35 dark:text-brand-light dark:hover:border-brand-light"
          >
            <MapPinIcon />
            Cómo llegar
          </a>
        </div>
      )}
    </Card>
  );
}
