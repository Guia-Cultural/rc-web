/* ============================================================
   SecaoCriarRoteiroHome (Home)
   ============================================================ */
import { memo } from 'react'
import './SecaoCriarRoteiroHome.css'

/* O que faz: Seção de conteúdo da página. */
function SecaoCriarRoteiroHome() {
  return (
    <>
      <section aria-labelledby="titulo-secao-criar-roteiro-home" className="plan v2 pad" id="plano">
      <div className="wrap plg">
        <div className="rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-sparkles" /></svg>Para você</span>
          <h2 id="titulo-secao-criar-roteiro-home">Receba recomendações <span className="hlbox">com a sua cara</span></h2>
          <p className="lead">Conte um pouco sobre você e montamos na hora um plano com lugares que combinam com o seu estilo.</p>
          <ol className="pst">
            <li style={{'--c':'var(--brand-primary)'}}><span className="n">1</span><span>Conte seu estilo<small>Interesses, destino e faixa de preço.</small></span></li>
            <li style={{'--c':'var(--brand-info)'}}><span className="n">2</span><span>Geramos o plano<small>Os locais com mais a ver com você.</small></span></li>
            <li style={{'--c':'var(--brand-highlight)'}}><span className="n">3</span><span>Escolha e viaje<small>Explore, compare e monte seu roteiro.</small></span></li>
          </ol>
        </div>
        <div className="pcard v2 rv" id="pcard" style={{'--d':'.15s'}}>
          <form className="pform" id="pf" noValidate>
            <fieldset className="pg"><legend><span>1</span>Sobre você</legend>
              <div className="p2c"><div><label htmlFor="pn">Nome</label><input className="fi" id="pn" autoComplete="name" placeholder="Como podemos te chamar?" /></div>
                <div><label htmlFor="pe">E-mail</label><input className="fi" id="pe" type="email" autoComplete="email" placeholder="voce@email.com" /></div></div></fieldset>
            <fieldset className="pg"><legend><span>2</span>O que você curte</legend>
              <div className="pchips" id="pch"></div>
              <label htmlFor="ploc">Tem um destino em mente? <small style={{fontWeight:'700',color:'var(--brand-text-muted)'}}>(opcional)</small></label>
              <input className="fi" id="ploc" placeholder="Ex.: Salvador, Bonito, Florianópolis" autoComplete="off" /></fieldset>
            <fieldset className="pg"><legend><span>3</span>Sua viagem</legend>
              <div className="p2c"><div><label htmlFor="pbud">Faixa de preço</label><select className="fi" id="pbud" style={{width:'100%'}}><option value="any">Qualquer valor</option><option value="free">Só locais gratuitos</option><option value="eco">Econômica</option><option value="mid">Moderada</option><option value="prem">Confortável</option></select></div>
                <div><label htmlFor="pco">Quem vai com você?</label><select className="fi" id="pco" style={{width:'100%'}}><option>Viajo sozinho(a)</option><option>Em casal</option><option>Com amigos</option><option>Com a família</option></select></div></div></fieldset>
            <p className="perr" id="perr" role="alert"></p>
            <button className="btn blue wide" type="submit">Gerar recomendação <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></button>
          </form>
          <div className="pres" id="pres"></div>
        </div>
      </div>
    </section>
    </>
  )
}

export default memo(SecaoCriarRoteiroHome)
