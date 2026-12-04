/* ============================================================
   SecaoRoteirosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoRoteirosLocal.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoRoteirosLocal() {
  return (
    <>
      <section aria-labelledby="titulo-secao-roteiros-local" className="lsec w" id="roteiros"><div className="wrap">
 <div className="sh split rv"><div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Roteiros</span><h2 id="titulo-secao-roteiros-local" className="title">Roteiros de quem <em className="hl">já foi</em></h2><p className="lead">Veja como outras pessoas aproveitaram este local, salve os que gostar e crie o seu.</p></div>
  <div><button className="btn" id="btn-new-rot" type="button"><svg className="i" aria-hidden="true"><use href="#i-plus" /></svg>Criar meu roteiro</button></div></div>
 <div className="rgrid" id="r-grid"></div></div></section>
    </>
  )
}

export default memo(SecaoRoteirosLocal)
