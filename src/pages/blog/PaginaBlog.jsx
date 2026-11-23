/* ============================================================
   Página Blog — monta os componentes da tela e inicia o comportamento legado
   ============================================================ */
import { useEffect } from 'react'
import { executarLegado } from '@/utils/executarLegado'
import iniciarBlog from '@/legado/blog'
import SpriteIconesBlog from '@/components/blog/SpriteIconesBlog/SpriteIconesBlog'
import CapaBlog from '@/components/blog/CapaBlog/CapaBlog'
import SecaoRegrasBlog from '@/components/blog/SecaoRegrasBlog/SecaoRegrasBlog'
import SecaoEscreverBlog from '@/components/blog/SecaoEscreverBlog/SecaoEscreverBlog'
import SecaoDestaquesBlog from '@/components/blog/SecaoDestaquesBlog/SecaoDestaquesBlog'
import SecaoFeedBlog from '@/components/blog/SecaoFeedBlog/SecaoFeedBlog'
import ModalHistoriaBlog from '@/modals/modalConteudo/blog/ModalHistoriaBlog/ModalHistoriaBlog'
import ModalContaBlog from '@/modals/modalConteudo/blog/ModalContaBlog/ModalContaBlog'
import ModalRelatoBlog from '@/modals/modalConteudo/blog/ModalRelatoBlog/ModalRelatoBlog'
import ModalDialogoBlog from '@/modals/modalConteudo/blog/ModalDialogoBlog/ModalDialogoBlog'
import AreaSaidaBlog from '@/components/blog/AreaSaidaBlog/AreaSaidaBlog'
import AvisoBlog from '@/components/blog/AvisoBlog/AvisoBlog'
import './PaginaBlog.css'

function PaginaBlog() {
  useEffect(() => executarLegado(iniciarBlog), [])
  return (
    <div className="paginaBlog transicaoPagina">
      <SpriteIconesBlog />
      <main>
      <CapaBlog />
      <div className="rib " aria-hidden="true"><div className="trk"><span>Histórias</span><span>Dicas</span><span>Roteiros</span><span>Comunidade</span><span>Viagens</span><span>Moradores</span><span>Histórias</span><span>Dicas</span><span>Roteiros</span><span>Comunidade</span><span>Viagens</span><span>Moradores</span></div></div>
      <SecaoRegrasBlog />
      <SecaoEscreverBlog />
      <div className="rib bl r2" aria-hidden="true"><div className="trk"><span>Curta</span><span>Comente</span><span>Salve</span><span>Compartilhe</span><span>Descubra</span><span>Volte</span><span>Curta</span><span>Comente</span><span>Salve</span><span>Compartilhe</span><span>Descubra</span><span>Volte</span></div></div>
      <SecaoDestaquesBlog />
      <div className="rib or" aria-hidden="true"><div className="trk"><span>Praias</span><span>Histórico</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span><span>Praias</span><span>Histórico</span><span>Cidades</span><span>Natureza</span><span>Aventura</span><span>Gastronomia</span></div></div>
      <SecaoFeedBlog />
      <div className="rib mg r2" aria-hidden="true"><div className="trk"><span>Mais do que lugares</span><span>são histórias</span><span>Brasil</span><span>Cultura viva</span><span>Gente de todo canto</span><span>Rota Cultural</span><span>Mais do que lugares</span><span>são histórias</span><span>Brasil</span><span>Cultura viva</span><span>Gente de todo canto</span><span>Rota Cultural</span></div></div>
      </main>
      <ModalHistoriaBlog />
      <ModalContaBlog />
      <ModalRelatoBlog />
      <ModalDialogoBlog />
      <AreaSaidaBlog />
      <AvisoBlog />
    </div>
  )
}

export default PaginaBlog
