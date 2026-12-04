/* ============================================================
   AssistenteRoteiros (Roteiros)
   ============================================================ */
import { memo } from 'react'
import './AssistenteRoteiros.css'

/* O que faz: Assistente em etapas que monta o roteiro. */
function AssistenteRoteiros() {
  return (
    <>
      <div id="wiz">
<section className="rhero" id="topo" aria-label="Montar roteiro">
  
  <div className="fx" id="fx" aria-hidden="true"></div><div className="scene" id="scene" aria-hidden="true"></div>
  
  <div className="wrap">
    <div className="wz-top"><div className="wz-row"><nav className="crumbs" aria-label="Você está em"><a href="/">Home</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><a href="/#roteiros">Roteiros</a><svg className="i" aria-hidden="true"><use href="#i-chev-r" /></svg><span>Plano de viagem</span></nav><span id="wz-cnt"></span></div>
      <div className="wz-bar"><i id="wz-fill"></i></div><div className="recap" id="recap" aria-live="polite"></div></div>
    <div className="wz-stage" id="stage">
<div className="wz" id="w-mapa"><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Destino</span><h2 className="title">Para onde <em className="hl">vamos?</em></h2><p className="lead">Toque em um estado do mapa e depois escolha a cidade.</p></div>
 <div className="wz-map"><div className="brmap"><div id="brmap"></div><p className="mapname" id="map-name">Toque em um estado</p></div>
  <div className="wz-side"><div className="cpanel" id="cpanel"><div className="cph"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg><b>Selecione um estado</b><small>As cidades aparecem aqui</small></div></div>
  <div><label className="lbl" htmlFor="d-other" style={{marginTop:'0'}}>Ou escreva outro destino</label><input className="fi2" id="d-other" placeholder="Ex.: Salvador, BA" autoComplete="off" /></div></div></div></div>
<div className="wz" id="w-estilo" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Estilo</span><h2 className="title">Qual é a sua <em className="hl">vibe?</em></h2><p className="lead">Escolha o clima da viagem. O site inteiro muda junto.</p></div><div className="tcards" id="sty-row"></div></div>
<div className="wz" id="w-ritmo" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Ritmo</span><h2 className="title">Qual o <em className="hl">ritmo?</em></h2><p className="lead">Relaxar ou queimar energia?</p></div><div className="picks" id="rit" data-one></div></div>
<div className="wz" id="w-quem" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-users" /></svg>Viajantes</span><h2 className="title">Quem vai e por <em className="hl">quantos dias?</em></h2></div><div className="picks" id="who" data-one></div>
 <div className="step"><button type="button" id="dm" aria-label="Menos um dia">−</button><output id="dn">3</output><button type="button" id="dp" aria-label="Mais um dia">+</button><span>dias</span></div></div>
<div className="wz" id="w-atr" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Atrações</span><h2 className="title">O que você quer <em className="hl">fazer?</em></h2><p className="lead">Toque num tipo de programa e escolha os lugares. Pode pular: a gente sugere conforme o seu orçamento.</p></div>
 <div className="picks" id="go"></div><div className="sgf" id="gf" hidden><span>Mostrar:</span><button type="button" aria-pressed="true" data-f="all">Todos</button><button type="button" aria-pressed="false" data-f="free">Grátis</button><button type="button" aria-pressed="false" data-f="paid">Pagos</button></div><div className="acards" id="go-list"></div></div>
<div className="wz" id="w-eventos" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Eventos</span><h2 className="title">O que está <em className="hl">rolando?</em></h2><p className="lead">Shows, festas e eventos anuais na cidade. Adicione os que quiser ao seu roteiro. Pode pular.</p></div><div className="evg" id="ev-list"></div><p className="evn">Agenda ilustrativa: confirme data, local e ingressos na divulgação oficial de cada evento.</p></div>
<div className="wz" id="w-comer" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#r-fork" /></svg>Comida</span><h2 className="title">Como você gosta de <em className="hl">comer?</em></h2><p className="lead">Marque as refeições e as preferências. Pode pular.</p></div>
 <div><b className="lbl" style={{marginTop:'0'}}>Refeições do dia</b><div className="cps" id="meals"></div></div><div><b className="lbl" style={{marginTop:'0'}}>Preferências</b><div className="picks" id="eat"></div></div><div className="opts" id="meal-list"></div></div>
<div className="wz" id="w-dormir" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#r-bed" /></svg>Hospedagem</span><h2 className="title">Onde vai <em className="hl">dormir?</em></h2><p className="lead">Escolha o tipo e a opção. Pode pular: a gente sugere pelo seu perfil.</p></div><div className="tcards" id="stay-t"></div><div className="opts" id="stay-list"></div></div>
<div className="wz" id="w-mover" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#r-bus" /></svg>Deslocamento</span><h2 className="title">Como vai <em className="hl">se mover?</em></h2><p className="lead">Marque os meios de transporte. Pode pular.</p></div><div className="cps" id="tr"></div><div className="opts" id="tr-list"></div></div>
<div className="wz" id="w-grana" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-dollar" /></svg>Orçamento</span><h2 className="title">Quanto quer <em className="hl">gastar?</em></h2><p className="lead">Escolha um estilo e ajuste os valores por pessoa. É com isso que a gente sugere o que fazer e onde ficar.</p></div>
 <div className="picks" id="faixa" data-one></div><div className="costs" id="costs" style={{marginTop:'0'}}></div>
 <div className="total" style={{marginTop:'0'}}><div><small>Total por pessoa</small><b id="tot">R$ 0</b></div><div><small>Média por dia</small><b id="per-day">R$ 0</b></div><div><small id="grp-l">Total do grupo</small><b id="grp">R$ 0</b></div></div></div>
<div className="wz" id="w-fim" hidden><div className="wz-h"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Revisão</span><h2 className="title">Tudo <em className="hl">pronto!</em></h2><p className="lead">Vamos juntar tudo em um roteiro dia a dia, com mapa, horários, custos e guia local.</p></div>
 <div className="lcard pubc"><div className="smy" id="sum"></div><p className="perr" id="err" role="alert"></p><div className="lact"><button className="btn" id="gen" type="button"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Gerar roteiro</button><button className="btn ghost" id="clr" type="button">Recomeçar</button></div></div></div>
</div>
    <div className="wz-nav"><button className="btn line" id="wz-back" type="button" hidden><svg className="i" aria-hidden="true" style={{rotate:'180deg'}}><use href="#i-arrow" /></svg> Voltar</button><button className="btn" id="wz-next" type="button">Continuar <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button></div>
  </div>
  
</section>
</div>
    </>
  )
}

export default memo(AssistenteRoteiros)
