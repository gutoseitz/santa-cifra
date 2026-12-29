import { coverTheme } from "../utils/coverTheme";

type Props = { slug: string; title: string; className?: string };

const LEAD = "#17131f";

const point = (radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  const x = 50 + radius * Math.sin(angle);
  const y = 50 - radius * Math.cos(angle);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};

// Cada vitral recebe o ângulo de uma parte e a metade da largura dela.
const windows: ((angle: number, half: number) => string)[] = [
  (a, h) =>
    `M${point(24, a)}Q${point(50, a - h * 1.3)} ${point(68, a)}Q${point(50, a + h * 1.3)} ${point(24, a)}Z`,
  (a, h) => `M50 50L${point(90, a - h / 2)}L${point(90, a + h / 2)}Z`,
  (a, h) =>
    `M${point(26, a - h)}L${point(48, a - h)}L${point(66, a)}L${point(48, a + h)}L${point(26, a + h)}Z`,
  (a, h) =>
    `M${point(36, a - h)}A${h * 0.75} ${h * 0.75} 0 0 1 ${point(36, a + h)}L50 50Z`,
];

// O mesmo endereço sempre dá o mesmo número, e a capa não muda entre visitas.
const seedOf = (text: string) => {
  let seed = 2166136261;
  for (const letter of text)
    seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619);
  seed ^= seed >>> 15;
  return (Math.imul(seed, 2246822519) ^ (seed >>> 13)) >>> 0;
};

// Capa da música: o símbolo vem do título; as cores e o vitral, do endereço.
const SongCover = ({ slug, title, className = "" }: Props) => {
  const seed = seedOf(slug);
  const { symbol, palettes } = coverTheme(title, seed);
  const [base, glass, light] = palettes[seed % palettes.length];
  const pane = windows[(seed >>> 8) % windows.length];
  const count = [6, 8, 10, 12][(seed >>> 16) % 4];
  const half = 180 / count;
  const angles = Array.from({ length: count }, (_, i) => half * 2 * i);

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <rect width="100" height="100" fill={base} />
      <g stroke={LEAD} strokeWidth="1.8" strokeLinejoin="round">
        <path
          d={angles.map((angle) => pane(angle, half)).join("")}
          fill={glass}
        />
        <path
          d={angles
            .map((angle) => {
              const [x, y] = point(58, angle + half).split(" ");
              return `M${x} ${y}m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0z`;
            })
            .join("")}
          fill={light}
        />
        <circle cx="50" cy="50" r="28" fill={light} />
      </g>
      <path d={symbol} fill={LEAD} fillRule="evenodd" />
    </svg>
  );
};

export default SongCover;
