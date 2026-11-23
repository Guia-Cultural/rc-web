/* ============================================================
   SecaoSobreNosHome (Home)
   ============================================================ */
import { memo } from 'react'
/* ▓▓ TROCAR IMAGEM ▓▓ imagens neste componente: card-historico, card-natureza — arquivos em src/assets/image (chave resolvida em src/utils/imagens.js) */
import { imagem, logo } from '@/utils/imagens'
import './SecaoSobreNosHome.css'

/* Componente SecaoSobreNosHome: estrutura convertida do HTML original */
function SecaoSobreNosHome() {
  return (
    <>
      <section className="about pad" id="sobre">
<div className="wrap"><div className="ab-intro">
 <div className="sh rv" style={{margin:'0'}}><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-info" /></svg>Sobre nós</span><h2 className="title">Cultura perto de você, em <em className="hl">um só lugar</em></h2>
  <p className="lead">O Rota Cultural reúne eventos, museus, pontos turísticos e gastronomia local para você economizar tempo, planejar melhor e viver experiências culturais de verdade.</p>
  <div className="ab-feats">
   <a className="af" href="#explorar" style={{'--c':'#FFD84D'}}><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg><span>Eventos<small>agenda num só lugar</small></span></a>
   <a className="af" href="#explorar" style={{'--c':'#6BDDA0'}}><svg className="i" aria-hidden="true"><use href="#i-landmark" /></svg><span>Museus<small>do grande ao pequeno</small></span></a>
   <a className="af" href="#explorar" style={{'--c':'#FFA24C'}}><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg><span>Pontos turísticos<small>por perfil e preço</small></span></a>
   <a className="af" href="#explorar" style={{'--c':'#8DBBFF'}}><svg className="i" aria-hidden="true"><use href="#i-heart" /></svg><span>Gastronomia local<small>sabores de cada cidade</small></span></a></div>
  <div className="ab-ctas"><a className="btn" href="#explorar">Explorar destinos <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a><a className="btn ghost" href="/roteiros">Criar meu roteiro</a></div></div>
 <div className="ab-collage rv" style={{'--d':'.15s'}}>
  <figure className="p1" style={{'--c':'#12A5F0','--fd':'0s'}}><img data-as="macaw" alt="Arara-azul em uma árvore diante de uma praia de água turquesa" /></figure>
  <figure className="p2" style={{'--c':'#FFC107','--fd':'-2s'}}><img data-as="surf2" alt="Surfista em uma onda azul" /></figure>
  <figure className="p3" style={{'--c':'#FF6B00','--fd':'-4s'}}><img data-as="stairs" alt="Escadaria colorida com a bandeira do Brasil em uma rua do Rio" /></figure>
  <span className="ab-chip" style={{left:'0',bottom:'16%','--k':'#12A5F0','--kt':'#0C86C8'}}>Conhecimento</span>
  <span className="ab-chip" style={{right:'0',top:'50%','--k':'#FF6B00','--kt':'#D95700',animationDelay:'-1.5s'}}>Cultura</span>
  <span className="ab-chip" style={{left:'30%',top:'0','--k':'#FFC107','--kt':'#B98600',animationDelay:'-3s'}}>Aventura</span></div>
</div></div>
<div className="rib " aria-hidden="true"><div className="trk"><span>Eventos</span><span>Museus</span><span>Pontos turísticos</span><span>Gastronomia</span><span>Roteiros</span><span>Comunidade</span><span>Eventos</span><span>Museus</span><span>Pontos turísticos</span><span>Gastronomia</span><span>Roteiros</span><span>Comunidade</span></div></div>
<div className="wrap">
 <div className="ab-mission">
  <figure className="mp rv"><i className="mp-y"></i><div className="mp-p"><img data-as="dogcar" alt="Cachorro golden retriever de óculos de sol com a pata para fora do carro, em uma estrada à beira-mar" /><figcaption className="mp-n">O mundo é<br />o nosso destino</figcaption><img className="mp-paw" data-as="paw" alt="" /></div></figure>
  <div className="rv" style={{'--d':'.12s'}}><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Nossa missão</span><h3 className="ab-h">Tornar a cultura mais <span className="or">acessível</span> e <span className="or">próxima</span> de todos.</h3>
   <ul className="ab-checks"><li><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Curadoria de lugares reais, do clássico ao inesperado</li><li><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Filtros por categoria, localização e preço</li><li><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Recomendações que combinam com o seu perfil</li></ul>
   <a className="btn" href="#plano">Planeje sua próxima aventura <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
 </div>

 <h3 className="sub-h hot rv">Feito para quem viaja e para quem mora</h3>
      <div className="fa rv">
        <article className="fa-c or" style={{'--edge':'#fc750a'}}><div className="fa-tx"><span className="fa-pill"><svg className="i" aria-hidden="true"><use href="#i-user" /></svg>Para quem viaja</span><h3>Chegue sabendo o que viver</h3><p>Planeje com curadoria, descubra o que fazer em cada destino e aproveite melhor o seu tempo.</p><a className="fa-b" href="#explorar">Explorar destinos <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div><img className="fa-art" src={imagem('card-natureza')} alt="Escadaria branca com vista para o mar azul" style={{'--edge':'#fc750a'}} /></article>
        <article className="fa-c bl" style={{'--edge':'#168df0'}}><div className="fa-tx"><span className="fa-pill"><svg className="i" aria-hidden="true"><use href="#i-home" /></svg>Para quem mora</span><h3>Mostre o que faz seu lugar especial</h3><p>Descubra programas perto de casa e compartilhe dicas que só quem vive aqui conhece.</p><button className="fa-b" type="button" data-auth="cadastrar">Entrar na comunidade <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button></div><img className="fa-art" src={imagem('card-historico')} alt="Casa moderna com carro e mala de viagem na entrada" /></article>
      </div>
      <h3 className="pr-h rv">Planejar um passeio cultural<br />não deveria dar <span className="hot2">tanto trabalho</span></h3>
      <div className="pr3">
        <article className="pr-c rv" style={{'--b':'#1455F1'}}><div><span className="n">01</span><h4>Informação espalhada</h4><p>Redes sociais, sites de turismo e páginas institucionais: cada pedaço do roteiro está em um lugar diferente.</p></div><div className="ph"><img data-as="x-colonial" alt="Igreja histórica em rua de pedra" /></div></article>
        <article className="pr-c rv" style={{'--b':'#FF7A00','--d':'.12s'}}><div><span className="n">02</span><h4>Cultura local pouco vista</h4><p>Espaços e eventos de menor porte têm pouca visibilidade, e quase todo mundo acaba nos mesmos lugares populares.</p></div><div className="ph"><img data-as="x-street" alt="Rua colorida de casarões" /></div></article>
        <article className="pr-c y rv" style={{'--b':'#FFC107','--d':'.24s'}}><div><span className="n">03</span><h4>Nossa resposta: Rota Cultural</h4><p>Uma única plataforma para descobrir atrações e experiências alinhadas ao seu perfil, seja você turista ou morador.</p><a className="go" href="#como-funciona">Ver como funciona <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div><div className="ph"><img data-as="x-river" alt="Rio cercado de mata" /></div></article>
      </div>
      <h3 className="sub-h rv">O Brasil em números</h3>
      <div className="bn rv" id="stats"><img data-as="stairs" alt="Escadaria colorida com a bandeira do Brasil pintada" />
        <div className="stat"><b data-count="29.6" data-suf="%">29,6%</b><span>dos municípios brasileiros possuem museus</span><div className="bar"><i style={{'--w':'29.6%'}}></i></div></div>
        <div className="stat"><b data-count="31.4" data-suf="%">31,4%</b><span>da população vive em cidades sem museus</span><div className="bar"><i style={{'--w':'31.4%'}}></i></div></div>
        <div className="stat"><b data-count="42.5" data-suf="%">42,5%</b><span>vive em municípios sem cinemas</span><div className="bar"><i style={{'--w':'42.5%'}}></i></div></div>
        <small>Fonte: IBGE.</small></div>
      <h3 className="sub-h rv" id="como-funciona">Como funciona</h3>
      <ol className="cf rv">
        <li style={{'--c':'#FF7A00'}}><span className="ci"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg><span className="cn">1</span></span><h4>Explore</h4><p>Navegue por categorias como História, Natureza, Praias, Cidades e Aventura.</p><a className="lnk" href="#explorar">Ver destinos <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></li>
        <li style={{'--c':'#1455F1'}}><span className="ci"><svg className="i" aria-hidden="true"><use href="#i-search" /></svg><span className="cn">2</span></span><h4>Filtre</h4><p>Encontre opções por categoria, localização e preço, inclusive as gratuitas.</p><a className="lnk" href="#locais">Filtrar locais <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></li>
        <li style={{'--c':'#12B76A'}}><span className="ci"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg><span className="cn">3</span></span><h4>Receba recomendações</h4><p>Conte seu perfil de interesse e receba um plano com a sua cara.</p><a className="lnk" href="#plano">Criar meu plano <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></li>
        <li style={{'--c':'#E8222B'}}><span className="ci"><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.500" /></svg><span className="cn">4</span></span><h4>Compartilhe</h4><p>Entre na comunidade, publique suas histórias e inspire outros viajantes.</p><a className="lnk" href="#blogs">Ver a comunidade <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></li>
      </ol>
      <h3 className="sub-h rv">O que nos move</h3>
 <div className="ab-vals">
  <article className="vc rv" style={{'--b':'#FF6B1A'}}><span className="vi"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg></span><h4>Autenticidade</h4><p>Valorizamos o que é real, original e genuíno em cada destino.</p></article>
  <article className="vc rv" style={{'--b':'#0A7CFF','--d':'.1s'}}><span className="vi"><svg className="i" aria-hidden="true"><use href="#i-users" /></svg></span><h4>Respeito à cultura</h4><p>Promovemos o turismo consciente e o respeito às comunidades locais.</p></article>
  <article className="vc rv" style={{'--b':'#27D118','--d':'.2s'}}><span className="vi"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg></span><h4>Segurança</h4><p>Informação confiável para você viajar com tranquilidade.</p></article>
  <article className="vc rv" style={{'--b':'#FF1C1C','--d':'.3s'}}><span className="vi"><svg className="i" aria-hidden="true"><use href="#i-mountain" /></svg></span><h4>Sustentabilidade</h4><p>Um turismo que preserva o presente e o futuro dos lugares.</p></article>
 </div>

 <div className="ab-cta rv"><div className="ab-ct"><span className="badge">Vem com a gente</span><h3>Pronto para viver novas histórias?</h3><p>Explore, descubra e planeje. O Rota Cultural guia você em cada passo da jornada.</p>
  <div className="ab-btns"><button className="btn" data-auth="cadastrar">Criar minha conta <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button><a className="btn line" href="/roteiros">Criar meu roteiro</a></div></div>
  <img data-as="dogs" alt="Cachorros de óculos de sol tirando uma selfie" /></div>
</div></section>
    </>
  )
}

export default memo(SecaoSobreNosHome)
