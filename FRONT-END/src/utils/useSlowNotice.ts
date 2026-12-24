import { useEffect, useState } from "react";

// A hospedagem gratuita desliga a API parada, e ela demora a acordar.
export const useSlowNotice = (busy: boolean) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);
  return slow
    ? "O servidor está acordando. Pode levar cerca de um minuto."
    : "";
};
