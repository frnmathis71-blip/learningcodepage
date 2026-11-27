/**
 * Routes de l'application (React Router).
 *
 * Les pages lourdes (exercice, bac à sable : Monaco + compilateur) sont
 * chargées à la demande avec lazy() : la page d'accueil et les cours restent
 * légers.
 */
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LanguagePage } from './pages/LanguagePage';
import { LessonPage } from './pages/LessonPage';
import { NotFoundPage } from './pages/NotFoundPage';

const ExercisePage = lazy(() => import('./pages/ExercisePage'));
const SandboxPage = lazy(() => import('./pages/SandboxPage'));

const loading = (el: ReactNode) => <Suspense fallback={<p className="page">Chargement…</p>}>{el}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/bac-a-sable', element: loading(<SandboxPage />) },
      { path: '/:language', element: <LanguagePage /> },
      { path: '/:language/:slug', element: <LessonPage /> },
      { path: '/:language/:slug/exercice', element: loading(<ExercisePage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
