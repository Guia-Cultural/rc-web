/* ============================================================
   ModalAjudaExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './ModalAjudaExplorar.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalAjudaExplorar() {
  return (
    <>
      <dialog aria-label="Ajuda" className="rcdlg" id="xhelp"><h3 id="xh-t">Ajuda</h3><p id="xh-p"></p><div className="rcrow"><a className="btn" href="/">Ir para a Home</a><button type="button" className="btn ghost" data-xclose>Fechar</button></div></dialog>
    </>
  )
}

export default memo(ModalAjudaExplorar)
