/* ============================================================
   CapaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './CapaLocal.css'

/* O que faz: Abertura (hero) da página: título, chamada e ações principais. */
function CapaLocal() {
  return (
    <>
      <section className="lhero" id="topo" aria-label="Apresentação do local">
 <img className="bg show" id="bg-a" alt="" /><img className="bg" id="bg-b" alt="" />
 <div className="wrap lhero-in">
  <nav className="crumbs" aria-label="Você está em"><a href="/">Home</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><a href="/#explorar">Destinos</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><span id="crumb-cat"></span></nav>
  <p className="kick" id="kick"></p>
  <h1 className="lh1" id="l-name"></h1>
  <p className="ltag" id="l-tag"></p>
  <div className="lmeta" id="l-meta"></div>
  <div className="lact">
   <button className="btn" id="btn-fav" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg><span>Favoritar</span></button>
   <button className="btn line" id="btn-share"><svg className="i" aria-hidden="true"><use href="#i-share" /></svg>Compartilhar</button>
   <a className="btn line" id="btn-route" target="_blank" rel="noopener"><svg className="i" aria-hidden="true"><use href="#i-nav" /></svg>Como chegar</a>
  </div>
 </div>
</section>
    </>
  )
}

export default memo(CapaLocal)
