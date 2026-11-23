/* ============================================================
   SecaoHorariosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoHorariosLocal.css'

/* Componente SecaoHorariosLocal: estrutura convertida do HTML original */
function SecaoHorariosLocal() {
  return (
    <>
      <section className="lsec w" id="horarios"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-clock" /></svg>Horários</span><h2 className="title">Quando <em className="hl">visitar</em></h2></div>
 <div className="l2">
  <div className="lcard t rv"><div className="live" id="lLive"></div><div className="tl" id="lTl"></div><p id="lStatus" style={{marginBottom:'.8rem'}}></p><table className="hrs"><tbody id="lHrs"></tbody></table></div>
  <aside className="lcard rv" style={{'--d':'.12s'}}><h3 style={{font:'900 1.2rem var(--body)'}}>Ingresso</h3><p className="price-big" id="lPrice"></p><p id="lPriceTxt" style={{fontWeight:'600',color:'#33405c',marginTop:'.4rem'}}></p><p className="demo-note">Horários e valores de exemplo para demonstração.</p></aside>
 </div>
</div></section>
    </>
  )
}

export default memo(SecaoHorariosLocal)
