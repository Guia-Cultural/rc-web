/* ============================================================
   DockRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './DockRoteiros.css'

/* O que faz: Barra fixa de ações do roteiro. */
function DockRoteiros() {
  return (
    <>
      <div className="rdock" id="dock" aria-live="polite"><span className="dk"><b id="dk-dest">Seu roteiro</b><small id="dk-info"></small></span><span className="dkp"><i id="dk-bar"></i></span><a className="btn sm" href="#gerar">Gerar</a></div>
    </>
  )
}

export default memo(DockRoteiros)
