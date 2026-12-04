/* ============================================================
   SecaoDestaquesBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './SecaoDestaquesBlog.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoDestaquesBlog() {
  return (
    <>
      <section aria-labelledby="titulo-secao-destaques-blog" className="pad hlsec" id="destaques"><div className="wrap"><div className="sech rv"><div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg>Em alta</span><h2 id="titulo-secao-destaques-blog">Destaques da <span className="rect" style={{'--rc':'#27D118',color:'#000'}}>comunidade</span></h2><p className="lead" id="hcap" style={{margin:'0'}}></p></div>
<div className="seg" id="seg" role="group" aria-label="Critério dos destaques"><button data-k="like" aria-pressed="true"><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg><span>Mais curtidas</span></button><button data-k="cm" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-comment" /></svg><span>Mais comentadas</span></button><button data-k="sv" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-bookmark" /></svg><span>Mais salvas</span></button></div></div>
<div className="hlg" id="hlg" aria-live="polite"></div></div></section>
    </>
  )
}

export default memo(SecaoDestaquesBlog)
