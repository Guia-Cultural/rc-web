/* ============================================================
   BlocoAppAreaAdmin (AreaAdmin)
   ============================================================ */
import { memo } from 'react'
import './BlocoAppAreaAdmin.css'

/* Componente BlocoAppAreaAdmin: estrutura convertida do HTML original */
function BlocoAppAreaAdmin() {
  return (
    <>
      <div className="app" id="app" hidden>
<aside><div className="brand">Rota <b>Cultural</b></div><nav id="nav" aria-label="Seções do painel"></nav>
<div className="side-f"><a className="back" id="back" href="/local"><svg className="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>Voltar ao site</a><button className="btn y" id="out" type="button">Sair</button></div></aside>
<main><div className="top"><div className="ttl"><span className="badge"><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></svg>Painel de controle</span><h1 id="ttl">Visão geral</h1></div><div className="chip"><span className="av" id="av"></span><span id="who"></span></div></div><div id="view" role="region" aria-live="polite"></div></main>
</div>
    </>
  )
}

export default memo(BlocoAppAreaAdmin)
