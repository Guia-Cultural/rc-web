/* ============================================================
   Página Local — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarLocal from '@/legado/local'
import SpriteIconesLocal from '@/components/local/SpriteIconesLocal/SpriteIconesLocal'
import CapaLocal from '@/components/local/CapaLocal/CapaLocal'
import NavegacaoInternaLocal from '@/components/local/NavegacaoInternaLocal/NavegacaoInternaLocal'
import SecaoInformacoesLocal from '@/components/local/SecaoInformacoesLocal/SecaoInformacoesLocal'
import SecaoFotosLocal from '@/components/local/SecaoFotosLocal/SecaoFotosLocal'
import SecaoHorariosLocal from '@/components/local/SecaoHorariosLocal/SecaoHorariosLocal'
import SecaoLocalizacaoLocal from '@/components/local/SecaoLocalizacaoLocal/SecaoLocalizacaoLocal'
import SecaoAvaliacoesLocal from '@/components/local/SecaoAvaliacoesLocal/SecaoAvaliacoesLocal'
import SecaoFeedbacksLocal from '@/components/local/SecaoFeedbacksLocal/SecaoFeedbacksLocal'
import SecaoRoteirosLocal from '@/components/local/SecaoRoteirosLocal/SecaoRoteirosLocal'
import SecaoDestinosLocal from '@/components/local/SecaoDestinosLocal/SecaoDestinosLocal'
import PainelEstiloLocal from '@/components/local/PainelEstiloLocal/PainelEstiloLocal'
import BotaoTopoLocal from '@/components/local/BotaoTopoLocal/BotaoTopoLocal'
import AvisoLocal from '@/components/local/AvisoLocal/AvisoLocal'
import ModalGaleriaLocal from '@/modals/modalConteudo/local/ModalGaleriaLocal/ModalGaleriaLocal'
import ModalDenunciaLocal from '@/modals/modalConteudo/local/ModalDenunciaLocal/ModalDenunciaLocal'
import ModalFeedbackLocal from '@/modals/modalConteudo/local/ModalFeedbackLocal/ModalFeedbackLocal'
import ModalGerenciarLocal from '@/modals/modalConteudo/local/ModalGerenciarLocal/ModalGerenciarLocal'
import ModalMinhaContaLocal from '@/modals/modalConteudo/local/ModalMinhaContaLocal/ModalMinhaContaLocal'
import ModalCadastrarLocal from '@/modals/modalConteudo/local/ModalCadastrarLocal/ModalCadastrarLocal'
import ModalAjudaLocal from '@/modals/modalConteudo/local/ModalAjudaLocal/ModalAjudaLocal'
import ModalVisualizarLocal from '@/modals/modalConteudo/local/ModalVisualizarLocal/ModalVisualizarLocal'
import ModalRoteiroLocal from '@/modals/modalConteudo/local/ModalRoteiroLocal/ModalRoteiroLocal'
import ContainerAdminLocal from '@/components/local/ContainerAdminLocal/ContainerAdminLocal'
import './PaginaLocal.css'

function PaginaLocal() {
  useEffect(() => executarLegado(iniciarLocal), [])
  return (
    <div className="paginaLocal transicaoPagina">
      <SpriteIconesLocal />
      <main id="app" data-tema="natureza">
      <CapaLocal />
      <NavegacaoInternaLocal />
      <SecaoInformacoesLocal />
      <SecaoFotosLocal />
      <SecaoHorariosLocal />
      <SecaoLocalizacaoLocal />
      <SecaoAvaliacoesLocal />
      <SecaoFeedbacksLocal />
      <SecaoRoteirosLocal />
      <SecaoDestinosLocal />
      <PainelEstiloLocal />
      <BotaoTopoLocal />
      </main>
      <AvisoLocal />
      <ModalGaleriaLocal />
      <ModalDenunciaLocal />
      <ModalFeedbackLocal />
      <ModalGerenciarLocal />
      <ModalMinhaContaLocal />
      <ModalCadastrarLocal />
      <ModalAjudaLocal />
      <ModalVisualizarLocal />
      <ModalRoteiroLocal />
      <ContainerAdminLocal />
    </div>
  )
}

export default PaginaLocal
