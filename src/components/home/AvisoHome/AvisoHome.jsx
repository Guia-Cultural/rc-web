/* ============================================================
   AvisoHome (Home)
   ============================================================ */
import { memo } from 'react'
import './AvisoHome.css'

/* O que faz: Aviso curto (toast) que confirma uma ação ao usuário. */
function AvisoHome() {
  return (
    <>
      <div className="gtoast" id="gtoast" role="status"></div>
    </>
  )
}

export default memo(AvisoHome)
