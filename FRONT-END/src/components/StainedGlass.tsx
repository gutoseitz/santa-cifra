import type { Color } from "../data/feasts";
import type { Category } from "../data/songs";

type Window = { petals: number; colors: [string, string, string] };

type Design = Category | Color;

const windows: Record<Design, Window> = {
  Natal: { petals: 8, colors: ["#b3263a", "#1f7a55", "#f0b93f"] },
  Maria: { petals: 12, colors: ["#2457b8", "#6fb3e8", "#f3e6c4"] },
  Orações: { petals: 10, colors: ["#54389c", "#2f9a9a", "#e9c46a"] },
  verde: { petals: 9, colors: ["#1d6b3e", "#7cc48a", "#f0d98a"] },
  roxo: { petals: 8, colors: ["#4b2a75", "#9a6fc9", "#f0b93f"] },
  rosa: { petals: 8, colors: ["#b84d7c", "#f3a9c6", "#fff1cf"] },
  branco: { petals: 12, colors: ["#d8c9a3", "#fbf7ec", "#f0b93f"] },
  vermelho: { petals: 7, colors: ["#a3211d", "#f08a2c", "#ffe08a"] },
};

const StainedGlass = ({
  design,
  className = "",
}: {
  design: Design;
  className?: string;
}) => {
  const { petals, colors } = windows[design];
  const angles = Array.from({ length: petals }, (_, i) => (360 / petals) * i);
  const petalWidth = 74 / petals;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
    >
      <rect width="100" height="100" fill={colors[0]} />
      <g stroke="#17131f" strokeWidth="1.6">
        {angles.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 50 50)`}>
            <path
              d={`M50 50 L${50 - petalWidth * 2.4} -30 H${50 + petalWidth * 2.4} Z`}
              fill={colors[0]}
            />
            <ellipse cx="50" cy="24" rx={petalWidth} ry="17" fill={colors[1]} />
            <circle cx="50" cy="14" r={petalWidth * 0.5} fill={colors[2]} />
          </g>
        ))}
        <circle cx="50" cy="50" r="13" fill={colors[2]} />
        <path
          d="M48 41h4v6h6v4h-6v9h-4v-9h-6v-4h6z"
          fill="#17131f"
          stroke="none"
        />
      </g>
    </svg>
  );
};

export default StainedGlass;
