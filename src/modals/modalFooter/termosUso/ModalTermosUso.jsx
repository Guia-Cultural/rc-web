/* ============================================================
   Modal do footer — Termos de uso
   ============================================================ */
function ModalTermosUso() {
  return (
    <>
      <h2>Termos de uso</h2>
      <p className="subtitulo">Resumo das regras para usar o Rota Cultural.</p>
      <details open><summary>Uso da plataforma</summary><p>O conteúdo é informativo. Valores, horários e disponibilidade devem ser confirmados no canal oficial de cada local.</p></details>
      <details open><summary>Comunidade</summary><p>Seja gentil, fale de experiências reais e não divulgue dados pessoais. Conteúdo ofensivo pode ser removido.</p></details>
      <details><summary>Privacidade</summary><p>Usamos seus dados apenas para criar sua conta, enviar recomendações e melhorar sua experiência.</p></details>
    </>
  )
}
export default ModalTermosUso
