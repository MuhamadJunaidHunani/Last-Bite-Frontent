import { createContext, useContext } from 'react';

export const CartContext = createContext(null);

// add(listing, quantity) asks first when the cart holds another shop's food
const useCart = () => useContext(CartContext);

export default useCart;
