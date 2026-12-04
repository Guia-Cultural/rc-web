/* ============================================================
   ModalFeedbackLocal (Local)
   ============================================================ */
import { memo } from 'react'


/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalFeedbackLocal() {
  return (
    <>
      <dialog aria-label="Feedback" className="ldlg" id="dlg-fb"><form id="fb-form" noValidate><h3><svg className="i" aria-hidden="true"><use href="#i-home" /></svg>Escrever uma dica de morador</h3>
 <label>Seu nome<input name="autor" maxLength="40" /><span className="err" data-for="autor"></span></label>
 <label>Sua dica<textarea name="texto" maxLength="300" placeholder="O que quem mora aqui sabe e os guias não contam?" /><span className="err" data-for="texto"></span></label>
 <div className="row"><button className="btn ghost" type="button" data-close>Cancelar</button><button className="btn" type="submit">Publicar dica</button></div></form></dialog>
    </>
  )
}

export default memo(ModalFeedbackLocal)
