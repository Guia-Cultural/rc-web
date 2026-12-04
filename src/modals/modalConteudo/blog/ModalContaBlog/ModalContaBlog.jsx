/* ============================================================
   ModalContaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalContaBlog.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalContaBlog() {
  return (
    <>
      <div className="conta" id="conta" role="dialog" aria-modal="true" aria-label="Minha conta" hidden><div className="conta__box" id="cbox"></div></div>
    </>
  )
}

export default memo(ModalContaBlog)
