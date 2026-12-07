// Funções puras do painel admin: comparação de alterações propostas e textos do catálogo automático.

const PRICE_TEXT = {
  GRATUITO: "Gratuito",
  BARATO: "Econômico",
  MODERADO: "Moderado",
  CARO: "Confortável",
};

// Campos do formulário de edição, na ordem em que aparecem para o administrador
export const PENDING_EDIT_FIELDS = [
  ["name", "Nome"],
  ["description", "Descrição"],
  ["catId", "Categoria"],
  ["address", "Endereço"],
  ["city", "Cidade"],
  ["state", "UF"],
  ["country", "País"],
  ["latitude", "Latitude"],
  ["longitude", "Longitude"],
  ["businessHours", "Horário de funcionamento"],
  ["price", "Faixa de preço"],
  ["estimatedCost", "Custo estimado (R$)"],
  ["officialWebsite", "Site oficial"],
  ["ticketLink", "Link de ingressos"],
  ["contact", "Contato"],
];

function displayValue(field, value, categories) {
  if (value === null || value === undefined || String(value).trim() === "") return "—";
  if (field === "catId") {
    return categories.find((cat) => Number(cat.id) === Number(value))?.name || `Categoria #${value}`;
  }
  if (field === "price") return PRICE_TEXT[value] || String(value);
  return String(value);
}

function sameValue(field, a, b) {
  const empty = (v) => v === null || v === undefined || String(v).trim() === "";
  if (empty(a) && empty(b)) return true;
  if (empty(a) || empty(b)) return false;
  const numeric = ["catId", "latitude", "longitude", "estimatedCost"].includes(field);
  return numeric ? Number(a) === Number(b) : String(a).trim() === String(b).trim();
}

// Só os campos que mudaram: [{ field, label, current, proposed }]
export function diffPendingEdit(place, pendingEdit, categories = []) {
  if (!place || !pendingEdit) return [];
  return PENDING_EDIT_FIELDS.filter(([field]) => field in pendingEdit && !sameValue(field, place[field], pendingEdit[field])).map(
    ([field, label]) => ({
      field,
      label,
      current: displayValue(field, place[field], categories),
      proposed: displayValue(field, pendingEdit[field], categories),
    })
  );
}

const RUN_STATUS_TEXT = {
  RUNNING: "Em andamento",
  COMPLETED: "Concluída",
  COMPLETED_WITH_ERRORS: "Concluída com erros",
  FAILED: "Falhou",
};

export function catalogRunStatusLabel(status) {
  return RUN_STATUS_TEXT[status] || status || "—";
}

// SCHEDULE = execução agendada; MANUAL, ADMIN e o antigo TOKEN = iniciada por uma pessoa
export function catalogTriggerLabel(trigger) {
  if (!trigger) return "—";
  return trigger === "SCHEDULE" ? "Agendada" : "Manual";
}

// Números resumidos de uma execução (campos ausentes contam como 0)
export function catalogRunCounts(run) {
  const n = (value) => Number(value) || 0;
  if (!run) return [];
  return [
    { label: "Criados", value: n(run.createdCount) },
    { label: "Atualizados", value: n(run.updatedCount) },
    { label: "Preservados", value: n(run.unchangedCount) + n(run.lockedCount) },
    { label: "Ignorados", value: n(run.duplicateCount) + n(run.rejectedCount) },
    { label: "Erros", value: n(run.errorCount) },
  ];
}
