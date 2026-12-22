// Sem este endereço o site funciona sem contas, com as cifras só no navegador.
const API_URL: string | undefined = import.meta.env.VITE_API_URL;
export const hasApi = Boolean(API_URL);

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = { method?: string; body?: unknown; token?: string };

export const callApi = async <T>(
  path: string,
  { method = "GET", body, token }: Options = {},
): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new ApiError(0, "Não consegui falar com o servidor. Tente de novo.");
  }
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    throw new ApiError(
      response.status,
      "O servidor respondeu algo inesperado.",
    );
  }
  if (!response.ok)
    throw new ApiError(response.status, data?.message ?? "Algo deu errado.");
  return data as T;
};

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : "Algo deu errado. Tente de novo.";
