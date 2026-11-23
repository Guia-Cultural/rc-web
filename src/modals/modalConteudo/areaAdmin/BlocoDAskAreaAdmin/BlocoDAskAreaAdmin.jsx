/* ============================================================
   BlocoDAskAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'


/* Componente BlocoDAskAreaAdmin: estrutura convertida do HTML original */
function BlocoDAskAreaAdmin() {
  return (
    <>
      <dialog id="dAsk"><form method="dialog"><h3>Confirmar</h3><p id="askT"></p><div style={{display:'flex',gap:'.6rem',justifyContent:'flex-end'}}><button className="btn line" value="x">Cancelar</button><button className="btn red" value="ok">Confirmar</button></div></form></dialog>
    </>
  )
}

export default memo(BlocoDAskAreaAdmin)
