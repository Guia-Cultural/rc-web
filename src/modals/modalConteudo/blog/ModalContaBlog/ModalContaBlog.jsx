/* ============================================================
   ModalContaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalContaBlog.css'

/* Componente ModalContaBlog: estrutura convertida do HTML original */
function ModalContaBlog() {
  return (
    <>
      <div className="conta" id="conta" role="dialog" aria-modal="true" aria-label="Minha conta" hidden><div className="conta__box" id="cbox"></div></div>
    </>
  )
}

export default memo(ModalContaBlog)
