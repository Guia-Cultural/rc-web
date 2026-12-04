/* ============================================================
   Footer — estrutura da home.html; os modais (contato, FAQ, ajuda, termos) pertencem ao footer
   ============================================================ */
import { memo, useState } from 'react'
import { logoEscuro } from '@/utils/imagens'
import ModalFooter from '@/modals/modalFooter/ModalFooter'
import './Footer.css'

function Footer() {
  const [modal, setModal] = useState(null)

  /* Abre o modal do footer e impede que o clique chegue a outros ouvintes globais */
  const aoClicar = (e) => {
    const botao = e.target.closest('[data-dlg]')
    if (!botao) return
    e.preventDefault()
    e.stopPropagation()
    e.nativeEvent.stopImmediatePropagation()
    setModal(botao.dataset.dlg)
  }

  return (
    <div onClick={aoClicar} style={{ display: 'contents' }}>
      <footer className="ft"><div className="wrap fcta2"><b>Sua próxima viagem<br />começa aqui.</b><a className="btn dark" href="/roteiros">Criar meu roteiro <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a></div>
<div className="f"><a className="fl" href="/" aria-label="RotaCultural - Sua viagem começa aqui"><img src={logoEscuro} alt="RotaCultural - Sua viagem começa aqui." /></a><div className="fv"></div>
<div className="col"><h5>Institucional</h5><a href="/#sobre">Sobre nós</a><a href="/#sobre">Como funciona</a><a href="#" data-dlg="contact">Contato</a></div>
<div className="col"><h5>Suporte</h5><a href="#" data-dlg="faq">Perguntas frequentes</a><a href="#" data-dlg="help">Central de ajuda</a><a href="#" data-dlg="terms">Termos de uso</a></div>
<div className="cta"><button className="talk" data-dlg="contact"><svg width="20" height="20" viewBox="0 0 24 24" fill="#111" aria-hidden="true"><path d="M2.5 11.5l19-8.5-5.5 18-4.2-7.3z" /></svg>Fale conosco</button>
<div className="soc2"><a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="#fff" /></svg></a><a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="#fff"><path d="M13.5 21v-8h2.7l.5-3.2h-3.2V7.9c0-.9.4-1.7 1.8-1.7h1.5V3.4c-.3 0-1.3-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5V13h2.8v8z" /></svg></a><a href="https://wa.me/" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 8 19.2z" /><path d="M9 8.6c0 3.2 3.2 6.4 6.4 6.4l1-1.6-2.1-1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-2.1z" fill="#fff" stroke="none" /></svg></a></div></div></div>
<p className="copy">© 2026 Rota Cultural. Todos os direitos reservados.</p></footer>
      <ModalFooter aberto={modal} aoFechar={() => setModal(null)} aoTrocar={setModal} />
    </div>
  )
}

export default memo(Footer)
