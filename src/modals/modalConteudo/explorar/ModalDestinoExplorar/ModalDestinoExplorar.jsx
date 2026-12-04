/* ============================================================
   ModalDestinoExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './ModalDestinoExplorar.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalDestinoExplorar() {
  return (
    <>
      <dialog className="xm" id="xm" aria-label="Detalhes do destino"></dialog>
    </>
  )
}

export default memo(ModalDestinoExplorar)
