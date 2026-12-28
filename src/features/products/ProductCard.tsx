import { useAppDispatch } from '../../app/hooks';
import { addItem } from '../cart/cartSlice';
import type { Product } from '../../types';
import { formatPrice } from '../../utils/format';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="product-card">
      <img className="product-card__image" src={product.image} alt={product.title} loading="lazy" />
      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__category">{product.category}</p>
      <p className="product-card__price">{formatPrice(product.price)}</p>
      <button
        type="button"
        data-testid={`add-to-cart-${product.id}`}
        onClick={() => dispatch(addItem(product))}
      >
        Add to cart
      </button>
    </article>
  );
}
