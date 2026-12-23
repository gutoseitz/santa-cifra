import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import AuthorPage from "./pages/AuthorPage";
import Home from "./pages/Home";
import LiturgicalSongs from "./pages/LiturgicalSongs";
import Liturgy from "./pages/Liturgy";
import ListPage from "./pages/ListPage";
import Lists from "./pages/Lists";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import SavedSheets from "./pages/SavedSheets";
import Review from "./pages/Review";
import Search from "./pages/Search";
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
        { path: "/songs", element: <LiturgicalSongs /> },
        { path: "/lists", element: <Lists /> },
        { path: "/lists/:id", element: <ListPage /> },
        { path: "/tuner", element: <Tuner /> },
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
