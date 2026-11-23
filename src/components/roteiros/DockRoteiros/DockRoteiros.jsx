/* ============================================================
   DockRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './DockRoteiros.css'

/* Componente DockRoteiros: estrutura convertida do HTML original */
function DockRoteiros() {
  return (
    <>
      <div className="rdock" id="dock" aria-live="polite"><span className="dk"><b id="dkDest">Seu roteiro</b><small id="dkInfo"></small></span><span className="dkp"><i id="dkBar"></i></span><a className="btn sm" href="#gerar">Gerar</a></div>
    </>
  )
}

export default memo(DockRoteiros)
