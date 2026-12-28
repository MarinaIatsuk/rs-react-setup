import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ProductCard } from '../features/products/ProductCard';
import { CartItemRow } from '../features/cart/CartItemRow';
import { CartFlyout } from '../features/cart/CartFlyout';
import { CartPage } from '../features/cart/CartPage';
import { Header } from '../components/Header';
import { addItem } from '../features/cart/cartSlice';
import { makeStore, mockProduct, mockProduct2, renderWithProviders } from './testUtils';

const cartItem = {
  id: 1,
  title: mockProduct.title,
  price: mockProduct.price,
  image: mockProduct.image,
  quantity: 2,
};

describe('ProductCard', () => {
  it('renders title, category, price and dispatches addItem on click', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductCard product={mockProduct} />);
    expect(screen.getByText(mockProduct.title)).toBeInTheDocument();
    expect(screen.getByText(mockProduct.category)).toBeInTheDocument();
    expect(screen.getByText('$10.00')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: mockProduct.title })).toHaveAttribute(
      'src',
      mockProduct.image,
    );

    await user.click(screen.getByTestId('add-to-cart-1'));
    expect(store.getState().cart.items[1].quantity).toBe(1);
  });
});

describe('CartItemRow', () => {
  it('renders the item and wires increment / decrement / remove', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<CartItemRow item={cartItem} />, {
      store: makeStore({ cart: { items: { 1: cartItem } } }),
    });

    expect(screen.getByTestId('cart-item-1')).toBeInTheDocument();
    expect(screen.getByTestId('qty-1')).toHaveTextContent('2');

    await user.click(screen.getByTestId('inc-1'));
    expect(store.getState().cart.items[1].quantity).toBe(3);

    await user.click(screen.getByTestId('dec-1'));
    await user.click(screen.getByTestId('dec-1'));
    expect(store.getState().cart.items[1].quantity).toBe(1);

    // decrement at 1 removes the row from the store
    await user.click(screen.getByTestId('dec-1'));
    expect(store.getState().cart.items[1]).toBeUndefined();
  });

  it('remove button deletes the item', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<CartItemRow item={cartItem} />, {
      store: makeStore({ cart: { items: { 1: cartItem } } }),
    });
    await user.click(screen.getByTestId('remove-1'));
    expect(store.getState().cart.items).toEqual({});
  });
});

describe('CartFlyout', () => {
  it('shows the empty state and $0.00 total when the cart is empty', () => {
    renderWithProviders(<CartFlyout open onClose={() => {}} />);
    expect(screen.getByTestId('cart-flyout')).toBeInTheDocument();
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$0.00');
    expect(screen.getByText('Your Cart (0)')).toBeInTheDocument();
  });

  it('lists items with a computed total and calls onClose', async () => {
    const user = userEvent.setup();
    let closed = false;
    const store = makeStore();
    store.dispatch(addItem(mockProduct));
    store.dispatch(addItem(mockProduct));
    renderWithProviders(
      <CartFlyout
        open
        onClose={() => {
          closed = true;
        }}
      />,
      { store },
    );

    expect(screen.getByText('Your Cart (2)')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$20.00');
    expect(screen.getByTestId('qty-1')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Close cart' }));
    expect(closed).toBe(true);
  });

  it('is hidden (no --open class) when closed', () => {
    renderWithProviders(<CartFlyout open={false} onClose={() => {}} />);
    const flyout = screen.getByTestId('cart-flyout');
    expect(flyout.className).not.toContain('cart-flyout--open');
    expect(flyout).not.toHaveAttribute('open');
  });
});

describe('CartPage', () => {
  it('shows the empty state with a link back to products', () => {
    renderWithProviders(<CartPage />);
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse products/u })).toHaveAttribute('href', '/');
  });

  it('renders items, the total, and clears the cart', async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(addItem(mockProduct));
    store.dispatch(addItem(mockProduct2));
    renderWithProviders(<CartPage />, { store });

    expect(screen.getByText('Your Cart (2)')).toBeInTheDocument();
    expect(screen.getByText(/Total:/u)).toBeInTheDocument();
    expect(screen.getByTestId('cart-item-1')).toBeInTheDocument();
    expect(screen.getByTestId('cart-item-2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(store.getState().cart.items).toEqual({});
  });
});

describe('Header', () => {
  it('renders brand/nav/theme toggle and a cart button with the count', () => {
    const store = makeStore();
    store.dispatch(addItem(mockProduct));
    renderWithProviders(<Header />, { store });

    expect(screen.getByText(/Mini Shop/u)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/cart');
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
    const cartButton = screen.getByTestId('cart-button');
    expect(cartButton).toHaveTextContent('Cart (1)');
    expect(cartButton).toHaveAccessibleName('Open cart, 1 item');
  });

  it('uses the plural label and opens the flyout on click', async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(addItem(mockProduct));
    store.dispatch(addItem(mockProduct));
    renderWithProviders(<Header />, { store });

    const cartButton = screen.getByTestId('cart-button');
    expect(cartButton).toHaveAccessibleName('Open cart, 2 items');
    expect(screen.getByTestId('cart-flyout').className).not.toContain('cart-flyout--open');

    await user.click(cartButton);
    expect(screen.getByTestId('cart-flyout').className).toContain('cart-flyout--open');
  });
});
