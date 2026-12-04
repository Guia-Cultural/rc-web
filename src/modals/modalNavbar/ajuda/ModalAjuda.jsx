/* ============================================================
   ModalAjuda (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalAjuda.css'

/* Componente ModalAjuda: estrutura convertida do HTML original */
function ModalAjuda() {
  return (
    <>
      <dialog className="ldlg bigdlg" id="dlg-help" aria-label="Ajuda"><div className="dr-h" style={{margin:'-1.6rem -1.6rem 1rem',borderRadius:'var(--r) var(--r) 0 0'}}><h3 id="h-t">Ajuda</h3><button className="dr-x" type="button" data-close aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button></div><div className="htabs" id="h-tabs" role="tablist"></div><div className="hbody" id="h-body"></div></dialog>
    </>
  )
}

export default memo(ModalAjuda)
