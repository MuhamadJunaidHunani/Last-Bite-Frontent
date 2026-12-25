import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // index.html has already set this class from the saved choice or the system setting
  mode: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
};

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.mode = action.payload;
    },
  },
});

export const { setTheme } = themeSlice.actions;

export const themeReducer = themeSlice.reducer;
