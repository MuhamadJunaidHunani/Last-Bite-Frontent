import { createContext, useContext } from 'react';

export const CartContext = createContext(null);

const useCart = () => useContext(CartContext);

export default useCart;
