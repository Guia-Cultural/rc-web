/* ============================================================
   ModalGaleriaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalGaleriaLocal.css'

/* Componente ModalGaleriaLocal: estrutura convertida do HTML original */
function ModalGaleriaLocal() {
  return (
    <>
      <dialog className="ldlg" id="lb" aria-label="Foto ampliada"><img id="lbImg" alt="" /><div className="bar2"><button id="lbPrev" aria-label="Foto anterior"><svg className="i" aria-hidden="true"><use href="#i-chev-l" /></svg></button><span id="lbCap"></span><button id="lbNext" aria-label="Próxima foto"><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg></button><button id="lbX" aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button></div></dialog>
    </>
  )
}

export default memo(ModalGaleriaLocal)
