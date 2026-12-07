/* ==========================================================================
   COMPONENTE: ButtonAccount | Botão de acesso ao menu da conta.
   ========================================================================== */

import "./ButtonAccount.css";

// ==========================================================================
//    COMPONENTE BUTTON ACCOUNT
//    Props:
//    - nome: nome que aparece no botão
//    - onClick: o que acontece ao clicar (o Header manda abrir o modal da conta)
// ==========================================================================
const ROLE_LABEL = {
  ADMIN: "Administrador",
  NATIVO: "Nativo",
  USUARIO: "Viajante",
};

export default function ButtonAccount({ nome, role, onClick }) {
  const inicial = (nome || "C").charAt(0).toUpperCase();
  const roleText = ROLE_LABEL[role] || "Conta";

  return (
    <button
      className="button-account"
      onClick={onClick}
      aria-label={`Abrir conta de ${nome}`}
    >
      <span className="button-account__avatar">{inicial}</span>
      <span className="button-account__meta">
        <span className="button-account__text">{nome}</span>
        <small className="button-account__role">{roleText}</small>
      </span>
    </button>
  );
}
