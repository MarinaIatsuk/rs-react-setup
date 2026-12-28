import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProductList } from '../features/products/ProductList';
import { makeStore, mockProduct, renderWithProviders } from './testUtils';

describe('ProductList', () => {
  it('loads products from the local data source and renders cards', async () => {
    renderWithProviders(<ProductList />);
    // idle -> dispatches fetchProducts -> fulfilled with products.json data
    expect(await screen.findByText('Fjallraven Foldsack No. 1 Backpack')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Add to cart' }).length).toBeGreaterThan(0);
  });

  it('renders preloaded products without refetching', () => {
    const store = makeStore({
      products: { items: [mockProduct], status: 'succeeded', error: null },
    });
    renderWithProviders(<ProductList />, { store });
    expect(screen.getByText(mockProduct.title)).toBeInTheDocument();
  });

  it('shows a loading state while products are loading', () => {
    const store = makeStore({
      products: { items: [], status: 'loading', error: null },
    });
    renderWithProviders(<ProductList />, { store });
    expect(screen.getByRole('status')).toHaveTextContent(/Loading products/u);
  });

  it('shows an alert when loading failed', () => {
    const store = makeStore({
      products: { items: [], status: 'failed', error: 'Network down' },
    });
    renderWithProviders(<ProductList />, { store });
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load products: Network down');
  });
});
