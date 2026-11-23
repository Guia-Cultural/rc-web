/* ============================================================
   Permissões por perfil — regras do permisoes-geral-spec.md (seções 4, 5 e 6.1)
   Perfis: visitante(0) · usuario = Viajante(1) · morador = Morador local(2) · admin(3)
   ============================================================ */
export const NIVEL = { visitante: 0, usuario: 1, morador: 2, admin: 3 }
export const NOME_PERFIL = { visitante: 'Visitante', usuario: 'Viajante', morador: 'Morador local', admin: 'Administrador' }

const NIVEL_MINIMO_PAGINA = { home: 0, explorar: 0, local: 0, roteiros: 1, blog: 1, admin: 3 }

export function podeAcessarPagina(perfil, pagina) {
  return (NIVEL[perfil] ?? 0) >= (NIVEL_MINIMO_PAGINA[pagina] ?? 0)
}

/* Ações da matriz da seção 5 */
const NIVEL_MINIMO_ACAO = {
  favoritar: 1, avaliar: 1, denunciar: 1, montarRoteiro: 1, publicarHistoria: 1,
  escreverDicaNativo: 2, cadastrarLocal: 2, editarProprioLocal: 2,
  excluirConteudoDeOutros: 3, aprovarLocais: 3, gerenciar: 3,
}
export function podeFazer(perfil, acao) {
  return (NIVEL[perfil] ?? 0) >= (NIVEL_MINIMO_ACAO[acao] ?? 99)
}

/* Abas do modal "Minha conta" (seção 6.1) */
export const ABAS_CONTA = {
  usuario: ['dados', 'lugares', 'roteiros', 'historias', 'seguranca'],
  morador: ['dados', 'lugares', 'roteiros', 'historias', 'cadastrar', 'locais', 'seguranca'],
  admin: ['dados', 'lugares', 'roteiros', 'historias', 'cadastrar', 'locais', 'seguranca'],
}
