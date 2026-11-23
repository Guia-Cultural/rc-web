/* ============================================================
   SecaoRoteirosHome (Home)
   ============================================================ */
import { memo } from 'react'
import './SecaoRoteirosHome.css'

/* Componente SecaoRoteirosHome: estrutura convertida do HTML original */
function SecaoRoteirosHome() {
  return (
    <>
      <section className="rt pad" id="roteiros">
      <div className="wrap">
        <div className="sh rv rt-hd">
          <div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Roteiros</span>
            <h2 className="title">Viaje como quem <span className="br">mora lá</span></h2>
            <p className="lead">Tudo o que você precisa no mesmo lugar: onde ficar, onde comer, onde ir, como se deslocar e o que só quem mora lá sabe.</p></div>
          <p className="script">Tudo que você precisa<br />no mesmo lugar.</p>
        </div>
        <div className="trail" id="trail"></div>
        <div className="rt-cta rv" style={{justifyContent:'center'}}><a className="btn blue" href="/roteiros">Criar meu roteiro <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
      </div>
    </section>
    </>
  )
}

export default memo(SecaoRoteirosHome)
