/* ============================================================
   ModalCadastrarLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './ModalCadastrarLocal.css'

/* Componente ModalCadastrarLocal: estrutura convertida do HTML original */
function ModalCadastrarLocal() {
  return (
    <>
      <dialog className="ldlg bigdlg" id="dlg-place" aria-label="Cadastrar local"><form id="f-place" noValidate><h3 id="pl-t"><svg className="i" aria-hidden="true"><use href="#i-plus" /></svg>Cadastrar local</h3><p className="hint" id="pl-note"></p><div className="pgrid">
 <h4>1. Informações</h4>
 <label className="full">Nome do local<input name="nome" maxLength="80" /><span className="err" data-for="nome"></span></label>
 <label>Estilo do local<select name="tema"></select><span className="err" data-for="tema"></span></label><label>Entrada<select name="pago"><option value="0">Gratuita</option><option value="1">Paga</option></select></label>
 <label className="full">Informações de ingresso (opcional)<input name="priceTxt" maxLength="120" placeholder="Ex.: Taxa simbólica de preservação" /></label>
 <label className="full">Descrição<textarea name="desc" maxLength="600" placeholder="O que torna este lugar especial?" /><span className="err" data-for="desc"></span></label>
 <h4>2. Endereço e localização</h4>
 <label>CEP<input name="cep" inputMode="numeric" maxLength="9" placeholder="00000-000" /></label><div style={{alignSelf:'end'}}><button type="button" className="btn ghost xs" id="pl-cep"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Buscar endereço</button></div>
 <label className="full">Endereço (rua e número)<input name="end" maxLength="140" /><span className="err" data-for="end"></span></label>
 <label>Cidade<input name="cidade" /><span className="err" data-for="cidade"></span></label><label>UF<input name="uf" maxLength="2" style={{textTransform:'uppercase'}} /><span className="err" data-for="uf"></span></label>
 <label>Latitude (opcional)<input name="lat" inputMode="decimal" placeholder="-23.55052" /></label><label>Longitude (opcional)<input name="lng" inputMode="decimal" placeholder="-46.63331" /></label>
 <div className="full"><button type="button" className="btn ghost xs" id="pl-geo"><svg className="i" aria-hidden="true"><use href="#i-nav" /></svg>Usar minha localização atual</button> <span className="hint" id="pl-geo-msg"></span></div>
 <h4>3. Horários</h4><label className="ckl full"><input type="checkbox" name="h24" /> Aberto 24 horas (todos os dias)</label><div className="days full" id="pl-days"></div>
 <div className="full"><button type="button" className="btn ghost xs" id="pl-copy">Copiar o horário de segunda para todos os dias</button><span className="err" data-for="horarios" style={{display:'block'}}></span></div>
 <h4>4. Destaques e detalhes (opcional)</h4>
 <label>Destaque 1<input name="d1" maxLength="40" /></label><label>Destaque 2<input name="d2" maxLength="40" /></label><label>Destaque 3<input name="d3" maxLength="40" /></label><label>Melhor época<input name="melhor" maxLength="60" /></label>
 <label>Duração sugerida<input name="dur" maxLength="60" /></label><label>Ideal para<input name="ideal" maxLength="80" /></label><label className="full">Acessibilidade<input name="acess" maxLength="100" /></label>
 <h4>5. Fotos (até 4)</h4><div className="full"><input type="file" id="pl-fotos" accept="image/*" multiple /><p className="hint">As imagens são reduzidas automaticamente. Use fotos suas ou com autorização.</p><span className="err" data-for="fotos"></span><div className="phs" id="pl-photos"></div></div>
 <h4>6. Contato (opcional)</h4><label>Telefone<input name="tel" inputMode="tel" maxLength="20" /></label><label>E-mail<input name="email" type="email" /><span className="err" data-for="email"></span></label>
 <label className="full">Site (https://…)<input name="site" placeholder="https://" /><span className="err" data-for="site"></span></label>
</div><p className="err" id="pl-err" role="alert"></p><div className="row"><button type="button" className="btn ghost" data-close>Cancelar</button><button className="btn" type="submit" id="pl-send">Enviar cadastro</button></div></form></dialog>
    </>
  )
}

export default memo(ModalCadastrarLocal)
