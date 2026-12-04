/* ============================================================
   Página AreaAdmin — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarAreaAdmin from '@/legado/areaAdmin'
import BlocoGateAreaAdmin from '@/components/areaAdmin/BlocoGateAreaAdmin/BlocoGateAreaAdmin'
import BlocoAppAreaAdmin from '@/components/areaAdmin/BlocoAppAreaAdmin/BlocoAppAreaAdmin'
import BlocoDRejAreaAdmin from '@/modals/modalConteudo/areaAdmin/BlocoDRejAreaAdmin/BlocoDRejAreaAdmin'
import BlocoDAskAreaAdmin from '@/modals/modalConteudo/areaAdmin/BlocoDAskAreaAdmin/BlocoDAskAreaAdmin'
import BlocoToastAreaAdmin from '@/components/areaAdmin/BlocoToastAreaAdmin/BlocoToastAreaAdmin'
import './PaginaAreaAdmin.css'

function PaginaAreaAdmin() {
  useEffect(() => executarLegado(iniciarAreaAdmin), [])
  return (
    <div className="pagina-area-admin transicao-pagina">
      <BlocoGateAreaAdmin />
      <BlocoAppAreaAdmin />
      <BlocoDRejAreaAdmin />
      <BlocoDAskAreaAdmin />
      <BlocoToastAreaAdmin />
    </div>
  )
}

export default PaginaAreaAdmin
