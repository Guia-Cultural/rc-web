/* ============================================================
   BlocoToastAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'
import './BlocoToastAreaAdmin.css'

/* O que faz: Bloco de conteúdo da página. */
function BlocoToastAreaAdmin() {
  return (
    <>
      <div id="toast" role="status" aria-live="polite"></div>
    </>
  )
}

export default memo(BlocoToastAreaAdmin)
