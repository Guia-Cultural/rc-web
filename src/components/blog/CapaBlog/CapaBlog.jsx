/* ============================================================
   CapaBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './CapaBlog.css'

/* O que faz: Abertura (hero) da página: título, chamada e ações principais. */
function CapaBlog() {
  return (
    <>
      <section aria-labelledby="titulo-capa-blog" className="hero" id="inicio"><i className="hero__circulo"></i><div className="wrap hero__grid"><div>
<span className="badge"><svg className="i" aria-hidden="true"><use href="#i-users" /></svg>Comunidade</span><h1 id="titulo-capa-blog">Blogs da <span className="rect" style={{'--rc':'#1455F1'}}>comunidade</span></h1>
<p className="lead">Compartilhe dicas, roteiros e descobertas. Curta, comente e converse com outros viajantes e moradores.</p>
<div className="hero__acoes"><a className="btn blue" href="#escrever">Contar minha experiência <svg className="i" aria-hidden="true"><use href="#i-pen" /></svg></a><a className="btn ghost" href="#destaques">Ver destaques</a></div>
<div className="hero__stats"><div className="stat" style={{'--c':'#FFC107'}}><b data-g="posts">0</b><small>Histórias</small></div><div className="stat" style={{'--c':'#FF6B00'}}><b data-g="likes">0</b><small>Curtidas</small></div><div className="stat" style={{'--c':'#1455F1'}}><b data-g="cm">0</b><small>Comentários</small></div></div></div>
<div className="colagem rv">
 <figure className="colagem__foto colagem__foto--1"><img data-i="boat" alt="Barco em um rio de água cristalina" /></figure>
 <figure className="colagem__foto colagem__foto--2"><img data-i="x-colonial" alt="Rua de casario colonial colorido" /></figure>
 <figure className="colagem__foto colagem__foto--3"><img data-i="card-praias" alt="Praia com coqueiros ao pôr do sol" /></figure>
 <div className="colagem__bolha colagem__bolha--1" style={{'--c':'#FFC107'}}><span className="av">C</span>Salvei pra fazer no sábado!</div>
 <div className="colagem__bolha colagem__bolha--2" style={{'--c':'#1455F1'}}><span className="colagem__curtidas"><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg>41</span>curtidas</div></div></div></section>
    </>
  )
}

export default memo(CapaBlog)
