/* ============================================================
   SecaoFotosLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './SecaoFotosLocal.css'

/* Componente SecaoFotosLocal: estrutura convertida do HTML original */
function SecaoFotosLocal() {
  return (
    <>
      <section className="lsec" id="fotos"><div className="wrap">
 <div className="sh rv"><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-image" /></svg>Fotos</span><h2 className="title">Veja como <em className="hl">é por lá</em></h2><p className="lead">Clique em uma foto para ampliar.</p></div>
 <div className="mosaic rv" id="mosaic"></div>
</div></section>
    </>
  )
}

export default memo(SecaoFotosLocal)
