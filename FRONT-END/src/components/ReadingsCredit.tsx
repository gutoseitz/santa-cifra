import { evangelizoPage } from "../utils/readings";

const linkStyle = "text-gold underline underline-offset-4";

const ReadingsCredit = ({ source, date }: { source: string; date: string }) =>
  source === "evangelizo" ? (
    <>
      Leituras de{" "}
      <a
        href={evangelizoPage(date)}
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        Evangelizo.org
      </a>
      , na tradução de Portugal.
    </>
  ) : (
    <>
      Texto da Bíblia Figueiredo, edição Toma e Lê (
      <a
        href="https://tomaele.com.br"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        tomaele.com.br
      </a>
      ), licença{" "}
      <a
        href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        CC BY 4.0
      </a>
      . É uma tradução católica do século XVIII, com ortografia atual. Passagens
      conforme a tabela de{" "}
      <a
        href="https://catholic-resources.org/Lectionary/"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        Felix Just, S.J.
      </a>
    </>
  );

export default ReadingsCredit;
