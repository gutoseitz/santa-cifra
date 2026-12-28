import RecordingList from "../components/RecordingList";
import { songbookRecordings, type Recording } from "../data/recordings";

const initialOf = (title: string) =>
  title.normalize("NFD").charAt(0).toUpperCase();

const letters = new Map<string, Recording[]>();
for (const recording of songbookRecordings) {
  const letter = initialOf(recording.title);
  letters.set(letter, [...(letters.get(letter) ?? []), recording]);
}

const SongIndex = () => (
  <>
    <title>Lista de músicas | SantaCifra</title>
    <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
      Lista de músicas
    </h1>
    <p className="text-muted mt-3 max-w-2xl text-lg">
      {songbookRecordings.length} músicas para missa, grupos e encontros. Na
      página de cada uma há um atalho para procurar a cifra no Cifra Club.
    </p>

    <nav aria-label="Letra inicial" className="mt-6 flex flex-wrap gap-2">
      {[...letters.keys()].map((letter) => (
        <a
          key={letter}
          href={`#letra-${letter}`}
          className="bg-panel hover:bg-line grid size-11 place-items-center rounded-lg font-semibold"
        >
          {letter}
        </a>
      ))}
    </nav>

    {[...letters].map(([letter, recordings]) => (
      <section
        key={letter}
        id={`letra-${letter}`}
        className="mt-10 scroll-mt-4"
      >
        <h2 className="font-display mb-4 text-3xl font-semibold">{letter}</h2>
        <RecordingList recordings={recordings} />
      </section>
    ))}
  </>
);

export default SongIndex;
