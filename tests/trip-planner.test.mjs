import assert from "node:assert/strict";
import test from "node:test";
import {
  activityAt,
  budgetStatus,
  buildDaySchedule,
  estimateTripCosts,
  mergeAutoCosts,
  minutesToClock,
  stayNightlyRate,
  ticketCost,
} from "../src/features/roteiros/utils/tripPlanner.js";

const baseForm = {
  days: 3,
  group: "Casal",
  stay: "",
  stayOptionName: "",
  meals: [],
  transports: [],
  budgetProfile: "",
};

test("hospedagem: diária da opção × noites × unidades ÷ pessoas", () => {
  // Pousada Recanto Cultural R$ 185, casal = 1 quarto, 3 dias = 2 noites → 370 ÷ 2 = 185 por pessoa
  const costs = estimateTripCosts({ ...baseForm, stay: "pousada", stayOptionName: "pousada-casa" });
  assert.equal(costs.lodging, 185);
  // Sem opção escolhida usa a primeira do tipo (Hotel Centro Histórico R$ 240); Amigos = 4 pessoas = 2 quartos
  const friends = estimateTripCosts({ ...baseForm, group: "Amigos", stay: "hotel" });
  assert.equal(friends.lodging, (240 * 2 * 2) / 4);
  // Viagem de 1 dia conta 1 noite; sem hospedagem = 0
  assert.equal(estimateTripCosts({ ...baseForm, days: 1, group: "Solo", stay: "pousada", stayOptionName: "pousada-flor" }).lodging, 145);
  assert.equal(estimateTripCosts(baseForm).lodging, 0);
  assert.equal(stayNightlyRate("inexistente", ""), 0);
});

test("alimentação: refeições escolhidas × dias × fator do perfil", () => {
  const meals = ["Almoço", "Janta"]; // 45 + 55 = 100 por dia
  assert.equal(estimateTripCosts({ ...baseForm, meals }).food, 300);
  assert.equal(estimateTripCosts({ ...baseForm, meals, budgetProfile: "Econômico" }).food, 210);
  assert.equal(estimateTripCosts({ ...baseForm, meals, budgetProfile: "Sem preocupações" }).food, 540);
});

test("ingressos: estimatedCost real, faixa de preço quando ausente, gratuito = 0", () => {
  const places = [
    { price: "MODERADO", estimatedCost: 35 },
    { price: "CARO", estimatedCost: null },
    { price: "GRATUITO", estimatedCost: 99 },
  ];
  assert.equal(estimateTripCosts(baseForm, places).tickets, 135);
  assert.equal(ticketCost({ price: "BARATO" }), 20);
});

test("transporte: média diária dos modos; carro e aplicativo divididos pelo grupo", () => {
  // Casal: Ônibus 12 e Aplicativo 60/2 = 30 → média 21 × 3 dias = 63
  assert.equal(estimateTripCosts({ ...baseForm, transports: ["Ônibus", "Aplicativo"] }).transport, 63);
  assert.equal(estimateTripCosts({ ...baseForm, transports: ["A pé"] }).transport, 0);
});

test("mergeAutoCosts preserva os campos editados manualmente", () => {
  const merged = mergeAutoCosts({ lodging: 999, food: 1 }, { lodging: 10, food: 20, tickets: 30, transport: 40 }, ["lodging"]);
  assert.deepEqual(merged, { lodging: 999, food: 20, tickets: 30, transport: 40 });
});

test("budgetStatus compara o gasto diário com o perfil", () => {
  assert.equal(budgetStatus({ perPerson: 900 }, "Econômico", 3).level, "over"); // 300/dia > 200
  assert.equal(budgetStatus({ perPerson: 600 }, "Econômico", 3).level, "ok"); // 200/dia
  assert.equal(budgetStatus({ perPerson: 9000 }, "Sem preocupações", 3).level, "ok");
  assert.equal(budgetStatus({ perPerson: 100 }, "", 3).level, "none");
});

test("buildDaySchedule monta um dia sem sobreposição e com refeições encaixadas", () => {
  const schedule = buildDaySchedule({
    items: [{ name: "A" }, { name: "B" }, { name: "C" }],
    meals: ["Café da manhã", "Almoço", "Café da tarde", "Janta"],
    pace: "Equilibrado",
  });
  const clock = schedule.map((ev) => `${minutesToClock(ev.start)} ${ev.label}`);
  assert.deepEqual(clock, [
    "07:30 Café da manhã",
    "08:30 Saída da hospedagem",
    "08:30 Deslocamento até A",
    "09:00 A",
    "12:00 Almoço",
    "13:00 Deslocamento até B",
    "13:30 B",
    "15:30 Café da tarde",
    "16:00 Deslocamento até C",
    "16:30 C",
    "20:00 Janta",
    "21:30 Retorno à hospedagem",
  ]);
  for (let i = 1; i < schedule.length; i++) {
    assert.ok(schedule[i].start >= schedule[i - 1].end, `sobreposição em ${schedule[i].label}`);
  }
});

test("buildDaySchedule respeita o ritmo e dias sem refeições", () => {
  const intense = buildDaySchedule({ items: [{ name: "A" }], pace: "Intenso" });
  const visit = intense.find((ev) => ev.kind === "visit");
  assert.equal(visit.end - visit.start, 90);
  const calm = buildDaySchedule({ items: [{ name: "A" }], pace: "Tranquilo" });
  assert.equal(calm.find((ev) => ev.kind === "visit").end - calm.find((ev) => ev.kind === "visit").start, 150);
  assert.ok(!intense.some((ev) => ev.kind === "meal"));
});

test("activityAt informa a atividade em andamento, o tempo livre e o fim do dia", () => {
  const schedule = buildDaySchedule({ items: [{ name: "A" }, { name: "B" }], meals: ["Almoço"], pace: "Equilibrado" });
  assert.equal(activityAt(schedule, 7 * 60).status, "antes");
  const atA = activityAt(schedule, 10 * 60);
  assert.equal(atA.status, "andamento");
  assert.equal(atA.current.label, "A");
  assert.equal(activityAt(schedule, 11 * 60 + 15).status, "livre"); // A termina 11:00, almoço 12:00
  assert.equal(activityAt(schedule, 23 * 60).status, "fim");
  assert.equal(activityAt([], 600).status, "vazio");
});
