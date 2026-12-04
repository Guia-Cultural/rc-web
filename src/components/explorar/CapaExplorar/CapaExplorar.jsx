/* ============================================================
   CapaExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './CapaExplorar.css'

/* O que faz: Abertura (hero) da página: título, chamada e ações principais. */
function CapaExplorar() {
  return (
    <>
      <section className="xh" id="topo" aria-label="Explorar destinos">
 <div className="aur" aria-hidden="true"><i></i><i></i><i></i></div>
 <div className="cols" id="cols" aria-hidden="true"></div>
 <div className="wrap">
  <div className="cp" id="cp">
   <span className="badge a" style={{'--d':'.1s'}}><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Explorar</span>
   <h1 className="a" style={{'--d':'.2s'}}>Explore o imenso <span className="hl">universo</span> de destinos</h1>
   <p className="lead a" style={{'--d':'.35s'}}>Escolha um estado, descubra cidades e veja o que fazer em cada uma, com dicas de quem mora lá.</p>
   <form className="xs a" id="hs" role="search" style={{'--d':'.5s'}}><svg className="i" aria-hidden="true"><use href="#i-search" /></svg><input id="hq" type="search" placeholder="Destino ou cidade" aria-label="Buscar destinos" /><select id="hu" aria-label="Estado"></select><button className="btn" type="submit">Buscar</button></form>
  </div>
 </div>
 <svg className="wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70C240 10 480 10 720 55S1200 110 1440 40V120H0Z" fill="#FFFBEA" /></svg>
</section>
    </>
  )
}

export default memo(CapaExplorar)
