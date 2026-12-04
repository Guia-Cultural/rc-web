/* ============================================================
   ModaisConta — janelas da conta ligadas à NAVBAR (valem em todas as telas):
   Minha conta, cadastrar local e ajuda
   ============================================================ */
import { useEffect } from 'react'
import iniciarContaGlobal from '@/legado/contaGlobal'
import SpriteIconesLocal from '@/components/local/SpriteIconesLocal/SpriteIconesLocal'
import ModalMinhaConta from './minhaConta/ModalMinhaConta'
import ModalCadastrarLocal from './cadastrarLocal/ModalCadastrarLocal'
import ModalAjuda from './ajuda/ModalAjuda'
import '@/pages/local/PaginaLocal.css'

function ModaisConta() {
  /* Liga o comportamento das janelas quando o núcleo de contas (RC) está pronto */
  useEffect(() => {
    let vivo = true
    Promise.resolve(window.RC?.ready).then(() => vivo && iniciarContaGlobal())
    return () => { vivo = false }
  }, [])

  return (
    <div className="pagina-local modais-conta" style={{ display: 'contents' }}>
      <div style={{ display: 'none' }} aria-hidden="true"><SpriteIconesLocal /></div>
      <ModalMinhaConta />
      <ModalCadastrarLocal />
      <ModalAjuda />
    </div>
  )
}

export default ModaisConta
