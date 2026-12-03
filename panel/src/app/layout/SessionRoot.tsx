import { Outlet } from 'react-router';
import { SessionProvider } from '../../modules/auth';

export function SessionRoot() {
  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  );
}
