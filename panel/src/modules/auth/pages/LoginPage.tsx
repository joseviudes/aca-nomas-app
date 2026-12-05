import { Navigate, useLocation } from 'react-router';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { LoginForm } from '../components/LoginForm';
import { getSafeRedirectPath } from '../domain/redirect-path';
import { useSession } from '../hooks/session-context';
import { useLogin } from '../hooks/use-login';

export function LoginPage() {
  const { status } = useSession();
  const location = useLocation();
  const { isSubmitting, apiError, submitLogin } = useLogin();

  if (status === 'authenticated') {
    return <Navigate to={getSafeRedirectPath(location.state)} replace />;
  }

  return (
    <AuthSplitLayout
      activeTab="login"
      title="Hola de nuevo"
      subtitle="Ingresá con tu correo para administrar tu ficha."
    >
      <LoginForm onSubmit={submitLogin} isSubmitting={isSubmitting} apiError={apiError} />
    </AuthSplitLayout>
  );
}
