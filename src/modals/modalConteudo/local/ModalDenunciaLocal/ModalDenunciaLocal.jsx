/* ============================================================
   ModalDenunciaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalDenunciaLocal.css'

/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalDenunciaLocal() {
  return (
    <>
      <dialog aria-label="Denuncia" className="ldlg" id="dlg-rep"><form id="rep-form" noValidate><h3><svg className="i" aria-hidden="true"><use href="#i-flag" /></svg>Reportar um problema</h3>
 <label>Motivo<select name="motivo"><option>Informação incorreta</option><option>Local fechado ou mudou de endereço</option><option>Conteúdo inadequado</option><option>Outro</option></select></label>
 <label>Detalhes<textarea name="texto" maxLength="400" placeholder="Explique o que encontrou" /><span className="err" data-for="texto"></span></label>
 <div className="row"><button className="btn ghost" type="button" data-close>Cancelar</button><button className="btn" type="submit">Enviar denúncia</button></div></form></dialog>
    </>
  )
}

export default memo(ModalDenunciaLocal)
