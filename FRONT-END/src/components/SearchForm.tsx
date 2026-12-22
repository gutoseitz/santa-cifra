import { useNavigate, useSearchParams } from "react-router";

const SearchForm = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";

  const search = (data: FormData) => {
    const text = String(data.get("q")).trim();
    if (text) navigate(`/search?q=${encodeURIComponent(text)}`);
  };

  return (
    <search className="w-full sm:max-w-sm">
      <form
        key={query}
        className="flex"
        onSubmit={(event) => {
          event.preventDefault();
          search(new FormData(event.currentTarget));
        }}
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar música, autor ou trecho"
          placeholder="Música, autor ou trecho"
          className="border-line bg-panel placeholder:text-muted min-w-0 flex-1 rounded-l-lg border px-4 py-2"
        />
        <button className="bg-gold text-nave rounded-r-lg px-4 font-semibold hover:bg-white">
          Buscar
        </button>
      </form>
    </search>
  );
};

export default SearchForm;
