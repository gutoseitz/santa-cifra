import { addDays, todayIso } from "../utils/liturgy";

// O Vatican News publica as leituras com cerca de duas semanas de antecedência.
const READINGS_AHEAD = 14;
const FIRST_READINGS = "2019-01-01";

const ReadingsLink = ({ date }: { date: string }) => {
  if (date < FIRST_READINGS || date > addDays(todayIso(), READINGS_AHEAD))
    return (
      <p className="text-muted">
        O link para as leituras aparece de 2019 até duas semanas à frente.
      </p>
    );

  return (
    <a
      href={`https://www.vaticannews.va/pt/palavra-do-dia/${date.replaceAll("-", "/")}.html`}
      target="_blank"
      rel="noreferrer"
      className="bg-gold text-nave inline-block rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
    >
      Ler as leituras no Vatican News
    </a>
  );
};

export default ReadingsLink;
