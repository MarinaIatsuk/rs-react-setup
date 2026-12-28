import { Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { ProductList } from './features/products/ProductList';
import { CartPage } from './features/cart/CartPage';

export function App() {
  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </main>
    </div>
  );
}
