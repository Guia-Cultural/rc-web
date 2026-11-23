/* ============================================================
   SecaoDestinosHome (Home)
   ============================================================ */
import { memo } from 'react'
import './SecaoDestinosHome.css'

/* Componente SecaoDestinosHome: estrutura convertida do HTML original */
function SecaoDestinosHome() {
  return (
    <>
      <section className="exp pad" id="explorar"><div className="wrap"><div className="sh rv"><div><span className="badge"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Destinos</span><h2 className="title">Explorar <span className="br">destinos</span></h2><p className="lead">Explore os tipos de viagem que mais combinam com você e encontre o destino ideal para a sua próxima aventura.</p></div><p className="script">Mais do que lugares,<br />são histórias.</p></div>
<div className="cats" id="cats"></div>
<div className="tool" id="locais"><div className="sr"><svg className="i" aria-hidden="true"><use href="#i-search" /></svg><input className="fi" id="pq" placeholder="Buscar local, cidade ou categoria" aria-label="Buscar local" /></div><select className="fi" id="puf" aria-label="Filtrar por estado"></select><div className="seg" id="pp" role="group" aria-label="Preço"><button data-v="all" aria-pressed="true">Todos</button><button data-v="free" aria-pressed="false">Gratuitos</button><button data-v="paid" aria-pressed="false">Pagos</button></div><button className="clr" id="pclr"><svg className="i" aria-hidden="true"><use href="#i-x" /></svg>Limpar</button></div>
<h3 className="sub-h" style={{marginTop:'2.4rem'}}>Locais em destaque</h3><p className="pcount" id="pcount"></p><div className="pgrid" id="pgrid"></div><div className="pmore" id="pmore"><button className="btn dark">Ver mais locais</button></div></div></section>
    </>
  )
}

export default memo(SecaoDestinosHome)
