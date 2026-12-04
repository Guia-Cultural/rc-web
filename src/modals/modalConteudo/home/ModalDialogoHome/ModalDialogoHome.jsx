/* ============================================================
   ModalDialogoHome (Home)
   ============================================================ */
import { memo } from 'react'
import './ModalDialogoHome.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalDialogoHome() {
  return (
    <>
      <dialog className="dlg" id="dlg" aria-label="Janela"><button className="dx" data-close aria-label="Fechar">✕</button><div className="dbody"></div></dialog>
    </>
  )
}

export default memo(ModalDialogoHome)
