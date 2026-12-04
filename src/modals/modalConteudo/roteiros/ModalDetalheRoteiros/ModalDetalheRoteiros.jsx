/* ============================================================
   ModalDetalheRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './ModalDetalheRoteiros.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalDetalheRoteiros() {
  return (
    <>
      <dialog className="rmd" id="mdl" aria-label="Detalhes"><button className="rmx" type="button" data-x aria-label="Fechar">✕</button><div id="mdl-b"></div></dialog>
    </>
  )
}

export default memo(ModalDetalheRoteiros)
