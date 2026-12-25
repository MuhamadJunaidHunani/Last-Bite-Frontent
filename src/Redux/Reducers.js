import { combineReducers } from '@reduxjs/toolkit';
import { cartReducer } from './Slices/CartSlice';
import { themeReducer } from './Slices/ThemeSlice';
import { userReducer } from './Slices/UserSlice';

const rootReducer = combineReducers({
  user: userReducer,
  theme: themeReducer,
  cart: cartReducer,
});

export default rootReducer;
