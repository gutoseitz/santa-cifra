import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import AuthorPage from "./pages/AuthorPage";
import Home from "./pages/Home";
import LiturgicalSongs from "./pages/LiturgicalSongs";
import Liturgy from "./pages/Liturgy";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import SavedSheets from "./pages/SavedSheets";
import Review from "./pages/Review";
import Search from "./pages/Search";
import SongPage from "./pages/SongPage";

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: "/", element: <Home /> },
        { path: "/song/:slug", element: <SongPage /> },
        { path: "/author/:slug", element: <AuthorPage /> },
        { path: "/liturgy", element: <Liturgy /> },
        { path: "/songs", element: <LiturgicalSongs /> },
        { path: "/saved", element: <SavedSheets /> },
        { path: "/review", element: <Review /> },
        { path: "/login", element: <Login /> },
        { path: "/search", element: <Search /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
