/* ============================================================
   SecaoLocalizacaoLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoLocalizacaoLocal.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoLocalizacaoLocal() {
  return (
    <>
      <section aria-labelledby="titulo-secao-localizacao-local" className="lsec" id="localizacao"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Localização</span><h2 id="titulo-secao-localizacao-local" className="title">Como <em className="hl">chegar</em></h2></div>
 <div className="maps">
  <div className="lcard addr rv"><p><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg><span id="l-addr"></span></p><p><svg className="i" aria-hidden="true"><use href="#i-map" /></svg><span id="l-city"></span></p>
   <div id="l-contato" className="addr"></div>
   <a className="btn" id="btn-map" target="_blank" rel="noopener"><svg className="i" aria-hidden="true"><use href="#i-nav" /></svg>Abrir no mapa</a></div>
  <div className="mapc rv" style={{'--d':'.12s'}}><svg className="map" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <rect width="600" height="360" fill="var(--theme-soft)" /><path d="M0 250C120 210 200 300 330 260S520 190 600 230V360H0Z" fill="var(--theme-accent)" opacity=".4" />
   <g stroke="#fff" strokeWidth="14" strokeLinecap="round" fill="none"><path d="M-10 120H610" /><path d="M180 -10V370" /><path d="M420 -10 360 370" /><path d="M-10 60 200 130" /></g>
   <g fill="#fff" opacity=".85"><rect x="40" y="30" width="110" height="70" rx="12" /><rect x="210" y="20" width="150" height="80" rx="12" /><rect x="440" y="30" width="120" height="60" rx="12" /><rect x="40" y="145" width="110" height="60" rx="12" /><rect x="215" y="150" width="120" height="70" rx="12" /><rect x="430" y="150" width="130" height="70" rx="12" /></g>
   <circle cx="312" cy="166" r="46" fill="var(--theme-accent)" opacity=".28"><animate attributeName="r" values="30;60;30" dur="3s" repeatCount="indefinite" /></circle></svg>
   <span className="pinm"><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pin" /></svg></span><small>Mapa ilustrativo</small></div>
 </div>
</div></section>
    </>
  )
}

export default memo(SecaoLocalizacaoLocal)
