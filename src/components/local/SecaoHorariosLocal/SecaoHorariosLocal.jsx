/* ============================================================
   SecaoHorariosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoHorariosLocal.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoHorariosLocal() {
  return (
    <>
      <section aria-labelledby="titulo-secao-horarios-local" className="lsec w" id="horarios"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-clock" /></svg>Horários</span><h2 id="titulo-secao-horarios-local" className="title">Quando <em className="hl">visitar</em></h2></div>
 <div className="l2">
  <div className="lcard t rv"><div className="live" id="l-live"></div><div className="tl" id="l-tl"></div><p id="l-status" style={{marginBottom:'.8rem'}}></p><table className="hrs"><tbody id="l-hrs"></tbody></table></div>
  <aside className="lcard rv" style={{'--d':'.12s'}}><h3 style={{font:'900 1.2rem var(--body)'}}>Ingresso</h3><p className="price-big" id="l-price"></p><p id="l-price-txt" style={{fontWeight:'600',color:'#33405c',marginTop:'.4rem'}}></p><p className="demo-note">Horários e valores de exemplo para demonstração.</p></aside>
 </div>
</div></section>
    </>
  )
}

export default memo(SecaoHorariosLocal)
