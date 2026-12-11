import {baseApi} from '../../shared/api/baseApi';
import {hasStatus} from '../../shared/lib/apiError';

export type User = {
  id: number;
  username: string;
};

export type Credentials = {
  username: string;
  password: string;
};

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    me: build.query<User, void>({
      query: () => 'me',
      providesTags: ['Me'],
    }),
    login: build.mutation<User, Credentials>({
      query: (body) => ({url: 'login', method: 'POST', body}),
      // Only a successful call changes who is logged in. Refetching after an error
      // would remount the form and lose its error messages.
      invalidatesTags: (user) => (user ? ['Me', 'Todo'] : []),
    }),
    register: build.mutation<User, Credentials>({
      query: (body) => ({url: 'register', method: 'POST', body}),
      // Only a successful call changes who is logged in. Refetching after an error
      // would remount the form and lose its error messages.
      invalidatesTags: (user) => (user ? ['Me', 'Todo'] : []),
    }),
    logout: build.mutation<void, void>({
      query: () => ({url: 'logout', method: 'POST'}),
      // Forget everything cached for the previous user.
      async onQueryStarted(_, {dispatch, queryFulfilled}) {
        await queryFulfilled;
        dispatch(baseApi.util.resetApiState());
      },
    }),
  }),
});

export const {useMeQuery, useLoginMutation, useRegisterMutation, useLogoutMutation} = userApi;

/**
 * The logged-in user, or undefined once the session has ended.
 * RTK Query keeps the last good data when a refetch fails, so a 401 has to win over it.
 */
export function useCurrentUser() {
  const {data, isLoading, error, refetch} = useMeQuery();
  const sessionEnded = hasStatus(error, 401);

  return {
    user: sessionEnded ? undefined : data,
    isLoading,
    error: sessionEnded ? undefined : error,
    refetch,
  };
}
