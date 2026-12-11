import {baseApi} from '../../shared/api/baseApi';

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
