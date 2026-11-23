/* ============================================================
   AvisoBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './AvisoBlog.css'

/* Componente AvisoBlog: estrutura convertida do HTML original */
function AvisoBlog() {
  return (
    <>
      <div className="gtoast" id="toast" role="status"></div>
    </>
  )
}

export default memo(AvisoBlog)
