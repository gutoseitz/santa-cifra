import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import type { Section } from "../data/songs";
import { chordShape, parseLine, transposeChord } from "../utils/chords";
import ChordCard, {
  CARD_HEIGHT,
  CARD_WIDTH,
  type ChordSpot,
} from "./ChordCard";

type Props = {
  sections: Section[];
  semitones: number;
  currentKey: string;
  fontSize: number;
};

const chordElement = (target: EventTarget | null) =>
  target instanceof Element
    ? target.closest<HTMLElement>("[data-chord]")
    : null;

const SongSheet = ({ sections, semitones, currentKey, fontSize }: Props) => {
  const sheet = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<ChordSpot>();

  const show = (event: SyntheticEvent) => {
    const element = chordElement(event.target);
    const chord = element?.dataset.chord;
    if (!sheet.current || !element || !chord || !chordShape(chord)) {
      setSpot(undefined);
      return;
    }
    const area = sheet.current.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const centered = box.left + box.width / 2 - area.left - CARD_WIDTH / 2;
    setSpot({
      chord,
      left: Math.max(0, Math.min(centered, area.width - CARD_WIDTH)),
      top: box.top - area.top,
      bottom: box.bottom - area.top,
      below: box.top < CARD_HEIGHT + 12,
    });
  };

  // No celular não há mouse para sair de cima: tocar fora ou Esc fecha.
  useEffect(() => {
    if (!spot) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!chordElement(event.target)) setSpot(undefined);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSpot(undefined);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [spot]);

  return (
    <div
      ref={sheet}
      className="relative font-mono"
      style={{ fontSize }}
      onPointerOver={(event) => event.pointerType === "mouse" && show(event)}
      onPointerLeave={(event) =>
        event.pointerType === "mouse" && setSpot(undefined)
      }
      onClick={show}
    >
      {sections.map((section) => (
        <section key={section.label} className="mb-10">
          <h2 className="text-muted mb-2">[{section.label}]</h2>
          {section.lines.map((line, lineIndex) => (
            <p key={lineIndex} className="mb-2 flex flex-wrap gap-x-[1ch]">
              {parseLine(line).map((word, wordIndex) => (
                <span key={wordIndex} className="inline-flex">
                  {word.map((segment, segmentIndex) => {
                    const chord =
                      segment.chord &&
                      transposeChord(segment.chord, semitones, currentKey);
                    return (
                      <span
                        key={segmentIndex}
                        className="group inline-flex flex-col"
                      >
                        <span className="text-gold min-h-[1.4em] pr-[0.5ch] leading-[1.4] font-bold group-last:pr-0">
                          {chord && (
                            <span
                              data-chord={chord}
                              className={
                                chordShape(chord) &&
                                "hover:bg-line cursor-pointer rounded"
                              }
                            >
                              {chord}
                            </span>
                          )}
                        </span>
                        <span className="leading-[1.4]">{segment.text}</span>
                      </span>
                    );
                  })}
                </span>
              ))}
            </p>
          ))}
        </section>
      ))}
      {spot && <ChordCard spot={spot} />}
    </div>
  );
};

export default SongSheet;
