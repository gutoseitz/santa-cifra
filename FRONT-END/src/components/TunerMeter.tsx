import { IN_TUNE_CENTS } from "../utils/tuning";

const RANGE = 50;
const marks = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];

// Meio círculo com o ponto afinado no alto: à esquerda frouxa, à direita apertada.
const TunerMeter = ({ cents }: { cents?: number }) => {
  const angle = Math.max(-RANGE, Math.min(RANGE, cents ?? -RANGE)) * 1.4;
  const inTune = cents !== undefined && Math.abs(cents) <= IN_TUNE_CENTS;

  return (
    <svg viewBox="0 0 200 112" aria-hidden="true" className="w-full">
      {marks.map((mark) => (
        <line
          key={mark}
          x1="100"
          x2="100"
          y1="8"
          y2={mark === 0 ? 26 : 18}
          strokeWidth={mark === 0 ? 5 : 2}
          strokeLinecap="round"
          transform={`rotate(${mark * 1.4} 100 104)`}
          className={mark === 0 ? "stroke-[#5fd08a]" : "stroke-muted"}
        />
      ))}
      <g
        style={{
          transform: `rotate(${angle}deg)`,
          transformOrigin: "100px 104px",
        }}
        className={`transition-transform duration-100 ease-out motion-reduce:transition-none ${
          cents === undefined
            ? "stroke-line fill-line"
            : inTune
              ? "fill-[#5fd08a] stroke-[#5fd08a]"
              : "stroke-gold fill-gold"
        }`}
      >
        <line
          x1="100"
          x2="100"
          y1="104"
          y2="32"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="100" cy="104" r="6" stroke="none" />
      </g>
    </svg>
  );
};

export default TunerMeter;
