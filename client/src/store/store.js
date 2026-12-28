import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi.js';
import { authReducer } from './authSlice.js';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
  },
  middleware: (getDefault) => getDefault().concat(baseApi.middleware),
});
