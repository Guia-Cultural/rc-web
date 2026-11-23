/* ============================================================
   Modal do footer — Perguntas frequentes
   ============================================================ */
const PERGUNTAS = [['O Rota Cultural é gratuito?','Sim. Explorar destinos, filtrar locais e criar sua conta não custam nada. Locais com entrada paga aparecem com a indicação “Pago”.'],['Como funcionam as recomendações?','Você informa seu perfil de interesse e montamos um plano com lugares alinhados ao seu estilo. Avisamos por e-mail quando ele estiver pronto.'],['Quem pode publicar na comunidade?','A comunidade é exclusiva para contas cadastradas, o que mantém as conversas seguras e respeitosas.'],['Os preços e horários estão atualizados?','Os valores são referenciais. Confirme sempre no canal oficial da atração antes de ir.']]

function ModalPerguntasFrequentes({ aoTrocar }) {
  return (
    <>
      <h2>Perguntas frequentes</h2>
      <p className="subtitulo">As dúvidas mais comuns sobre o Rota Cultural.</p>
      {PERGUNTAS.map(([pergunta, resposta]) => (
        <details key={pergunta}>
          <summary>{pergunta}</summary>
          <p>{resposta}</p>
        </details>
      ))}
      <p className="subtitulo">
        Não achou o que procurava?{' '}
        <button type="button" className="link" onClick={() => aoTrocar('contact')}>Fale conosco</button>
      </p>
    </>
  )
}
export default ModalPerguntasFrequentes
