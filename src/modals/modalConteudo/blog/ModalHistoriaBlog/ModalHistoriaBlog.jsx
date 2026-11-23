/* ============================================================
   ModalHistoriaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalHistoriaBlog.css'

/* Componente ModalHistoriaBlog: estrutura convertida do HTML original */
function ModalHistoriaBlog() {
  return (
    <>
      <div className="modal" id="modal" role="dialog" aria-modal="true" aria-label="História" hidden><div className="hm" id="hm"><button className="hm__fechar" id="mx" aria-label="Fechar">✕</button><div id="mc"></div></div></div>
    </>
  )
}

export default memo(ModalHistoriaBlog)
