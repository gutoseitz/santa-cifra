import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

const UNIQUE_VIOLATION = "23505";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const notFound = () => {
  throw new HttpError(404, "Endereço não encontrado.");
};

// O Express reconhece este tratamento de erros pelos quatro parâmetros.
export const handleError = (
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) => {
  if (error instanceof ZodError) {
    response.status(400).json({ message: error.issues[0].message });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ message: error.message });
    return;
  }
  // Dois pedidos ao mesmo tempo tentaram gravar a mesma coisa.
  if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
    response.status(409).json({ message: "Isto já foi cadastrado." });
    return;
  }
  // Erros do próprio Express, como JSON inválido ou texto grande demais.
  const status = (error as { status?: number }).status;
  if (status && status < 500) {
    response.status(status).json({
      message: status === 413 ? "A cifra é grande demais." : "Pedido inválido.",
    });
    return;
  }
  console.error(error);
  response
    .status(500)
    .json({ message: "Algo deu errado no servidor. Tente de novo." });
};
