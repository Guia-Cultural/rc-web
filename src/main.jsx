/* ============================================================
   Entrada da aplicação — estilos globais, imagens e núcleo de contas antes da primeira tela
   ============================================================ */
import { createRoot } from 'react-dom/client'
import '@/styles/reset.css'
import '@/styles/global/fontes.css'
import '@/styles/global/variaveis.css'
import '@/styles/global/base.css'
import '@/styles/global/contasRC.css'
import '@/styles/global/animacoes.css'
import '@/styles/global/botoesFixos.css'
import { IMG, imagemSequencial } from '@/utils/imagens'
import criarRC from '@/legado/rc'
import * as meusDados from '@/utils/meusDados'
import { svgParaUrl } from '@/utils/svgParaUrl'
import App from '@/App'

document.documentElement.classList.add('js')
window.__IMG = IMG
window.__imgSeq = imagemSequencial
window.__irPara = () => {}
window.__svgUrl = svgParaUrl
window.RCDados = meusDados
criarRC()

/* Sem StrictMode: o comportamento legado das telas não pode ser executado duas vezes */
createRoot(document.getElementById('raiz')).render(<App />)
