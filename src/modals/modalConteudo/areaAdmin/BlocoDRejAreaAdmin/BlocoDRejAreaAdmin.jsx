/* ============================================================
   BlocoDRejAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'
import './BlocoDRejAreaAdmin.css'

/* Componente BlocoDRejAreaAdmin: estrutura convertida do HTML original */
function BlocoDRejAreaAdmin() {
  return (
    <>
      <dialog id="dRej"><form method="dialog" id="fRej"><h3>Reprovar local</h3><p id="rejN"></p><label>Motivo da reprovação (título curto)<input name="m" maxLength="80" placeholder="Ex.: Fotos sem autorização" /></label><p className="err" id="rejE"></p><div style={{display:'flex',gap:'.6rem',justifyContent:'flex-end'}}><button className="btn line" value="x" formnovalidate>Cancelar</button><button className="btn red" value="ok" id="rejOk">Reprovar</button></div></form></dialog>
    </>
  )
}

export default memo(BlocoDRejAreaAdmin)
