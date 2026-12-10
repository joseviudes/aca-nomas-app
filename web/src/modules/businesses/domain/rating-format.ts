import type { FavoriteItem } from '@/modules/favorites';
import type { BusinessListItem } from '../schemas/business-list.schema';

// Formatea el promedio con coma decimal fija (ej. 4.8 → "4,8") sin depender del locale del runtime.
export function formatRatingAverage(average: number): string {
  return average.toFixed(1).replace('.', ',');
}

export function formatReviewCount(count: number): string {
  return count === 1 ? '1 calificación' : `${count} calificaciones`;
}

// Adapta un favorito guardado a la forma que espera BusinessCard.
export function favoriteToBusinessListItem(favorite: FavoriteItem): BusinessListItem {
  return {
    slug: favorite.slug,
    name: favorite.name,
    category: favorite.category,
    locality: favorite.locality,
    photoUrl: favorite.photoUrl,
    status: favorite.status,
    lat: null,
    lng: null,
    distanceMeters: null,
    distanceFormatted: null,
    offersDelivery: favorite.offersDelivery,
    ratingAverage: favorite.ratingAverage,
    ratingCount: favorite.ratingCount,
  };
}

// Traduce códigos de error de reseñas a mensajes claros para el vecino.
export function getReviewErrorMessage(code: string | null): string {
  switch (code) {
    case 'CANNOT_REVIEW_OWN_BUSINESS':
      return 'No podés calificar tu propio negocio.';
    case 'UNAUTHORIZED':
      return 'Tu sesión venció. Volvé a iniciar sesión para guardar tu calificación.';
    case 'VALIDATION_ERROR':
      return 'Elegí entre 1 y 5 estrellas y revisá que el comentario no supere los 500 caracteres.';
    case 'NETWORK_ERROR':
      return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    default:
      return 'No pudimos actualizar tu calificación en este momento. Intentá de nuevo.';
  }
}
