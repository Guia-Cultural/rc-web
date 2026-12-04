/* ============================================================
   Página Roteiros — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarRoteiros from '@/legado/roteiros'
import SpriteIconesRoteiros from '@/components/roteiros/SpriteIconesRoteiros/SpriteIconesRoteiros'
import BarraProgressoRoteiros from '@/components/roteiros/BarraProgressoRoteiros/BarraProgressoRoteiros'
import AssistenteRoteiros from '@/components/roteiros/AssistenteRoteiros/AssistenteRoteiros'
import ResultadoRoteiros from '@/components/roteiros/ResultadoRoteiros/ResultadoRoteiros'
import ModalDetalheRoteiros from '@/modals/modalConteudo/roteiros/ModalDetalheRoteiros/ModalDetalheRoteiros'
import DockRoteiros from '@/components/roteiros/DockRoteiros/DockRoteiros'
import AvisoRoteiros from '@/components/roteiros/AvisoRoteiros/AvisoRoteiros'
import './PaginaRoteiros.css'

function PaginaRoteiros() {
  useEffect(() => executarLegado(iniciarRoteiros), [])
  return (
    <div className="pagina-roteiros transicao-pagina">
      <SpriteIconesRoteiros />
      <BarraProgressoRoteiros />
      <main id="app" data-tema="neutro">
      <AssistenteRoteiros />
      <ResultadoRoteiros />
      </main>
      <ModalDetalheRoteiros />
      <DockRoteiros />
      <AvisoRoteiros />
    </div>
  )
}

export default PaginaRoteiros
