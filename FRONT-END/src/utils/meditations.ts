import { useEffect, useState } from "react";
import { readingsFile } from "./lectionary";

// Textos nossos em public/meditations, com o mesmo nome do arquivo das leituras.
// Por isso a meditação volta sempre que as mesmas leituras se repetem.
export type Meditation = {
  // Parágrafos da reflexão.
  reflection: string[];
  lesson: string;
  commitment: string;
};

const loadMeditation = async (
  file: string,
): Promise<Meditation | undefined> => {
  const response = await fetch(
    `${import.meta.env.BASE_URL}meditations/${file}.json`,
  );
  // Nem todas as celebrações têm meditação escrita. Para um arquivo que não
  // existe, o servidor pode responder 404 ou a própria página do site.
  if (
    response.status === 404 ||
    response.headers.get("Content-Type")?.includes("text/html")
  )
    return undefined;
  if (!response.ok) throw new Error("Meditação não carregada.");
  return response.json();
};

type Result = { file: string; meditation?: Meditation; failed?: boolean };

export const useMeditation = (date: string) => {
  const file = readingsFile(date);
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    let active = true;
    loadMeditation(file).then(
      (meditation) => active && setResult({ file, meditation }),
      () => active && setResult({ file, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [file]);

  // Enquanto a data nova carrega, não mostra o texto da anterior.
  return result?.file === file ? result : undefined;
};
