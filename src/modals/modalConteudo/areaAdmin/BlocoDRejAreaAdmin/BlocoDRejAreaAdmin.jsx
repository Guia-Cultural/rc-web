/* ============================================================
   BlocoDRejAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'
import './BlocoDRejAreaAdmin.css'

/* O que faz: Bloco de conteúdo da página. */
function BlocoDRejAreaAdmin() {
  return (
    <>
      <dialog aria-label="D rej" id="d-rej"><form method="dialog" id="f-rej"><h3>Reprovar local</h3><p id="rej-n"></p><label>Motivo da reprovação (título curto)<input name="m" maxLength="80" placeholder="Ex.: Fotos sem autorização" /></label><p className="err" id="rej-e"></p><div style={{display:'flex',gap:'.6rem',justifyContent:'flex-end'}}><button className="btn line" value="x" formNoValidate>Cancelar</button><button className="btn red" value="ok" id="rej-ok">Reprovar</button></div></form></dialog>
    </>
  )
}

export default memo(BlocoDRejAreaAdmin)
