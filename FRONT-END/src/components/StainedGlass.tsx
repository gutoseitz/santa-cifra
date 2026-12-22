import type { Category } from "../data/songs";

type Window = { petals: number; colors: [string, string, string] };

const windows: Record<Category, Window> = {
  "Santa Missa": { petals: 9, colors: ["#7a1f3d", "#d9a441", "#fff1cf"] },
  Natal: { petals: 8, colors: ["#b3263a", "#1f7a55", "#f0b93f"] },
  Quaresma: { petals: 5, colors: ["#4b2a75", "#9a6fc9", "#d9c7ee"] },
  Páscoa: { petals: 11, colors: ["#d99a1e", "#fff4d6", "#e2574c"] },
  Maria: { petals: 12, colors: ["#2457b8", "#6fb3e8", "#f3e6c4"] },
  Adoração: { petals: 6, colors: ["#8f2f6b", "#e08a2e", "#f6d774"] },
  "Espírito Santo": { petals: 7, colors: ["#c8401f", "#f08a2c", "#ffe08a"] },
  Orações: { petals: 10, colors: ["#54389c", "#2f9a9a", "#e9c46a"] },
};

const StainedGlass = ({
  category,
  className = "",
}: {
  category: Category;
  className?: string;
}) => {
  const { petals, colors } = windows[category];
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
