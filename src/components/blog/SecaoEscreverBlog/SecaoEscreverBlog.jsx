/* ============================================================
   SecaoEscreverBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './SecaoEscreverBlog.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoEscreverBlog() {
  return (
    <>
      <section aria-labelledby="titulo-secao-escrever-blog" className="pad" id="escrever"><div className="wrap">
<div className="rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-pen" /></svg>Sua vez</span><h2 id="titulo-secao-escrever-blog">Conte a sua <span className="rect" style={{'--rc':'#FF7A00'}}>experiência</span></h2><p className="lead">Três passinhos rápidos: escolha o tema, conte a história e, se quiser, deixe o roteiro.</p></div>

<div className="conte__card rv">
 {/* lado da conta */}
 <aside className="conte__lado">
  <span className="av" id="meav"></span>
  <div className="conte__perfil"><small>Viajante da comunidade</small><b id="mename"></b></div>
  <p className="conte__frase">Bora contar a sua?</p>
  <div className="conte__stats"><div><b data-s="posts">0</b><small>Histórias</small></div><div><b data-s="likes">0</b><small>Curtidas</small></div><div><b data-s="saved">0</b><small>Salvos</small></div></div>
 </aside>

 {/* formulário em etapas */}
 <form className="conte__form" id="form" noValidate>
  <div className="passos" id="passos">
   <button type="button" className="passo is-on" data-passo="1"><b>1</b>Sobre o quê</button>
   <button type="button" className="passo" data-passo="2"><b>2</b>Sua história</button>
   <button type="button" className="passo" data-passo="3"><b>3</b>Roteiro</button>
  </div>

  <div className="etapa is-on" data-etapa="1">
   <h3>Sobre o quê vai ser?</h3><p className="etapa__sub">Toque em uma categoria.</p>
   <div className="tiles" id="ccats"></div><div className="err" data-e="cat"></div>
   <div className="fld" style={{marginTop:'.8rem'}}><label htmlFor="loc">Onde foi? <small style={{fontWeight:'700',color:'var(--brand-text-muted)'}}>(opcional)</small></label><input className="fi" id="loc" maxLength="40" placeholder="Ex: Ouro Preto, MG" /></div>
  </div>

  <div className="etapa" data-etapa="2">
   <h3>Agora conte tudo!</h3><p className="etapa__sub">Um título curto e poucas linhas já bastam.</p>
   <div className="fld"><label htmlFor="tit">Título</label><input className="fi" id="tit" maxLength="80" placeholder="Ex: Um final de semana no centro histórico" /><div className="err" data-e="tit"></div></div>
   <div className="fld"><label htmlFor="txt">Sua história</label>
    <div className="sugest" id="sugest"><button type="button" data-ini="O que vi: ">👀 O que vi</button><button type="button" data-ini="O que comi: ">🍽️ O que comi</button><button type="button" data-ini="Quanto gastei: R$ ">💸 Quanto gastei</button><button type="button" data-ini="Minha dica: ">💡 Minha dica</button></div>
    <textarea className="fi" id="txt" maxLength="600" placeholder="Toque em uma sugestão acima ou escreva do seu jeito…" /><div className="barra"><i id="cbi"></i></div><div className="err" data-e="txt"></div></div>
   <div className="fld"><span className="lb">Foto <small style={{fontWeight:'700',color:'var(--brand-text-muted)'}}>(opcional)</small></span><label className="drop"><svg className="i" aria-hidden="true"><use href="#i-image" /></svg><span id="dt">Adicionar foto</span><input id="foto" type="file" accept="image/*" /></label><div className="previa" id="pv"><img id="pvi" alt="Prévia da foto" /><button type="button" className="pilula" id="rmf">Remover</button></div></div>
  </div>

  <div className="etapa" data-etapa="3">
   <h3>Quer deixar o roteiro?</h3><p className="etapa__sub">Anexe um roteiro que você já criou. É opcional.</p>
   <label className="switch"><input type="checkbox" id="rot-on" /><i></i>Adicionar roteiro à história</label>
   <div id="rot-sel" hidden></div>
  </div>

  <div className="conte__rodape">
   <small id="cc">0/600</small><small className="rascunho" id="ds"></small>
   <div className="conte__botoes"><button type="button" className="btn ghost sm" id="voltar" hidden>Voltar</button><button type="button" className="btn blue" id="prox">Continuar <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button><button type="submit" className="btn blue" id="pub" hidden>Publicar história <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button></div>
  </div>
 </form>
</div>
</div></section>
    </>
  )
}

export default memo(SecaoEscreverBlog)
