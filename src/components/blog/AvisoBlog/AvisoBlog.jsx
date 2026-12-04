/* ============================================================
   AvisoBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './AvisoBlog.css'

/* O que faz: Aviso curto (toast) que confirma uma ação ao usuário. */
function AvisoBlog() {
  return (
    <>
      <div className="gtoast" id="toast" role="status"></div>
    </>
  )
}

export default memo(AvisoBlog)
