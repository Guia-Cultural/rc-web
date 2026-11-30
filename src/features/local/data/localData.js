export const themes = {
  natureza: {
    label: "Natureza",
    icon: "mountain",
    adjective: "naturais",
    color: "#7BD389",
    dark: "#1F6B3A",
    soft: "#E3F6E7",
    background: "#F3FBF4",
    accent: "#1F9D55",
    contrast: "#E8467C",
    text: "#1F2A24",
    bp: "50% 55%",
    div: "hills",
    fx: { k: "leaf", m: "fall", n: 14, col: "#C8F5CF", g: false },
    hero: "hero-natureza",
    card: "card-natureza",
    gallery: ["hero-natureza", "g-ponte", "card-natureza", "hero-montanhas"],
    ribbons: ["Respire", "Verde", "Cachoeiras", "Silêncio", "Fauna e flora"],
    intensity: 4,
    crowd: 2,
    duration: "1 a 3 dias",
    ideal: "Quem gosta de caminhar e natureza",
    bring: ["Tênis confortável", "Garrafa de água", "Protetor solar", "Repelente"],
    tip: "Prefira chegar nas primeiras horas da manhã para aproveitar o clima mais ameno e as trilhas tranquilas.",
  },
  historico: {
    label: "Histórico",
    icon: "landmark",
    adjective: "históricas",
    color: "#D9A05B",
    dark: "#7A4A12",
    soft: "#F6E6D2",
    background: "#FBF4EA",
    accent: "#A8561F",
    contrast: "#1E6F78",
    text: "#2A241E",
    bp: "50% 62%",
    div: "arches",
    fx: { k: "dot", m: "drift", n: 18, col: "#FFE2A0", g: false },
    hero: "hero-historico",
    card: "card-historico",
    gallery: ["hero-historico", "g-selaron", "hero-romanticos", "g-copa-calcadao"],
    ribbons: ["Memória", "Tradição", "Patrimônio", "Séculos de história", "Casarões"],
    intensity: 2,
    crowd: 4,
    duration: "2 a 4 horas",
    ideal: "Quem aprecia arte, história e arquitetura",
    bring: ["Calçado confortável", "Água", "Documento com foto", "Fone de ouvido"],
    tip: "Verifique a programação de exposições temporárias e vá no fim da tarde para aproveitar a luz nas fachadas.",
  },
  praias: {
    label: "Praias",
    icon: "waves",
    adjective: "tropicais",
    color: "#2BD4E6",
    dark: "#06707F",
    soft: "#DDF8FB",
    background: "#F0FCFD",
    accent: "#0A9FB5",
    contrast: "#FF5A5F",
    text: "#1B2B30",
    bp: "50% 58%",
    div: "wave",
    fx: { k: "bubble", m: "rise", n: 16, col: "#FFFFFF", g: false },
    hero: "hero-praias",
    card: "card-praias",
    gallery: ["hero-praias", "g-praia-tropical", "g-copa-aerea", "g-parapente"],
    ribbons: ["Sol", "Mar", "Areia", "Pé na água", "Pôr do sol"],
    intensity: 1,
    crowd: 3,
    duration: "2 a 5 horas",
    ideal: "Famílias, casais e quem busca descanso",
    bring: ["Protetor solar", "Canga ou toalha", "Óculos escuros", "Água"],
    tip: "Chegue antes das 9h para encontrar a faixa de areia mais tranquila e melhor visibilidade da água.",
  },
  cidades: {
    label: "Cidades",
    icon: "building",
    adjective: "urbanas",
    color: "#8C9BFF",
    dark: "#2E3FA8",
    soft: "#E6E9FF",
    background: "#F4F5FF",
    accent: "#4457E0",
    contrast: "#FFB400",
    text: "#22273A",
    bp: "50% 45%",
    div: "skyline",
    fx: { k: "star", m: "tw", n: 22, col: "#FFFFFF", g: false },
    hero: "hero-cidades",
    card: "card-cidades",
    gallery: ["hero-cidades", "g-selaron", "g-skyline", "g-copa-calcadao"],
    ribbons: ["Metrópole", "Movimento", "Arte urbana", "Cultura", "Gastronomia"],
    intensity: 2,
    crowd: 5,
    duration: "3 a 5 horas",
    ideal: "Quem curte centros culturais, museus e cafés",
    bring: ["Calçado para caminhada", "Carregador portátil", "Cartão de transporte", "Guarda-chuva"],
    tip: "Combine este ponto com cafés ou centros culturais na mesma região para reduzir deslocamentos.",
  },
  aventura: {
    label: "Aventura",
    icon: "compass",
    adjective: "radicais",
    color: "#FF7A45",
    dark: "#A93310",
    soft: "#FFE5DA",
    background: "#FFF4EE",
    accent: "#E8501A",
    contrast: "#00A8C8",
    text: "#30231F",
    bp: "50% 55%",
    div: "dunes",
    fx: { k: "dot", m: "rise", n: 18, col: "#FFB48A", g: true },
    hero: "hero-aventura",
    card: "card-aventura",
    gallery: ["hero-aventura", "g-cachoeira", "g-parapente", "g-paraquedismo"],
    ribbons: ["Adrenalina", "Velocidade", "Ousadia", "Salto", "Sem limites"],
    intensity: 5,
    crowd: 3,
    duration: "2 a 4 horas",
    ideal: "Quem busca vistas panorâmicas e aventura",
    bring: ["Calçado fechado", "Roupa leve", "Protetor solar", "Documento"],
    tip: "Confira a previsão do tempo na véspera e siga sempre as orientações dos instrutores locais.",
  },
  montanhas: {
    label: "Montanhas",
    icon: "mountain",
    adjective: "de altitude",
    color: "#6F8FBF",
    dark: "#26426B",
    soft: "#DCE6F3",
    background: "#EEF3F9",
    accent: "#35588C",
    contrast: "#E8892F",
    text: "#1E2733",
    bp: "50% 38%",
    div: "peaks",
    fx: { k: "dot", m: "fall", n: 26, col: "#FFFFFF", g: false },
    hero: "hero-montanhas",
    card: "card-montanhas",
    gallery: ["hero-montanhas", "card-montanhas", "g-parapente", "g-ponte"],
    ribbons: ["Trilhas", "Superação", "Cume", "Mochila nas costas", "Passo a passo"],
    intensity: 4,
    crowd: 2,
    duration: "3 a 6 horas",
    ideal: "Amantes de mirantes e clima serrano",
    bring: ["Casaco corta-vento", "Bota ou tênis firme", "Água", "Lanche leve"],
    tip: "Suba com luz natural e leve agasalho mesmo em dias quentes, pois a temperatura cai no fim da tarde.",
  },
  amazonia: {
    label: "Amazônia",
    icon: "sparkles",
    adjective: "amazônicas",
    color: "#3FD18A",
    dark: "#136B44",
    soft: "#D8F5E4",
    background: "#EEFBF4",
    accent: "#12A15A",
    contrast: "#E0368A",
    text: "#1C2B25",
    bp: "50% 50%",
    div: "hills2",
    fx: { k: "dot", m: "drift", n: 20, col: "#FFF59D", g: true },
    hero: "hero-amazonia",
    card: "card-amazonia",
    gallery: ["hero-amazonia", "g-trilha", "card-natureza", "g-ponte"],
    ribbons: ["Floresta", "Rios", "Comunidades", "Fauna", "Amanhecer"],
    intensity: 3,
    crowd: 2,
    duration: "1 dia",
    ideal: "Quem deseja vivência ambiental e comunitária",
    bring: ["Camisa de manga longa", "Repelente", "Chapéu", "Binóculos"],
    tip: "Ao amanhecer os sons da mata e a movimentação de aves tornam o passeio ainda mais marcante.",
  },
  romanticos: {
    label: "Românticos",
    icon: "heart",
    adjective: "românticas",
    color: "#EBB0A4",
    dark: "#8F4337",
    soft: "#FBE9E4",
    background: "#FFF8F5",
    accent: "#C4604F",
    contrast: "#2F7076",
    text: "#30262A",
    bp: "50% 45%",
    div: "scallop",
    fx: { k: "heart", m: "rise", n: 14, col: "#FFC2D1", g: false },
    hero: "hero-romanticos",
    card: "card-romanticos",
    gallery: ["hero-romanticos", "g-selaron", "g-praia-tropical", "hero-historico"],
    ribbons: ["A dois", "Jantar à luz de velas", "Pôr do sol", "Cumplicidade", "Memórias"],
    intensity: 2,
    crowd: 3,
    duration: "1 a 2 dias",
    ideal: "Casais e passeios em ritmo tranquilo",
    bring: ["Calçado confortável", "Casaco leve", "Câmera fotográfica", "Reserva prévia"],
    tip: "Caminhe sem pressa no fim da tarde e aproveite a iluminação noturna da região.",
  },
};

export function buildDividerMaskUrl(dividerKey = "wave") {
  let d = "";
  if (dividerKey === "wave") {
    d = "M0 45C100 15 200 15 300 45S500 75 600 45S800 15 900 45S1100 75 1200 45V80H0Z";
  } else if (dividerKey === "hills") {
    d = "M0 55Q150 5 300 45T600 35T900 40T1200 25V80H0Z";
  } else if (dividerKey === "hills2") {
    d = "M0 40Q120 0 240 38T480 30T720 45T960 25T1200 42V80H0Z";
  } else if (dividerKey === "peaks") {
    d = "M0 80L120 20L200 60L320 5L440 70L560 25L700 65L820 15L950 70L1060 30L1200 80Z";
  } else if (dividerKey === "dunes") {
    d = "M0 80C150 10 280 10 400 55S650 85 760 40S1000 5 1200 50V80Z";
  } else if (dividerKey === "arches") {
    for (let i = 0; i < 12; i += 1) {
      d += `M${i * 100 + 6} 80V46A44 44 0 0 1 ${i * 100 + 94} 46V80Z`;
    }
    d += "M0 76H1200V80H0Z";
  } else if (dividerKey === "skyline") {
    [30, 56, 40, 72, 36, 62, 46, 76, 52, 38, 66, 44].forEach((h, i) => {
      d += `M${i * 100 + 6} 80V${80 - h}H${i * 100 + 88}V80Z`;
    });
    d += "M0 76H1200V80H0Z";
  } else {
    d = "M0 80V50";
    for (let i = 0; i < 20; i += 1) {
      d += "a30 30 0 0 1 60 0";
    }
    d += "V80Z";
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 80' preserveAspectRatio='none'><path d='${d}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const residentTips = [
  { id: "f1", author: "Seu Antônio", role: "Guia local há 25 anos", text: "Prefira ir na primeira hora: a experiência fica mais tranquila e autêntica." },
];

export const visitorRoutes = [
  { id: "v1", author: "Marina T.", title: "Fim de semana cultural completo", duration: "2 dias", budget: "Moderado", stops: ["Sábado 9h: visita principal com tempo livre", "Almoço em endereço tradicional próximo", "15h: mirante ou praça histórica para o pôr do sol", "Domingo 9h: passeio leve pelos arredores"], likes: 18 },
  { id: "v2", author: "Renato C.", title: "Roteiro enxuto de um dia", duration: "1 dia", budget: "Econômico", stops: ["8h30: chegada cedo para evitar filas", "11h: exploração guiada das galerias", "13h: pausa para gastronomia local", "16h: caminhada de encerramento"], likes: 11 },
];
