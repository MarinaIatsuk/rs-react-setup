/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import type { FormEvent } from 'react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useSearchParams } from 'react-router';
import { CharacterList } from '../CharacterList/CharacterList';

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
    <form onSubmit={handleSubmit}>
      <label htmlFor="character-search">Search characters</label>
      <input key={search} id="character-search" name="search" type="search" defaultValue={search} />
      <button type="submit">Search</button>
    </form>
  );
}

function Layout() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            Catalog
          </NavLink>{' '}
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

function CatalogPage() {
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

  if (rawPage === null || !/^[1-9]\d*$/u.test(rawPage) || !Number.isSafeInteger(page)) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', '1');

    return <Navigate to={{ search: `?${nextParams.toString()}` }} replace />;
  }

  return (
    <>
      <h1>Character Catalog</h1>
      <SearchForm search={search} onSearch={applySearch} />
      <p>Page {page}</p>
      <CharacterList
        key={JSON.stringify([page, search])}
        page={page}
        search={search}
        onPageChange={(nextPage) => {
          const nextParams = new URLSearchParams(searchParams);
          nextParams.set('page', String(nextPage));
          setSearchParams(nextParams);
        }}
      />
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
        <Route index element={<CatalogPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
