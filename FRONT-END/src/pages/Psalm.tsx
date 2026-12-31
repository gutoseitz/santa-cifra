import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import PsalmCredit from "../components/PsalmCredit";
import SongView from "../components/SongView";
import { liturgicalDay, parseIsoDate, todayIso } from "../utils/liturgy";
import { psalmSheet } from "../utils/psalms";
import { psalmTitle } from "../utils/psalmSheet";
import { loadOwn, type Reading } from "../utils/readings";

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: "UTC",
});

const DayPsalm = ({ date }: { date: string }) => {
  const [psalm, setPsalm] = useState<Reading>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadOwn(date).then(
      (readings) => {
        if (!active) return;
        const found = readings.find(({ label }) => label === "Salmo");
        setPsalm(found);
        setFailed(!found);
      },
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [date, attempt]);

  if (!psalm)
    return (
      <>
        <title>Salmo do dia | Tom da Missa</title>
        {failed ? (
          <p role="alert">
            Não consegui buscar o salmo agora.{" "}
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                setAttempt(attempt + 1);
              }}
              className="text-gold underline underline-offset-4"
            >
              Tentar de novo
            </button>
          </p>
        ) : (
          <p role="status" className="text-muted">
            Buscando o salmo…
          </p>
        )}
      </>
    );

  const day = liturgicalDay(date);

  return (
    <>
      <SongView
        song={{
          slug: `salmo-${date}`,
          title: psalmTitle(psalm.reference),
          artist: day.title,
          ...psalmSheet({ date, psalm }),
        }}
      >
        <p className="text-muted mt-4">
          {psalm.reference}, em {shortDate.format(new Date(date))}
        </p>
        <Link
          to={`/liturgy?date=${date}`}
          className="bg-panel hover:bg-line mt-4 inline-block rounded-lg px-4 py-2 font-semibold"
        >
          Voltar à liturgia do dia
        </Link>
      </SongView>
      <PsalmCredit date={date} />
    </>
  );
};

const Psalm = () => {
  const [params] = useSearchParams();
  const date = parseIsoDate(params.get("date")) ?? todayIso();
  return <DayPsalm key={date} date={date} />;
};

export default Psalm;
