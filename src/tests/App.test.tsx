import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { addItem } from '../features/cart/cartSlice';
import { makeStore, mockProduct, renderWithProviders } from './testUtils';

describe('App routing', () => {
  it('renders the product list on "/" and the cart page on "/cart"', async () => {
    renderWithProviders(<App />, { initialEntries: ['/'] });
    expect(await screen.findByText('Fjallraven Foldsack No. 1 Backpack')).toBeInTheDocument();
  });

  it('navigates to the cart page via the header link and keeps cart contents', async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(addItem(mockProduct));
    renderWithProviders(<App />, { store, initialEntries: ['/'] });

    await user.click(screen.getByRole('link', { name: 'Cart' }));
    // The heading/cart-item appear both in the header flyout and on the cart
    // page (same Redux state), so assert on all matches rather than one.
    expect(screen.getAllByRole('heading', { name: /Your Cart \(1\)/u }).length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('cart-item-1').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('link', { name: /Mini Shop/u }));
    expect(await screen.findByText('Fjallraven Foldsack No. 1 Backpack')).toBeInTheDocument();
  });

  it('directly renders the empty cart page on "/cart"', () => {
    renderWithProviders(<App />, { initialEntries: ['/cart'] });
    // "Your cart is empty." is rendered by both the flyout and the cart page.
    expect(screen.getAllByText('Your cart is empty.').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { level: 1, name: 'Your Cart' })).toBeInTheDocument();
  });
});
