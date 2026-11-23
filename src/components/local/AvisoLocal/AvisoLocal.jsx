/* ============================================================
   AvisoLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './AvisoLocal.css'

/* Componente AvisoLocal: estrutura convertida do HTML original */
function AvisoLocal() {
  return (
    <>
      <div className="gtoast" id="gtoast" role="status" aria-live="polite"></div>
    </>
  )
}

export default memo(AvisoLocal)
