/* ============================================================
   BlocoDAskAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'


/* O que faz: Bloco de conteúdo da página. */
function BlocoDAskAreaAdmin() {
  return (
    <>
      <dialog aria-label="D ask" id="d-ask"><form method="dialog"><h3>Confirmar</h3><p id="ask-t"></p><div style={{display:'flex',gap:'.6rem',justifyContent:'flex-end'}}><button className="btn line" value="x">Cancelar</button><button className="btn red" value="ok">Confirmar</button></div></form></dialog>
    </>
  )
}

export default memo(BlocoDAskAreaAdmin)
