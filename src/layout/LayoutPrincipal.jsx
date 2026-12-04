/* ============================================================
   Layout principal — "quadro" fixo: Navbar + página (Outlet) + Footer
   ============================================================ */
import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '@/components/navbar/Navbar'
import Footer from '@/components/footer/Footer'
import ModaisConta from '@/modals/modalNavbar/ModaisConta'
import { ouvirSempre } from '@/utils/executarLegado'
import './LayoutPrincipal.css'

const ARQUIVOS = {
  'index.html': '/', 'explorar.html': '/explorar', 'roteiros.html': '/roteiros', 'local.html': '/local',
  'blog-comunidade-v4.html': '/blog', 'blog.html': '/blog', 'admin.html': '/admin', 'login.html': '/',
}

/* Converte links do protótipo (index.html#x, local.html?local=y) em rotas */
function destino(url) {
  const texto = String(url || '/')
  if (texto.startsWith('/')) return texto
  const [, arquivo, resto] = texto.match(/^([^?#]*)(.*)$/)
  return (ARQUIVOS[arquivo.split('/').pop()] ?? '/') + resto
}

function LayoutPrincipal() {
  const local = useLocation()
  const navegar = useNavigate()

  /* Navegação usada pelo comportamento legado das telas */
  useEffect(() => {
    window.__irPara = (url) => navegar(destino(url))
  }, [navegar])

  /* Núcleo de contas: monta os botões da navbar depois que ela existe */
  useEffect(() => {
    Promise.resolve(window.__rcIniciar?.()).catch(() => {})
  }, [])

  /* Links internos viram navegação sem recarregar a página */
  useEffect(
    () =>
      ouvirSempre(document, 'click', (e) => {
        const a = e.target.closest?.('a[href]')
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return
        const href = a.getAttribute('href')
        if (!href.startsWith('/') || href.startsWith('//')) return
        e.preventDefault()
        navegar(href)
      }),
    [navegar],
  )

  /* Rolagem para âncoras (#sobre) e animação de entrada (.rv) a cada troca de rota */
  useEffect(() => {
    if (local.pathname !== '/local') delete window.RCLocalPagina
    const t = setTimeout(() => {
      if (local.hash) document.getElementById(local.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      else window.scrollTo(0, 0)
      const io = new IntersectionObserver(
        (es) => es.forEach((en) => en.isIntersecting && (en.target.classList.add('in'), io.unobserve(en.target))),
        { threshold: 0.1 },
      )
      document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el))
    }, 60)
    return () => clearTimeout(t)
  }, [local.pathname, local.hash])

  return (
    <>
      {/* Atalho para teclado e leitores de tela: pula direto para o conteúdo da página */}
      <a
        className="pular-conteudo"
        href="#principal"
        onClick={(e) => {
          e.preventDefault()
          const principal = document.querySelector('main')
          principal?.setAttribute('tabindex', '-1')
          principal?.focus()
        }}
      >
        Pular para o conteúdo
      </a>
      <Navbar />
      <Outlet />
      <Footer />
      <ModaisConta />
    </>
  )
}

export default LayoutPrincipal
