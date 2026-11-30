const CATEGORY_COLORS = ["#1F5FD9", "#2FAE5E", "#FF7A1A", "#FFC107", "#7C3AED", "#E11D48", "#0D9488"];

export function computeAdminStats({ places = [], users = [], categories = [], feedbacks = [] }) {
  const pendingPlaces = places.filter((p) => p.status === "EM_AVALIACAO").length;
  const approvedPlaces = places.filter((p) => p.status === "APROVADO").length;
  const rejectedPlaces = places.filter((p) => p.status === "REJEITADO").length;
  const nativeRequests = users.filter((u) => u.nativeRequested && u.role === "USUARIO").length;

  const statusBreakdown = [
    { label: "Aprovados", value: approvedPlaces, color: "#2FAE5E" },
    { label: "Em avaliação", value: pendingPlaces, color: "#FFC107" },
    { label: "Rejeitados", value: rejectedPlaces, color: "#E8222B" },
  ];

  const adminUsers = users.filter((u) => u.role === "ADMIN").length;
  const nativeUsers = users.filter((u) => u.role === "NATIVO").length;
  const regularUsers = users.filter((u) => u.role === "USUARIO" || (!u.role && u.role !== "ADMIN")).length;

  const roleBreakdown = [
    { label: "Viajantes", value: regularUsers, color: "#1F5FD9" },
    { label: "Nativos", value: nativeUsers, color: "#2FAE5E" },
    { label: "Administradores", value: adminUsers, color: "#101B3B" },
  ];

  const catCounts = new Map();
  for (const place of places) {
    const key = place.categoryName || "Sem categoria";
    catCounts.set(key, (catCounts.get(key) || 0) + 1);
  }
  const categoryBreakdown = Array.from(catCounts.entries()).map(([label, value], index) => ({
    label,
    value,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));

  const topRatedPlaces = [...places]
    .filter((p) => p.status === "APROVADO")
    .sort((a, b) => {
      const diff = Number(b.averageRating || 0) - Number(a.averageRating || 0);
      if (diff !== 0) return diff;
      return Number(b.reviewCount || 0) - Number(a.reviewCount || 0);
    })
    .slice(0, 6);

  return {
    totalPlaces: places.length,
    pendingPlaces,
    approvedPlaces,
    rejectedPlaces,
    totalUsers: users.length,
    nativeRequests,
    totalCategories: categories.length,
    totalFeedbacks: feedbacks.length,
    statusBreakdown,
    roleBreakdown,
    categoryBreakdown,
    topRatedPlaces,
  };
}

function toTimestamp(raw) {
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}

export function computeActivityTimeline({
  places = [],
  feedbacks = [],
  daysWindow = null,
  referenceDate = new Date(),
}) {
  const refMs = referenceDate instanceof Date ? referenceDate.getTime() : Date.now();
  const minMs = daysWindow ? refMs - Number(daysWindow) * 86400000 : 0;

  const buckets = new Map();
  const addEntry = (item, field) => {
    const ms = toTimestamp(item?.dateCreate || item?.createdAt || item?.updatedAt);
    if (ms === null || ms < minMs) return;
    const d = new Date(ms);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const label = `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const curr = buckets.get(key) || { key, label, places: 0, feedbacks: 0 };
    curr[field] += 1;
    buckets.set(key, curr);
  };

  places.forEach((p) => addEntry(p, "places"));
  feedbacks.forEach((f) => addEntry(f, "feedbacks"));

  return Array.from(buckets.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-10);
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildPlacesCsv(places = []) {
  const headers = ["id", "nome", "cidade", "estado", "categoria", "status", "preco", "nota_media", "avaliacoes", "criador"];
  const rows = places.map((p) =>
    [
      p.id,
      p.name,
      p.city,
      p.state,
      p.categoryName || "",
      p.status,
      p.price,
      Number(p.averageRating || 0).toFixed(1),
      p.reviewCount || 0,
      p.creatorName || "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function buildUsersCsv(users = []) {
  const headers = ["id", "nome", "email", "papel", "cep", "solicitou_nativo"];
  const rows = users.map((u) =>
    [u.id, u.name, u.email, u.role, u.cep || "", u.nativeRequested ? "sim" : "nao"]
      .map(escapeCsvCell)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
