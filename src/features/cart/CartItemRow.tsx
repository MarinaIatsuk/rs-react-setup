import { useAppDispatch } from '../../app/hooks';
import { decrementQuantity, incrementQuantity, removeItem, type CartItem } from './cartSlice';
import { formatPrice } from '../../utils/format';

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const dispatch = useAppDispatch();

  return (
    <li className="cart-item" data-testid={`cart-item-${item.id}`}>
      <img className="cart-item__image" src={item.image} alt={item.title} />
      <div className="cart-item__info">
        <span className="cart-item__title">{item.title}</span>
        <span className="cart-item__price">{formatPrice(item.price)}</span>
      </div>
      <div className="cart-item__controls">
        <button
          type="button"
          aria-label={`Decrease quantity of ${item.title}`}
          data-testid={`dec-${item.id}`}
          onClick={() => dispatch(decrementQuantity(item.id))}
        >
          −
        </button>
        <span className="cart-item__qty" data-testid={`qty-${item.id}`}>
          {item.quantity}
        </span>
        <button
          type="button"
          aria-label={`Increase quantity of ${item.title}`}
          data-testid={`inc-${item.id}`}
          onClick={() => dispatch(incrementQuantity(item.id))}
        >
          +
        </button>
        <button
          type="button"
          aria-label={`Remove ${item.title} from cart`}
          data-testid={`remove-${item.id}`}
          onClick={() => dispatch(removeItem(item.id))}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
