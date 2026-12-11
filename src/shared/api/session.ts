import {createAction, createReducer} from '@reduxjs/toolkit';

/** A request was rejected with 401 although the user had been logged in. */
export const sessionExpired = createAction('session/expired');
/** The user logged in again, so the notice about the ended session is no longer needed. */
export const sessionRestored = createAction('session/restored');

export const sessionReducer = createReducer({expired: false}, (builder) => {
  builder
    .addCase(sessionExpired, () => ({expired: true}))
    .addCase(sessionRestored, () => ({expired: false}));
});

export const selectSessionExpired = (state: {session: {expired: boolean}}) => state.session.expired;
