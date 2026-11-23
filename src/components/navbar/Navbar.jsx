/* ============================================================
   Navbar — estrutura do local (4).html; botões de conta e modal "Minha conta" são montados pelo núcleo RC conforme o perfil
   ============================================================ */
import { memo } from 'react'
/* ▓▓ TROCAR IMAGEM ▓▓ imagens neste componente: logo — arquivos em src/assets/image (chave resolvida em src/utils/imagens.js) */
import { logo } from '@/utils/imagens'
import './Navbar.css'

/* ▓▓ LINKS DA NAVBAR ▓▓ somente: Home, Explorar, Sobre nós, Roteiros, Blog e Momentos */
const LINKS = [
  { texto: 'Home', href: '/' },
  { texto: 'Explorar', href: '/explorar' },
  { texto: 'Sobre nós', href: '/#sobre' },
  { texto: 'Roteiros', href: '/roteiros' },
  { texto: 'Blog', href: '/blog' },
  { texto: 'Momentos', href: '/blog#feed' },
]

function Navbar() {
  return (
    <header className="top" id="top">
      <div className="wrap bar">
        {/* ▓▓ TROCAR LOGO ▓▓ src/assets/image/logos/logoRotaCultural.svg */}
        <a className="logo" href="/" aria-label="Rota Cultural, início">
          <img src={logo} alt="Rota Cultural" width="200" height="45" />
        </a>
        <nav id="nav" aria-label="Principal">
          <ul>
            {LINKS.map((l) => (
              <li key={l.texto}>
                <a href={l.href}>{l.texto}</a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Botões Cadastrar/Entrar ou conta do usuário: preenchidos pelo núcleo RC */}
        <div className="acts">
          <button className="burger" id="burger" aria-label="Abrir menu" aria-expanded="false" aria-controls="nav">
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}

export default memo(Navbar)
