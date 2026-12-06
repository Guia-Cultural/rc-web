// Regras determinísticas do planejamento de viagem (funções puras, sem React).
// Valores de referência são estimativas didáticas em R$ e ficam centralizados aqui.
import { STAY_OPTIONS_BY_TYPE } from "../data/brazilMapData.js";
import { groupSizes, stays } from "../data/roteiroData.js";

// Custo médio de cada refeição por pessoa (perfil Moderado)
export const MEAL_COSTS = { "Café da manhã": 25, Almoço: 45, "Café da tarde": 20, Janta: 55 };

// Multiplicador da alimentação conforme o perfil de orçamento
export const PROFILE_FOOD_FACTOR = { Econômico: 0.7, Moderado: 1, "Sem preocupações": 1.8 };

// Limite de gasto diário por pessoa de cada perfil (null = sem limite)
export const PROFILE_DAILY_LIMIT = { Econômico: 200, Moderado: 500, "Sem preocupações": null };

// Custo diário de cada modo de transporte. `shared: true` = valor do veículo, dividido pelo grupo
export const TRANSPORT_DAILY = {
  "A pé": { cost: 0, shared: false },
  Bicicleta: { cost: 15, shared: false },
  Ônibus: { cost: 12, shared: false },
  Metrô: { cost: 12, shared: false },
  Trem: { cost: 15, shared: false },
  "Carro próprio": { cost: 90, shared: true },
  Aplicativo: { cost: 60, shared: true },
};

// Ingresso médio quando o local não informa estimatedCost
export const PRICE_BAND_COST = { GRATUITO: 0, BARATO: 20, MODERADO: 50, CARO: 100 };

// Duração da visita (min) conforme o ritmo
export const VISIT_MINUTES = { Tranquilo: 150, Equilibrado: 120, Intenso: 90 };

const TRAVEL_MINUTES = 30;
const BREAKFAST_AT = 7 * 60 + 30;
const DEPARTURE_AT = 8 * 60 + 30;
// Refeições ao longo do dia: horário de referência e duração
const DAY_MEALS = [
  { name: "Almoço", at: 12 * 60 + 30, duration: 60 },
  { name: "Café da tarde", at: 16 * 60, duration: 30 },
  { name: "Janta", at: 20 * 60, duration: 90 },
];

const round2 = (value) => Math.round(value * 100) / 100;

export function groupCountOf(group) {
  return groupSizes[group] ?? 1;
}

// Diária da hospedagem escolhida: opção específica, primeira opção do tipo ou preço do tipo
export function stayNightlyRate(stayType, stayOptionId) {
  if (!stayType) return 0;
  const options = STAY_OPTIONS_BY_TYPE[stayType] || [];
  const option = options.find((o) => o.id === stayOptionId) || options[0];
  if (option) return option.price;
  return stays.find((s) => s.id === stayType)?.price || 0;
}

// Unidades necessárias: casa e apartamento são alugados inteiros; quarto/barraca para cada 2 pessoas
export function stayUnits(stayType, people) {
  if (stayType === "casa" || stayType === "apartamento") return 1;
  return Math.max(1, Math.ceil(people / 2));
}

export function ticketCost(place) {
  if (!place) return 0;
  if (place.price === "GRATUITO") return 0;
  const estimated = Number(place.estimatedCost);
  if (place.estimatedCost !== null && place.estimatedCost !== undefined && estimated > 0) return estimated;
  return PRICE_BAND_COST[place.price] ?? 0;
}

// Estimativa por pessoa para a viagem inteira: { lodging, food, tickets, transport }
export function estimateTripCosts(form, selectedPlaces = []) {
  const days = Math.max(1, Number(form.days) || 1);
  const people = groupCountOf(form.group);
  const nights = Math.max(days - 1, 1);

  const lodging = form.stay
    ? (stayNightlyRate(form.stay, form.stayOptionName) * stayUnits(form.stay, people) * nights) / people
    : 0;

  const factor = PROFILE_FOOD_FACTOR[form.budgetProfile] ?? 1;
  const mealsPerDay = (form.meals || []).reduce((sum, meal) => sum + (MEAL_COSTS[meal] || 0), 0);
  const food = mealsPerDay * days * factor;

  const tickets = selectedPlaces.reduce((sum, place) => sum + ticketCost(place), 0);

  const modes = (form.transports || []).filter((mode) => TRANSPORT_DAILY[mode]);
  const dailyTransport = modes.length
    ? modes.reduce((sum, mode) => {
        const { cost, shared } = TRANSPORT_DAILY[mode];
        return sum + (shared ? cost / people : cost);
      }, 0) / modes.length
    : 0;
  const transport = dailyTransport * days;

  return {
    lodging: round2(lodging),
    food: round2(food),
    tickets: round2(tickets),
    transport: round2(transport),
  };
}

// Mantém os campos editados à mão e recalcula os demais
export function mergeAutoCosts(currentCosts, estimated, manualKeys = []) {
  const merged = { ...estimated };
  manualKeys.forEach((key) => {
    if (currentCosts && currentCosts[key] !== undefined) merged[key] = currentCosts[key];
  });
  return merged;
}

// Situação do orçamento frente ao perfil escolhido
export function budgetStatus(totals, profile, days) {
  const perDay = Number(totals?.perPerson || 0) / Math.max(1, Number(days) || 1);
  const limit = PROFILE_DAILY_LIMIT[profile];
  if (!profile || limit === undefined) {
    return { level: "none", perDay, limit: null, message: "Escolha um perfil de orçamento para comparar." };
  }
  if (limit === null) {
    return { level: "ok", perDay, limit: null, message: "Perfil sem limite diário definido." };
  }
  if (perDay > limit) {
    return {
      level: "over",
      perDay,
      limit,
      message: `Gasto de R$ ${Math.round(perDay)} por dia acima do perfil ${profile} (até R$ ${limit}).`,
    };
  }
  return { level: "ok", perDay, limit, message: `Dentro do perfil ${profile} (até R$ ${limit} por dia).` };
}

// Agenda coerente de um dia: café, saída, deslocamentos, visitas, refeições e retorno.
// Cada evento: { kind: "meal" | "travel" | "visit" | "lodging", label, start, end, stopIndex? } em minutos.
export function buildDaySchedule({ items = [], meals = [], pace = "Equilibrado" } = {}) {
  const visitMinutes = VISIT_MINUTES[pace] || VISIT_MINUTES.Equilibrado;
  const chosen = new Set(meals);
  const pending = DAY_MEALS.filter((meal) => chosen.has(meal.name));
  const events = [];
  const push = (kind, label, start, end, extra = {}) => events.push({ kind, label, start, end, ...extra });

  if (chosen.has("Café da manhã")) push("meal", "Café da manhã", BREAKFAST_AT, BREAKFAST_AT + 45);
  push("lodging", "Saída da hospedagem", DEPARTURE_AT, DEPARTURE_AT);
  let t = DEPARTURE_AT;

  items.forEach((item, index) => {
    const visitEnd = t + TRAVEL_MINUTES + visitMinutes;
    // Refeição que ficaria mais de 30 min atrasada entra antes da próxima visita
    while (pending.length && visitEnd > pending[0].at + 30) {
      const meal = pending.shift();
      const start = Math.max(t, meal.at - 30);
      push("meal", meal.name, start, start + meal.duration);
      t = start + meal.duration;
    }
    const name = item?.name || `Parada ${index + 1}`;
    push("travel", `Deslocamento até ${name}`, t, t + TRAVEL_MINUTES, { stopIndex: index });
    t += TRAVEL_MINUTES;
    push("visit", name, t, t + visitMinutes, { stopIndex: index });
    t += visitMinutes;
  });

  // Refeições restantes no horário de referência
  pending.forEach((meal) => {
    const start = Math.max(t, meal.at);
    push("meal", meal.name, start, start + meal.duration);
    t = start + meal.duration;
  });
  push("travel", "Retorno à hospedagem", t, t + TRAVEL_MINUTES);
  return events;
}

// Atividade no minuto informado (para o cronômetro da simulação)
export function activityAt(schedule = [], minutes) {
  if (!schedule.length) return { status: "vazio", current: null, next: null };
  const current = schedule.find((ev) => ev.start <= minutes && minutes < ev.end) || null;
  const next = schedule.find((ev) => ev.start > minutes) || null;
  if (current) return { status: "andamento", current, next };
  if (minutes < schedule[0].start) return { status: "antes", current: null, next };
  if (!next) return { status: "fim", current: null, next: null };
  return { status: "livre", current: null, next };
}

export function minutesToClock(totalMinutes) {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(normalized / 60))}:${pad(normalized % 60)}`;
}
