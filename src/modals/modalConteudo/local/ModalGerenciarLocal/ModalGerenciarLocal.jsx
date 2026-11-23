/* ============================================================
   ModalGerenciarLocal (Local)
   ============================================================ */
import { memo } from 'react'


/* Componente ModalGerenciarLocal: estrutura convertida do HTML original */
function ModalGerenciarLocal() {
  return (
    <>
      <dialog className="ldlg" id="dlgMan"><form id="manForm" noValidate><h3><svg className="i" aria-hidden="true"><use href="#i-settings" /></svg>Gerenciar local</h3>
 <label>Descrição<textarea name="desc" maxLength="500" /></label>
 <label>Informação de ingresso<input name="priceTxt" maxLength="120" /></label>
 <div className="row"><button className="btn ghost" type="button" data-close>Cancelar</button><button className="btn" type="submit">Salvar alterações</button></div></form></dialog>
    </>
  )
}

export default memo(ModalGerenciarLocal)
