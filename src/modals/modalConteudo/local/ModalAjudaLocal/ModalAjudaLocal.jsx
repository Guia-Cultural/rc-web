/* ============================================================
   ModalAjudaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalAjudaLocal.css'

/* Componente ModalAjudaLocal: estrutura convertida do HTML original */
function ModalAjudaLocal() {
  return (
    <>
      <dialog className="ldlg bigdlg" id="dlgHelp" aria-label="Ajuda"><div className="dr-h" style={{margin:'-1.6rem -1.6rem 1rem',borderRadius:'var(--r) var(--r) 0 0'}}><h3 id="hT">Ajuda</h3><button className="dr-x" type="button" data-close aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button></div><div className="htabs" id="hTabs" role="tablist"></div><div className="hbody" id="hBody"></div></dialog>
    </>
  )
}

export default memo(ModalAjudaLocal)
