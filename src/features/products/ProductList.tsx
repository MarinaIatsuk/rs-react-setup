import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  fetchProducts,
  selectProductsError,
  selectProductsItems,
  selectProductsStatus,
} from './productsSlice';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const items = useAppSelector(selectProductsItems);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  if (status === 'loading' || status === 'idle') {
    return <output>Loading products…</output>;
  }

  if (status === 'failed') {
    return <p role="alert">Could not load products: {error}</p>;
  }

  return (
    <section className="product-list" aria-label="Products">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
