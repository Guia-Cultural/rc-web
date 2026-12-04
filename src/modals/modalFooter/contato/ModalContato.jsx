/* ============================================================
   Modal do footer — Fale conosco
   ============================================================ */
import { useState } from 'react'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ModalContato({ aoFechar }) {
  const [erros, setErros] = useState({})
  const [enviado, setEnviado] = useState(false)

  const enviar = (e) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const novos = {}
    if (!String(d.get('n')).trim()) novos.n = 'Informe seu nome.'
    if (!EMAIL_OK.test(String(d.get('e')).trim())) novos.e = 'Informe um e-mail válido.'
    if (String(d.get('m')).trim().length < 5) novos.m = 'Escreva sua mensagem.'
    setErros(novos)
    if (!Object.keys(novos).length) setEnviado(true)
  }

  if (enviado)
    return (
      <>
        <h2>Mensagem enviada</h2>
        <p className="subtitulo">Obrigado! Respondemos por e-mail.</p>
        <button type="button" className="botao-primario" onClick={aoFechar}>Fechar</button>
      </>
    )
  return (
    <>
      <h2>Fale conosco</h2>
      <p className="subtitulo">Conte como podemos ajudar. Respondemos por e-mail.</p>
      <form noValidate onSubmit={enviar}>
        <label>Nome<input name="n" autoComplete="name" /><span className="erro">{erros.n}</span></label>
        <label>E-mail<input name="e" type="email" autoComplete="email" /><span className="erro">{erros.e}</span></label>
        <label>Mensagem<textarea name="m" rows="4" /><span className="erro">{erros.m}</span></label>
        <button type="submit" className="botao-primario">Enviar mensagem</button>
      </form>
    </>
  )
}
export default ModalContato
