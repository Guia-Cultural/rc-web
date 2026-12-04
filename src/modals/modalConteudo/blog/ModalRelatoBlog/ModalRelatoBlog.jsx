/* ============================================================
   ModalRelatoBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './ModalRelatoBlog.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalRelatoBlog() {
  return (
    <>
      <div className="modal" id="rmodal" role="dialog" aria-modal="true" aria-label="Escolher roteiro" hidden><div className="rbox"><button className="hm__fechar" id="rx" aria-label="Fechar">✕</button><h3>Seus roteiros</h3><div id="rlist"></div></div></div>
    </>
  )
}

export default memo(ModalRelatoBlog)
