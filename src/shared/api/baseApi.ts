import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import {sessionExpired} from './session';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'same-origin',
  prepareHeaders: (headers) => {
    headers.set('Accept', 'application/json');
    // CSRF protection: the backend rejects changes without this header,
    // and other sites cannot add it to a cross-site request.
    headers.set('X-Requested-With', 'XMLHttpRequest');
    return headers;
  },
});

/**
 * When any request answers 401, the session has ended (for example after an hour
 * of inactivity). Refreshing "Me" lets the route guard send the user to the login page.
 */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra
) => {
  const result = await rawBaseQuery(args, api, extra);
  const url = typeof args === 'string' ? args : args.url;

  if (result.error?.status === 401 && url !== 'me' && url !== 'login') {
    api.dispatch(sessionExpired());
    api.dispatch(baseApi.util.invalidateTags(['Me']));
  }

  return result;
};

/**
 * One API slice for the whole app. Entities add their endpoints with injectEndpoints.
 * Requests go to /api on the same origin (Vite proxies them to the backend),
 * so the browser sends the session cookie automatically.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Me', 'Todo'],
  endpoints: () => ({}),
});
