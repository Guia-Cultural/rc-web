/* ============================================================
   SecaoRoteirosHome (Home)
   ============================================================ */
import { memo } from 'react'
import './SecaoRoteirosHome.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoRoteirosHome() {
  return (
    <>
      <section aria-labelledby="titulo-secao-roteiros-home" className="rt pad" id="roteiros">
      <div className="wrap">
        <div className="sh rv rt-hd">
          <div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Roteiros</span>
            <h2 id="titulo-secao-roteiros-home" className="title">Viaje como quem <span className="br">mora lá</span></h2>
            <p className="lead">Tudo o que você precisa no mesmo lugar: onde ficar, onde comer, onde ir, como se deslocar e o que só quem mora lá sabe.</p></div>
        </div>
        <div className="trail" id="trail"></div>
        <div className="rt-cta rv" style={{justifyContent:'center'}}><a className="btn blue" href="/roteiros">Criar meu roteiro <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
      </div>
    </section>
    </>
  )
}

export default memo(SecaoRoteirosHome)
