/* ============================================================
   Página Explorar — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarExplorar from '@/legado/explorar'
import SpriteIconesExplorar from '@/components/explorar/SpriteIconesExplorar/SpriteIconesExplorar'
import CapaExplorar from '@/components/explorar/CapaExplorar/CapaExplorar'
import FaixaRotativaExplorar from '@/components/explorar/FaixaRotativaExplorar/FaixaRotativaExplorar'
import BarraFiltrosExplorar from '@/components/explorar/BarraFiltrosExplorar/BarraFiltrosExplorar'
import SecaoCardsExplorar from '@/components/explorar/SecaoCardsExplorar/SecaoCardsExplorar'
import ModalDestinoExplorar from '@/modals/modalConteudo/explorar/ModalDestinoExplorar/ModalDestinoExplorar'
import ModalAjudaExplorar from '@/modals/modalConteudo/explorar/ModalAjudaExplorar/ModalAjudaExplorar'
import AvisoExplorar from '@/components/explorar/AvisoExplorar/AvisoExplorar'
import './PaginaExplorar.css'

function PaginaExplorar() {
  useEffect(() => executarLegado(iniciarExplorar), [])
  return (
    <div className="pagina-explorar transicao-pagina">
      <SpriteIconesExplorar />
      <main id="app">
      <CapaExplorar />
      <FaixaRotativaExplorar />
      <BarraFiltrosExplorar />
      <SecaoCardsExplorar />
      </main>
      <ModalDestinoExplorar />
      <ModalAjudaExplorar />
      <AvisoExplorar />
    </div>
  )
}

export default PaginaExplorar
