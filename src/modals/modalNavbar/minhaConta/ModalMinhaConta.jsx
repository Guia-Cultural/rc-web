/* ============================================================
   ModalMinhaConta (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalMinhaConta.css'

/* Componente ModalMinhaConta: estrutura convertida do HTML original */
function ModalMinhaConta() {
  return (
    <>
      <dialog className="ldrawer" id="drawer" aria-label="Minha conta"><aside className="dr-side"><div className="dr-prof"><span className="dr-av" id="dr-av" aria-hidden="true"></span><b id="dr-t"></b><small id="dr-r"></small></div><div className="dr-tabs" id="dr-tabs" role="tablist"></div></aside>
 <div className="dr-main"><div className="dr-h"><h3 id="dr-h"></h3><button className="dr-x" type="button" aria-label="Fechar"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></button></div><div className="dr-b" id="dr-b"></div></div></dialog>
    </>
  )
}

export default memo(ModalMinhaConta)
