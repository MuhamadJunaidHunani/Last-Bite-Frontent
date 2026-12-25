import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './Reducers';
import { CART_KEY } from './Slices/CartSlice';

export const store = configureStore({
  reducer: rootReducer,
});

let savedCart = store.getState().cart;
store.subscribe(() => {
  const { cart } = store.getState();
  if (cart === savedCart) return;
  savedCart = cart;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
});

export const dispatch = store.dispatch;
