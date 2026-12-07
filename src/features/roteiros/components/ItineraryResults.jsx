import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { STAY_OPTIONS_BY_TYPE } from "../data/brazilMapData";
import { roteiroImage } from "../data/images";
import { stays } from "../data/roteiroData";
import { GuideIllustration } from "./RoteiroGuideIllustrations";
import RoteiroScene from "./RoteiroScene";
import StepHeader from "./StepHeader";
import { activityAt, buildDaySchedule, groupCountOf, minutesToClock, stayUnits } from "../utils/tripPlanner";

const brl = (value) => `R$ ${Math.round(Number(value || 0)).toLocaleString("pt-BR")}`;

const VOUCHERS = ["VR", "VA", "Pix", "Cartão"];
const GUIDE_MARKETS = [
  { name: "Mercado Central", hours: "07:00–22:00", meters: 320, accepts: ["VR", "VA", "Pix", "Cartão"] },
  { name: "Empório do Bairro", hours: "08:00–21:00", meters: 580, accepts: ["VA", "Pix", "Cartão"] },
  { name: "Minimercado 24h", hours: "24 horas", meters: 890, accepts: ["Pix", "Cartão"] },
];

const THEME_TIPS = {
  aventura: "Leia as regras de segurança de cada atividade e confirme clima e calçados adequados.",
  historia: "Chegue cedo aos museus e centros históricos: alguns fecham para manutenção às segundas.",
  cidades: "Combine metrô ou aplicativo nos horários de pico e concentre passeios por região.",
  natureza: "Leve água, protetor solar e confira a previsão de chuvas antes de trilhas ou cachoeiras.",
  trilhas: "Avise alguém sobre o trajeto escolhido e inicie trilhas longas ainda pela manhã.",
  praias: "Verifique a tábua de marés e priorize protetor biodegradável em áreas preservadas.",
  romanticos: "Reserve restaurantes concorridos com antecedência para o pôr do sol ou jantar.",
  gastronomia: "Prove pratos em mercados municipais pela manhã e feiras de rua no fim de tarde.",
  festas: "Confirme horários de abertura dos portões e combine o retorno antes da saída.",
  bemestar: "Equilibre poucas paradas por dia para aproveitar cada espaço sem correria.",
  neutro: "Confirme horários de funcionamento em feriados nos canais oficiais dos locais.",
};

function parseMinutesWindow(hoursStr = "") {
  const match = String(hoursStr).match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return [9 * 60, 18 * 60];
  const a = Number(match[1]) * 60 + Number(match[2]);
  const bRaw = Number(match[3]) * 60 + Number(match[4]);
  const b = bRaw <= a ? bRaw + 1440 : bRaw;
  return [a, b];
}

function formatClockHHMM(totalMinutes) {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatStartsIn(diffMinutes) {
  const h = Math.floor(diffMinutes / 60);
  const m = diffMinutes % 60;
  return h > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`;
}

function buildCatmullRomPath(pts) {
  if (!pts.length) return "";
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i - 1] || pts[i];
    const b = pts[i];
    const c = pts[i + 1];
    const e = pts[i + 2] || c;
    const cp1x = (b.x + (c.x - a.x) / 6).toFixed(1);
    const cp1y = (b.y + (c.y - a.y) / 6).toFixed(1);
    const cp2x = (c.x - (e.x - b.x) / 6).toFixed(1);
    const cp2y = (c.y - (e.y - b.y) / 6).toFixed(1);
    d += `C${cp1x} ${cp1y} ${cp2x} ${cp2y} ${c.x} ${c.y}`;
  }
  return d;
}

export default function ItineraryResults({
  form,
  theme,
  themeKey = "neutro",
  totals,
  budget,
  itinerary,
  activeTrip,
  activeDay,
  onDay,
  onEdit,
  onCopy,
  onDetail,
  isPreviewMode,
  recommendationInfo,
  onPromptLogin,
  onUpdateItem,
  onDeleteItem,
}) {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const active = itinerary[activeDay] || itinerary[0] || { day: 1, dateLabel: "Dia 1", items: [] };

  const [editingId, setEditingId] = useState(null);
  const [editDay, setEditDay] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [itemBusy, setItemBusy] = useState(false);
  const [itemError, setItemError] = useState("");

  const [simPlaying, setSimPlaying] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [selectedStopIdx, setSelectedStopIdx] = useState(0);

  const [clockMinutes, setClockMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [clockLive, setClockLive] = useState(true);
  const [clockPlaying, setClockPlaying] = useState(false);

  const [selectedVouchers, setSelectedVouchers] = useState([]);
  const [activeNavSection, setActiveNavSection] = useState("#rcustos");

  const stayTypeMeta = stays.find((item) => item.id === form.stay) || stays[1];
  const stayOptions = useMemo(
    () => STAY_OPTIONS_BY_TYPE[stayTypeMeta.id] || [],
    [stayTypeMeta.id]
  );
  const chosenStay = useMemo(
    () =>
      stayOptions.find((o) => o.id === form.stayOptionName) ||
      stayOptions[0] || {
        name: `${stayTypeMeta.name} Centro`,
        price: stayTypeMeta.price,
        neighborhood: "Centro",
      },
    [form.stayOptionName, stayOptions, stayTypeMeta.name, stayTypeMeta.price]
  );

  // Agenda coerente do dia ativo (refeições, ritmo, visitas e deslocamentos)
  const daySchedule = useMemo(
    () => buildDaySchedule({ items: (active.items || []).slice(0, 9), meals: form.meals, pace: form.pace }),
    [active.items, form.meals, form.pace]
  );
  const visitByStop = useMemo(() => {
    const map = new Map();
    daySchedule.forEach((ev) => {
      if (ev.kind === "visit") map.set(ev.stopIndex, ev);
    });
    return map;
  }, [daySchedule]);
  const dayStart = daySchedule.length ? daySchedule[0].start : 6 * 60;
  const dayEnd = daySchedule.length ? daySchedule[daySchedule.length - 1].end : 23 * 60;

  const totalStopsCount = useMemo(
    () => itinerary.reduce((acc, day) => acc + day.items.length, 0),
    [itinerary]
  );

  // Build map stops: Hospedagem + active day items
  const mapStops = useMemo(() => {
    const cityTag = (form.destination || "Destino").split(/–|-|,/)[0].trim();
    const dayItems = active.items || [];
    const list = [
      {
        name: chosenStay.name,
        kind: "Hospedagem",
        hours: "Saída do dia",
        timeLabel: "08:30",
        startMin: 8 * 60 + 30,
        color: "#0F172A",
        isHome: true,
        city: cityTag,
        description: stayTypeMeta.description,
        image: stayTypeMeta.image,
      },
      ...dayItems.slice(0, 9).map((item, idx) => ({
        name: item.name,
        kind: item.group || "Atração",
        hours: item.hours,
        timeLabel: visitByStop.has(idx) ? minutesToClock(visitByStop.get(idx).start) : "",
        startMin: visitByStop.get(idx)?.start,
        color: theme.accent || "#0B5BFF",
        priceLabel: item.priceLabel,
        description: item.description || "Parada real selecionada no catálogo do Rota Cultural.",
        locId: item.locId,
      })),
    ];

    const n = list.length;
    return list.map((stop, i) => {
      const t = n > 1 ? i / (n - 1) : 0.5;
      const x = Math.round(74 + t * 492);
      const y = Math.round(i % 2 === 0 ? 100 + ((i * 29) % 55) : 250 + ((i * 23) % 55));
      return { ...stop, x, y };
    });
  }, [active.items, chosenStay.name, form.destination, stayTypeMeta.description, stayTypeMeta.image, theme.accent, visitByStop]);

  const routePathD = useMemo(() => buildCatmullRomPath(mapStops), [mapStops]);

  // Simulação: percorre as paradas e leva o relógio ao horário de chegada de cada uma
  useEffect(() => {
    if (!simPlaying || mapStops.length <= 1) return undefined;
    const timer = window.setTimeout(() => {
      const next = simIndex + 1;
      if (next >= mapStops.length) {
        setSimPlaying(false);
        return;
      }
      setSimIndex(next);
      setSelectedStopIdx(next);
      if (mapStops[next].startMin !== undefined) {
        setClockLive(false);
        setClockMinutes(mapStops[next].startMin);
      }
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [mapStops, simIndex, simPlaying]);

  // Cronômetro: avança 15 min por passo entre o início e o fim da agenda do dia
  useEffect(() => {
    if (!clockPlaying) return undefined;
    const timer = window.setInterval(() => {
      setClockMinutes((prev) => {
        const next = prev + 15;
        if (next >= dayEnd) {
          setClockPlaying(false);
          return dayEnd;
        }
        return next;
      });
    }, 450);
    return () => window.clearInterval(timer);
  }, [clockPlaying, dayEnd]);

  const jumpClock = (minutes) => {
    setClockPlaying(false);
    setClockLive(false);
    setClockMinutes(Math.max(0, Math.min(1439, minutes)));
  };
  const previousEventStart = () => {
    const before = daySchedule.filter((ev) => ev.start < clockMinutes);
    return before.length ? before[before.length - 1].start : dayStart;
  };
  const nextEventStart = () => daySchedule.find((ev) => ev.start > clockMinutes)?.start ?? dayEnd;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;
    const sections = root.querySelectorAll("section[id]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavSection(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [itinerary]);

  const safeSimIndex = mapStops.length ? Math.min(simIndex, mapStops.length - 1) : 0;
  const currentTravelerStop = mapStops[safeSimIndex] || mapStops[0];

  const startEditItem = (item) => {
    setEditingId(item.id);
    setEditDay(active.dateIso || form.startDate);
    setEditDescription(item.description || "");
    setItemError("");
  };

  const handleSaveItem = async (event, item) => {
    event.preventDefault();
    if (!onUpdateItem) return;
    setItemBusy(true);
    setItemError("");
    try {
      await onUpdateItem(item.id, {
        day: editDay,
        locId: item.locId,
        description: editDescription.trim(),
      });
      setEditingId(null);
    } catch (err) {
      setItemError(err.message || "Não foi possível atualizar a parada.");
    } finally {
      setItemBusy(false);
    }
  };

  const handleRemoveItem = async (item) => {
    if (!onDeleteItem || !item?.id) return;
    if (!window.confirm(`Remover "${item.name}" do roteiro? Esta ação não pode ser desfeita.`)) return;
    setItemBusy(true);
    setItemError("");
    try {
      await onDeleteItem(item.id);
    } catch (err) {
      setItemError(err.message || "Não foi possível remover a parada.");
    } finally {
      setItemBusy(false);
    }
  };

  // Clock timeline windows from active day's real places
  const clockWindows = useMemo(
    () =>
      active.items.map((item) => {
        const [a, b] = parseMinutesWindow(item.hours);
        return {
          id: item.id || item.name,
          name: item.name,
          hours: item.hours,
          startMin: a,
          endMin: b,
          color: theme.accent || "#0B5BFF",
        };
      }),
    [active.items, theme.accent]
  );

  const clockActivity = activityAt(daySchedule, clockMinutes);
  const currentActivity = clockActivity.current;
  const nextActivity = clockActivity.next;
  const idleLabel = {
    antes: "O dia ainda não começou",
    fim: "Programação do dia encerrada",
    livre: "Tempo livre entre as atividades",
    vazio: "Nenhuma atividade programada neste dia",
  }[clockActivity.status];

  // Mesma regra do planejador: noites = dias - 1 (mínimo 1) e unidades conforme o tipo e o grupo
  const stayNights = Math.max(Number(form.days || 1) - 1, 1);
  const stayUnitCount = stayUnits(stayTypeMeta.id, groupCountOf(form.group));
  const stayNightsLabel = `${stayNights} ${stayNights === 1 ? "noite" : "noites"} × ${stayUnitCount} ${stayUnitCount === 1 ? "unidade" : "unidades"}`;
  const stayEstimated = Number(chosenStay.price || 0) * stayNights * stayUnitCount;

  const destinationTitle = (form.destination || "Seu destino").split(/–|-|,/)[0].trim();
  const ribbonItems = theme.ribbon || ["Planeje", "Explore", "Viva", "Compartilhe"];
  const filteredMarkets = GUIDE_MARKETS.filter((m) =>
    selectedVouchers.every((v) => m.accepts.includes(v))
  );

  const navItems = [
    ["#rcustos", "dollar", "Custos"],
    ["#rficar", "r-bed", "Hospedagem"],
    ["#rdias", "calendar", "Dia a dia"],
    ["#rmapa", "map", "Mapa"],
    ["#rhor", "clock", "Horários"],
    ["#rdesl", "r-bus", "Transporte"],
    ["#rguia", "shield", "Guia local"],
  ];

  return (
    <div id="resultado" ref={rootRef}>
      <section className="rhero res" aria-label="Seu roteiro">
        <div className="fx" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <span
              className="pt"
              key={index}
              style={{
                "--x": `${(index * 8.5) % 100}%`,
                "--s": `${10 + (index % 3) * 4}px`,
                "--pc": "#fff",
                "--sw": `${((index % 2 ? 1 : -1) * 40)}px`,
                "--dur": "12s",
                "--del": `${-index}s`,
                "--an": "rise",
              }}
            >
              <svg viewBox="0 0 24 24">
                <use href="#p-star" />
              </svg>
            </span>
          ))}
        </div>
        <RoteiroScene id="scene2" sceneKey={themeKey} />
        <div className="wrap rh-in">
          <div className="rh-tx">
            <p className="kick">
              {isPreviewMode ? `prévia do plano · ${theme.adjective}` : `roteiro salvo · ${theme.adjective}`}
            </p>
            <h1 className="lh1">
              {destinationTitle}, do seu <em>jeito</em>
            </h1>
            <p className="ltag">
              {form.days} {form.days === 1 ? "dia" : "dias"} ({form.startDate} a {form.endDate}) ·{" "}
              {recommendationInfo}
            </p>
            <div className="lmeta">
              <span>
                <LegacyIcon name="pin" />
                {form.destination}
              </span>
              <span>
                <LegacyIcon name="calendar" />
                {form.days} dias
              </span>
              <span>
                <LegacyIcon name="users" />
                {form.group}
              </span>
              <span>
                <LegacyIcon name="dollar" />
                {form.budgetProfile || "Orçamento informado"}
              </span>
            </div>
            <div className="lact">
              <button className="btn" type="button" onClick={onEdit}>
                Editar escolhas
              </button>
              <button className="btn line" type="button" onClick={onCopy}>
                Copiar resumo
              </button>
              {isPreviewMode ? (
                <button className="btn line" type="button" onClick={onPromptLogin}>
                  Entrar para salvar no banco
                </button>
              ) : null}
            </div>
          </div>
          <div className="rh-col" aria-hidden="true">
            {theme.hero.map((image, index) => (
              <figure className={`pht p${index + 1}`} key={image}>
                <img src={roteiroImage(image)} alt="" />
                <figcaption>{theme.captions?.[index] || theme.label}</figcaption>
              </figure>
            ))}
            <LegacyIcon name="plane" className="pln" />
          </div>
        </div>
      </section>

      <nav className="lnav" aria-label="Seções do roteiro">
        <div className="wrap">
          <ul>
            {navItems.map(([href, icon, label]) => (
              <li key={href}>
                <a href={href} className={activeNavSection === href ? "on" : ""}>
                  <LegacyIcon name={icon} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="stats-band">
        <div className="wrap">
          <div className="stats4" style={{ marginTop: 0 }}>
            <div className="st4">
              <span className="ib">
                <LegacyIcon name="calendar" />
              </span>
              <div>
                <b>{form.days}</b>
                <small>Dias de viagem</small>
              </div>
            </div>
            <div className="st4">
              <span className="ib">
                <LegacyIcon name="pin" />
              </span>
              <div>
                <b>{totalStopsCount}</b>
                <small>Paradas alocadas</small>
              </div>
            </div>
            <div className="st4">
              <span className="ib">
                <LegacyIcon name="dollar" />
              </span>
              <div>
                <b>{brl(totals.perPerson)}</b>
                <small>Por pessoa</small>
              </div>
            </div>
            <div className="st4">
              <span className="ib">
                <LegacyIcon name="users" />
              </span>
              <div>
                <b>{brl(totals.group)}</b>
                <small>Total do grupo</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="lsec w" id="rcustos">
        <div className="wrap">
          <StepHeader
            icon="dollar"
            badge="Investimento"
            lead="Resumo financeiro da viagem com base nos valores informados."
          >
            Orçamento <em className="hl">planejado</em>
          </StepHeader>
          <div className="rc3">
            <div className="k big" style={{ "--i": 0 }}>
              <small>Total por pessoa</small>
              <b>{brl(totals.perPerson)}</b>
              <p>seu orçamento</p>
            </div>
            <div className="k" style={{ "--i": 1 }}>
              <small>Média por dia</small>
              <b>{brl(totals.perDay)}</b>
              <p>{form.days} dias</p>
            </div>
            <div className="k" style={{ "--i": 2 }}>
              <small>Total do grupo</small>
              <b>{brl(totals.group)}</b>
              <p>grupo ({form.group})</p>
            </div>
            <div className="k" style={{ "--i": 3 }}>
              <small>Referência de diárias</small>
              <b>{brl(stayEstimated)}</b>
              <p>{stayTypeMeta.name} ({stayNightsLabel})</p>
            </div>
          </div>
          <p className="vd">
            {totals.perPerson <= 0
              ? "Escolha hospedagem, refeições, transportes ou atrações pagas para estimar os custos."
              : `Por pessoa: hospedagem ${brl(form.costs.lodging)} · alimentação ${brl(form.costs.food)} · ingressos ${brl(
                  form.costs.tickets
                )} · transporte ${brl(form.costs.transport)}. ${
                  budget && budget.level !== "none" ? budget.message : ""
                }`}
          </p>
        </div>
      </section>

      <section className="lsec" id="rficar">
        <div className="wrap">
          <StepHeader icon="r-bed" badge="Hospedagem">
            Sua <em className="hl">hospedagem</em>
          </StepHeader>
          <div className="opts">
            <article className="op" style={{ "--i": 0 }} aria-pressed="true">
              <span className="bdg sg">
                {form.stay ? "Sua escolha" : "Sugestão para o perfil"}
              </span>
              <span className="hd">
                <LegacyIcon name="r-bed" />
                {stayTypeMeta.name}
              </span>
              <b>{chosenStay.name}</b>
              <small>{stayTypeMeta.description}</small>
              <span className="pr">{brl(chosenStay.price)} por diária</span>
              <small>
                {stayNightsLabel} = {brl(stayEstimated)}
              </small>
              <div className="acf">
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() =>
                    onDetail?.({
                      title: chosenStay.name,
                      subtitle: `${stayTypeMeta.name} · opção de referência (ilustrativa)`,
                      description: stayTypeMeta.description,
                      image: stayTypeMeta.image,
                      gallery: stayTypeMeta.gallery,
                      chips: stayTypeMeta.benefits,
                      rows: [
                        `Diária estimada: ${brl(chosenStay.price)}`,
                        `${stayNightsLabel}: ${brl(stayEstimated)}`,
                      ],
                    })
                  }
                >
                  Ver fotos
                </button>
              </div>
            </article>
            {stayOptions
              .filter((o) => o.name !== chosenStay.name)
              .slice(0, 2)
              .map((alt, idx) => (
                <article className="op" key={alt.id} style={{ "--i": idx + 1 }}>
                  <span className="hd">
                    <LegacyIcon name="r-bed" />
                    Alternativa · {stayTypeMeta.name}
                  </span>
                  <b>{alt.name}</b>
                  <small>
                    Opção de referência (ilustrativa)
                  </small>
                  <span className="pr">{brl(alt.price)} por diária</span>
                  <small>
                    {stayNightsLabel} = {brl(alt.price * stayNights * stayUnitCount)}
                  </small>
                </article>
              ))}
          </div>
        </div>
      </section>

      <section className="lsec w" id="rdias">
        <div className="wrap">
          <StepHeader
            icon="calendar"
            badge="Cronograma"
            lead="Distribuição montada com locais reais aprovados."
          >
            Seu roteiro, <em className="hl">dia por dia</em>
          </StepHeader>

          <div className="dtabs rv in" role="tablist">
            {itinerary.map((day, index) => (
              <button
                type="button"
                role="tab"
                key={day.day}
                aria-selected={index === activeDay}
                onClick={() => {
                  onDay(index);
                  setSimIndex(0);
                  setSelectedStopIdx(0);
                }}
              >
                {day.dateLabel}
              </button>
            ))}
          </div>

          <div className="day-result">
            {active.items.length === 0 && (
              <div className="lcard">
                <p style={{ margin: 0 }}>
                  Sem atrações alocadas para este dia. Você pode aproveitar para descanso livre.
                </p>
              </div>
            )}
            {active.items.map((item, index) => (
              <article
                className="day-item"
                key={`${item.id || item.locId || item.name}-${index}`}
              >
                <span className="clock">
                  {visitByStop.has(index)
                    ? `${minutesToClock(visitByStop.get(index).start)}–${minutesToClock(visitByStop.get(index).end)}`
                    : item.hours}
                </span>
                <span className="line" />
                <div className="it" style={{ flex: 1 }}>
                  <span className="bdg">
                    {item.group} {item.city ? `· ${item.city}, ${item.state}` : ""}
                  </span>
                  <b>{item.name}</b>
                  {item.description ? <small style={{ display: "block", marginBottom: 4 }}>{item.description}</small> : null}
                  <small>
                    {item.priceLabel}
                    {visitByStop.has(index) && item.hours ? ` · Funcionamento: ${item.hours}` : ""}
                  </small>

                  {editingId === item.id && !isPreviewMode ? (
                    <form
                      className="itinerary-item-edit"
                      onSubmit={(e) => handleSaveItem(e, item)}
                    >
                      {itemError && (
                        <p style={{ color: "var(--rc-danger)", fontWeight: 700 }}>{itemError}</p>
                      )}
                      <div className="itinerary-item-edit__row">
                        <label>
                          Data
                          <input
                            type="date"
                            required
                            min={activeTrip?.startDate || form.startDate}
                            max={activeTrip?.endDate || form.endDate}
                            value={editDay}
                            onChange={(e) => setEditDay(e.target.value)}
                          />
                        </label>
                        <label style={{ flex: 1 }}>
                          Período / observação
                          <input
                            type="text"
                            maxLength={500}
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Ex.: Manhã — visita guiada"
                          />
                        </label>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button type="submit" className="btn xs" disabled={itemBusy}>
                          {itemBusy ? "Salvando..." : "Salvar"}
                        </button>
                        <button
                          type="button"
                          className="btn ghost xs"
                          onClick={() => setEditingId(null)}
                          disabled={itemBusy}
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                      {item.locId && (
                        <button
                          type="button"
                          className="btn ghost xs"
                          onClick={() => navigate(`/local/${item.locId}`)}
                        >
                          Ver detalhes do local
                        </button>
                      )}
                      {!isPreviewMode && item.id && (
                        <>
                          <button
                            type="button"
                            className="btn ghost xs"
                            onClick={() => startEditItem(item)}
                          >
                            Editar parada
                          </button>
                          <button
                            type="button"
                            className="btn ghost xs"
                            disabled={itemBusy}
                            onClick={() => handleRemoveItem(item)}
                          >
                            Remover
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="rib" aria-hidden="true">
          <div className="trk">
            {[...ribbonItems, ...ribbonItems, ...ribbonItems].map((word, idx) => (
              <span key={`${word}-${idx}`}>{word}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="lsec" id="rmapa">
        <div className="wrap">
          <StepHeader
            icon="map"
            badge="Mapa"
            lead="Toque em um ponto do mapa para ver detalhes. Trajeto ilustrativo das paradas do dia."
          >
            Seu trajeto <em className="hl">no mapa</em>
          </StepHeader>

          <div className="mtool">
            <div className="dtabs" role="tablist">
              {itinerary.map((day, idx) => (
                <button
                  key={day.day}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeDay}
                  onClick={() => {
                    onDay(idx);
                    setSimIndex(0);
                    setSelectedStopIdx(0);
                    setSimPlaying(false);
                  }}
                >
                  Dia {day.day}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn sm"
              disabled={mapStops.length <= 1}
              onClick={() => {
                if (!simPlaying) {
                  setSimIndex(0);
                  setSelectedStopIdx(0);
                }
                setSimPlaying((prev) => !prev);
              }}
            >
              <LegacyIcon name="play" />
              {simPlaying ? "Pausar simulação" : "Simular meu dia"}
            </button>
          </div>

          <div className="rmap2">
            <div className="mapw2">
              <svg viewBox="0 0 640 400" role="img" aria-label="Mapa ilustrativo do dia">
                <rect
                  width="640"
                  height="400"
                  fill={themeKey === "historia" ? "#F3E4C8" : "#F4F1E6"}
                />
                {themeKey === "praias" ? (
                  <>
                    <path d="M420 400C470 320 560 300 640 260V400Z" fill="#8FDCEB" />
                    <path
                      d="M450 400C500 340 570 325 640 295"
                      stroke="#fff"
                      strokeWidth="3"
                      fill="none"
                      opacity=".7"
                    />
                  </>
                ) : (
                  <path
                    d="M0 330C120 300 200 360 330 335S560 300 640 340V400H0Z"
                    fill="#A9DDF0"
                  />
                )}
                {[
                  [60, 40, 90, 60],
                  [250, 300, 110, 50],
                  [470, 60, 80, 70],
                ].map(([x, y, w, h], idx) => (
                  <rect key={idx} x={x} y={y} width={w} height={h} rx="26" fill="#BFE6C4" />
                ))}
                {[
                  [95, 95, 52, 34],
                  [175, 130, 48, 28],
                  [275, 90, 56, 36],
                  [350, 215, 58, 32],
                  [460, 160, 50, 34],
                  [130, 235, 54, 30],
                ].map(([x, y, w, h], idx) => (
                  <rect key={idx} x={x} y={y} width={w} height={h} rx="5" fill="#fff" opacity=".9" />
                ))}
                <g stroke="#fff" strokeWidth="14" strokeLinecap="round" fill="none">
                  <path d="M-10 190H650" />
                  <path d="M200-10V410" />
                  <path d="M430-10V410" />
                  <path d="M-10 70L210 200" />
                </g>
                <g stroke="#E3DCC4" strokeWidth="2" fill="none">
                  <path d="M-10 190H650" />
                  <path d="M200-10V410" />
                  <path d="M430-10V410" />
                </g>
                {[
                  [40, 22, "CENTRO"],
                  [300, 120, "BOULEVARD"],
                  [520, 230, "ORLA / PARQUE"],
                ].map(([x, y, text]) => (
                  <text
                    key={text}
                    x={x}
                    y={y}
                    style={{
                      font: "900 12px var(--body)",
                      fill: "#9A9378",
                      letterSpacing: "1.5px",
                    }}
                  >
                    {text}
                  </text>
                ))}
                <g transform="translate(600 40)">
                  <circle r="17" fill="#fff" stroke="#0F172A" strokeWidth="2" />
                  <path d="M0-11L5 3H-5Z" fill="#E8222B" />
                  <text y="14" style={{ font: "900 9px var(--body)", textAnchor: "middle" }}>
                    N
                  </text>
                </g>
                <g transform="translate(24 380)">
                  <path d="M0 0H70" stroke="#0F172A" strokeWidth="3" />
                  <text x="0" y="-6" style={{ font: "800 10px var(--body)" }}>
                    500 m
                  </text>
                </g>

                {routePathD ? (
                  <>
                    <path
                      d={routePathD}
                      fill="none"
                      stroke={theme.accent || "#0B5BFF"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity=".9"
                    />
                    <path
                      d={routePathD}
                      className="route"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                  </>
                ) : null}

                {mapStops.map((stop, idx) => {
                  const isActiveStop = idx === selectedStopIdx || idx === safeSimIndex;
                  const midStop = idx > 0 ? mapStops[idx - 1] : null;
                  const midX = midStop ? Math.round((midStop.x + stop.x) / 2) : 0;
                  const midY = midStop ? Math.round((midStop.y + stop.y) / 2) : 0;
                  return (
                    <g key={`${stop.name}-${idx}`}>
                      {midStop ? (
                        <g transform={`translate(${midX} ${midY})`}>
                          <rect
                            x="-24"
                            y="-10"
                            width="48"
                            height="20"
                            rx="10"
                            fill="#fff"
                            stroke="#0F172A"
                            strokeWidth="1.5"
                          />
                          <text
                            y="1"
                            style={{
                              font: "800 10px var(--body)",
                              textAnchor: "middle",
                              dominantBaseline: "central",
                              fill: "#0F172A",
                            }}
                          >
                            {6 + idx * 3} min
                          </text>
                        </g>
                      ) : null}
                      <g
                        className={`mk ${isActiveStop ? "on" : ""}`}
                        tabIndex={0}
                        role="button"
                        aria-label={stop.name}
                        transform={`translate(${stop.x} ${stop.y})`}
                        onClick={() => {
                          setSelectedStopIdx(idx);
                          onDetail?.({
                            title: stop.name,
                            subtitle: `${stop.kind} · ${stop.hours}`,
                            description: stop.description,
                            image: stop.image,
                            rows: [
                              stop.priceLabel ? `Valor: ${stop.priceLabel}` : null,
                              stop.hours ? `Horário: ${stop.hours}` : null,
                            ].filter(Boolean),
                          });
                        }}
                      >
                        <circle className="ring" r="26" />
                        <circle
                          className="c"
                          r="17"
                          fill={stop.color}
                          stroke="#fff"
                          strokeWidth="3"
                        />
                        {stop.isHome ? (
                          <use
                            href="#r-bed"
                            x="-9"
                            y="-9"
                            width="18"
                            height="18"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="2"
                          />
                        ) : (
                          <text>{idx}</text>
                        )}
                      </g>
                    </g>
                  );
                })}

                {simPlaying && currentTravelerStop ? (
                  <g transform={`translate(${currentTravelerStop.x} ${currentTravelerStop.y})`}>
                    <circle r="10" fill="#fff" stroke="#0F172A" strokeWidth="3" />
                    <circle r="4" fill="#E8222B" />
                  </g>
                ) : null}
              </svg>
              {(simPlaying || safeSimIndex > 0) && currentTravelerStop ? (
                <div className="mclock">
                  {currentTravelerStop.timeLabel} · {currentTravelerStop.name}
                </div>
              ) : null}
            </div>

            <ol className="mstops">
              {mapStops.map((stop, idx) => (
                <li
                  key={`${stop.name}-${idx}`}
                  className={`ms ${idx === selectedStopIdx ? "on" : ""}`}
                  style={{ "--c": stop.color }}
                  onClick={() => setSelectedStopIdx(idx)}
                >
                  <span className="mn">
                    {stop.isHome ? <LegacyIcon name="r-bed" /> : idx}
                  </span>
                  <div>
                    <b>{stop.name}</b>
                    <small>
                      {stop.kind} · {stop.hours}
                      {stop.priceLabel ? ` · ${stop.priceLabel}` : ""}
                    </small>
                  </div>
                  {stop.timeLabel ? <span className="mt">{stop.timeLabel}</span> : null}
                </li>
              ))}
            </ol>
          </div>
          <p className="demo-note">
            Toque em um ponto do mapa para abrir detalhes. Mapa ilustrativo com posições estimadas.
          </p>
        </div>
      </section>

      <section className="lsec w" id="rhor">
        <div className="wrap">
          <StepHeader
            icon="clock"
            badge="Horários"
            lead="Deslize o controle de horário para simular cada momento do dia."
          >
            Quando <em className="hl">ir a cada lugar</em>
          </StepHeader>

          <div className="hl2">
            <div className="clk">
              <div className="ckTop">
                <svg className="adial" viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="#fff" stroke="#0F172A" strokeWidth="4" />
                  {Array.from({ length: 12 }, (_, i) => (
                    <line
                      key={i}
                      x1="60"
                      y1="10"
                      x2="60"
                      y2={i % 3 ? "15" : "20"}
                      stroke="#0F172A"
                      strokeWidth={i % 3 ? "2" : "4"}
                      transform={`rotate(${i * 30} 60 60)`}
                    />
                  ))}
                  <line
                    x1="60"
                    y1="60"
                    x2="60"
                    y2="32"
                    stroke="#0F172A"
                    strokeWidth="6"
                    strokeLinecap="round"
                    transform={`rotate(${(clockMinutes / 2) % 360} 60 60)`}
                  />
                  <line
                    x1="60"
                    y1="60"
                    x2="60"
                    y2="19"
                    stroke={theme.accent || "#0B5BFF"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    transform={`rotate(${(clockMinutes % 60) * 6} 60 60)`}
                  />
                  <circle cx="60" cy="60" r="5" fill={theme.contrast || "#FF6B00"} />
                </svg>
                <div>
                  <small>{clockLive ? "Agora" : "Horário simulado"}</small>
                  <div className="t">
                    <i />
                    {formatClockHHMM(clockMinutes)}
                  </div>
                </div>
              </div>

              <div className="cnow">
                {currentActivity ? (
                  <>
                    <b>Em andamento</b>
                    {currentActivity.label} ({minutesToClock(currentActivity.start)}–{minutesToClock(currentActivity.end)})
                  </>
                ) : (
                  <>
                    <b>Livre</b>
                    {idleLabel}
                  </>
                )}
              </div>
              <div className="cnext">
                {nextActivity ? (
                  <>
                    <b>Próxima</b>
                    {nextActivity.label} às {minutesToClock(nextActivity.start)} (em {formatStartsIn(nextActivity.start - clockMinutes)})
                  </>
                ) : (
                  <>
                    <b>Próxima</b>
                    Sem mais atividades programadas hoje
                  </>
                )}
              </div>

              <input
                type="range"
                min={0}
                max={1439}
                step={5}
                value={clockMinutes}
                aria-label="Escolher horário do dia"
                onChange={(e) => {
                  setClockPlaying(false);
                  setClockLive(false);
                  setClockMinutes(Number(e.target.value));
                }}
              />

              <div className="b24">
                {daySchedule
                  .filter((ev) => ev.end > ev.start && ev.kind !== "travel")
                  .map((ev) => (
                    <s
                      key={`${ev.kind}-${ev.start}`}
                      title={`${minutesToClock(ev.start)} ${ev.label}`}
                      style={{
                        left: `${(ev.start / 14.4).toFixed(2)}%`,
                        width: `${(Math.min(ev.end - ev.start, 1440 - ev.start) / 14.4).toFixed(2)}%`,
                        "--c": ev.kind === "meal" ? theme.contrast || "#FF6B00" : theme.accent || "#0B5BFF",
                      }}
                    />
                  ))}
                <em style={{ left: `${(clockMinutes / 14.4).toFixed(2)}%` }} />
              </div>

              <div className="tks">
                <span>0h</span>
                <span>6h</span>
                <span>12h</span>
                <span>18h</span>
                <span>24h</span>
              </div>

              <div className="lact">
                <button
                  className="btn sm"
                  type="button"
                  onClick={() => {
                    setClockPlaying(false);
                    const now = new Date();
                    setClockMinutes(now.getHours() * 60 + now.getMinutes());
                    setClockLive(true);
                  }}
                >
                  Agora
                </button>
                <button
                  className="btn sm ghost"
                  type="button"
                  onClick={() => {
                    if (!clockPlaying && (clockLive || clockMinutes < dayStart || clockMinutes >= dayEnd)) {
                      setClockMinutes(dayStart);
                    }
                    setClockLive(false);
                    setClockPlaying((v) => !v);
                  }}
                >
                  {clockPlaying ? "Pausar relógio" : "Reproduzir o dia"}
                </button>
                <button className="btn sm ghost" type="button" onClick={() => jumpClock(previousEventStart())}>
                  Voltar
                </button>
                <button className="btn sm ghost" type="button" onClick={() => jumpClock(nextEventStart())}>
                  Avançar
                </button>
                <button className="btn sm ghost" type="button" onClick={() => jumpClock(dayStart)}>
                  Reiniciar
                </button>
              </div>
            </div>

            <table className="hrt">
              <tbody>
                {clockWindows.length > 0 ? (
                  clockWindows.map((w) => {
                    const adjMin =
                      clockMinutes < w.startMin && w.endMin > 1440
                        ? clockMinutes + 1440
                        : clockMinutes;
                    const isOpen = adjMin >= w.startMin && adjMin < w.endMin;
                    return (
                      <tr key={w.id}>
                        <td>{w.name}</td>
                        <td>{String(w.hours).replace(/[–-]/, " às ")}</td>
                        <td className={`stt ${isOpen ? "st-o" : "st-c"}`}>
                          {isOpen ? "Aberto" : "Fechado"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td>Adicione ou gere atrações para acompanhar os horários.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="lsec" id="rdesl">
        <div className="wrap">
          <StepHeader icon="r-bus" badge="Deslocamento">
            Como <em className="hl">se mover</em>
          </StepHeader>
          <div className="opts">
            {(form.transports.length ? form.transports : ["A pé", "Aplicativo"]).map(
              (transport, index) => (
                <article className="op" key={transport} style={{ "--i": index }}>
                  <span className="hd">
                    <LegacyIcon name="r-bus" />
                    {transport}
                  </span>
                  <b>{index ? "Trechos mais longos" : "Centro e atrações próximas"}</b>
                  <small>
                    {index ? "Deslocamento conforme região" : "Ideal para passeios próximos"}
                  </small>
                  <span className="pr">
                    {transport === "A pé" ? "Grátis" : "Conforme opção escolhida"}
                  </span>
                </article>
              )
            )}
          </div>
        </div>
      </section>

      <section className="lsec w" id="rguia">
        <div className="wrap">
          <StepHeader
            icon="shield"
            badge="Guia local"
            lead="Serviços essenciais e contatos úteis perto da hospedagem (referências ilustrativas)."
          >
            Mercados, saúde e <em className="hl">segurança</em>
          </StepHeader>

          <h3 className="gtt">
            <LegacyIcon name="home" />
            Mercados perto da hospedagem
          </h3>
          <div className="gf" role="group" aria-label="Filtrar pagamentos aceitos">
            {VOUCHERS.map((voucher) => {
              const pressed = selectedVouchers.includes(voucher);
              return (
                <button
                  type="button"
                  className="cp"
                  key={voucher}
                  aria-pressed={pressed}
                  onClick={() =>
                    setSelectedVouchers((curr) =>
                      curr.includes(voucher)
                        ? curr.filter((x) => x !== voucher)
                        : [...curr, voucher]
                    )
                  }
                >
                  {voucher}
                </button>
              );
            })}
          </div>

          <div className="gcs">
            {filteredMarkets.map((m) => (
              <button
                type="button"
                className="gc"
                key={m.name}
                onClick={() =>
                  onDetail?.({
                    title: m.name,
                    subtitle: "Mercado perto da hospedagem",
                    svgKind: "mk",
                    chips: m.accepts.map((v) => `${v} aceito`),
                    rows: [
                      `Distância: ${m.meters} m a pé`,
                      `Funcionamento: ${m.hours}`,
                    ],
                  })
                }
              >
                <span className="gth">
                  <GuideIllustration kind="mk" />
                </span>
                <span className="gb">
                  <span className="hd">
                    <LegacyIcon name="home" />
                    Mercado
                  </span>
                  <b>{m.name}</b>
                  <small>
                    {m.meters} m a pé · {m.hours}
                  </small>
                  <span className="bds">
                    {VOUCHERS.map((v) => (
                      <i key={v} className={m.accepts.includes(v) ? "on" : ""}>
                        {v}
                      </i>
                    ))}
                  </span>
                </span>
                <span className="gmore">Ver detalhes</span>
              </button>
            ))}
          </div>

          <h3 className="gtt">
            <LegacyIcon name="heart" />
            Saúde e segurança
          </h3>
          <div className="gcs">
            <button
              type="button"
              className="gc"
              onClick={() =>
                onDetail?.({
                  title: `UPA 24h ${destinationTitle}`,
                  subtitle: "Atendimento público gratuito (SUS)",
                  description: "Atendimento de urgência e emergência 24 horas.",
                  svgKind: "sa",
                  chips: ["24 horas", "SUS", "Emergência 192"],
                  rows: ["SAMU: ligue 192", "Bombeiros: ligue 193"],
                })
              }
            >
              <span className="gth">
                <GuideIllustration kind="sa" />
              </span>
              <span className="gb">
                <span className="hd">
                  <LegacyIcon name="heart" />
                  Saúde 24h
                </span>
                <b>UPA / Pronto Atendimento</b>
                <small>Rede pública · 24h</small>
              </span>
              <span className="gmore">Ver detalhes</span>
            </button>

            <button
              type="button"
              className="gc"
              onClick={() =>
                onDetail?.({
                  title: `Delegacia de Atendimento ao Turista`,
                  subtitle: `Região central de ${destinationTitle}`,
                  description: "Confirme o endereço oficial da unidade policial local antes de viajar.",
                  svgKind: "se",
                  chips: ["Polícia Militar 190", "Registro de ocorrência"],
                  rows: ["Emergência policial: 190"],
                })
              }
            >
              <span className="gth">
                <GuideIllustration kind="se" />
              </span>
              <span className="gb">
                <span className="hd">
                  <LegacyIcon name="shield" />
                  Segurança
                </span>
                <b>Delegacia mais próxima</b>
                <small>Região central de {destinationTitle}</small>
              </span>
              <span className="gmore">Ver detalhes</span>
            </button>
          </div>

          <div className="sos" style={{ marginTop: "1rem" }}>
            <div>
              <b>190</b>
              Polícia
            </div>
            <div>
              <b>192</b>
              SAMU
            </div>
            <div>
              <b>193</b>
              Bombeiros
            </div>
          </div>

          <div className="tipbox" style={{ marginTop: "1.6rem" }}>
            <LegacyIcon name="r-bulb" />
            <span>{THEME_TIPS[themeKey] || THEME_TIPS.neutro}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
