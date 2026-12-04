/* ============================================================
   ModalFooter — janela única que alterna entre contato, FAQ, ajuda e termos
   ============================================================ */
import { useEffect, useRef } from 'react'
import ModalContato from './contato/ModalContato'
import ModalPerguntasFrequentes from './perguntasFrequentes/ModalPerguntasFrequentes'
import ModalCentralAjuda from './centralAjuda/ModalCentralAjuda'
import ModalTermosUso from './termosUso/ModalTermosUso'
import './ModalFooter.css'

function ModalFooter({ aberto, aoFechar, aoTrocar }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (aberto && !d.open) d.showModal()
    if (!aberto && d.open) d.close()
  }, [aberto])

  const conteudo = {
    contact: <ModalContato aoFechar={aoFechar} />,
    faq: <ModalPerguntasFrequentes aoTrocar={aoTrocar} />,
    help: <ModalCentralAjuda aoTrocar={aoTrocar} />,
    terms: <ModalTermosUso />,
  }[aberto]

  return (
    <dialog ref={ref} className="modal-rodape" onClose={aoFechar} onClick={(e) => e.target === ref.current && aoFechar()}>
      <button type="button" className="fechar" aria-label="Fechar" onClick={aoFechar}>×</button>
      {conteudo}
    </dialog>
  )
}
export default ModalFooter
