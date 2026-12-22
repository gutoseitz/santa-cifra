import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import SearchForm from "./SearchForm";

const pages = [
  { to: "/", label: "Início" },
  { to: "/liturgy", label: "Liturgia diária" },
  { to: "/songs", label: "Cifras litúrgicas" },
  { to: "/login", label: "Login" },
];

const Layout = () => {
  return (
    <>
      <header className="border-line border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
          <Link
            to="/"
            className="font-display flex items-center gap-2 text-3xl leading-none font-bold"
          >
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="size-8"
            />
            SantaCifra
          </Link>
          <nav
            aria-label="Páginas"
            className="flex w-full flex-wrap gap-x-4 gap-y-1 text-sm sm:gap-x-5 sm:text-base md:mr-auto md:w-auto"
          >
            {pages.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className="hover:text-gold aria-[current]:text-gold font-semibold whitespace-nowrap"
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <SearchForm />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-44">
        <Outlet />
      </main>
      {/* Ao abrir um endereço direto a chave é sempre "default", então usamos o caminho. */}
      <ScrollRestoration
        getKey={({ key, pathname }) => (key === "default" ? pathname : key)}
      />
    </>
  );
};

export default Layout;
