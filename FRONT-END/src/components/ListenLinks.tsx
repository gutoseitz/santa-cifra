type Props = { title: string; artist: string };

// Abre a busca, porque o site não guarda o endereço de cada gravação.
const ListenLinks = ({ title, artist }: Props) => {
  const search = encodeURIComponent(`${title} ${artist}`.trim());
  return [
    {
      label: "Ouvir no YouTube",
      url: `https://www.youtube.com/results?search_query=${search}`,
    },
    {
      label: "Ouvir no Spotify",
      url: `https://open.spotify.com/search/${search}`,
    },
  ].map(({ label, url }) => (
    <a
      key={label}
      href={url}
      target="_blank"
      rel="noreferrer"
      className="bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold"
    >
      {label}
    </a>
  ));
};

export default ListenLinks;
