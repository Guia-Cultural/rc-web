/* ============================================================
   CapaHome (Home)
   ============================================================ */
import { memo } from 'react'
import './CapaHome.css'

/* O que faz: Abertura (hero) da página: título, chamada e ações principais. */
function CapaHome() {
  return (
    <>
      <section aria-labelledby="titulo-capa-home" className="hero" id="inicio" style={{'--theme-outline':'#00B8D9'}}><div className="wrap hg"><div>
<h1 id="titulo-capa-home">Descubra o Brasil <span className="br">do seu jeito</span></h1><p className="lead" id="hsub"></p>
<div className="themes" id="themes"><b>Escolha o seu clima</b></div>
<form className="hsearch" id="hs" role="search"><input id="hq" placeholder="Para onde você quer ir?" aria-label="Buscar destino" /><button className="btn" type="submit"><svg className="i" aria-hidden="true"><use href="#i-search" /></svg>Buscar</button></form>
<div className="hcta"><a className="btn blue" href="/explorar">Explorar <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a><a className="btn ghost" href="#locais">Ver destinos</a></div></div>
<div className="stage rv"><i className="bl"></i><figure><div className="ph"><img id="hi1" alt="" className="on" /><img id="hi2" alt="" className="off" /><div className="hseg" id="hseg"><i></i><i></i><i></i><i></i><i></i></div></div>
<figcaption id="hcap" tabIndex="0" role="button" aria-label="Ver detalhes do local em destaque"><span className="k"><span className="ct" id="hct"></span></span><b id="hn"></b><span className="row"><span className="lc"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg><span id="hc"></span></span><span className="go"><svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></span></span></figcaption></figure><svg className="ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="hr" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" /></defs><circle cx="100" cy="100" r="96" fill="#0E1A3D" /><g className="ringtxt"><text fontSize="15" fontWeight="900" fill="#FFC107" letterSpacing="1.5"><textPath href="#hr" textLength="470" lengthAdjust="spacing">SUA VIAGEM COMEÇA AQUI • ROTA CULTURAL • </textPath></text></g><use href="#i-plane" x="76" y="76" width="48" height="48" fill="#FFC107" style={{color:'#FFC107'}} stroke="#FFC107" /></svg></div></div></section>
    </>
  )
}

export default memo(CapaHome)
