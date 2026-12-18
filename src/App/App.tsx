import type { FormEvent } from 'react';
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from 'react-router';
import { CharacterDetails } from '../CharacterDetails/CharacterDetails';
import { CharacterList } from '../CharacterList/CharacterList';
import './App.css';

type SearchFormProps = {
  search: string;
  onSearch: (value: string) => void;
};

function SearchForm({ search, onSearch }: SearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSearch(String(formData.get('search') ?? '').trim());
  }

  return (
    <form className="catalog-search" onSubmit={handleSubmit}>
      <label htmlFor="character-search">Search characters</label>
      <input key={search} id="character-search" name="search" type="search" defaultValue={search} />
      <button type="submit">Search</button>
    </form>
  );
}

function Layout() {
  return (
    <>
      <header className="site-header">
        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            Catalog
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
    </>
  );
}

function withPage(searchParams: URLSearchParams, page: number): URLSearchParams {
  const nextParams = new URLSearchParams(searchParams);
  nextParams.set('page', String(page));
  return nextParams;
}

function CatalogPage() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = searchParams.get('page');
  const page = Number(rawPage);
  const search = searchParams.get('search') ?? '';

  function applySearch(nextSearch: string) {
    const nextParams = new URLSearchParams(searchParams);

    if (nextSearch) {
      nextParams.set('search', nextSearch);
    } else {
      nextParams.delete('search');
    }

    nextParams.set('page', '1');
    setSearchParams(nextParams);
  }

  function changePage(nextPage: number) {
    setSearchParams(withPage(searchParams, nextPage));
  }

  if (rawPage === null || !/^[1-9]\d*$/u.test(rawPage) || !Number.isSafeInteger(page)) {
    const correctedQuery = `?${withPage(searchParams, 1).toString()}`;
    return <Navigate to={{ pathname, search: correctedQuery }} replace />;
  }

  return (
    <>
      <h1>Character Catalog</h1>
      <SearchForm search={search} onSearch={applySearch} />
      <p>Page {page}</p>
      <div className="catalog-grid">
        <div className="catalog-results">
          <CharacterList
            key={JSON.stringify([page, search])}
            page={page}
            search={search}
            onPageChange={changePage}
          />
        </div>
        <Outlet />
      </div>
    </>
  );
}

function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <p>Author: Marina Iatsuk</p>
      <a href="https://rs.school/courses/reactjs">RS School React course</a>
    </>
  );
}

function NotFoundPage() {
  return (
    <>
      <h1>404 — Page not found</h1>
      <Link to="/">Back to catalog</Link>
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CatalogPage />}>
          <Route path="character/:id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
