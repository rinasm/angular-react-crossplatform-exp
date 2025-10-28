import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '@mfe/shared';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  token: undefined,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = undefined;
      state.isAuthenticated = false;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    setAuthState: (state, action: PayloadAction<AuthState>) => {
      return action.payload;
    },
  },
});

export const { login, logout, updateUser, setAuthState } = authSlice.actions;
export default authSlice.reducer;
