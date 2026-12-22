import { Link } from "react-router";
import { liturgicalDay, todayIso } from "../utils/liturgy";
import LiturgicalColor from "./LiturgicalColor";

const TodayBanner = () => {
  const day = liturgicalDay(todayIso());

  return (
    <Link
      to="/liturgy"
      className="bg-panel hover:bg-line mt-6 flex items-center gap-4 rounded-2xl p-4 sm:px-5"
    >
      <LiturgicalColor color={day.color} className="h-12 w-8 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="text-muted block text-sm">Liturgia de hoje</span>
        <span className="block font-semibold">{day.title}</span>
      </span>
      <span className="text-gold shrink-0 font-semibold">Ver músicas</span>
    </Link>
  );
};

export default TodayBanner;
