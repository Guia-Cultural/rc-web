/* ============================================================
   BotaoTopoLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './BotaoTopoLocal.css'

/* O que faz: Botão de ação flutuante. */
function BotaoTopoLocal() {
  return (
    <>
      <button type="button" id="to-top" aria-label="Voltar ao topo"><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg></button>
    </>
  )
}

export default memo(BotaoTopoLocal)
