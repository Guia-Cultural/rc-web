/* ============================================================
   AreaSaidaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './AreaSaidaBlog.css'

/* Componente AreaSaidaBlog: estrutura convertida do HTML original */
function AreaSaidaBlog() {
  return (
    <>
      <div id="out"><div><h2>Você saiu da conta</h2><p>A comunidade é exclusiva para quem está logado.</p><button className="btn blue" id="login">Entrar novamente</button></div></div>
    </>
  )
}

export default memo(AreaSaidaBlog)
