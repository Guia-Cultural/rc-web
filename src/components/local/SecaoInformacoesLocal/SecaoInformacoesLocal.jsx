/* ============================================================
   SecaoInformacoesLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoInformacoesLocal.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoInformacoesLocal() {
  return (
    <>
      <section aria-labelledby="titulo-secao-informacoes-local" className="lsec w" id="informacoes"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-info" /></svg>Informações</span><h2 id="titulo-secao-informacoes-local" className="title">Sobre <em className="hl" id="info-name"></em></h2></div>
 <div className="l2"><div className="rv"><p className="desc" id="l-desc"></p><div className="icards" id="l-dests"></div></div>
  <aside className="lcard t ficha rv" style={{'--d':'.12s'}}><h3>Ficha rápida</h3><dl id="l-ficha"></dl><p className="demo-note">Dados de exemplo. Confirme valores e horários no site oficial.</p></aside></div>
 <div className="stats4" id="l-stats"></div>
 <div className="l2b"><div className="lcard an" id="l-meters"></div><div className="lcard an" id="l-more"></div></div>
 <div className="tipbox rv" id="l-tip"></div>
</div>
<div className="rib" aria-hidden="true"><div className="trk" id="rib-trk"></div></div></section>
    </>
  )
}

export default memo(SecaoInformacoesLocal)
