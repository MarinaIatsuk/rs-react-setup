import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearCart, selectCartCount, selectCartItems, selectCartTotal } from './cartSlice';
import { CartItemRow } from './CartItemRow';
import { formatPrice } from '../../utils/format';

export function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);
  const count = useAppSelector(selectCartCount);

  if (items.length === 0) {
    return (
      <section className="cart-page cart-page--empty" aria-label="Shopping cart">
        <h1>Your Cart</h1>
        <p>
          Your cart is empty. <Link to="/">Browse products →</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="cart-page" aria-label="Shopping cart">
      <h1>Your Cart ({count})</h1>
      <ul className="cart-page__items">
        {items.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>
      <div className="cart-page__footer">
        <strong>Total: {formatPrice(total)}</strong>
        <button type="button" onClick={() => dispatch(clearCart())}>
          Clear cart
        </button>
      </div>
    </section>
  );
}
