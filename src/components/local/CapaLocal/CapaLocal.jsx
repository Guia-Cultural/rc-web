/* ============================================================
   CapaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './CapaLocal.css'

/* Componente CapaLocal: estrutura convertida do HTML original */
function CapaLocal() {
  return (
    <>
      <section className="lhero" id="topo" aria-label="Apresentação do local">
 <img className="bg show" id="bgA" alt="" /><img className="bg" id="bgB" alt="" />
 <div className="fx" id="fx" aria-hidden="true"></div>
 <svg className="i bigico" id="bigIco" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-mountain" /></svg>
 <div className="wrap lhero-in">
  <nav className="crumbs" aria-label="Você está em"><a href="/">Home</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><a href="/#explorar">Destinos</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><span id="crumbCat"></span></nav>
  <p className="kick" id="kick"></p>
  <h1 className="lh1" id="lName"></h1>
  <p className="ltag" id="lTag"></p>
  <div className="lmeta" id="lMeta"></div>
  <div className="lact">
   <button className="btn" id="btnFav" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg><span>Favoritar</span></button>
   <button className="btn line" id="btnShare"><svg className="i" aria-hidden="true"><use href="#i-share" /></svg>Compartilhar</button>
   <a className="btn line" id="btnRoute" target="_blank" rel="noopener"><svg className="i" aria-hidden="true"><use href="#i-nav" /></svg>Como chegar</a>
  </div>
 </div>
 <div className="wrap"><div className="glass" role="group" aria-label="Escolha o estilo do local">
  <div className="lst-h"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg><b>Escolha o estilo do local</b><small>A página inteira muda de clima</small></div>
  <div className="sty-row" id="styRow"></div></div></div>
</section>
    </>
  )
}

export default memo(CapaLocal)
