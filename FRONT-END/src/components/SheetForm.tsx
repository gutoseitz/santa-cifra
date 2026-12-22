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

  const save = (text: string) => {
    if (!parseSheet(text)) {
      setError("Não encontrei acordes no texto. Cole a letra com os acordes.");
      return;
    }
    if (!onSave(text))
      setError("O navegador não deixou salvar. Verifique se há espaço livre.");
  };

  const paste = async () => {
    let copied = "";
    try {
      copied = await navigator.clipboard.readText();
    } catch {
      setError(
        "O navegador não deixou ler o que você copiou. Cole no campo com Ctrl+V.",
      );
      return;
    }
    if (!copied.trim()) {
      setError("Não há texto copiado. Copie a cifra e tente de novo.");
      return;
    }
    if (
      text.trim() &&
      text !== copied &&
      !window.confirm("Trocar o texto do campo pela cifra copiada?")
    )
      return;
    setText(copied);
    setError("");
    save(copied);
  };

  return (
    <form
      className="mt-8 max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        save(text);
      }}
    >
      <label htmlFor="sheet" className="text-xl font-semibold">
        Cole a cifra
      </label>
      <p id="sheet-help" className="text-muted mt-1 mb-4">
        Abra a cifra no site que preferir, copie a letra com os acordes e volte
        aqui. Ela fica salva só neste navegador, para seu uso.
      </p>
      <button
        type="button"
        onClick={paste}
        className="bg-gold text-nave mb-4 rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
      >
        Colar cifra copiada
      </button>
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
        <button className="bg-panel hover:bg-line rounded-lg px-5 py-2.5 font-semibold">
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
