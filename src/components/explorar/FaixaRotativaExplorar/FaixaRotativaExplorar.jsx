/* ============================================================
   FaixaRotativaExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './FaixaRotativaExplorar.css'

/* O que faz: Faixa decorativa rotativa. */
function FaixaRotativaExplorar() {
  return (
    <>
      <div className="mq" aria-hidden="true"><div id="mq"></div></div>
    </>
  )
}

export default memo(FaixaRotativaExplorar)
