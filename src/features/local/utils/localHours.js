const DAYS_OF_WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const DAY_MATCHERS = [
  ["domingo", 0],
  ["segunda", 1],
  ["terça", 2],
  ["terca", 2],
  ["quarta", 3],
  ["quinta", 4],
  ["sexta", 5],
  ["sábado", 6],
  ["sabado", 6],
];

function pad2(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}

export function formatMinutesToHHMM(totalMinutes) {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(normalized / 60))}:${pad2(normalized % 60)}`;
}

export function formatCountdown(secondsLeft) {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
}

function inferOpenDaysMap(lowerText) {
  // Detect range like "terça a domingo" or "segunda a sexta"
  let startDay = null;
  let endDay = null;
  const rangeMatch = lowerText.match(
    /(domingo|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado)\s*(?:a|até|-|–)\s*(domingo|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado)/
  );
  if (rangeMatch) {
    startDay = DAY_MATCHERS.find(([name]) => name === rangeMatch[1])?.[1] ?? null;
    endDay = DAY_MATCHERS.find(([name]) => name === rangeMatch[2])?.[1] ?? null;
  }
  if (startDay === null || endDay === null) {
    return Array(7).fill(true);
  }
  return Array.from({ length: 7 }, (_, dayIdx) => {
    if (startDay <= endDay) return dayIdx >= startDay && dayIdx <= endDay;
    return dayIdx >= startDay || dayIdx <= endDay;
  });
}

export function parseBusinessHours(text = "", nowDate = new Date()) {
  const lower = String(text || "").toLowerCase();
  const todayIdx = nowDate.getDay();
  const currentSeconds = nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();

  if (lower.includes("24h") || lower.includes("24 horas")) {
    return {
      parsed: true,
      is24h: true,
      isOpen: true,
      statusLabel: "Aberto 24 horas",
      subLabel: "Funcionamento contínuo",
      countdownText: "24:00:00",
      progressPct: 100,
      openPct: 0,
      spanPct: 100,
      nowPct: (nowMin / 1440) * 100,
      scheduleRows: DAYS_OF_WEEK.map((day, idx) => ({
        day,
        isToday: idx === todayIdx,
        closed: false,
        hoursText: "Aberto 24h",
      })),
    };
  }

  const timeMatch = lower.match(
    /(\d{1,2})\s*(?::|h)\s*(\d{2})?\s*(?:às|as|-|–|a)\s*(\d{1,2})\s*(?::|h)\s*(\d{2})?/
  );
  if (!timeMatch) {
    return {
      parsed: false,
      is24h: false,
      isOpen: true,
      statusLabel: text ? "Horário cadastrado" : "Consulte o local",
      subLabel: text || "Horário não informado",
      countdownText: "—",
      progressPct: 0,
      openPct: 33,
      spanPct: 34,
      nowPct: (nowMin / 1440) * 100,
      scheduleRows: DAYS_OF_WEEK.map((day, idx) => ({
        day,
        isToday: idx === todayIdx,
        closed: false,
        hoursText: text || "Consulte o local",
      })),
    };
  }

  const openMin = Number(timeMatch[1]) * 60 + Number(timeMatch[2] || 0);
  const closeMin = Number(timeMatch[3]) * 60 + Number(timeMatch[4] || 0);
  const openDays = inferOpenDaysMap(lower);
  const openStr = formatMinutesToHHMM(openMin);
  const closeStr = formatMinutesToHHMM(closeMin);
  const isTodayScheduled = openDays[todayIdx];

  const withinWindow = closeMin >= openMin
    ? nowMin >= openMin && nowMin < closeMin
    : nowMin >= openMin || nowMin < closeMin;
  const isOpen = isTodayScheduled && withinWindow;

  const openSec = openMin * 60;
  const closeSec = closeMin * 60;
  let countdownSeconds;
  let progressPct = 0;

  if (isOpen && closeSec > openSec) {
    countdownSeconds = closeSec - currentSeconds;
    progressPct = Math.min(100, Math.max(0, ((currentSeconds - openSec) / (closeSec - openSec)) * 100));
  } else if (!isOpen && isTodayScheduled && currentSeconds < openSec) {
    countdownSeconds = openSec - currentSeconds;
  } else {
    countdownSeconds = 86400 - currentSeconds + openSec;
  }

  const openPct = (openMin / 1440) * 100;
  const spanPct = closeMin >= openMin ? ((closeMin - openMin) / 1440) * 100 : ((1440 - openMin + closeMin) / 1440) * 100;

  return {
    parsed: true,
    is24h: false,
    isOpen,
    statusLabel: isOpen ? `Aberto agora · fecha às ${closeStr}` : `Fechado agora · abre às ${openStr}`,
    subLabel: isOpen ? "Fecha em" : "Abre em",
    countdownText: formatCountdown(countdownSeconds),
    progressPct,
    openPct,
    spanPct,
    nowPct: (nowMin / 1440) * 100,
    scheduleRows: DAYS_OF_WEEK.map((day, idx) => ({
      day,
      isToday: idx === todayIdx,
      closed: !openDays[idx],
      hoursText: openDays[idx] ? `${openStr} – ${closeStr}` : "Fechado",
    })),
  };
}
