import { firstDailyDate, lastDailyDate } from "../utils/dailyMasses";

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: "UTC",
});

const NoSuggestions = () => {
  return (
    <p className="text-muted">
      As sugestões vão de {shortDate.format(new Date(firstDailyDate))} a{" "}
      {shortDate.format(new Date(lastDailyDate))}. Para outros dias, procure no{" "}
      <a
        href="https://musicasparamissa.com.br/"
        target="_blank"
        rel="noreferrer"
        className="text-gold underline underline-offset-4"
      >
        Músicas para Missa
      </a>
      .
    </p>
  );
};

export default NoSuggestions;
