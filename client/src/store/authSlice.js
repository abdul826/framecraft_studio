import { createSlice } from '@reduxjs/toolkit';
import { authApi } from './api/authApi.js';

const authSlice = createSlice({
  name: 'auth',
  initialState: { csrfToken: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
        state.csrfToken = payload.csrfToken;
      })
      .addMatcher(authApi.endpoints.getMe.matchFulfilled, (state, { payload }) => {
        state.csrfToken = payload.csrfToken;
      })
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.csrfToken = null;
      });
  },
});

export const authReducer = authSlice.reducer;
