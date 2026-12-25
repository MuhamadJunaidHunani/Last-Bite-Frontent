import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  userLoading: true,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setLogout: (state) => {
      state.user = null;
      state.userLoading = false;
      localStorage.removeItem('JWT_TOKEN');
    },
    setUserLoading: (state, action) => {
      state.userLoading = action.payload;
    },
  },
});

export const { setUser, setLogout, setUserLoading } = userSlice.actions;

export const userReducer = userSlice.reducer;
