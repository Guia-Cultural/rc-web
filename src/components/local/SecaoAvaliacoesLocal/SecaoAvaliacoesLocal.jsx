/* ============================================================
   SecaoAvaliacoesLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoAvaliacoesLocal.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoAvaliacoesLocal() {
  return (
    <>
      <section aria-labelledby="titulo-secao-avaliacoes-local" className="lsec w" id="avaliacoes"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg>Avaliações</span><h2 id="titulo-secao-avaliacoes-local" className="title">O que dizem <em className="hl">os visitantes</em></h2></div>
 <div className="l2">
  <div className="rv"><div className="lcard t sum"><div className="avg" id="avg"></div><div className="bars" id="bars"></div></div><div className="revbar"><b id="rev-count"></b><label>Ordenar <select id="rev-sort"><option value="recentes">Mais recentes</option><option value="melhor">Melhor nota</option><option value="pior">Pior nota</option></select></label></div>
  <ul className="revs" id="revs"></ul><div style={{textAlign:'center',marginTop:'1rem'}}><button className="btn ghost" id="rev-more" type="button" hidden>Ver mais avaliações</button></div></div>
  <aside className="lcard rv" style={{'--d':'.12s'}}><h3 style={{font:'900 1.2rem var(--body)',marginBottom:'.8rem'}} className="h-ic"><svg className="i" aria-hidden="true"><use href="#i-pen" /></svg>Avaliar este local</h3>
   <div className="lock act-hide" id="lock-rev"><svg className="i" aria-hidden="true"><use href="#i-lock" /></svg><span>Entre na sua conta para avaliar. <button type="button" className="linkbtn" data-auth="entrar">Entrar</button></span></div>
   <form className="lform act-hide" id="rev-form" noValidate hidden>
    <div className="fld"><b className="lbl">Sua nota</b><span className="rate" role="radiogroup" aria-label="Sua nota">
     <input type="radio" name="nota" id="n5" defaultValue="5" /><label htmlFor="n5" title="5 estrelas"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg><span className="sr">5 estrelas</span></label>
     <input type="radio" name="nota" id="n4" defaultValue="4" /><label htmlFor="n4" title="4 estrelas"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg><span className="sr">4 estrelas</span></label>
     <input type="radio" name="nota" id="n3" defaultValue="3" /><label htmlFor="n3" title="3 estrelas"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg><span className="sr">3 estrelas</span></label>
     <input type="radio" name="nota" id="n2" defaultValue="2" /><label htmlFor="n2" title="2 estrelas"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg><span className="sr">2 estrelas</span></label>
     <input type="radio" name="nota" id="n1" defaultValue="1" /><label htmlFor="n1" title="1 estrela"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg><span className="sr">1 estrela</span></label></span><span className="err" data-for="nota"></span></div>
    <p className="x-hint" id="rev-as" style={{fontWeight:'700',marginBottom:'.8rem'}}></p>
    <label>Comentário<textarea name="texto" maxLength="400" placeholder="Conte como foi a sua visita" /><span className="err" data-for="texto"></span></label>
    <button className="btn" type="submit">Publicar avaliação</button></form>
   <hr style={{border:'0',borderTop:'1px solid rgba(16,27,59,.08)',margin:'1.2rem 0'}} />
   <button className="btn ghost act-hide" id="btn-report" hidden><svg className="i" aria-hidden="true"><use href="#i-flag" /></svg>Reportar um problema</button>
  </aside>
 </div>
</div></section>
    </>
  )
}

export default memo(SecaoAvaliacoesLocal)
