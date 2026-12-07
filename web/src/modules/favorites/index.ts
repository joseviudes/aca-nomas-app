// Lo único que se importa del módulo desde fuera (D-31).
export { listFavorites } from './api/favorites.api';
export { FavoriteButton } from './components/FavoriteButton';
export { FavoritesProvider, useFavorites } from './hooks/favorites-context';
export { favoriteItemSchema, type FavoriteItem } from './schemas/favorites.schema';
