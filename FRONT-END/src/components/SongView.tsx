import { useState, type ReactNode } from "react";
import type { Song } from "../data/songs";
import { songChords, transposeChord, transposeKey } from "../utils/chords";
import { useAutoScroll } from "../utils/useAutoScroll";
import ChordDiagram from "./ChordDiagram";
import SongHeading from "./SongHeading";
import SongSheet from "./SongSheet";
import SongToolbar from "./SongToolbar";

type Props = {
  song: Pick<Song, "slug" | "title" | "key" | "sections"> & {
    artist: string;
    author?: string;
  };
  children?: ReactNode;
};

const SongView = ({ song, children }: Props) => {
  const [semitones, setSemitones] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [speed, setSpeed] = useState(2);
  const { scrolling, toggle } = useAutoScroll(speed);

  const currentKey = transposeKey(song.key, semitones);
  const chords = songChords(song.sections).map((chord) =>
    transposeChord(chord, semitones, currentKey),
  );

  return (
    <>
      <SongHeading
        slug={song.slug}
        title={song.title}
        artist={song.artist}
        author={song.author}
      />
      {children}

      <section
        aria-label="Acordes da música"
        className="border-line my-8 flex flex-wrap gap-4 border-y py-6"
      >
        {chords.map((chord) => (
          <ChordDiagram key={chord} chord={chord} />
        ))}
      </section>

      <p className="mb-8">
        Tom: <span className="text-gold font-mono font-bold">{currentKey}</span>
        {semitones !== 0 && (
          <button
            type="button"
            onClick={() => setSemitones(0)}
            className="text-muted hover:text-ink ml-4 underline underline-offset-4"
          >
            Voltar ao tom original ({song.key})
          </button>
        )}
      </p>

      <SongSheet
        sections={song.sections}
        semitones={semitones}
        currentKey={currentKey}
        fontSize={fontSize}
      />
      <SongToolbar
        currentKey={currentKey}
        onTranspose={(step) => setSemitones((value) => (value + step) % 12)}
        fontSize={fontSize}
        onFontSize={setFontSize}
        speed={speed}
        onSpeed={setSpeed}
        scrolling={scrolling}
        onToggleScroll={toggle}
      />
    </>
  );
};

export default SongView;
