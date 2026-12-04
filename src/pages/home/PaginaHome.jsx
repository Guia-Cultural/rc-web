/* ============================================================
   Página Home — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarHome from '@/legado/home'
import SpriteIconesHome from '@/components/home/SpriteIconesHome/SpriteIconesHome'
import CapaHome from '@/components/home/CapaHome/CapaHome'
import SecaoDestinosHome from '@/components/home/SecaoDestinosHome/SecaoDestinosHome'
import SecaoSobreNosHome from '@/components/home/SecaoSobreNosHome/SecaoSobreNosHome'
import SecaoRoteirosHome from '@/components/home/SecaoRoteirosHome/SecaoRoteirosHome'
import SecaoChamadaHome from '@/components/home/SecaoChamadaHome/SecaoChamadaHome'
import SecaoBlogComunidadeHome from '@/components/home/SecaoBlogComunidadeHome/SecaoBlogComunidadeHome'
import SecaoCriarRoteiroHome from '@/components/home/SecaoCriarRoteiroHome/SecaoCriarRoteiroHome'
import ModalDialogoHome from '@/modals/modalConteudo/home/ModalDialogoHome/ModalDialogoHome'
import AvisoHome from '@/components/home/AvisoHome/AvisoHome'
import './PaginaHome.css'

function PaginaHome() {
  useEffect(() => executarLegado(iniciarHome), [])
  return (
    <div className="pagina-home transicao-pagina">
      <SpriteIconesHome />
      <main>
      <CapaHome />
      <div className="rib " aria-hidden="true"><div className="trk"><span>Praias</span><span>História</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span><span>Praias</span><span>História</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span></div></div>
      <SecaoDestinosHome />
      <SecaoSobreNosHome />
      <div className="rib bl r2" aria-hidden="true"><div className="trk"><span>Descubra</span><span>Explore</span><span>Planeje</span><span>Viva</span><span>Compartilhe</span><span>Volte</span><span>Descubra</span><span>Explore</span><span>Planeje</span><span>Viva</span><span>Compartilhe</span><span>Volte</span></div></div>
      <SecaoRoteirosHome />
      <div className="rib or" aria-hidden="true"><div className="trk" id="rt-rib"></div></div>
      <SecaoChamadaHome />
      <div className="rib mg" aria-hidden="true"><div className="trk"><span>Mais que viagens</span><span>Experiências</span><span>Histórias reais</span><span>Cultura viva</span><span>Gente de todo canto</span><span>Brasil</span><span>Mais que viagens</span><span>Experiências</span><span>Histórias reais</span><span>Cultura viva</span><span>Gente de todo canto</span><span>Brasil</span></div></div>
      <SecaoBlogComunidadeHome />
      <div className="rib or r2" aria-hidden="true"><div className="trk"><span>Praias</span><span>História</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span><span>Praias</span><span>História</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span></div></div>
      <SecaoCriarRoteiroHome />
      </main>
      <div className="rib bl r2" aria-hidden="true"><div className="trk"><span>Descubra</span><span>Explore</span><span>Planeje</span><span>Viva</span><span>Compartilhe</span><span>Volte</span><span>Descubra</span><span>Explore</span><span>Planeje</span><span>Viva</span><span>Compartilhe</span><span>Volte</span></div></div>
      <ModalDialogoHome />
      <AvisoHome />
    </div>
  )
}

export default PaginaHome
