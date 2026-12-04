/* ============================================================
   ModalDialogoBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalDialogoBlog.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalDialogoBlog() {
  return (
    <>
      <dialog className="dlg" id="dlg" aria-label="Janela"><div className="dbody" id="db"></div></dialog>
    </>
  )
}

export default memo(ModalDialogoBlog)
