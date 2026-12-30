import ReadingsCredit from "./ReadingsCredit";

const PsalmCredit = ({ date }: { date: string }) => (
  <p className="text-muted mt-6 max-w-[65ch] text-sm">
    Acordes simples feitos para este site, com os versos divididos para o canto.{" "}
    <ReadingsCredit source="figueiredo" date={date} /> Na missa, siga o
    Lecionário do Brasil, que tem palavras diferentes.
  </p>
);

export default PsalmCredit;
