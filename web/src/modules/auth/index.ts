// Lo único que se importa del módulo desde fuera (D-31).
export { AccountMenu } from './components/AccountMenu';
export { AuthModal, type AuthModalMode, type AuthModalProps } from './components/AuthModal';
export {
  AuthProvider,
  useAuth,
  type AuthModalOptions,
  type AuthStatus,
} from './hooks/auth-context';
export { LoginPage } from './pages/LoginPage';
export { RegisterPage } from './pages/RegisterPage';
export type { SessionUser } from './schemas/auth.schema';
