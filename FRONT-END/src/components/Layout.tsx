import { Link, Outlet, ScrollRestoration } from "react-router";
import SearchForm from "./SearchForm";

const Layout = () => {
  return (
    <>
      <header className="border-line border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4">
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
          <Link
            to="/liturgy"
            className="hover:text-gold font-semibold sm:mr-auto"
          >
            Liturgia diária
          </Link>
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
