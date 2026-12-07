// Linha do tempo da aba "Atividades": junta viagens, favoritos, avaliações e denúncias
// já devolvidos pelas APIs do próprio usuário. Mais recentes primeiro; sem data vão para o fim.
const REPORT_STATUS = { ABERTA: "aberta", RESOLVIDA: "resolvida", DESCARTADA: "descartada" };

export function buildActivityTimeline({ trips = [], favorites = [], feedbacks = [], reports = [] } = {}) {
  const items = [
    ...trips.map((t) => ({
      key: `trip-${t.id}`,
      kind: "viagem",
      date: t.dateCreate || null,
      text: `Planejou a viagem para ${t.destination} (${t.startDate} a ${t.endDate})`,
    })),
    ...favorites.map((f) => ({
      key: `fav-${f.locId}`,
      kind: "favorito",
      date: f.dateCreate || null,
      text: `Favoritou ${f.placeName}`,
    })),
    ...feedbacks.map((f) => ({
      key: `fb-${f.id}`,
      kind: "avaliacao",
      date: f.dateCreate || null,
      text: `Avaliou ${f.placeName} com nota ${Number(f.assessment)}`,
    })),
    ...reports.map((r) => ({
      key: `rep-${r.id}`,
      kind: "denuncia",
      date: r.dateCreate || null,
      text: `Denunciou ${r.placeName} (${REPORT_STATUS[r.status] || r.status})`,
    })),
  ];
  return items.sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return String(b.date).localeCompare(String(a.date));
  });
}

export function formatActivityDate(value) {
  if (!value) return "Data não registrada";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}
