/* ==========================================================================
   COMPONENTE: ButtonContact | Botão de contato do rodapé.
   ========================================================================== */

import "./ButtonContact.css";
export default function ButtonContact({ onClick }) {
  return (
    <button className="button-contact" type="button" data-dlg="contact" onClick={onClick}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="button-contact__icon" aria-hidden="true">
        <path d="M22 2 11 13" />
        <path d="m22 2-7 20-4-9-9-4Z" />
      </svg>
      <p className="button-contact__text">Fale conosco</p>
    </button>
  );
}
