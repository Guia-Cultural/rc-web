/* ============================================================
   SecaoRegrasBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './SecaoRegrasBlog.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoRegrasBlog() {
  return (
    <>
      <section aria-labelledby="titulo-secao-regras-blog" className="pad regras" id="regras"><div className="wrap">
<div className="rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Antes de começar</span><h2 id="titulo-secao-regras-blog">Regras da <span className="rect" style={{'--rc':'#27D118',color:'#000'}}>comunidade</span></h2><p className="lead">Quatro combinados rápidos para a nossa rota ser boa para todo mundo.</p></div>
<div className="regras__grade">
 <article className="regra" style={{'--c':'#FFC107','--dx':'-60px','--d':'0s'}}><span className="regra__num">1</span><div className="regra__icone"><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg></div><h3>Seja gentil</h3><p>Respeite todas as pessoas. Aqui cabe todo tipo de viajante e de morador.</p></article>
 <article className="regra" style={{'--c':'#27D118','--dx':'-20px','--d':'.12s'}}><span className="regra__num">2</span><div className="regra__icone"><svg className="i" aria-hidden="true"><use href="#i-comment" /></svg></div><h3>Fale do que viveu</h3><p>Conte experiências reais e dê dicas úteis para quem vai viajar depois de você.</p></article>
 <article className="regra" style={{'--c':'#FF6B00','--ct':'#fff','--dx':'20px','--d':'.24s'}}><span className="regra__num">3</span><div className="regra__icone"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg></div><h3>Proteja seus dados</h3><p>Não divulgue telefone, endereço, documentos ou dados pessoais de ninguém.</p></article>
 <article className="regra" style={{'--c':'#E91E8C','--ct':'#fff','--dx':'60px','--d':'.36s'}}><span className="regra__num">4</span><div className="regra__icone"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg></div><h3>Sem ofensas</h3><p>Conteúdo ofensivo pode ser removido pela equipe do Rota Cultural.</p></article>
</div></div></section>
    </>
  )
}

export default memo(SecaoRegrasBlog)
