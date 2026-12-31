import { useMeditation } from "../utils/meditations";

const DayMeditation = ({ date }: { date: string }) => {
  const result = useMeditation(date);

  if (!result)
    return (
      <p role="status" className="text-muted">
        Buscando a meditação…
      </p>
    );
  if (result.failed)
    return (
      <p role="alert">
        Não consegui buscar a meditação agora. Recarregue a página para tentar
        de novo.
      </p>
    );
  if (!result.meditation)
    return (
      <p className="text-muted">
        A meditação deste dia ainda não foi escrita. As leituras estão acima.
      </p>
    );

  const { reflection, lesson, commitment } = result.meditation;
  return (
    <div className="max-w-[65ch] text-lg leading-relaxed">
      <div className="space-y-4">
        {reflection.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <h3 className="text-gold mt-8 text-xl font-semibold">
        Lição para a vida
      </h3>
      <p className="font-display mt-2 text-2xl leading-snug font-semibold">
        {lesson}
      </p>
      <div className="bg-panel mt-8 rounded-2xl p-5">
        <h3 className="text-gold text-xl font-semibold">Compromisso do dia</h3>
        <p className="mt-2 font-semibold">{commitment}</p>
      </div>
      <p className="text-muted mt-4 text-sm">
        Reflexão do Tom da Missa para ajudar na oração. Não substitui a homilia
        nem o ensino da Igreja.
      </p>
    </div>
  );
};

export default DayMeditation;
