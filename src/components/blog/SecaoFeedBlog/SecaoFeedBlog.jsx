/* ============================================================
   SecaoFeedBlog (Blog)
   ============================================================ */
import { memo } from 'react'
import './SecaoFeedBlog.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoFeedBlog() {
  return (
    <>
      <section aria-labelledby="titulo-secao-feed-blog" className="pad" id="feed"><div className="wrap"><div className="rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Histórias</span><h2 id="titulo-secao-feed-blog">Cada parada é uma <span className="rect" style={{'--rc':'#E91E8C'}}>história</span></h2></div>
<div className="tool rv"><div className="sr"><svg className="i" aria-hidden="true"><use href="#i-search" /></svg><input className="fi" id="q" type="search" placeholder="Buscar por título, cidade ou autor" aria-label="Buscar histórias" /></div>
<select className="fi" id="sort" aria-label="Ordenar"><option value="new">Mais recentes</option><option value="like">Mais curtidas</option><option value="cm">Mais comentadas</option><option value="sv">Mais salvas</option></select>
<button className="tg" id="tsv" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-bookmark" /></svg>Salvos</button><button className="tg" id="tme" aria-pressed="false"><svg className="i" aria-hidden="true"><use href="#i-user" /></svg>Meus</button></div>
<div className="chips" id="chips" role="group" aria-label="Categorias"></div><p className="cnt" id="cnt"></p>
<div className="grid" id="grid"></div><div className="more"><button className="btn blue" id="more">Carregar mais histórias <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button></div></div></section>
    </>
  )
}

export default memo(SecaoFeedBlog)
