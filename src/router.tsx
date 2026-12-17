import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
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
          { path: 'connexion', element: <LoginPage /> },
          { path: 'inscription', element: <SignupPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
