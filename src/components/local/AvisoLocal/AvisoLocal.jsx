/* ============================================================
   AvisoLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './AvisoLocal.css'

/* O que faz: Aviso curto (toast) que confirma uma ação ao usuário. */
function AvisoLocal() {
  return (
    <>
      <div className="gtoast" id="gtoast" role="status" aria-live="polite"></div>
    </>
  )
}

export default memo(AvisoLocal)
