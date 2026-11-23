/* ============================================================
   SecaoRoteirosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoRoteirosLocal.css'

/* Componente SecaoRoteirosLocal: estrutura convertida do HTML original */
function SecaoRoteirosLocal() {
  return (
    <>
      <section className="lsec w" id="roteiros"><div className="wrap">
 <div className="sh split rv"><div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Roteiros</span><h2 className="title">Roteiros de quem <em className="hl">já foi</em></h2><p className="lead">Veja como outras pessoas aproveitaram este local, salve os que gostar e crie o seu.</p></div>
  <div><button className="btn" id="btnNewRot" type="button"><svg className="i" aria-hidden="true"><use href="#i-plus" /></svg>Criar meu roteiro</button></div></div>
 <div className="rgrid" id="rGrid"></div></div></section>
    </>
  )
}

export default memo(SecaoRoteirosLocal)
