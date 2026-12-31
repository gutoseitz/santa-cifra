import { Link } from "react-router";

const NotFound = () => {
  return (
    <>
      <title>Página não encontrada | Tom da Missa</title>
      <h1 className="font-display text-4xl font-semibold">
        Página não encontrada
      </h1>
      <p className="text-muted mt-3">
        O endereço pode ter mudado.{" "}
        <Link to="/" className="text-gold underline underline-offset-4">
          Ver todas as músicas
        </Link>
      </p>
    </>
  );
};

export default NotFound;
