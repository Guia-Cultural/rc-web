/* ==========================================================================
   COMPONENTE: Destinos
   Responsabilidade: estrutura visual da seção original da Home.
   Classes BEM e estilos inline específicos preservados.
   Cards de categoria (#cats) seguem na feature Visit; as vitrines por categoria
   ("Locais em destaque") são React: ver CategoryShowcases.
========================================================================== */
import "./Destinos.css";
import CategoryShowcases from "./CategoryShowcases";

export default function Destinos({ showcases }) {
  return (
    <>
      {/* ==========================================================================
         SEÇÃO 1: MARCAÇÃO DA SEÇÃO DESTINOS
      ========================================================================== */}
<section className="destinos section" id="explorar"><div className="layout-container"><div className="section-heading reveal"><div><span className="badge"><svg className="icon" aria-hidden="true"><use href="#i-compass"></use></svg>Destinos</span><h2 className="section-title">Explorar <span className="text-highlight">destinos</span></h2><p className="section-description">Explore os tipos de viagem que mais combinam com você e encontre o destino ideal para a sua próxima aventura.</p></div><p className="handwritten-note">Mais do que lugares,<br />são histórias.</p></div>
<div className="destinos__categories" id="cats"></div>
<h3 className="section-subtitle destinos__featured-title" id="locais">Locais em destaque</h3>
<CategoryShowcases {...showcases} /></div></section>
    </>
  );
}
