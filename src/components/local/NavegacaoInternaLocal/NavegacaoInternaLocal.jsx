/* ============================================================
   NavegacaoInternaLocal (Local)
   ============================================================ */
import { memo } from 'react'
import './NavegacaoInternaLocal.css'

/* Componente NavegacaoInternaLocal: estrutura convertida do HTML original */
function NavegacaoInternaLocal() {
  return (
    <>
      <nav className="lnav" aria-label="Seções do local"><div className="wrap"><ul>
 <li><a href="#informacoes"><svg className="i" aria-hidden="true"><use href="#i-info" /></svg>Informações</a></li>
 <li><a href="#fotos"><svg className="i" aria-hidden="true"><use href="#i-image" /></svg>Fotos</a></li>
 <li><a href="#horarios"><svg className="i" aria-hidden="true"><use href="#i-clock" /></svg>Horários</a></li>
 <li><a href="#localizacao"><svg className="i" aria-hidden="true"><use href="#i-pin" /></svg>Localização</a></li>
 <li><a href="#avaliacoes"><svg className="i" aria-hidden="true"><use href="#i-star" /></svg>Avaliações</a></li>
 <li><a href="#feedbacks"><svg className="i" aria-hidden="true"><use href="#i-home" /></svg>Moradores</a></li>
 <li><a href="#roteiros"><svg className="i" aria-hidden="true"><use href="#i-map" /></svg>Roteiros</a></li>
 <li><a href="#destinos"><svg className="i" aria-hidden="true"><use href="#i-compass" /></svg>Outros locais</a></li></ul></div><i className="lprog" id="lProg"></i></nav>
    </>
  )
}

export default memo(NavegacaoInternaLocal)
