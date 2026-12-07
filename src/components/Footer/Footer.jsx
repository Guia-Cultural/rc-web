/* ==========================================================================
   COMPONENTE: Footer | Rodapé institucional e links de navegação.
   ========================================================================== */

import { Link, useNavigate } from "react-router-dom";
import "./Footer.css";
import ButtonFooter from "./ButtonFooter/ButtonFooter";
import ButtonContact from "./ButtonContact/ButtonContact";
import logoFooter from "../../assets/icons/rotaCulturalLogoFooter.svg";
import { useModal } from "../../context/ModalContext";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    svg: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    svg: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/",
    svg: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z" />
        <path d="M9.5 9.5c.3 2.5 2.5 4.7 5 5l1.3-1.3c.3-.3.8-.3 1.1-.1l1.2.8" />
      </svg>
    ),
  },
];

export default function Footer() {
  const navigate = useNavigate();
  const { openModal } = useModal();

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__container-top">
          <p className="footer__txt">
            Sua próxima viagem
            <br />
            começa aqui.
          </p>
          <ButtonFooter onClick={() => navigate("/roteiros")} />
        </div>

        <div className="footer__container-middle">
          {/* Logotipo Rota Cultural */}
          <Link to="/" className="footer__logo" aria-label="Rota Cultural - Sua viagem começa aqui">
            <img
              src={logoFooter}
              alt="Rota Cultural - Sua viagem começa aqui"
              className="footer__logo-img"
            />
          </Link>

          <div className="footer__line-vertical"></div>

          <div className="footer__institucional">
            <h5 className="footer__txt-institucional">Institucional</h5>
            <Link to="/#sobre" className="footer__link">
              Sobre nós
            </Link>
            <Link to="/#como-funciona" className="footer__link">
              Como funciona
            </Link>
            <button type="button" className="footer__link" onClick={() => openModal("contato")}>
              Contato
            </button>
          </div>

          <div className="footer__suporte">
            <h5 className="footer__txt-suporte">Suporte</h5>
            <button type="button" className="footer__link" onClick={() => openModal("faq")}>
              Perguntas frequentes
            </button>
            <button type="button" className="footer__link" onClick={() => openModal("ajuda")}>
              Central de ajuda
            </button>
            <button type="button" className="footer__link" onClick={() => openModal("termos")}>
              Termos de uso
            </button>
          </div>

          <div className="footer__contato">
            <ButtonContact onClick={() => openModal("contato")} />

            <div className="footer__redes-sociais">
              {SOCIAL_LINKS.map(({ label, href, svg }) => (
                <a
                  key={label}
                  href={href}
                  className="footer__rede-social"
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {svg}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__container-bottom">
          <p className="footer__txt-copyright">
            © 2026 Rota Cultural. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
