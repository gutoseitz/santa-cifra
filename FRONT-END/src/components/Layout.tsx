import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { useAccount } from "../utils/account";
import ChristmasCorner from "./ChristmasCorner";
import MovedNotice from "./MovedNotice";
import SearchForm from "./SearchForm";

type Page = { to: string; label: string; short?: string };

const pages: Page[] = [
  { to: "/", label: "Início" },
  { to: "/liturgy", label: "Liturgia diária", short: "Liturgia" },
  { to: "/songs", label: "Cifras litúrgicas", short: "Cifras" },
  { to: "/prayers", label: "Orações" },
  { to: "/tuner", label: "Afinador" },
];

const Layout = () => {
  const { session } = useAccount();
  const loginLabel = session ? "Conta" : "Login";

  return (
    <>
      <MovedNotice />
      <header className="border-line border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
          <Link
            to="/"
            className="font-display flex items-center gap-2 text-3xl leading-none font-bold"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt=""
              className="size-8"
            />
            Tom da Missa
          </Link>
          <nav
            aria-label="Páginas"
            className="flex w-full flex-wrap gap-x-3 gap-y-1 text-sm sm:gap-x-5 sm:text-base md:mr-auto md:w-auto"
          >
            {[...pages, { to: "/login", label: loginLabel }].map(
              ({ to, label, short }: Page) => (
                <NavLink
                  key={to}
                  to={to}
                  className="hover:text-gold aria-[current]:text-gold font-semibold whitespace-nowrap"
                >
                  {short ? (
                    <>
                      <span className="sm:hidden">{short}</span>
                      <span className="max-sm:hidden">{label}</span>
                    </>
                  ) : (
                    label
                  )}
                </NavLink>
              ),
            )}
          </nav>
          <SearchForm />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-44">
        <Outlet />
      </main>
      <ChristmasCorner />
      {/* Ao abrir um endereço direto a chave é sempre "default", então usamos o caminho. */}
      <ScrollRestoration
        getKey={({ key, pathname }) => (key === "default" ? pathname : key)}
      />
    </>
  );
};

export default Layout;
