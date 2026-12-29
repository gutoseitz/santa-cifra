import { chordShape } from "../utils/chords";

type Props = { chord: string; className?: string };

const ChordDiagram = ({ chord, className = "w-20" }: Props) => {
  const shape = chordShape(chord);
  if (!shape) return null;

  const { frets, barre } = shape;
  const pressed = frets.filter((fret) => fret !== null && fret > 0) as number[];
  const firstFret =
    Math.max(...pressed) > 4 || (barre && barre > 1) ? Math.min(...pressed) : 1;
  const x = (string: number) => 14 + string * 10;
  const y = (fret: number) => 16 + (fret - firstFret) * 13 + 6.5;

  return (
    <figure className={`${className} shrink-0`}>
      <figcaption className="text-gold text-center font-mono font-bold">
        {chord}
      </figcaption>
      <svg
        viewBox="0 0 78 72"
        role="img"
        aria-label={`Posição de ${chord}, da corda mais grave à mais aguda: ${frets.map((fret) => fret ?? "x").join(" ")}`}
      >
        <g stroke="var(--color-muted)" strokeWidth="1">
          {[0, 1, 2, 3, 4].map((line) => (
            <line
              key={line}
              x1="14"
              x2="64"
              y1={16 + line * 13}
              y2={16 + line * 13}
              strokeWidth={line === 0 && firstFret === 1 ? 3 : 1}
            />
          ))}
          {frets.map((_, string) => (
            <line key={string} x1={x(string)} x2={x(string)} y1="16" y2="68" />
          ))}
        </g>
        <g fill="var(--color-ink)" fontSize="9" textAnchor="middle">
          {firstFret > 1 && (
            <text x="5" y={y(firstFret) + 3}>
              {firstFret}
            </text>
          )}
          {barre && (
            <rect
              x={x(frets.findIndex((fret) => fret !== null)) - 4}
              y={y(barre) - 4}
              width={64 - x(frets.findIndex((fret) => fret !== null)) + 8}
              height="8"
              rx="4"
            />
          )}
          {frets.map((fret, string) =>
            fret ? (
              <circle key={string} cx={x(string)} cy={y(fret)} r="4" />
            ) : (
              <text key={string} x={x(string)} y="10">
                {fret === null ? "×" : "○"}
              </text>
            ),
          )}
        </g>
      </svg>
    </figure>
  );
};

export default ChordDiagram;
