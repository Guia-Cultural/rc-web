/* ============================================================
   ModalDialogoBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalDialogoBlog.css'

/* Componente ModalDialogoBlog: estrutura convertida do HTML original */
function ModalDialogoBlog() {
  return (
    <>
      <dialog className="dlg" id="dlg" aria-label="Janela"><div className="dbody" id="db"></div></dialog>
    </>
  )
}

export default memo(ModalDialogoBlog)
