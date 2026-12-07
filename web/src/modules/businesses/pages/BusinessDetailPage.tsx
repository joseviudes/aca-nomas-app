import { notFound } from 'next/navigation';
import { ApiError } from '@/shared/api/api-error';
import { getBusiness } from '../api/businesses.api';
import { BusinessContactCard } from '../components/BusinessContactCard';
import { BusinessDetailBody, BusinessDetailHeader } from '../components/BusinessDetail';
import { BusinessDetailError } from '../components/BusinessDetailError';
import { BusinessLocationMap } from '../components/BusinessLocationMap';
import { BusinessReviewsSection } from '../components/BusinessReviewsSection';
import { businessDetailPath } from '../domain/business-display';
import { parseDirectionsCoords } from '../domain/map-bounds';

// Ficha pública (US-08, US-09, US-10, US-11 y US-17). En móvil prioriza el contacto arriba de los
// horarios y pagos sin duplicar enlaces en el DOM; en escritorio mantiene 2 columnas.
export async function BusinessDetailPage({ slug }: { slug: string }) {
  let business;

  try {
    business = await getBusiness(slug);
  } catch (error) {
    // Un ApiError es un caso previsto. Lo demás es un error de programación y tiene que llegar al
    // manejador de errores de Next.
    if (!(error instanceof ApiError)) throw error;

    // notFound() funciona lanzando: va en el catch, nunca dentro del try, que se lo tragaría.
    if (error.code === 'BUSINESS_NOT_FOUND') notFound();

    return <BusinessDetailError code={error.code} retryHref={businessDetailPath(slug)} />;
  }

  // La hora se lee recién acá, después del pedido sin caché: con cacheComponents, leer el reloj
  // antes de algo dinámico haría que Next la congele al prerenderizar. Va por parámetro a los
  // componentes para que el texto de estado salga de una sola hora, la del servidor.
  const now = new Date();
  const coords = parseDirectionsCoords(business.directionsUrl);

  return (
    <article className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
      <div className="order-1 lg:col-start-1 lg:row-start-1">
        <BusinessDetailHeader business={business} now={now} />
      </div>

      <aside className="order-2 lg:col-start-2 lg:row-start-1">
        <BusinessContactCard channels={business.channels} directionsUrl={business.directionsUrl} />
      </aside>

      <div className="order-3 lg:col-start-1 lg:row-start-2">
        <BusinessDetailBody business={business} />
      </div>

      {coords && (
        <div className="order-4 lg:col-start-2 lg:row-start-2">
          <BusinessLocationMap
            slug={business.slug}
            name={business.name}
            state={business.status.state}
            lat={coords.lat}
            lng={coords.lng}
            localityName={`${business.locality.name}, ${business.locality.province}`}
          />
        </div>
      )}

      <div className="order-5 lg:col-start-1 lg:row-start-3">
        <BusinessReviewsSection
          slug={business.slug}
          initialRatingAverage={business.ratingAverage}
          initialRatingCount={business.ratingCount}
        />
      </div>
    </article>
  );
}
