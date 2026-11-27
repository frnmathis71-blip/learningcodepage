/**
 * Routes de l'application (React Router).
 *
 * Les pages lourdes (bac à sable, exercices) sont chargées à la demande
 * avec lazy() : l'accueil et les cours restent légers.
 */
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout';
import { ContentPage } from './pages/ContentPage';
import { CreditsPage } from './pages/CreditsPage';
import { HomePage } from './pages/HomePage';

const SandboxPage = lazy(() => import('./pages/SandboxPage'));

const loading = (el: ReactNode) => <Suspense fallback={<p className="page">Chargement…</p>}>{el}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/bac-a-sable', element: loading(<SandboxPage />) },
      { path: '/credits', element: <CreditsPage /> },
      // Tout le reste : catégories, parcours, cours, exercices (voir ContentPage).
      { path: '*', element: <ContentPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
