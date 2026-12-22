import { useState } from "react";
import { parseSheet } from "../utils/parseSheet";

const example = `Tom: C

[Estrofe]
C
Noite feliz! Noite feliz!
G            C
Ó Senhor, Deus de amor`;

type Props = {
  initialText: string;
  onSave: (text: string) => boolean;
  onCancel?: () => void;
};

const SheetForm = ({ initialText, onSave, onCancel }: Props) => {
  const [text, setText] = useState(initialText);
  const [error, setError] = useState("");

  const save = () => {
    if (!parseSheet(text)) {
      setError("Não encontrei acordes no texto. Cole a letra com os acordes.");
      return;
    }
    if (!onSave(text))
      setError("O navegador não deixou salvar. Verifique se há espaço livre.");
  };

  return (
    <form
      className="mt-8 max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label htmlFor="sheet" className="text-xl font-semibold">
        Cole a cifra aqui
      </label>
      <p id="sheet-help" className="text-muted mt-1 mb-4">
        Abra a cifra em um dos sites acima, copie e cole com os acordes na linha
        acima da letra. Ela fica salva só neste navegador, para seu uso.
      </p>
      <textarea
        id="sheet"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setError("");
        }}
        rows={16}
        spellCheck={false}
        wrap="off"
        placeholder={example}
        aria-describedby="sheet-help sheet-error"
        className="border-line bg-panel placeholder:text-muted w-full rounded-lg border p-4 font-mono text-sm"
      />
      <p id="sheet-error" role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
      <div className="mt-3 flex gap-3">
        <button className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white">
          Salvar cifra
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-panel hover:bg-line rounded-lg px-5 py-2.5 font-semibold"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
};

export default SheetForm;
