/* ============================================================
   SecaoBlogComunidadeHome (Home)
   ============================================================ */
import { memo } from 'react'
import './SecaoBlogComunidadeHome.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoBlogComunidadeHome() {
  return (
    <>
      <section aria-labelledby="titulo-secao-blog-comunidade-home" className="bt pad" id="blogs"><div className="wrap"><div className="bt-grid">
 <div className="sh rv" style={{margin:'0'}}><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-users" /></svg>Comunidade</span><h2 id="titulo-secao-blog-comunidade-home" className="title">Viaje <span className="y">pelas histórias</span> de quem já foi</h2>
  <p className="lead">Dicas reais de viajantes e moradores, roteiros que deram certo e descobertas que você não acha em guia nenhum.</p>
  <ul className="bt-perks"><li style={{'--c':'#FFC107','--ic':'#0E1A3D'}}><svg className="i" aria-hidden="true"><use href="#i-pen" /></svg>Publique suas histórias e fotos</li><li style={{'--c':'#FF3D81'}}><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg>Curta e comente as dicas de outros viajantes</li><li style={{'--c':'#12B76A'}}><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Descubra o que os moradores indicam</li><li style={{'--c':'#0B5BFF'}}><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Salve favoritos e monte seus roteiros</li></ul>
  <div className="bt-ctas" id="bt-ctas"><button className="btn" data-auth="cadastrar">Criar conta grátis <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button><button className="btn ghost" data-auth="entrar">Já tenho conta</button></div>
  <p className="bt-live"><span className="lv"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg></span><span id="bt-live"></span></p></div>
 <div className="bt-feed rv" style={{'--d':'.15s'}}><div className="bt-chips" id="bt-chips" role="group" aria-label="Categorias"></div><div className="bt-stack" id="bt-stack" aria-live="polite"></div>
  <div className="bt-lock"><div className="bx"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg><b>Tem muito mais esperando por você</b><span>Entre para ler, curtir e comentar.</span><button className="btn" data-auth="cadastrar">Entrar na comunidade</button></div></div></div>
</div></div></section>
    </>
  )
}

export default memo(SecaoBlogComunidadeHome)
