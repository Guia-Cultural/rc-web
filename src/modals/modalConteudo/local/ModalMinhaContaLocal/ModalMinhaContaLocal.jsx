/* ============================================================
   ModalMinhaContaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalMinhaContaLocal.css'

/* Componente ModalMinhaContaLocal: estrutura convertida do HTML original */
function ModalMinhaContaLocal() {
  return (
    <>
      <dialog className="ldrawer" id="drawer" aria-label="Minha conta"><aside className="dr-side"><div className="dr-prof"><span className="dr-av" id="drAv" aria-hidden="true"></span><b id="drT"></b><small id="drR"></small></div><div className="dr-tabs" id="drTabs" role="tablist"></div></aside>
 <div className="dr-main"><div className="dr-h"><h3 id="drH"></h3><button className="dr-x" type="button" aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button></div><div className="dr-b" id="drB"></div></div></dialog>
    </>
  )
}

export default memo(ModalMinhaContaLocal)
