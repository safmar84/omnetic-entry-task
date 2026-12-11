import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

/**
 * One API slice for the whole app. Entities add their endpoints with injectEndpoints.
 * Requests go to /api on the same origin (Vite proxies them to the backend),
 * so the browser sends the session cookie automatically.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'same-origin',
    prepareHeaders: (headers) => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Me', 'Todo'],
  endpoints: () => ({}),
});
