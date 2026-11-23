/* ============================================================
   BarraFiltrosExplorar (Explorar)
   ============================================================ */
import { memo } from 'react'
import './BarraFiltrosExplorar.css'

/* Componente BarraFiltrosExplorar: estrutura convertida do HTML original */
function BarraFiltrosExplorar() {
  return (
    <>
      <div className="fb"><div className="wrap">
 <select id="uf" aria-label="Estado"></select><select id="ct" aria-label="Cidade"></select>
 <div className="chips" id="chips" role="group" aria-label="Categorias"></div>
 <button type="button" className="chip" id="free" aria-pressed="false" style={{'--c':'#2FAE5E'}}><svg className="i" aria-hidden="true"><use href="#i-check" /></svg>Só gratuitos</button>
 <select id="sort" aria-label="Ordenar"><option value="nota">Melhor avaliados</option><option value="az">A a Z</option><option value="free">Gratuitos primeiro</option></select></div></div>
    </>
  )
}

export default memo(BarraFiltrosExplorar)
