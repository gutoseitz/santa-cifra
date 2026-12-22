type StepperProps = {
  label: string;
  value: string;
  decrease: { label: string; disabled?: boolean; onClick: () => void };
  increase: { label: string; disabled?: boolean; onClick: () => void };
};

const buttonStyle =
  "hover:bg-line size-9 sm:size-10 rounded-lg text-xl disabled:opacity-40 disabled:hover:bg-transparent";

const Stepper = ({ label, value, decrease, increase }: StepperProps) => {
  return (
    <div role="group" aria-label={label} className="text-center">
      <span className="text-muted block text-xs">{label}</span>
      <div className="flex items-center">
        <button
          type="button"
          aria-label={decrease.label}
          disabled={decrease.disabled}
          onClick={decrease.onClick}
          className={buttonStyle}
        >
          −
        </button>
        <span aria-live="polite" className="w-7 font-mono font-bold sm:w-9">
          {value}
        </span>
        <button
          type="button"
          aria-label={increase.label}
          disabled={increase.disabled}
          onClick={increase.onClick}
          className={buttonStyle}
        >
          +
        </button>
      </div>
    </div>
  );
};

type Props = {
  currentKey: string;
  onTranspose: (step: number) => void;
  fontSize: number;
  onFontSize: (size: number) => void;
  speed: number;
  onSpeed: (speed: number) => void;
  scrolling: boolean;
  onToggleScroll: () => void;
};

const SongToolbar = (props: Props) => {
  const { currentKey, fontSize, speed, scrolling } = props;

  return (
    <div
      role="toolbar"
      aria-label="Ferramentas da cifra"
      className="border-line bg-panel fixed inset-x-0 bottom-0 z-10 mx-auto flex w-full flex-wrap items-end justify-center gap-x-3 gap-y-2 border-t px-2 py-3 sm:bottom-5 sm:w-fit sm:gap-x-6 sm:rounded-2xl sm:border sm:px-6"
    >
      <Stepper
        label="Tom"
        value={currentKey}
        decrease={{
          label: "Descer meio tom",
          onClick: () => props.onTranspose(-1),
        }}
        increase={{
          label: "Subir meio tom",
          onClick: () => props.onTranspose(1),
        }}
      />
      <Stepper
        label="Letra"
        value={String(fontSize)}
        decrease={{
          label: "Diminuir letra",
          disabled: fontSize <= 12,
          onClick: () => props.onFontSize(fontSize - 2),
        }}
        increase={{
          label: "Aumentar letra",
          disabled: fontSize >= 28,
          onClick: () => props.onFontSize(fontSize + 2),
        }}
      />
      <Stepper
        label="Velocidade"
        value={String(speed)}
        decrease={{
          label: "Rolar mais devagar",
          disabled: speed <= 1,
          onClick: () => props.onSpeed(speed - 1),
        }}
        increase={{
          label: "Rolar mais rápido",
          disabled: speed >= 5,
          onClick: () => props.onSpeed(speed + 1),
        }}
      />
      <button
        type="button"
        onClick={props.onToggleScroll}
        className="bg-gold text-nave h-10 w-full rounded-lg px-4 font-semibold hover:bg-white sm:w-32"
      >
        {scrolling ? "Parar" : "Rolar página"}
      </button>
    </div>
  );
};

export default SongToolbar;
