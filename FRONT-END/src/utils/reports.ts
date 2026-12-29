import { useCallback, useEffect, useState } from "react";
import { callAccountApi, useAccount } from "./account";
import { errorMessage } from "./api";

export type Report = {
  id: number;
  slug: string;
  message: string;
  contact: string | null;
  createdAt: string;
};

// Avisos dos visitantes. Só quem administra recebe.
export const useReports = () => {
  const { session } = useAccount();
  const isAdmin = session?.user.role === "admin";
  const [reports, setReports] = useState<Report[]>();
  const [error, setError] = useState("");

  const reload = useCallback(() => {
    if (isAdmin)
      callAccountApi<Report[]>("/reports").then(
        (found) => {
          setReports(found);
          setError("");
        },
        (problem) => setError(errorMessage(problem)),
      );
  }, [isAdmin]);
  useEffect(reload, [reload]);

  return { reports, error, reload };
};
