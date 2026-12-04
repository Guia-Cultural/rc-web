/* ============================================================
   AvisoExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './AvisoExplorar.css'

/* O que faz: Aviso curto (toast) que confirma uma ação ao usuário. */
function AvisoExplorar() {
  return (
    <>
      <div className="gtoast" id="gtoast" role="status" aria-live="polite"></div>
    </>
  )
}

export default memo(AvisoExplorar)
