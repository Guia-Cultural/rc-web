/* ============================================================
   SecaoInformacoesLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoInformacoesLocal.css'

/* Componente SecaoInformacoesLocal: estrutura convertida do HTML original */
function SecaoInformacoesLocal() {
  return (
    <>
      <section className="lsec w" id="informacoes"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-info" /></svg>Informações</span><h2 className="title">Sobre <em className="hl" id="infoName"></em></h2></div>
 <div className="l2"><div className="rv"><p className="desc" id="lDesc"></p><div className="icards" id="lDests"></div></div>
  <aside className="lcard t ficha rv" style={{'--d':'.12s'}}><h3>Ficha rápida</h3><dl id="lFicha"></dl><p className="demo-note">Dados de exemplo. Confirme valores e horários no site oficial.</p></aside></div>
 <div className="stats4" id="lStats"></div>
 <div className="l2b"><div className="lcard an" id="lMeters"></div><div className="lcard an" id="lMore"></div></div>
 <div className="tipbox rv" id="lTip"></div>
</div>
<div className="rib" aria-hidden="true"><div className="trk" id="ribTrk"></div></div></section>
    </>
  )
}

export default memo(SecaoInformacoesLocal)
