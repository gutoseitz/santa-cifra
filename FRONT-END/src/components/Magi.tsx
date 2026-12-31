import type { CSSProperties, ReactNode } from "react";

const GOLD = "#f0b93f";

type King = {
  // Lugar de cada rei e o segundo em que ele começa a chegar.
  x: number;
  y: number;
  arrives: number;
  kneels?: boolean;
  robe: string;
  cape: string;
  skin: string;
  beard: string;
  gift: ReactNode;
};

const kings: King[] = [
  // Belchior, com o ouro
  {
    x: 160,
    y: 205,
    arrives: 6.4,
    kneels: true,
    robe: "#8e2f4a",
    cape: "#c2476a",
    skin: "#e8b48f",
    beard: "#efe7dc",
    gift: (
      <>
        <path d="M-24 -33h12v8h-12Z" fill={GOLD} />
        <path d="M-24 -33q6-6 12 0Z" fill="#ffe08a" />
        <path d="M-19 -32h2v3h-2Z" fill="#7c4d2c" />
      </>
    ),
  },
  // Gaspar, com o incenso
  {
    x: 191,
    y: 202,
    arrives: 7.6,
    robe: "#2f6b62",
    cape: "#49a08f",
    skin: "#d39a6e",
    beard: "#6b3f26",
    gift: (
      <>
        <path d="M-23 -31h10l-2 7h-6Z" fill="#e6b84f" />
        <path d="M-23 -31q5-7 10 0Z" fill="#c8935a" />
        <path
          d="M-18 -37q-3-3 0-6t0-6"
          fill="none"
          stroke="#f4eff8"
          strokeOpacity="0.6"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </>
    ),
  },
  // Baltasar, com a mirra
  {
    x: 218,
    y: 206,
    arrives: 8.8,
    robe: "#4a3a8c",
    cape: "#7a63c9",
    skin: "#7a4a30",
    beard: "#2b1a14",
    gift: (
      <>
        <path d="M-21 -34h6v2q4 2 3 6-1 4-6 4t-6-4q-1-4 3-6Z" fill="#b9d3ef" />
        <path d="M-21.5 -36.5h7v3h-7Z" fill={GOLD} />
      </>
    ),
  },
];

// Os reis magos vêm da direita, atrás da estrela, e trazem os presentes.
const Magi = ({ ground }: { ground: string }) =>
  kings.map(({ x, y, arrives, kneels, robe, cape, skin, beard, gift }) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <g
        className="crib-walk"
        style={{ "--at": `${arrives}s` } as CSSProperties}
      >
        <g className="crib-step">
          {/* Ao ajoelhar, o manto desce e some atrás da linha do chão. */}
          <g clipPath={`url(#${ground})`}>
            <g className={kneels ? "crib-kneel" : undefined}>
              <path d="M1-43C13-39 18-18 20 0H5C9-18 6-32-3-40Z" fill={cape} />
              <path d="M-13 0C-13-20-9-38 0-43 9-38 13-20 14 0Z" fill={robe} />
              <path d="M-13-3H14" stroke={GOLD} strokeWidth="2" />
              <g className="crib-nod">
                <circle cx="-2" cy="-50" r="6.5" fill={skin} />
                <path
                  d="M-8.5-49C-8-40-5-37-2-37 2-38 4-43 4.5-50 2-47 0-46-3-46-6-46-8-47-8.5-49Z"
                  fill={beard}
                />
                <path
                  d="M-6.5-50.5q1.2 1 2.4 0"
                  fill="none"
                  stroke="#2b1a14"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                <path
                  d="M-8.8-53.5-9.8-62-5.8-58-2-64.5 1.8-58 5.8-62 4.8-53.5Z"
                  fill={GOLD}
                />
                <circle cx="-2" cy="-56" r="1.2" fill={cape} />
              </g>
              <g className="crib-offer">
                {gift}
                <path
                  d="M4-34Q-2-21-13-24"
                  fill="none"
                  stroke={cape}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="-15" cy="-24.5" r="2.6" fill={skin} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  ));

export default Magi;
