/* ============================================================
   ResultadoRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './ResultadoRoteiros.css'

/* O que faz: Resultado gerado a partir das escolhas do usuário. */
function ResultadoRoteiros() {
  return (
    <>
      <div id="res" hidden>
<section className="rhero res" aria-label="Seu roteiro">
  <div className="fx" id="fx2" aria-hidden="true"></div><div className="scene" id="scene2" aria-hidden="true"></div>
  <div className="wrap rh-in"><div className="rh-tx"><p className="kick" id="r-kick"></p><h1 className="lh1" id="r-title"></h1><p className="ltag" id="r-tag"></p><div className="lmeta" id="r-meta"></div>
    <div className="lact"><button className="btn" id="r-edit" type="button">Editar roteiro</button><button className="btn line" id="r-add" type="button">Adicionar à minha conta</button><a className="btn line" href="/#viajantes">Ver roteiros de viajantes</a></div></div>
    <div className="rh-col" aria-hidden="true"><figure className="pht p1"><img id="r1" alt="" /></figure><figure className="pht p2"><img id="r2" alt="" /></figure><figure className="pht p3"><img id="r3" alt="" /></figure><svg className="i pln" viewBox="0 0 24 24"><use href="#i-plane" /></svg></div></div>
</section>
<nav className="lnav" aria-label="Seções do roteiro"><div className="wrap"><ul><li><a href="#rcustos"><svg className="i" aria-hidden="true"><use href="#i-dollar" /></svg>Custos</a></li><li><a href="#rficar"><svg className="i" aria-hidden="true"><use href="#r-bed" /></svg>Hospedagem</a></li><li><a href="#reventos"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Eventos</a></li><li><a href="#rdias"><svg className="i" aria-hidden="true"><use href="#i-calendar" /></svg>Dia a dia</a></li><li><a href="#rmapa"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Mapa</a></li><li><a href="#rhor"><svg className="i" aria-hidden="true"><use href="#i-clock" /></svg>Horários</a></li><li><a href="#rdesl"><svg className="i" aria-hidden="true"><use href="#r-bus" /></svg>Transporte</a></li><li><a href="#rguia"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Guia local</a></li></ul></div></nav><div style={{background:'var(--theme-background)',padding:'2.2rem 0 4.5rem',position:'relative',zIndex:'2'}}><div className="wrap"><div className="stats4" id="r-stats" style={{marginTop:'0'}}></div></div></div>
<section aria-labelledby="r-title" className="lsec w" id="rcustos"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-dollar" /></svg>Investimento</span><h2 className="title">Quanto vai <em className="hl">custar</em></h2></div><div id="r-cost"></div></div></section>
<section className="lsec" id="rficar"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#r-bed" /></svg>Hospedagem</span><h2 className="title">Sua <em className="hl">hospedagem</em></h2></div><div id="r-stay"></div></div></section>
<section className="lsec w" id="rdias"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-calendar" /></svg>Cronograma</span><h2 className="title">Seu roteiro, <em className="hl">dia por dia</em></h2><p className="lead">O que você escolheu fica fixo. Onde havia espaço livre, sugerimos com base no seu perfil.</p></div><div className="dtabs rv" id="dtabs" role="tablist"></div><div id="r-days"></div></div></section>
<section className="lsec w" id="reventos"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Agenda</span><h2 className="title">Eventos na <em className="hl">cidade</em></h2><p className="lead">Shows, festas e eventos anuais. Os que você marcou ficam destacados. Agenda ilustrativa: confirme na divulgação oficial.</p></div><div className="evg" id="r-ev"></div></div></section>
<section className="lsec" id="rmapa"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Mapa</span><h2 className="title">Seu trajeto <em className="hl">no mapa</em></h2><p className="lead">Toque nos pontos para ver detalhes. O mapa é ilustrativo.</p></div><div id="r-map"></div></div></section>
<section className="lsec w" id="rhor"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-clock" /></svg>Horários</span><h2 className="title">Quando <em className="hl">ir a cada lugar</em></h2></div><div id="r-hor"></div></div></section>
<section className="lsec" id="rdesl"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#r-bus" /></svg>Deslocamento</span><h2 className="title">Como <em className="hl">se mover</em></h2></div><div className="opts" id="r-tr"></div></div></section>
<section className="lsec w" id="rguia"><div className="wrap"><div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-shield" /></svg>Guia local</span><h2 className="title">Mercados, saúde e <em className="hl">segurança</em></h2><p className="lead">Serviços essenciais perto da sua hospedagem. Dados ilustrativos.</p></div><div id="r-guia"></div><div className="tipbox rv" style={{marginTop:'2rem'}}><svg className="i" aria-hidden="true"><use href="#r-bulb" /></svg><span id="r-tip"></span></div></div></section>
</div>
    </>
  )
}

export default memo(ResultadoRoteiros)
