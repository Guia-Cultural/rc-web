/* ============================================================
   SecaoDestinosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoDestinosLocal.css'

/* Componente SecaoDestinosLocal: estrutura convertida do HTML original */
function SecaoDestinosLocal() {
  return (
    <>
      <section className="lsec s" id="destinos"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Destinos</span><h2 className="title">Explore <em className="hl">outros locais</em></h2><p className="lead">Toque em um local para ver os detalhes em uma janela rápida. O clima da página muda quando você abre outro local.</p></div>
 <div className="tool rv" id="dTool" role="search">
  <label className="fi"><svg className="i" aria-hidden="true"><use href="#i-search" /></svg><span className="sr">Buscar local, cidade ou categoria</span><input id="dQ" type="search" placeholder="Buscar local, cidade ou categoria" autoComplete="off" /></label>
  <label className="fs"><span className="sr">Filtrar por estado</span><select id="dUF"></select><svg className="i" aria-hidden="true"><use href="#i-chev-d" /></svg></label>
  <div className="seg" id="dSeg" role="group" aria-label="Preço"><button type="button" data-dp="" aria-pressed="true">Todos</button><button type="button" className="g" data-dp="g" aria-pressed="false">Gratuitos</button><button type="button" className="o" data-dp="p" aria-pressed="false">Pagos</button></div>
  <button type="button" className="clr" id="dClr"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg>Limpar</button></div>
 <div className="dfil" id="dFil"></div><p className="hint" id="dCount" aria-live="polite"></p><div className="dgrid" id="dGrid"></div>
 <div style={{textAlign:'center',marginTop:'1.6rem'}}><button className="btn ghost" id="dMore" type="button" hidden>Ver mais locais</button></div>
</div></section>
    </>
  )
}

export default memo(SecaoDestinosLocal)
