/* ============================================================
   AvisoRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './AvisoRoteiros.css'

/* O que faz: Aviso curto (toast) que confirma uma ação ao usuário. */
function AvisoRoteiros() {
  return (
    <>
      <div className="rtoast" id="toast" role="status"></div>
    </>
  )
}

export default memo(AvisoRoteiros)
