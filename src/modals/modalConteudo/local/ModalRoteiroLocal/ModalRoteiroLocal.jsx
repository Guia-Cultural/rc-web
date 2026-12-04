/* ============================================================
   ModalRoteiroLocal (Local)
   ============================================================ */
import { memo } from 'react'


/* O que faz: Janela sobreposta (modal) com foco preso e fechamento por Esc. */
function ModalRoteiroLocal() {
  return (
    <>
      <dialog className="ldlg" id="dlg-rot" aria-label="Criar roteiro"><form id="f-rot" noValidate><h3><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Criar meu roteiro</h3><p className="hint" id="rot-for"></p>
 <label>Título<input name="titulo" maxLength="70" placeholder="Ex.: Fim de semana nas cachoeiras" /><span className="err" data-for="titulo"></span></label>
 <div className="pgrid"><label>Duração<select name="dur"><option>Meio dia</option><option>1 dia</option><option>2 dias</option><option>3 dias ou mais</option></select></label><label>Orçamento<select name="custo"><option>Econômico</option><option>Moderado</option><option>Confortável</option></select></label></div>
 <label>Paradas (uma por linha, até 8)<textarea name="paradas" placeholder={"9h: chegada\n11h: trilha leve\n13h: almoço"} /><span className="err" data-for="paradas"></span></label>
 <label>Dica (opcional)<input name="dica" maxLength="140" /></label><div className="row"><button type="button" className="btn ghost" data-close>Cancelar</button><button className="btn" type="submit">Publicar roteiro</button></div></form></dialog>
    </>
  )
}

export default memo(ModalRoteiroLocal)
