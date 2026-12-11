import {configureStore} from '@reduxjs/toolkit';
import {baseApi} from '../shared/api/baseApi';
import {sessionReducer} from '../shared/api/session';

export const createStore = () =>
  configureStore({
    reducer: {[baseApi.reducerPath]: baseApi.reducer, session: sessionReducer},
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
