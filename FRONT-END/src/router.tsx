import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import RequireAccount from "./components/RequireAccount";
import AuthorPage from "./pages/AuthorPage";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Invite from "./pages/Invite";
import LiturgicalSongs from "./pages/LiturgicalSongs";
import Liturgy from "./pages/Liturgy";
import ListPage from "./pages/ListPage";
import Lists from "./pages/Lists";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Prayers from "./pages/Prayers";
import Psalm from "./pages/Psalm";
import ResetPassword from "./pages/ResetPassword";
import SavedSheets from "./pages/SavedSheets";
import Review from "./pages/Review";
import Search from "./pages/Search";
import SongIndex from "./pages/SongIndex";
import SongPage from "./pages/SongPage";
import Tuner from "./pages/Tuner";

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: "/", element: <Home /> },
        { path: "/song/:slug", element: <SongPage /> },
        { path: "/author/:slug", element: <AuthorPage /> },
        { path: "/liturgy", element: <Liturgy /> },
        { path: "/psalm", element: <Psalm /> },
        { path: "/songs", element: <LiturgicalSongs /> },
        { path: "/songs/all", element: <SongIndex /> },
        {
          path: "/lists",
          element: (
            <RequireAccount>
              <Lists />
            </RequireAccount>
          ),
        },
        {
          path: "/lists/:id",
          element: (
            <RequireAccount>
              <ListPage />
            </RequireAccount>
          ),
        },
        { path: "/invite", element: <Invite /> },
        { path: "/tuner", element: <Tuner /> },
        { path: "/saved", element: <SavedSheets /> },
        { path: "/review", element: <Review /> },
        { path: "/prayers", element: <Prayers /> },
        { path: "/login", element: <Login /> },
        { path: "/forgot", element: <ForgotPassword /> },
        { path: "/reset", element: <ResetPassword /> },
        { path: "/search", element: <Search /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
