import { Link } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="not-found">
      <h1 className="not-found__title">Página não encontrada</h1>
      <p className="not-found__text">
        O endereço que você tentou abrir não existe ou foi movido. Que tal voltar ao início ou explorar os locais culturais?
      </p>
      <div className="not-found__actions">
        <Link className="button" to="/">
          Voltar para o início
        </Link>
        <Link className="button button--ghost" to="/explorar">
          Explorar locais
        </Link>
      </div>
    </main>
  );
}
