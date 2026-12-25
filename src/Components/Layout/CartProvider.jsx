import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { CartContext } from '../../Helpers/UseCart';
import { addToCart } from '../../Redux/Slices/CartSlice';
import Button from '../Controls/Button';
import Sheet from '../Popups/Sheet';

// Adding to the cart goes through here, so a cart never mixes two shops
const CartProvider = ({ children }) => {
  const { shop, items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const [pending, setPending] = useState(null);

  const commit = useCallback(
    (listing, quantity) => {
      dispatch(addToCart({ listing, quantity }));
      toast.success('Added to your bag', { toastId: 'cart', autoClose: 1200 });
    },
    [dispatch]
  );

  const value = useMemo(() => {
    const quantityOf = (id) => items.find((item) => item.listing._id === id)?.quantity ?? 0;
    return {
      quantityOf,
      add: (listing, quantity) => {
        // Without a quantity, one more is added each time
        const amount = quantity ?? quantityOf(listing._id) + 1;
        if (amount > Math.min(listing.maxPerOrder, listing.remaining)) return toast.info(`That is the most you can get of ${listing.title}`, { toastId: 'limit' });
        if (shop && shop._id !== listing.seller._id) return setPending({ listing, quantity: amount });
        commit(listing, amount);
      },
    };
  }, [items, shop, commit]);

  const replace = () => {
    commit(pending.listing, pending.quantity);
    setPending(null);
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      <Sheet
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title="Start a new bag?"
        size="small"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" label="Keep my bag" action={() => setPending(null)} />
            <Button label="Start new" action={replace} />
          </div>
        }
      >
        <p className="text-sm text-lText">
          Your bag has food from <strong className="text-secondary">{shop?.name}</strong>. One order comes from one shop, so adding this will empty it first.
        </p>
      </Sheet>
    </CartContext.Provider>
  );
};

export default CartProvider;
