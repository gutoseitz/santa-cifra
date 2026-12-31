import { useEffect, useId, useRef, useState } from "react";
import Magi from "./Magi";

const SKIN = "#e8b48f";
const GOLD = "#f0b93f";

const star = (x: number, y: number, long: number, short: number) =>
  Array.from({ length: 16 }, (_, index) => {
    const angle = (index * Math.PI) / 8;
    const radius = index % 2 ? short : index % 4 ? long * 0.55 : long;
    return `${(x + radius * Math.sin(angle)).toFixed(1)},${(y - radius * Math.cos(angle)).toFixed(1)}`;
  }).join(" ");

const Halo = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <circle
    cx={x}
    cy={y}
    r={r}
    fill={GOLD}
    fillOpacity="0.22"
    stroke={GOLD}
    strokeWidth="1.2"
  />
);

const skyStars = [
  [22, 40, 0],
  [52, 18, 1.1],
  [84, 34, 0.5],
  [166, 16, 1.6],
  [196, 42, 0.8],
  [222, 24, 2.1],
];

// Posição, tamanho e atraso de cada brilho.
const sparks = [
  [116, 1.1, 5.4],
  [127, 0.9, 6.3],
  [121, 1.3, 7.2],
  [111, 0.8, 8.1],
  [132, 1, 9],
];

// Presépio: Maria e José esperam, o Menino nasce, a estrela aparece e os reis magos chegam.
// Antes do Natal a manjedoura ainda está vazia, sem estrela e sem reis.
const NativityScene = ({ born }: { born: boolean }) => {
  const id = useId();
  const scene = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);

  // No celular a cena fica no fim da página: o nascimento espera a pessoa chegar lá.
  useEffect(() => {
    if (!scene.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={scene}
      viewBox={born ? "0 0 240 214" : "0 0 240 184"}
      role="img"
      aria-label={
        born
          ? "Presépio com Jesus na manjedoura, Maria, José, a estrela de Belém e os três reis magos"
          : "Presépio com Maria e José à espera de Jesus"
      }
      className={`block w-full overflow-visible ${seen ? "" : "crib-waiting"}`}
    >
      <defs>
        <linearGradient id={`${id}beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#ffdf8f" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffdf8f" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}ground`}>
          <path d="M-40-90H40V0H-40Z" />
        </clipPath>
      </defs>

      {skyStars.map(([x, y, delay]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="1.4"
          fill="#f4eff8"
          className="crib-twinkle"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}

      {/* Chão e estábulo */}
      {born ? (
        <path
          d="M1 178C8 154 232 154 239 178V198Q239 212 220 212H20Q1 212 1 198Z"
          fill="#33433a"
        />
      ) : (
        <ellipse cx="120" cy="170" rx="118" ry="12" fill="#33433a" />
      )}
      <path d="M50 94 120 54 190 94V168H50Z" fill="#3a2a26" />
      <path d="M46 92h8v78h-8zM186 92h8v78h-8z" fill="#8a5a36" />
      <path d="M30 98 120 44 210 98 204 106 120 57 36 106Z" fill="#b0763f" />
      <path
        d="M52 93 120 52 188 93M44 98 120 48 196 98"
        fill="none"
        stroke="#7c4d2c"
        strokeWidth="1.2"
      />

      {/* Ovelha */}
      <g>
        <path
          d="M17 162v8M23 163v7M31 163v7M36 162v8"
          stroke="#2c2433"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M13 158a6 6 0 0 1 3-9 7 7 0 0 1 11-3 7 7 0 0 1 11 4 6 6 0 0 1 0 11 7 7 0 0 1-11 2 7 7 0 0 1-10-1 5 5 0 0 1-4-4Z"
          fill="#efe7dc"
        />
        <g className="crib-graze">
          <ellipse cx="41" cy="150" rx="5" ry="4" fill="#4a3d4f" />
          <circle cx="42.5" cy="149" r="0.8" fill="#f4eff8" />
        </g>
      </g>

      {/* Luz da estrela, com os brilhos que descem */}
      {born && (
        <>
          <g className="crib-light">
            <path d="M122 24 92 164h60Z" fill={`url(#${id}beam)`} />
            <circle cx="122" cy="142" r="44" fill={`url(#${id}glow)`} />
          </g>

          {sparks.map(([x, size, delay]) => (
            <circle
              key={delay}
              cx={x}
              cy="60"
              r={size}
              fill="#ffe9b0"
              className="crib-spark"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </>
      )}

      {/* Maria, de joelhos */}
      <g className="crib-mary">
        <g className="crib-bow">
          <Halo x={83} y={109} r={14} />
          <path
            d="M57 169C58 146 63 126 76 119C90 118 97 134 104 169Z"
            fill="#3f6fc4"
          />
          <path d="M84 128C92 136 95 152 97 169H82Z" fill="#d9e4f7" />
          <circle cx="84" cy="110" r="7.5" fill={SKIN} />
          <path
            d="M72 128C67 112 72 99 84 99C90 99 93 102 93 105C86 103 81 107 80 113C80 120 82 125 84 130Z"
            fill="#5b8be0"
          />
          <path
            d="M78 130Q90 142 100 132"
            fill="none"
            stroke="#3f6fc4"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <ellipse
            cx="101"
            cy="129"
            rx="2.6"
            ry="4.6"
            fill={SKIN}
            transform="rotate(20 101 129)"
          />
          <path
            d="M87 109.5q1.5 1 3 0"
            fill="none"
            stroke="#4b2f2a"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* José, de pé, com o cajado */}
      <g className="crib-joseph">
        <path
          d="M148 169C148 140 152 114 165 109C179 114 184 140 185 169Z"
          fill="#8a5d3d"
        />
        <path
          d="M165 108C180 113 184 140 185 169H171C174 146 170 126 157 114Z"
          fill="#4f7a5c"
        />
        <g className="crib-look">
          <Halo x={164} y={97} r={14} />
          <path
            d="M172 108C176 95 172 88 164 88C158 88 155 92 156 98L162 110Z"
            fill="#4a2f22"
          />
          <circle cx="162.5" cy="98" r="7" fill={SKIN} />
          <path
            d="M155.5 99C156 109 160 112 164 111C169 109 171 104 170 97C168 101 166 102 162 102C159 102 157 101 155.5 99Z"
            fill="#4a2f22"
          />
          <path
            d="M155.5 96C156 90 160 88 165 89C170 91 171 96 170 99C167 98 166 95 165 93C162 95 158 95 155.5 96Z"
            fill="#4a2f22"
          />
          <path
            d="M158 97.5q1.2 1 2.4 0"
            fill="none"
            stroke="#4a2f22"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M149 169V104Q149 96 143.5 97Q140 98 141 102"
          fill="none"
          stroke="#c8935a"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M167 121Q162 133 152 131"
          fill="none"
          stroke="#6d4830"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle cx="149.5" cy="130.5" r="3" fill={SKIN} />
      </g>

      {/* Manjedoura */}
      <path
        d="M108 170 134 154M136 170 110 154"
        stroke="#7c4d2c"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M99 147q3-6 7-2 3-6 8-1 4-5 8 0 4-5 8 0 5-5 8 1 5-3 6 3Z"
        fill="#e6b84f"
      />
      {born && (
        <g className="crib-child">
          <g className="crib-breath">
            <Halo x={112} y={138} r={9.5} />
            <path
              d="M113 134C124 131 137 137 138 145C130 149 117 148 111 144Z"
              fill="#fbf6ec"
            />
            <path
              d="M119 134 116 146M127 135 125 147"
              stroke="#d8cbb5"
              strokeWidth="1.2"
            />
            <g className="crib-wave">
              <path
                d="M121 137 118 130"
                stroke="#fbf6ec"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <circle cx="117.6" cy="128.6" r="1.9" fill="#f0c3a2" />
            </g>
            <circle cx="112" cy="139" r="5" fill="#f0c3a2" />
            <path
              d="M109 138.5q1 1 2 0M113 138.5q1 1 2 0M110.5 141.3q1.5 1 3 0"
              fill="none"
              stroke="#4b2f2a"
              strokeWidth="0.7"
              strokeLinecap="round"
            />
          </g>
        </g>
      )}
      <path d="M98 146h48l-6 13h-36Z" fill="#a0693a" />
      <path
        d="M100.5 151.5h43"
        stroke="#7c4d2c"
        strokeWidth="1.2"
        fill="none"
      />

      {/* Estrela de Belém e os reis que a seguiram */}
      {born && (
        <>
          <g className="crib-star">
            <g className="crib-shine">
              <circle cx="122" cy="24" r="22" fill={`url(#${id}glow)`} />
              <polygon
                points={star(122, 24, 13, 2.5)}
                fill="#fff3cf"
                className="crib-spin"
              />
              <polygon points={star(122, 24, 19, 4)} fill="#ffe08a" />
            </g>
          </g>
          <Magi ground={`${id}ground`} />
        </>
      )}
    </svg>
  );
};

export default NativityScene;
