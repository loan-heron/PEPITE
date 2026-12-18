import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import { RequireAuth } from './features/auth/RequireAuth'
import ConversationPage from './pages/ConversationPage'
import FavoritesPage from './pages/FavoritesPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MessagesPage from './pages/MessagesPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilesPage from './pages/ProfilesPage'
import QuizPage from './pages/QuizPage'
import RouteError from './pages/RouteError'
import SignupPage from './pages/SignupPage'
import StudentProfilePage from './pages/StudentProfilePage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        // Route sans chemin : une erreur dans une page garde l'en-tête et le menu.
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'profils', element: <ProfilesPage /> },
          { path: 'quiz', element: <QuizPage /> },
          { path: 'profil/:id', element: <StudentProfilePage /> },
          {
            path: 'favoris',
            element: (
              <RequireAuth>
                <FavoritesPage />
              </RequireAuth>
            ),
          },
          {
            path: 'messagerie',
            element: (
              <RequireAuth>
                <MessagesPage />
              </RequireAuth>
            ),
          },
          {
            path: 'messagerie/:id',
            element: (
              <RequireAuth>
                <ConversationPage />
              </RequireAuth>
            ),
          },
          { path: 'connexion', element: <LoginPage /> },
          { path: 'inscription', element: <SignupPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
