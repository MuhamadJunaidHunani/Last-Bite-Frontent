import { createSlice } from '@reduxjs/toolkit';
import { setLogout } from './UserSlice';

export const CART_KEY = 'LB_CART';
const empty = { shop: null, items: [] };

// The cart survives a reload
const saved = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) ?? empty;
  } catch {
    return empty;
  }
};

const limitFor = (listing) => Math.min(listing.maxPerOrder, listing.remaining);

// One shop per order: adding from another shop starts a new cart
export const cartSlice = createSlice({
  name: 'cart',
  initialState: saved,
  reducers: {
    addToCart: (state, { payload: { listing, quantity } }) => {
      if (state.shop?._id !== listing.seller._id) {
        state.shop = listing.seller;
        state.items = [];
      }
      const amount = Math.min(quantity, limitFor(listing));
      const existing = state.items.find((item) => item.listing._id === listing._id);
      if (existing) Object.assign(existing, { listing, quantity: amount });
      else state.items.push({ listing, quantity: amount });
    },
    setCartQuantity: (state, { payload: { id, quantity } }) => {
      if (quantity > 0) state.items = state.items.map((item) => (item.listing._id === id ? { ...item, quantity: Math.min(quantity, limitFor(item.listing)) } : item));
      else state.items = state.items.filter((item) => item.listing._id !== id);
      if (!state.items.length) state.shop = null;
    },
    // Brings prices and stock up to date, and drops what has gone
    syncCart: (state, { payload: listings }) => {
      state.items = state.items.flatMap((item) => {
        const listing = listings.find((entry) => entry._id === item.listing._id);
        return listing ? [{ listing, quantity: Math.min(item.quantity, limitFor(listing)) }] : [];
      });
      if (!state.items.length) state.shop = null;
    },
    clearCart: () => empty,
  },
  extraReducers: (builder) => {
    builder.addCase(setLogout, () => empty);
  },
});

export const { addToCart, setCartQuantity, syncCart, clearCart } = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

export const selectCartCount = (state) => state.cart.items.reduce((total, item) => total + item.quantity, 0);
export const selectCartTotal = (state) => state.cart.items.reduce((total, item) => total + item.quantity * item.listing.price, 0);
