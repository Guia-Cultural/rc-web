/* ============================================================
   SecaoChamadaHome (Home)
   ============================================================ */
import { memo } from 'react'
/* ▓▓ TROCAR IMAGEM ▓▓ imagens neste componente: card-aventura, card-cidades, card-praias — arquivos em src/assets/image (chave resolvida em src/utils/imagens.js) */
import { imagem, logo } from '@/utils/imagens'
import './SecaoChamadaHome.css'

/* Componente SecaoChamadaHome: estrutura convertida do HTML original */
function SecaoChamadaHome() {
  return (
    <>
      <section className="ang pad"><div className="wrap"><div className="ag"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-users" /></svg>Para inspirar</span><h2 className="title"><span className="br">Descubra</span> o mundo em <span className="br">novos ângulos</span></h2><p className="lead">Assista a vídeos incríveis e comece a imaginar a sua próxima aventura, com destinos que inspiram, encantam e esperam por você.</p><a className="btn" href="#plano">Planeje sua próxima aventura <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
<div className="tiles rv"><svg className="blobs" viewBox="0 0 600 470" aria-hidden="true"><path d="M70 170C60 90 150 30 250 28C380 24 520 20 575 120C610 190 560 290 500 380C470 425 420 445 380 440C300 430 200 370 130 300C90 258 72 220 70 170Z" fill="#FFEBA8" /></svg><img className="t1" src={imagem('card-praias')} style={{'--r':'-6deg','--d':'0s'}} alt="Macacos fazendo selfie com o mar ao fundo" style={{objectPosition:'50% 55%'}} /><img className="t2" src={imagem('card-cidades')} style={{'--r':'1deg','--d':'-1.5s'}} alt="Dunas brancas e lagoa azul dos Lençóis Maranhenses" style={{objectPosition:'50% 60%'}} /><img className="t3" src={imagem('card-aventura')} style={{'--r':'4deg','--d':'-3s'}} alt="Vacas fazendo selfie em um campo ao pôr do sol" style={{objectPosition:'50% 55%'}} /><img className="t4" data-i="x-street" style={{'--r':'8deg','--d':'-4.5s'}} alt="Rua colonial colorida" /></div></div>
<button className="vid rv" id="vid" aria-label="Assistir ao tour em vídeo"><img data-i="x-poster" alt="" /><span className="pb"><svg className="i" aria-hidden="true"><use href="#i-play" /></svg></span></button></div></section>
    </>
  )
}

export default memo(SecaoChamadaHome)
