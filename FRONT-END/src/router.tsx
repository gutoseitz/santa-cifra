import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import AuthorPage from "./pages/AuthorPage";
import Home from "./pages/Home";
import Liturgy from "./pages/Liturgy";
import NotFound from "./pages/NotFound";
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
        { path: "/search", element: <Search /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
