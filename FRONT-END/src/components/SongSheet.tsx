import type { Section } from "../data/songs";
import { parseLine, transposeChord } from "../utils/chords";

type Props = {
  sections: Section[];
  semitones: number;
  currentKey: string;
  fontSize: number;
};

const SongSheet = ({ sections, semitones, currentKey, fontSize }: Props) => {
  return (
    <div className="font-mono" style={{ fontSize }}>
      {sections.map((section) => (
        <section key={section.label} className="mb-10">
          <h2 className="text-muted mb-2">[{section.label}]</h2>
          {section.lines.map((line, lineIndex) => (
            <p key={lineIndex} className="mb-2 flex flex-wrap gap-x-[1ch]">
              {parseLine(line).map((word, wordIndex) => (
                <span key={wordIndex} className="inline-flex">
                  {word.map((segment, segmentIndex) => (
                    <span
                      key={segmentIndex}
                      className="group inline-flex flex-col"
                    >
                      <span className="text-gold min-h-[1.4em] pr-[0.5ch] leading-[1.4] font-bold group-last:pr-0">
                        {segment.chord &&
                          transposeChord(segment.chord, semitones, currentKey)}
                      </span>
                      <span className="leading-[1.4]">{segment.text}</span>
                    </span>
                  ))}
                </span>
              ))}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
};

export default SongSheet;
