import type { Color } from "../data/feasts";

const swatches: Record<Color, string> = {
  verde: "bg-[#2f9e5b]",
  roxo: "bg-[#8a4fc4]",
  rosa: "bg-[#f08bb4]",
  branco: "bg-[#fbf7ec]",
  vermelho: "bg-[#d5352f]",
};

const LiturgicalColor = ({
  color,
  className = "",
}: {
  color: Color;
  className?: string;
}) => {
  // O arco repete a janela do logotipo.
  return (
    <span
      aria-hidden="true"
      className={`block rounded-t-full ${swatches[color]} ${className}`}
    />
  );
};

export default LiturgicalColor;
