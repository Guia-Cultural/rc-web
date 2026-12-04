/* ============================================================
   ModalVisualizarLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalVisualizarLocal.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalVisualizarLocal() {
  return (
    <>
      <dialog className="pv" id="dlg-view" aria-label="Detalhes do local"></dialog>
    </>
  )
}

export default memo(ModalVisualizarLocal)
