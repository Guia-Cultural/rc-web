/* ============================================================
   ModalDialogoHome (Home)
   ============================================================ */
import { memo } from 'react'
import './ModalDialogoHome.css'

/* Componente ModalDialogoHome: estrutura convertida do HTML original */
function ModalDialogoHome() {
  return (
    <>
      <dialog className="dlg" id="dlg" aria-label="Janela"><button className="dx" data-close aria-label="Fechar">✕</button><div className="dbody"></div></dialog>
    </>
  )
}

export default memo(ModalDialogoHome)
