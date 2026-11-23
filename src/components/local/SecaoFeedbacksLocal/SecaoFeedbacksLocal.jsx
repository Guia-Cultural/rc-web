/* ============================================================
   SecaoFeedbacksLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoFeedbacksLocal.css'

/* Componente SecaoFeedbacksLocal: estrutura convertida do HTML original */
function SecaoFeedbacksLocal() {
  return (
    <>
      <section className="lsec s" id="feedbacks"><div className="wrap">
 <div className="sh split rv"><div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-home" /></svg>Moradores</span><h2 className="title">Dicas de <em className="hl">quem mora aqui</em></h2><p className="lead">Feedbacks de moradores nativos: o que não está nos guias.</p></div>
  <div className="lact"><button className="btn act-hide" id="btnFb" hidden><svg className="i" aria-hidden="true"><use href="#i-plus" /></svg>Escrever uma dica</button>
  <button className="btn ghost act-hide" id="btnCreate" type="button" hidden><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Cadastrar um local</button></div></div>
 <div className="fbs" id="fbs"></div>
</div></section>
    </>
  )
}

export default memo(SecaoFeedbacksLocal)
