/* ============================================================
   SecaoCardsExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './SecaoCardsExplorar.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoCardsExplorar() {
  return (
    <>
      <section aria-labelledby="titulo-secao-cards-explorar" className="xs2" id="destinos"><div className="wrap">
 <div className="sh"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Destinos</span>
  <h2 id="titulo-secao-cards-explorar" className="title">Um <span className="bx">lugar</span> para <span className="bx b2">cada</span> <span className="bx b3">jeito</span> de viajar</h2>
  <p className="lead" id="cnt" aria-live="polite"></p></div>
 <div id="rails"></div>
 <div className="xg" id="xg"></div>
 <div className="more"><button type="button" className="btn" id="more">Mostrar mais destinos</button></div>
 <div className="cta"><div><h3>Não achou o seu destino?</h3><p>Monte um roteiro com o que combina com você.</p></div><a className="btn" href="/#plano">Criar meu roteiro <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
</div></section>
    </>
  )
}

export default memo(SecaoCardsExplorar)
