import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { selectCartCount } from '../features/cart/cartSlice';
import { CartFlyout } from '../features/cart/CartFlyout';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const [cartOpen, setCartOpen] = useState(false);
  const count = useAppSelector(selectCartCount);
  const itemLabel = count === 1 ? 'item' : 'items';

  return (
    <header className="header">
      <Link to="/" className="header__brand">
        🛒 Mini Shop
      </Link>
      <nav className="header__nav">
        <Link to="/">Products</Link>
        <Link to="/cart">Cart</Link>
      </nav>
      <div className="header__actions">
        <ThemeToggle />
        <button
          type="button"
          className="header__cart-button"
          aria-label={`Open cart, ${count} ${itemLabel}`}
          data-testid="cart-button"
          onClick={() => setCartOpen(true)}
        >
          Cart ({count})
        </button>
      </div>
      <CartFlyout open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
