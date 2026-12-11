import {Navigate, Outlet} from 'react-router';
import {useMeQuery} from '../entities/user/api';
import {hasStatus} from '../shared/lib/apiError';
import {Page} from '../shared/ui/Page';
import {ErrorMessage, Loading} from '../shared/ui/Status';

/** Pages for logged-in users. Without a session the user goes to the login page. */
export function RequireUser() {
  const {data: user, isLoading, error, refetch} = useMeQuery();

  if (isLoading) {
    return <Loading />;
  }
  if (error && !hasStatus(error, 401)) {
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
  const {data: user} = useMeQuery();

  return user ? <Navigate to="/" replace /> : <Outlet />;
}
