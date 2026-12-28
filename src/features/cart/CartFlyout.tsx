import { useAppSelector } from '../../app/hooks';
import { selectCartCount, selectCartItems, selectCartTotal } from './cartSlice';
import { CartItemRow } from './CartItemRow';
import { formatPrice } from '../../utils/format';

interface CartFlyoutProps {
  open: boolean;
  onClose: () => void;
}

export function CartFlyout({ open, onClose }: CartFlyoutProps) {
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);
  const count = useAppSelector(selectCartCount);

  return (
    <dialog
      // React renders `open={false}` on <dialog> as a present attribute, which
      // would leave the closed flyout intercepting clicks — drive the IDL
      // property directly instead.
      ref={(element) => {
        if (element) element.open = open;
      }}
      className={`cart-flyout${open ? ' cart-flyout--open' : ''}`}
      aria-label="Shopping cart"
      data-testid="cart-flyout"
    >
      <div className="cart-flyout__header">
        <h2>Your Cart ({count})</h2>
        <button type="button" aria-label="Close cart" onClick={onClose}>
          ✕
        </button>
      </div>

      {items.length === 0 ? (
        <p className="cart-flyout__empty">Your cart is empty.</p>
      ) : (
        <ul className="cart-flyout__items">
          {items.map((item) => (
            <CartItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}

      <div className="cart-flyout__footer">
        <span>Total:</span>
        <strong data-testid="cart-total">{formatPrice(total)}</strong>
      </div>
    </dialog>
  );
}
