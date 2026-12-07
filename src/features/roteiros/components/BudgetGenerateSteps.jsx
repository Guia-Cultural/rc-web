import LegacyIcon from "../../../components/common/LegacyIcon";
import { budgetProfiles } from "../data/roteiroData";

const costFields = [
  ["lodging", "Hospedagem", "r-bed"],
  ["food", "Alimentação", "r-fork"],
  ["tickets", "Ingressos", "r-ticket"],
  ["transport", "Transporte", "r-bus"],
];
const brl = (value) => `R$ ${Math.round(value).toLocaleString("pt-BR")}`;

export function BudgetStep({ form, setCost, selectBudgetProfile, budget, totals, groupCount, hidden = false }) {
  const manual = form.costsManual || [];

  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-grana" hidden={hidden}>
      <div id="preco">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="dollar" />
            Orçamento
          </span>
          <h2 className="title">
            Quanto você quer <em className="hl">gastar?</em>
          </h2>
          <p className="lead">
            Hospedagem, refeições e ingressos são calculados pelas suas escolhas; o transporte é o valor que você
            informar. Ajuste qualquer categoria à mão; escolher um estilo recalcula os valores calculados.
          </p>
        </div>

        <div className="picks" data-one>
          {budgetProfiles.map(([name, description, icon]) => (
            <button
              className="pk"
              type="button"
              key={name}
              aria-pressed={form.budgetProfile === name}
              onClick={() => selectBudgetProfile(name)}
            >
              <span className="pi">
                <LegacyIcon name={icon} />
              </span>
              <b>{name}</b>
              <small>{description}</small>
            </button>
          ))}
        </div>

        <div className="costs">
          {costFields.map(([key, label, icon]) => (
            <div className="cost" key={key}>
              <span className="pi">
                <LegacyIcon name={icon} />
              </span>
              <b>{label}</b>
              <label>
                R$
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={form.costs[key] || ""}
                  placeholder="0"
                  onChange={(event) => setCost(key, event.target.value)}
                  aria-label={`${label} por pessoa (${manual.includes(key) ? "editado" : "calculado"})`}
                  title={manual.includes(key) ? "Valor editado à mão" : "Valor calculado pelas suas escolhas"}
                />
              </label>
            </div>
          ))}
        </div>

        <div className="total">
          <div>
            <small>Total por pessoa</small>
            <b>{brl(totals.perPerson)}</b>
          </div>
          <div>
            <small>Média por dia</small>
            <b>{brl(totals.perDay)}</b>
          </div>
          <div>
            <small>Total do grupo ({groupCount})</small>
            <b>{brl(totals.group)}</b>
          </div>
        </div>
        {budget && budget.level !== "none" && (
          <p className="lead" role="status" data-budget-status={budget.level}>
            {budget.level === "over" ? "Atenção: " : ""}
            {budget.message}
          </p>
        )}
      </div>
    </div>
  );
}

export function GenerateStep({
  form,
  totals,
  error,
  submitting,
  isAuthenticated,
  onGenerate,
  onReset,
  editingTripId = null,
  hidden = false,
}) {
  const summaryRows = [
    ["Destino", form.destination || "A definir"],
    ["Período", form.startDate && form.endDate ? `${form.startDate} a ${form.endDate}` : "Flexível"],
    ["Viajantes", `${form.group} · ${form.days} ${form.days === 1 ? "dia" : "dias"}`],
    ["Ritmo", form.pace || "Equilibrado"],
    ["Preferências", `${form.categoryIds.length} categorias · ${form.attractions.length} atrações`],
    ["Orçamento", totals?.perPerson > 0 ? `${brl(totals.perPerson)} por pessoa` : "Sem teto definido"],
  ];

  return (
    <div className={`wz ${!hidden ? "in" : ""}`} id="w-fim" hidden={hidden}>
      <div id="gerar">
        <div className="wz-h">
          <span className="badge">
            <LegacyIcon name="sparkles" />
            Revisão e Plano
          </span>
          <h2 className="title">
            Pronto para <em className="hl">gerar?</em>
          </h2>
          <p className="lead">
            {isAuthenticated
              ? "Vamos salvar sua viagem, suas preferências e distribuir as atrações reais no seu roteiro."
              : "Gere uma prévia com recomendações reais ou entre na sua conta para salvar viagem e itinerário no banco."}
          </p>
        </div>

        <div className="lcard pubc">
          <div className="smy">
            {summaryRows.map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <p className="perr" role="alert">
            {error}
          </p>
          <div className="lact">
            <button className="btn" type="button" onClick={onGenerate} disabled={submitting}>
              <LegacyIcon name="sparkles" />
              {submitting
                ? "Gerando roteiro..."
                : !isAuthenticated
                  ? "Gerar prévia do roteiro"
                  : editingTripId
                    ? `Atualizar roteiro #${editingTripId}`
                    : "Gerar e salvar roteiro"}
            </button>
            <button className="btn ghost" type="button" onClick={onReset} disabled={submitting}>
              Recomeçar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
