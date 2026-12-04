/* ============================================================
   ModalGaleriaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalGaleriaLocal.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalGaleriaLocal() {
  return (
    <>
      <dialog className="ldlg" id="lb" aria-label="Foto ampliada">
        <button type="button" id="lb-x" aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button>
        <button type="button" id="lb-prev" aria-label="Foto anterior"><svg className="i" aria-hidden="true"><use href="#i-chev-l" /></svg></button>
        <img id="lb-img" alt="" />
        <button type="button" id="lb-next" aria-label="Próxima foto"><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg></button>
        <p id="lb-cap" aria-live="polite"></p>
      </dialog>
    </>
  )
}

export default memo(ModalGaleriaLocal)
