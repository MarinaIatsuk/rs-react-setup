/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { Link, NavLink, Outlet, Route, Routes, Navigate, useSearchParams } from 'react-router';
import { CharacterList } from '../../CharacterList/CharacterList';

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

  if (rawPage === null || !/^[1-9]\d*$/u.test(rawPage) || !Number.isSafeInteger(page)) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', '1');

    return <Navigate to={{ search: `?${nextParams.toString()}` }} replace />;
  }

  return (
    <>
      <h1>Character Catalog</h1>
      <p>Page {page}</p>
      <CharacterList
        key={page}
        page={page}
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
