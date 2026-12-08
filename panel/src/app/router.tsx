import { createBrowserRouter, type RouteObject } from 'react-router';
import { AdminModerationPage } from '../modules/admin-moderation';
import { LoginPage, ProtectedRoute, RegisterPage } from '../modules/auth';
import { BusinessStatusPage } from '../modules/business-status';
import { BusinessProfilePage } from '../modules/businesses';
import { OpeningHoursPage } from '../modules/opening-hours';
import { PanelLayout } from './layout/PanelLayout';
import { SessionRoot } from './layout/SessionRoot';
import { NotFoundPage } from './pages/NotFoundPage';

// Todas las rutas del panel en un solo lugar (D-32). Cada módulo exporta sus páginas desde su
// index.ts y se registran acá. Las URLs van en español porque las ve el usuario (D-29).
// Las rutas dentro de ProtectedRoute y PanelLayout requieren sesión y llevan el menú;
// /ingresar (US-13) y /registro (US-12) son públicas.
export const panelRoutes: RouteObject[] = [
  {
    Component: SessionRoot,
    children: [
      { path: '/ingresar', Component: LoginPage },
      { path: '/registro', Component: RegisterPage },
      {
        element: <ProtectedRoute allowedRoles={['owner']} />,
        children: [
          {
            Component: PanelLayout,
            children: [
              { index: true, Component: BusinessStatusPage },
              { path: '/mi-ficha', Component: BusinessProfilePage },
              { path: '/horarios', Component: OpeningHoursPage },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute allowedRoles={['admin']} />,
        children: [
          {
            Component: PanelLayout,
            children: [{ path: '/admin/solicitudes', Component: AdminModerationPage }],
          },
        ],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
];

export const router = createBrowserRouter(panelRoutes);
