import { Link } from "react-router";
import { firstDailyDate, lastDailyDate } from "../utils/dailyMasses";

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: "UTC",
});

const NoSuggestions = () => {
  return (
    <p className="text-muted">
      As sugestões vão de {shortDate.format(new Date(firstDailyDate))} a{" "}
      {shortDate.format(new Date(lastDailyDate))}. Para outros dias, escolha em{" "}
      <Link to="/songs" className="text-gold underline underline-offset-4">
        Cifras litúrgicas
      </Link>
      .
    </p>
  );
};

export default NoSuggestions;
