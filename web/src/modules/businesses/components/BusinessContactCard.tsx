import { Card } from '@/shared/ui/Card';
import { resolveContactLinks } from '../domain/business-contact';
import { businessDetailPath } from '../domain/business-display';
import type { ContactChannel } from '../schemas/business-detail.schema';
import { CopyLinkButton } from './CopyLinkButton';

type BusinessContactCardProps = {
  slug: string;
  channels: readonly ContactChannel[];
  directionsUrl: string | null;
};

// Bloque de contacto de la ficha (US-10): usa los enlaces ya armados por la API (D-67) y el botón
// para copiar el enlace. Los canales sin enlace HTTPS válido y "Cómo llegar" sin ubicación se omiten.
export function BusinessContactCard({ slug, channels, directionsUrl }: BusinessContactCardProps) {
  const {
    whatsappUrl,
    instagramUrl,
    directionsUrl: safeDirectionsUrl,
  } = resolveContactLinks(channels, directionsUrl);

  return (
    <Card as="aside" tone="brand" aria-labelledby="contacto-titulo" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="caps-label text-accent">Contacto</p>
        <h2 id="contacto-titulo" className="font-display text-3xl leading-none md:text-4xl">
          Hablá directo con el local
        </h2>
        <p className="text-base text-paper">
          Hacé tu consulta o tu pedido por el canal que prefieras.
        </p>
      </div>

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-5 text-base font-bold text-ink"
        >
          Escribir por WhatsApp
        </a>
      )}

      <div className="flex flex-col gap-2.5">
        {instagramUrl && (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full border-2 border-paper px-5 text-base font-bold text-paper"
          >
            Ver Instagram
          </a>
        )}
        {safeDirectionsUrl && (
          <a
            href={safeDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full border-2 border-paper px-5 text-base font-bold text-paper"
          >
            Cómo llegar
          </a>
        )}
        <CopyLinkButton path={businessDetailPath(slug)} surface="brand" />
      </div>
    </Card>
  );
}
