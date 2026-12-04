/* ============================================================
   ModalHistoriaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalHistoriaBlog.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalHistoriaBlog() {
  return (
    <>
      <div className="modal" id="modal" role="dialog" aria-modal="true" aria-label="História" hidden><div className="hm" id="hm"><button className="hm__fechar" id="mx" aria-label="Fechar">✕</button><div id="mc"></div></div></div>
    </>
  )
}

export default memo(ModalHistoriaBlog)
