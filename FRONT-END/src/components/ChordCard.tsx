import ChordDiagram from "./ChordDiagram";

export type ChordSpot = {
  chord: string;
  // Meio do acorde, contado da borda esquerda da cifra.
  left: number;
  top: number;
  bottom: number;
  below: boolean;
};

export const CARD_WIDTH = 144;
export const CARD_HEIGHT = 176;

const ChordCard = ({ spot }: { spot: ChordSpot }) => (
  <div
    role="tooltip"
    className="border-line bg-panel pointer-events-none absolute z-20 flex items-center justify-center rounded-2xl border text-base shadow-xl shadow-black/50"
    style={{
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      left: spot.left,
      top: spot.below ? spot.bottom + 6 : spot.top - CARD_HEIGHT - 6,
    }}
  >
    <ChordDiagram chord={spot.chord} className="w-28" />
  </div>
);

export default ChordCard;
