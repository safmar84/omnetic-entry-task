import {Navigate, Outlet} from 'react-router';
import {useCurrentUser} from '../entities/user/api';
import {Page} from '../shared/ui/Page';
import {ErrorMessage, Loading} from '../shared/ui/Status';

/** Pages for logged-in users. Without a session the user goes to the login page. */
export function RequireUser() {
  const {user, isLoading, error, refetch} = useCurrentUser();

  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    return (
      <Page>
        <ErrorMessage onRetry={refetch} />
      </Page>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

/**
 * Login and register. A logged-in user goes straight to the list.
 * The form shows while the session is checked: hiding it would remount it
 * and throw away what the user has typed.
 */
export function GuestOnly() {
  const {user} = useCurrentUser();

  return user ? <Navigate to="/" replace /> : <Outlet />;
}
