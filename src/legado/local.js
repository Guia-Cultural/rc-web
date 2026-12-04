/* ============================================================
   Comportamento legado da tela Local — lógica original do protótipo, isolada neste módulo
   (será substituída por hooks/API conforme a evolução do projeto)
   ============================================================ */
export default function iniciarLocal() {

(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const ico=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
RC.config.inline=true; // login, menu do usuário e ações abrem DENTRO desta tela
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IMG=n=>(window.__IMG&&window.__IMG[n])||('assets/'+n);

/* ===== temas (1 por estilo de local) ===== */
const THEMES={
 natureza:{label:'Natureza',icon:'mountain',adj:'naturais',c:'#7BD389',td:'#1F6B3A',ts:'#E3F6E7',tb:'#F3FBF4',tx:'#1F9D55',tc:'#E8467C',tm:'#1F2A24',bp:'50% 55%',div:'hills',fx:{k:'leaf',m:'fall',n:14,col:'#C8F5CF'},gal:['hero-natureza','g-ponte','card-natureza','hero-montanhas']},
 historico:{label:'Histórico',icon:'landmark',adj:'históricas',c:'#D9A05B',td:'#7A4A12',ts:'#F6E6D2',tb:'#FBF4EA',tx:'#A8561F',tc:'#1E6F78',tm:'#2A241E',bp:'50% 62%',div:'arches',fx:{k:'dot',m:'drift',n:18,col:'#FFE2A0'},gal:['hero-historico','g-selaron','hero-romanticos','g-copa-calcadao']},
 praias:{label:'Praias',icon:'waves',adj:'tropicais',c:'#2BD4E6',td:'#06707F',ts:'#DDF8FB',tb:'#F0FCFD',tx:'#0A9FB5',tc:'#FF5A5F',tm:'#1B2B30',bp:'50% 58%',div:'wave',fx:{k:'bubble',m:'rise',n:16,col:'#fff'},gal:['hero-praias','g-praia-tropical','g-copa-aerea','g-parapente']},
 cidades:{label:'Cidades',icon:'building',adj:'urbanas',c:'#8C9BFF',td:'#2E3FA8',ts:'#E6E9FF',tb:'#F4F5FF',tx:'#4457E0',tc:'#FFB400',tm:'#22273A',bp:'50% 45%',div:'skyline',fx:{k:'star',m:'tw',n:22,col:'#fff'},gal:['hero-cidades','g-selaron','g-skyline','g-copa-calcadao']},
 aventura:{label:'Aventura',icon:'compass',adj:'radicais',c:'#FF7A45',td:'#A93310',ts:'#FFE5DA',tb:'#FFF4EE',tx:'#E8501A',tc:'#00A8C8',tm:'#30231F',bp:'50% 55%',div:'dunes',fx:{k:'dot',m:'rise',n:18,col:'#FFB48A',g:1},gal:['hero-aventura','g-cachoeira','g-parapente','g-paraquedismo']},
 montanhas:{label:'Montanhas',icon:'mountain',adj:'de altitude',c:'#6F8FBF',td:'#26426B',ts:'#DCE6F3',tb:'#EEF3F9',tx:'#35588C',tc:'#E8892F',tm:'#1E2733',bp:'50% 38%',div:'peaks',fx:{k:'dot',m:'fall',n:26,col:'#fff'},gal:['hero-montanhas','card-montanhas','g-parapente','g-ponte']},
 amazonia:{label:'Amazônia',icon:'sparkles',adj:'amazônicas',c:'#3FD18A',td:'#136B44',ts:'#D8F5E4',tb:'#EEFBF4',tx:'#12A15A',tc:'#E0368A',tm:'#1C2B25',bp:'50% 50%',div:'hills2',fx:{k:'dot',m:'drift',n:20,col:'#FFF59D',g:1},gal:['hero-amazonia','g-trilha','card-natureza','g-ponte']},
 romanticos:{label:'Românticos',icon:'heart',adj:'românticas',c:'#EBB0A4',td:'#8F4337',ts:'#FBE9E4',tb:'#FFF8F5',tx:'#C4604F',tc:'#2F7076',tm:'#30262A',bp:'50% 45%',div:'scallop',fx:{k:'heart',m:'rise',n:14,col:'#FFC2D1'},gal:['hero-romanticos','g-selaron','g-praia-tropical','hero-historico']}};
const ORDER=Object.keys(THEMES);
const H=(a,b)=>Array(7).fill([a,b]),H24=Array(7).fill('24h');
const SEG=(a,b)=>[[a,b],null,[a,b],[a,b],[a,b],[a,b],[a,b]]; // dom..sáb; fecha na segunda (índice 1)
/* ===== locais (dados de EXEMPLO — troque pelos reais/API) ===== */
const PLACES={
 'chapada-diamantina':{tema:'natureza',n:'Chapada Diamantina',loc:'Lençóis, BA',cat:'Natureza',pago:true,priceTxt:'Passeios guiados e taxas variam por trilha.',tag:'Serras, cachoeiras e rios de águas escuras.',desc:'Região de serras, cachoeiras e rios de águas cor de chá, ideal para trilhas de um ou vários dias. A maior parte dos passeios é feita com guias locais, que conhecem os caminhos e a história de cada vale.',dest:['Cachoeiras e poços','Trilhas para todos os níveis','Guias da comunidade'],melhor:'Maio a setembro',dur:'1 a 3 dias',ideal:'Quem gosta de caminhar e natureza',acess:'Varia por trilha; consulte o guia',end:'Centro de Lençóis (ponto de partida)',h:H('07:00','17:00'),rev:[['Paula R.',5,'Trilhas lindas e guias muito atenciosos. Vale cada passo.',3000],['Diego F.',4,'Leve bastante água e chegue cedo. Vista incrível.',9000]],fb:[['Seu Antônio','Guia local há 25 anos','Prefira ir na primeira hora: a água fica transparente e a trilha, vazia.']]},
 'pelourinho':{tema:'historico',n:'Pelourinho',loc:'Salvador, BA',cat:'Histórico',pago:false,priceTxt:'Circulação livre pelas ruas; museus e igrejas podem cobrar entrada.',tag:'Casarões coloridos, igrejas barrocas e música nas ruas.',desc:'Conjunto de ruas de pedra, casarões coloridos e igrejas barrocas no coração histórico da cidade. Há música, artesanato e gastronomia por todo lado, com movimento até a noite.',dest:['Casarões coloridos','Igrejas barrocas','Música nas ruas'],melhor:'Fim de tarde',dur:'3 a 4 horas',ideal:'Quem gosta de história e cultura',acess:'Ladeiras e pedras irregulares',end:'Largo do Pelourinho, Centro Histórico',h:SEG('09:00','18:00'),rev:[['Marcos O.',5,'Cada esquina tem uma história. Fui no fim da tarde e foi perfeito.',4000],['Ana L.',4,'Lindo, mas use calçado confortável por causa das pedras.',12000]],fb:[['Dona Célia','Moradora há 40 anos','Procure as ruas laterais: é lá que mora a comida mais honesta.']]},
 'campeche':{tema:'praias',n:'Praia do Campeche',loc:'Florianópolis, SC',cat:'Praias',pago:false,priceTxt:'Acesso livre. Estruturas de apoio (quiosques, guarda-sol) são cobradas à parte.',tag:'Mar turquesa e areia clara para desacelerar.',desc:'Faixa de areia extensa e mar de tons azul-turquesa, ótima para caminhar ao amanhecer e mergulhar nos dias calmos. Chegando cedo, a praia fica bem mais tranquila.',dest:['Mar de cor turquesa','Boa para caminhadas','Pôr do sol aberto'],melhor:'Manhãs de semana',dur:'2 a 4 horas',ideal:'Casais, famílias e quem busca descanso',acess:'Acesso por areia; estrutura varia',end:'Orla do Campeche',h:H24,rev:[['Fernanda C.',5,'Chegamos às 8h e tivemos o mar quase só para nós.',2500],['Rafael S.',4,'Leve lanche e guarda-sol, a estrutura é simples.',8000]],fb:[['Seu Zeca','Pescador local','Quando o mar está calmo de manhã, a água fica cristalina até a primeira arrebentação.']]},
 'paulista':{tema:'cidades',n:'Avenida Paulista',loc:'São Paulo, SP',cat:'Cidades',pago:false,priceTxt:'Caminhar é gratuito; museus e centros culturais têm preços próprios.',tag:'Museus, livrarias, cafés e muita gente.',desc:'Avenida cultural com museus, centros culturais, livrarias e cafés. Aos domingos costuma ficar aberta para pedestres, com música e feirinhas. Combine um museu com uma boa caminhada.',dest:['Museus e exposições','Livrarias e cafés','Domingo para pedestres'],melhor:'Domingos e fins de tarde',dur:'3 a 5 horas',ideal:'Quem curte cidade e programação cultural',acess:'Calçadas amplas; metrô próximo',end:'Av. Paulista, Bela Vista',h:H('00:00','23:59'),rev:[['Camila R.',5,'Dá para passar o dia inteiro só entre museus e cafés.',1500],['Bruno T.',4,'Domingo é o melhor dia, mas chegue cedo.',7000]],fb:[['Rosana','Moradora do bairro','Fuja do horário de pico e prefira as ruas paralelas para descansar.']]},
 'tirolesa-brotas':{tema:'aventura',n:'Tirolesa na floresta',loc:'Brotas, SP',cat:'Aventura',pago:true,priceTxt:'Valor por pessoa; pacotes combinam vários esportes.',tag:'Voe entre as árvores com segurança.',desc:'Voo entre árvores com equipamentos de segurança e monitores treinados. Há percursos para iniciantes e para quem quer mais emoção. Vá com roupas leves e calçado fechado.',dest:['Voo entre as árvores','Monitores treinados','Percursos para iniciantes'],melhor:'Manhãs secas',dur:'2 a 3 horas',ideal:'Quem busca emoção e adrenalina',acess:'Exige condição física básica',end:'Estrada de acesso ao parque',h:SEG('08:00','17:00'),rev:[['Marcos O.',5,'Adrenalina pura e equipe super cuidadosa.',3500],['Juliana P.',5,'Tive medo, mas os monitores deixaram tudo tranquilo.',10000]],fb:[['Paulo','Monitor há 6 anos','Respire fundo antes de sair da plataforma. Depois do primeiro voo ninguém quer parar.']]},
 'pao-de-acucar':{tema:'montanhas',n:'Pão de Açúcar',loc:'Rio de Janeiro, RJ',cat:'Cidades',pago:true,priceTxt:'Ingresso para o bondinho; consulte valores oficiais.',tag:'Vista da baía e da cidade do alto.',desc:'Mirante com vista para a baía e a cidade, acessível por bondinho em dois trechos. Vá perto do pôr do sol para ver a cidade mudar de cor e acender as luzes.',dest:['Vista panorâmica','Bondinho em dois trechos','Pôr do sol'],melhor:'Fim de tarde',dur:'2 a 3 horas',ideal:'Quem ama vistas e fotos',acess:'Bondinho acessível; trilhas não',end:'Av. Pasteur, Urca',h:H('08:00','21:00'),rev:[['Lucas A.',5,'A vista no fim da tarde não tem preço.',2000],['Mariana S.',4,'Chegue cedo para evitar fila no bondinho.',9500]],fb:[['Lúcia','Moradora da Urca','Depois do passeio, caminhe pela Praia Vermelha: é a parte mais tranquila do bairro.']]},
 'amazonia-reserva':{tema:'amazonia',n:'Reserva na Amazônia',loc:'Manaus, AM',cat:'Natureza',pago:true,priceTxt:'Visita com guia e transporte; reserve com antecedência.',tag:'Rios, mata e araras no céu.',desc:'Passeios de barco, trilhas na mata e observação de aves como as araras. A visita é feita com guias locais, que mostram os sons e os cheiros da floresta e explicam como a comunidade cuida dela.',dest:['Passeios de barco','Observação de aves','Guias da comunidade'],melhor:'Estação seca',dur:'1 dia ou mais',ideal:'Quem quer viver a floresta de perto',acess:'Embarque em barco; consulte a operadora',end:'Ponto de embarque, Manaus',h:SEG('08:00','16:00'),rev:[['Paula R.',5,'Ver as araras ao amanhecer foi inesquecível.',5000],['Thiago M.',5,'Guia incrível, aprendi muito sobre a floresta.',14000]],fb:[['Dona Raimunda','Ribeirinha','Leve repelente e um chapéu. E fique em silêncio ao amanhecer: é quando a floresta fala.']]},
 'ouro-preto':{tema:'romanticos',n:'Centro Histórico de Ouro Preto',loc:'Ouro Preto, MG',cat:'Histórico',pago:false,priceTxt:'Ruas livres; igrejas e museus podem cobrar entrada.',tag:'Ladeiras, igrejas e becos para se perder a dois.',desc:'Cidade de ladeiras, igrejas e casarões coloridos, perfeita para caminhar sem pressa e se perder por becos. À noite, a iluminação deixa tudo ainda mais charmoso.',dest:['Ladeiras e becos','Igrejas históricas','Passeio à noite'],melhor:'Manhã e noite',dur:'1 a 2 dias',ideal:'Casais e quem gosta de caminhar',acess:'Ladeiras íngremes e pedras',end:'Praça Tiradentes',h:SEG('09:00','17:00'),rev:[['Camila R.',5,'Cada ladeira é um cenário. Fomos em casal e foi perfeito.',3800],['Rafael S.',4,'Cansa um pouco, mas vale muito.',11000]],fb:[['Seu Geraldo','Morador há 50 anos','Suba cedo, quando o sol bate nas igrejas e os becos ainda estão em silêncio.']]}};
const BY={};Object.entries(PLACES).forEach(([k,v])=>{if(!BY[v.tema])BY[v.tema]=k});
const DAYS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

/* ===== estado (contas, favoritos e status vêm do RC compartilhado) ===== */
const KEY='rc_local_v1';let S={rev:{},fb:{},rep:[],edit:{},rot:{}};
S={...S,...RC.store.get(KEY,{})};
const save=()=>{const cur=RC.store.get(KEY,{});cur.rev=S.rev;cur.fb=S.fb;cur.rep=S.rep;cur.edit=S.edit;cur.rot=S.rot;RC.store.set(KEY,cur)};
const LVL=RC.LVL,can=min=>RC.can(min),me=()=>RC.user();
const qp=new URLSearchParams(location.search);
const EXTRA={
 'chapada-diamantina':{intens:4,lot:2,levar:['Tênis de trilha','Garrafa de água','Protetor solar','Roupa de banho'],publico:['Trilheiros','Fotógrafos','Casais','Grupos de amigos'],dica:'Comece pelas cachoeiras mais perto da cidade e deixe as trilhas longas para os dias de sol firme.',
  rot:[['Marina T.','Fim de semana nas cachoeiras','2 dias','Moderado',['Sábado 8h: cachoeira mais próxima, com banho','Almoço na vila','15h: mirante para o pôr do sol','Domingo 7h: trilha curta até o poço azul'],'Leve calçado que molhe e seque rápido.',18],['Renato C.','Trilha de um dia para iniciantes','1 dia','Econômico',['7h: café e saída com o guia','9h: trilha leve até a cachoeira','12h: piquenique à beira d\'água','15h: volta com calma'],'Contratar guia local deixa tudo mais seguro.',11]]},
 'pelourinho':{intens:2,lot:4,levar:['Calçado confortável','Água','Celular carregado','Dinheiro para lanches'],publico:['Quem curte história','Famílias','Fotógrafos','Grupos de amigos'],dica:'Vá no fim da tarde: a luz valoriza os casarões e a música começa a esquentar as ruas.',
  rot:[['Carla M.','Tarde histórica a pé','Meio dia','Econômico',['14h: largo principal','15h: igrejas e miradouros próximos','17h: lanche de rua','18h: música nas ladeiras'],'Prefira ruas laterais para descansar.',24],['Bruno T.','Centro histórico com fotos','Meio dia','Moderado',['9h: casarões coloridos com luz suave','11h: museu aberto na região','13h: almoço típico'],'Chegue cedo para fotos sem fila.',9]]},
 'campeche':{intens:1,lot:3,levar:['Protetor solar','Guarda-sol','Água e lanche','Canga'],publico:['Casais','Famílias','Quem busca descanso','Caminhantes'],dica:'Chegue antes das 9h para pegar a praia quase vazia e o mar mais calmo.',
  rot:[['Fernanda C.','Dia de praia sem pressa','1 dia','Econômico',['8h: caminhada na areia','10h: banho de mar','13h: almoço na orla','17h: pôr do sol aberto'],'Leve lanche: a estrutura é simples.',21],['Rafael S.','Manhã tranquila e café','Meio dia','Moderado',['7h30: chegada e alongamento','9h: mergulho nos dias calmos','11h: café na orla'],'Marés calmas pela manhã.',7]]},
 'paulista':{intens:2,lot:5,levar:['Calçado confortável','Carregador portátil','Dinheiro para cafés','Guarda-chuva'],publico:['Quem curte cultura','Estudantes','Casais','Turistas'],dica:'Aos domingos a avenida costuma ficar aberta para pedestres: ótimo para caminhar e ver artistas.',
  rot:[['Camila R.','Museus e cafés em um dia','1 dia','Moderado',['10h: museu de artes','13h: almoço','15h: centro cultural','17h: café e livraria'],'Compre ingressos antes e evite filas.',30],['Lucas A.','Domingo de caminhada','Meio dia','Econômico',['10h: caminhada pela avenida','12h: feirinha','14h: exposição gratuita'],'Domingo é o melhor dia.',12]]},
 'tirolesa-brotas':{intens:5,lot:3,levar:['Calçado fechado','Roupa leve','Protetor solar','Documento'],publico:['Quem busca emoção','Grupos de amigos','Casais aventureiros','Jovens'],dica:'Respire fundo antes de sair da plataforma. Depois do primeiro voo, ninguém quer parar.',
  rot:[['Marcos O.','Dia de adrenalina','1 dia','Moderado',['8h: instruções de segurança','9h: primeiros trechos de tirolesa','11h: trilha de aquecimento','13h: almoço'],'Reserve com antecedência nos feriados.',27],['Juliana P.','Primeira vez na tirolesa','Meio dia','Econômico',['9h: chegada e equipamentos','10h: percurso para iniciantes','12h: foto e lanche'],'Os monitores cuidam de tudo.',10]]},
 'pao-de-acucar':{intens:2,lot:5,levar:['Casaco leve','Câmera','Protetor solar','Dinheiro para lanche'],publico:['Quem ama vistas','Casais','Famílias','Fotógrafos'],dica:'Suba perto do pôr do sol e fique até as luzes da cidade acenderem.',
  rot:[['Lúcia F.','Pôr do sol na Urca','Meio dia','Moderado',['15h: caminhada pelo bairro','16h30: subida de bondinho','18h: pôr do sol','19h: luzes da cidade'],'Compre o ingresso antes e evite fila.',33],['Diego F.','Baía em duas paradas','Meio dia','Moderado',['14h: primeiro morro','15h: segundo trecho','17h: volta e lanche'],'Dias claros têm a melhor vista.',14]]},
 'amazonia-reserva':{intens:3,lot:2,levar:['Repelente','Chapéu','Roupa leve de manga longa','Binóculos'],publico:['Observadores de aves','Quem ama natureza','Fotógrafos','Famílias'],dica:'Fique em silêncio ao amanhecer: é quando a floresta mais fala e as araras aparecem.',
  rot:[['Paula R.','Floresta ao amanhecer','1 dia','Moderado',['5h30: saída de barco','7h: observação de araras','10h: trilha na mata','13h: almoço com a comunidade'],'Leve repelente e água.',19],['Thiago M.','Barco e trilha leve','Meio dia','Econômico',['8h: passeio de barco','10h: trilha curta','12h: volta com calma'],'O guia local faz toda a diferença.',8]]},
 'ouro-preto':{intens:3,lot:3,levar:['Calçado de solado firme','Casaco leve','Guarda-chuva','Câmera'],publico:['Casais','Quem curte história','Caminhantes','Fotógrafos'],dica:'Suba cedo, quando o sol bate nas igrejas e os becos ainda estão em silêncio.',
  rot:[['Camila R.','Fim de semana a dois','2 dias','Confortável',['Sábado: ladeiras e igrejas','Jantar à luz de velas','Domingo 8h: mirante e café','Passeio sem pressa pelos becos'],'As ladeiras cansam: pare para um café.',26],['Rafael S.','Ouro Preto em um dia','1 dia','Moderado',['9h: praça central','11h: igrejas principais','14h: museu','17h: pôr do sol no mirante'],'Calçado firme é essencial.',13]]}};
Object.entries(EXTRA).forEach(([k,v])=>PLACES[k]&&Object.assign(PLACES[k],v));
const SEEDKEYS=Object.keys(PLACES);
/* Combina user places */
function mergeUserPlaces(){
 Object.keys(PLACES).forEach(k=>{if(PLACES[k].user)delete PLACES[k]});const u=me();
 RC.userPlaces().forEach(p=>{const vis=p.status==='aprovado'||(u&&(u.role==='admin'||u.id===p.owner));if(!vis)return;
  PLACES[p.slug]={tema:p.tema,n:p.n,loc:p.loc,cat:RC.THEME_CAT[p.tema]||'Cidades',pago:!!p.pago,priceTxt:p.priceTxt||(p.pago?'Consulte os valores com o local.':'Entrada gratuita.'),tag:p.tag||'',desc:p.desc,
   dest:(p.dest&&p.dest.filter(Boolean).length?p.dest.filter(Boolean):['Cadastrado pela comunidade','Informações de moradores','Confirme no local']).slice(0,3),melhor:p.melhor||'Consulte os horários',dur:p.dur||'Sob consulta',ideal:p.ideal||'Todos os públicos',acess:p.acess||'Sem informação',end:p.end||p.loc,h:p.h||Array(7).fill(null),rev:[],fb:[],photos:p.photos||[],contato:p.contato||{},coords:p.coords||null,user:true,owner:p.owner}})}
mergeUserPlaces();
const visible=k=>!!PLACES[k]&&(!SEEDKEYS.includes(k)||RC.seedStatus(k)==='aprovado'||RC.can('admin'));
let slug=visible(qp.get('local'))?qp.get('local'):(BY[qp.get('tema')]||BY.natureza);
if(!visible(slug))slug=SEEDKEYS.find(visible)||SEEDKEYS[0];
let tema=(['natureza','historico','praias','cidades','aventura','montanhas','amazonia','romanticos'].includes(qp.get('tema'))?qp.get('tema'):PLACES[slug].tema),front=$('#bg-a'),back=$('#bg-b');
const P=()=>({...PLACES[slug],...(S.edit[slug]||{})});
const T=()=>THEMES[tema];
const nowMs=Date.now();
const revs=()=>S.rev[slug]||(S.rev[slug]=PLACES[slug].rev.map((r,i)=>({id:'s'+i,a:r[0],n:r[1],t:r[2],ts:nowMs-r[3]*60000})),save(),S.rev[slug]);
const fbs=()=>S.fb[slug]||(S.fb[slug]=PLACES[slug].fb.map((r,i)=>({id:'f'+i,a:r[0],r:r[1],t:r[2],ts:nowMs})),save(),S.fb[slug]);
const ago=RC.ago;const toast=m=>RC.toast(m);
const mineOrAdmin=x=>{const u=me();return !!u&&(u.role==='admin'||x.uid===u.id)};

/* ===== divisórias temáticas (máscaras SVG) ===== */
function divPath(k){
 let d='';
 if(k==='wave')d='M0 45C100 15 200 15 300 45S500 75 600 45S800 15 900 45S1100 75 1200 45V80H0Z';
 else if(k==='hills')d='M0 55Q150 5 300 45T600 35T900 40T1200 25V80H0Z';
 else if(k==='hills2')d='M0 40Q120 0 240 38T480 30T720 45T960 25T1200 42V80H0Z';
 else if(k==='peaks')d='M0 80L120 20L200 60L320 5L440 70L560 25L700 65L820 15L950 70L1060 30L1200 80Z';
 else if(k==='dunes')d='M0 80C150 10 280 10 400 55S650 85 760 40S1000 5 1200 50V80Z';
 else if(k==='arches'){for(let i=0;i<12;i++)d+=`M${i*100+6} 80V46A44 44 0 0 1 ${i*100+94} 46V80Z`;d+='M0 76H1200V80H0Z'}
 else if(k==='skyline'){[30,56,40,72,36,62,46,76,52,38,66,44].forEach((h,i)=>d+=`M${i*100+6} 80V${80-h}H${i*100+88}V80Z`);d+='M0 76H1200V80H0Z'}
 else if(k==='scallop'){d='M0 80V50';for(let i=0;i<20;i++)d+='a30 30 0 0 1 60 0';d+='V80Z'}
 const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 80' preserveAspectRatio='none'><path d='${d}'/></svg>`;
 return `url("${window.__svgUrl(svg)}")`;
}
/* ===== aplicar tema ===== */
function applyTema(first){
 const t=T(),a=$('#app');
 a.dataset.tema=tema;[a,document.documentElement].forEach(el=>{el.style.setProperty('--theme-accent',t.c);el.style.setProperty('--theme-dark',t.td);el.style.setProperty('--theme-soft',t.ts);el.style.setProperty('--theme-background',t.tb);el.style.setProperty('--theme-text',t.tx);el.style.setProperty('--theme-outline',t.tc);el.style.setProperty('--theme-menu',t.tm)});
 a.style.setProperty('--div',divPath(t.div));
 back.style.setProperty('--bp',t.bp);back.src=IMG('hero-'+tema+'.jpg');
 const go=()=>{back.classList.add('show');front.classList.remove('show');[front,back]=[back,front]};
 first?(front.style.setProperty('--bp',t.bp),front.src=IMG('hero-'+tema+'.jpg')):(back.decode?back.decode().then(go,go):go());
  $$('.sty').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tema));
}
/* Função de apoio: wipe */
function wipe(ev,cb){
 if(reduce||!ev||!ev.clientX){cb();return}
 const t=THEMES[ev.__to],d=document.createElement('div');d.className='wipe';d.style.background=t.c;document.body.appendChild(d);
 const x=ev.clientX,y=ev.clientY;
 d.animate([{clipPath:`circle(0 at ${x}px ${y}px)`},{clipPath:`circle(150% at ${x}px ${y}px)`}],{duration:600,easing:'cubic-bezier(.2,.75,.2,1)',fill:'forwards'});
 setTimeout(cb,420);
 setTimeout(()=>d.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>d.remove(),620);
}
/* Vai para place */
function goPlace(k,ev){
 if(!visible(k))return;const nt=PLACES[k].tema;
 const apply=()=>{slug=k;tema=nt;history.replaceState(null,'','?local='+slug);applyTema();renderAll();window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})};
 if(nt!==tema&&ev&&ev.clientX){ev.__to=nt;wipe(ev,apply)}else apply();
}
/* Define style */
function setStyle(id,ev){if(id===tema&&PLACES[slug].tema===id)return;goPlace(BY[id],ev)}
/* ===== renderização do conteúdo ===== */
function stars(n,c=5){let s='';for(let i=1;i<=c;i++)s+=`<svg class="i ${i<=Math.round(n)?'':'off'}" aria-hidden="true"><use href="#i-star"/></svg>`;return `<span class="stars-s" role="img" aria-label="${n.toFixed(1)} de 5 estrelas">${s}</span>`}
const avgOf=()=>{const r=revs();return r.length?r.reduce((a,b)=>a+b.n,0)/r.length:0};
/* Abre status */
function openStatus(){
 const p=P(),d=new Date(),h=p.h[d.getDay()];
 if(h==='24h')return{ok:true,txt:'Aberto 24 horas'};
 if(!h)return{ok:false,txt:'Fechado hoje'};
 const mn=d.getHours()*60+d.getMinutes(),[a,b]=h.map(x=>{const[hh,mm]=x.split(':');return +hh*60+ +mm});
 return mn>=a&&mn<b?{ok:true,txt:`Aberto agora · fecha às ${h[1]}`}:{ok:false,txt:mn<a?`Fechado agora · abre às ${h[0]}`:'Fechado agora'};
}
/* Desenha hero */
function renderHero(){
 const p=P(),t=T(),st=openStatus(),f=RC.isFav(slug),ps=RC.placeStatus(slug);
 document.title=`${p.n} – Rota Cultural`;
 $('#crumb-cat').textContent=p.cat;
 $('#kick').innerHTML=`viva experiências <b>${esc(t.adj)}</b>`;
 const w=p.n.split(' '),last=w.pop();$('#l-name').innerHTML=(w.length?esc(w.join(' '))+' ':'')+`<em>${esc(last)}</em>`;
 $('#l-tag').textContent=p.tag;
 $('#l-meta').innerHTML=`<span class="lchip">${ico('pin')}${esc(p.loc)}</span><span class="lchip">${stars(avgOf())}${avgOf().toFixed(1).replace('.',',')} <small>(${revs().length})</small></span><span class="lchip">${ico('dollar')}${p.pago?'Pago':'Gratuito'}</span><span class="lchip ${st.ok?'ok':'no'}">${ico('clock')}${st.txt}</span>${ps!=='aprovado'?`<span class="lchip no">${ico('info')}${ps==='pendente'?'Em análise pela equipe':'Reprovado'}</span>`:''}`;
 const b=$('#btn-fav');b.setAttribute('aria-pressed',f);b.querySelector('span').textContent=f?'Favoritado':'Favoritar';
 $('#btn-route').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.coords?p.coords.lat+','+p.coords.lng:p.n+' '+p.loc);
 $('#btn-map').href=$('#btn-route').href;
}
/* Desenha info */
function renderInfo(){
 const p=P(),t=T();$('#info-name').textContent=p.n;$('#l-desc').textContent=p.desc;
 const goal=['#fotos','#roteiros','#localizacao'];
 $('#l-dests').innerHTML=p.dest.map((d,i)=>`<button type="button" class="icard" data-jump="${goal[i%3]}" style="--i:${i}"><span class="ct">${ico(t.icon)}${esc(t.label)}</span><h4>${esc(d)}</h4><span class="lc">${ico('pin')}${esc(p.loc)}</span><span class="go2" aria-hidden="true">${ico('arrow')}</span></button>`).join('');
 const row=(i,l,v)=>`<div><span class="ib">${ico(i)}</span><span><dt>${l}</dt><dd>${esc(v)}</dd></span></div>`;
 $('#l-ficha').innerHTML=row('dollar','Preço',p.pago?'Pago':'Gratuito')+row('sun','Melhor época',p.melhor)+row('clock','Duração sugerida',p.dur)+row('users','Ideal para',p.ideal)+row('info','Acessibilidade',p.acess);
 const r=revs(),avg=r.length?r.reduce((a,b)=>a+b.n,0)/r.length:0,favs=RC.users().filter(u=>(u.favs||[]).includes(slug)).length,st=(a,l,i,to,d)=>`<div class="st4 an"><span class="ib">${ico(i)}</span><div><b class="cnt" data-to="${to}" data-dec="${d||0}">0</b><small>${l}</small></div></div>`;
 $('#l-stats').innerHTML=st(0,'Nota média','star',avg.toFixed(1),1)+st(0,'Avaliações','chat',r.length)+st(0,'Favoritos','heart',favs)+st(0,'Roteiros','map',rots().length);
 const lvl=(n,a)=>a[Math.min(4,Math.max(0,n-1))],intens=p.intens||2,lot=p.lot||3,custo=p.pago?3:1,meter=(l,n,txt)=>`<div class="meter"><div class="tp"><span>${l}</span><span>${txt}</span></div><i><b style="--w:${n*20}%"></b></i></div>`;
 $('#l-meters').innerHTML=`<h3 class="mh">Como é a experiência</h3><div class="meters">`+meter('Esforço físico',intens,lvl(intens,['Bem leve','Leve','Moderado','Intenso','Desafiador']))+meter('Movimento de pessoas',lot,lvl(lot,['Bem tranquilo','Tranquilo','Médio','Movimentado','Lotado']))+meter('Custo',custo,lvl(custo,['Gratuito','Econômico','Moderado','Alto','Premium']))+`</div>`;
 const pub=(p.publico&&p.publico.length?p.publico:['Todos os públicos']),lev=(p.levar&&p.levar.length?p.levar:['Água','Protetor solar','Calçado confortável']);
 $('#l-more').innerHTML=`<h3 class="mh">Quem vai gostar</h3><div class="chipsl">${pub.map((x,i)=>`<span style="--i:${i}">${ico(t.icon)}${esc(x)}</span>`).join('')}</div><h3 class="mh" style="margin-top:1.3rem">O que levar</h3><ul class="check">${lev.map((x,i)=>`<li style="--i:${i}"><span class="ck">${ico('check')}</span>${esc(x)}</li>`).join('')}</ul>`;
 $('#l-tip').innerHTML=`${ico('sparkles')}<span><b>Dica rápida:</b> ${esc(p.dica||((p.fb&&p.fb[0])?p.fb[0][2]:'')||'Confirme horários e condições antes de ir.')}</span>`;
 const ph=['Conheça o local','Veja as fotos','Confira os horários','Trace o caminho','Leia as avaliações','Ouça os moradores','Monte seu roteiro','Favorite','Compartilhe','Volte sempre'];
 $('#rib-trk').innerHTML=ph.concat(ph).map(x=>`<span>${x}</span>`).join('');
}

/* ---- relógio ao vivo nos horários ---- */
let liveTm=null;const pad2=n=>String(n).padStart(2,'0');
/* Desenha live */
function renderLive(){
 const p=P();$('#l-live').innerHTML=`<span class="dotp" id="lvDot"></span><div><small id="lvL"></small><b id="lvT">--:--:--</b></div><div class="lvp"><small id="lvP"></small><i><b id="lvB"></b></i></div>`;
 const h=p.h[new Date().getDay()],mm=x=>{const[a,b]=x.split(':');return +a*60+ +b};let win='left:0;width:0';
 if(h==='24h')win='left:0;width:100%';else if(h)win=`left:${mm(h[0])/14.4}%;width:${(mm(h[1])-mm(h[0]))/14.4}%`;
 $('#l-tl').innerHTML=`<div class="bar24"><span class="win" style="${win}"></span><span class="nowm" id="lvN"></span></div><div class="ticks"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>`;
 tickLive();if(!liveTm)liveTm=setInterval(tickLive,1000);
}
/* Função de apoio: tick live */
function tickLive(){
 const dot=$('#lvDot');if(!dot)return;const p=P(),now=new Date(),day=now.getDay(),h=p.h[day];
 const at=(d,t)=>{const[hh,m]=t.split(':'),x=new Date(now);x.setDate(now.getDate()+d);x.setHours(+hh,+m,0,0);return x};
 const fmt=ms=>{const s0=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s0/86400),r=s0%86400;return(d?d+'d ':'')+pad2(Math.floor(r/3600))+':'+pad2(Math.floor(r%3600/60))+':'+pad2(r%60)};
 let lab='',time='--:--:--',pct=0,ok=false,ptxt='';
 if(h==='24h'){ok=true;lab='Aberto 24 horas · agora';time=pad2(now.getHours())+':'+pad2(now.getMinutes())+':'+pad2(now.getSeconds());pct=100;ptxt='O dia todo'}
 else{let found=false;
  if(h){const o=at(0,h[0]),c=at(0,h[1]);if(now>=o&&now<c){ok=found=true;lab='Fecha em';time=fmt(c-now);pct=(now-o)/(c-o)*100;ptxt=`Aberto das ${h[0]} às ${h[1]}`}else if(now<o){found=true;lab='Abre em';time=fmt(o-now);ptxt=`Abre hoje às ${h[0]}`}}
  if(!found){for(let i=1;i<=7;i++){const hh=p.h[(day+i)%7];if(hh){const hs=hh==='24h'?'00:00':hh[0];lab=`Abre ${i===1?'amanhã':DAYS[(day+i)%7].toLowerCase()} às ${hs} em`;time=fmt(at(i,hs)-now);ptxt='Fechado agora';break}}if(!lab)lab='Sem horários cadastrados'}}
 $('#l-live').classList.toggle('no',!ok);$('#lvL').textContent=lab;$('#lvT').textContent=time;$('#lvB').style.width=pct+'%';$('#lvP').textContent=ptxt;
 const n=$('#lvN');if(n)n.style.left=((now.getHours()*60+now.getMinutes())/14.4)+'%';
}
/* ---- animações ao rolar (números, medidores, listas) ---- */
const io3=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('.cnt').forEach(countUp);if(e.target.classList.contains('st4'))e.target.querySelectorAll('.cnt').forEach(countUp);io3.unobserve(e.target)}}),{threshold:.25});
/* Função de apoio: observe anim */
function observeAnim(){$$('.an:not(.in)').forEach(el=>io3.observe(el))}
/* Função de apoio: count up */
function countUp(el){const to=+el.dataset.to,dec=+el.dataset.dec||0,f=v=>v.toFixed(dec).replace('.',',');if(reduce){el.textContent=f(to);return}const t0=performance.now();(function fr(t){const p=Math.min(1,(t-t0)/1300),k=1-Math.pow(1-p,3);el.textContent=f(to*k);if(p<1)requestAnimationFrame(fr)})(t0)}
let gal=[],gi=0;
/* Desenha gal */
function renderGal(){
 const p=P();gal=(p.photos||[]).map(src=>({src,cap:p.n})).concat(T().gal.map((g,i)=>({src:IMG(g+'.jpg'),cap:'Na região'}))).slice(0,Math.max(4,(p.photos||[]).length));
 $('#mosaic').innerHTML=gal.map((g,i)=>`<button class="ph" data-i="${i}" aria-label="Ampliar foto ${i+1}"><img src="${g.src}" alt="${esc(g.cap)}" loading="lazy"><span>${ico('image')}${i+1}/${gal.length}</span></button>`).join('');
}
/* Mostra lb */
function showLb(i){gi=(i+gal.length)%gal.length;$('#lb-img').src=gal[gi].src;$('#lb-img').alt=`Foto ${gi+1} de ${P().n}`;$('#lb-cap').textContent=`${gi+1} / ${gal.length}`}
/* Desenha hours */
function renderHours(){renderLive();
 const p=P(),st=openStatus(),td=new Date().getDay();
 $('#l-status').innerHTML=`<span class="pill-st ${st.ok?'ok':'no'}">${ico('clock')}${st.txt}</span>`;
 $('#l-hrs').innerHTML=DAYS.map((d,i)=>{const h=p.h[i];return `<tr class="${i===td?'today':''}"><td>${d}${i===td?' · hoje':''}</td><td class="${h?'':'closed'}">${h==='24h'?'24 horas':(h?h[0]+' – '+h[1]:'Fechado')}</td></tr>`}).join('');
 $('#l-price').textContent=p.pago?'Pago':'Gratuito';$('#l-price-txt').textContent=p.priceTxt;
 $('#l-addr').textContent=p.end;$('#l-city').textContent=p.loc;
 const c=p.contato||{};$('#l-contato').innerHTML=(c.tel?`<p>${ico('phone')}<a href="tel:${esc(c.tel.replace(/[^+\d]/g,''))}">${esc(c.tel)}</a></p>`:'')+(c.email?`<p>${ico('mail')}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>`:'')+(c.site&&/^https?:\/\//i.test(c.site)?`<p>${ico('globe')}<a href="${esc(c.site)}" target="_blank" rel="noopener noreferrer">${esc(c.site)}</a></p>`:'');
}
/* Desenha revs */
function renderRevs(){renderRevs0();$('#rev-more').hidden=revs().length<=revLimit;$('#rev-count').textContent=revs().length+(revs().length===1?' avaliação':' avaliações')}
let revSort='recentes',revLimit=4;
const sortedRevs=r=>{const a=[...r];a.sort(revSort==='melhor'?(x,y)=>y.n-x.n||y.ts-x.ts:revSort==='pior'?(x,y)=>x.n-y.n||y.ts-x.ts:(x,y)=>y.ts-x.ts);return a.slice(0,revLimit)};
/* Desenha revs0 */
function renderRevs0(){
 const r=revs(),avg=avgOf();$('#avg').innerHTML=`${avg.toFixed(1).replace('.',',')}${stars(avg)}<small>${r.length} avaliações</small>`;
 $('#bars').innerHTML=[5,4,3,2,1].map(n=>{const c=r.filter(x=>x.n===n).length;return `<div class="rbar"><span>${n} ★</span><i><b style="width:${r.length?c/r.length*100:0}%"></b></i><span>${c}</span></div>`}).join('');
 $('#revs').innerHTML=sortedRevs(r).map(x=>`<li class="rev"><header><span class="av2" aria-hidden="true">${esc(x.a[0].toUpperCase())}</span><div><b>${esc(x.a)}</b><br><small>${ago(x.ts)}</small></div>${stars(x.n)}</header><p>${esc(x.t)}</p>${mineOrAdmin(x)?`<button class="btn ghost xs" data-delrev="${x.id}" style="margin-top:.6rem">${ico('trash')}Excluir</button>`:''}</li>`).join('');
}
/* Desenha fb */
function renderFb(){
 $('#fbs').innerHTML=fbs().map(x=>`<article class="fbc"><span class="tipt">${ico('pin')}Dica do local</span><p>${esc(x.t)}</p><b>${esc(x.a)}</b><small>${esc(x.r)}</small>${mineOrAdmin(x)?`<button class="btn ghost xs" data-delfb="${x.id}" style="margin-top:.6rem">${ico('trash')}Excluir</button>`:''}</article>`).join('')||'<p>Ainda não há dicas por aqui.</p>';
}
/* Desenha admin */
function renderAdmin(){return;
 const st=RC.placeStatus(slug),e=$('#stt');e.textContent=({aprovado:'Aprovado',pendente:'Pendente de aprovação',reprovado:'Reprovado'})[st]||st;e.className='stt '+({aprovado:'a',pendente:'p',reprovado:'r'})[st];
 const rp=S.rep.filter(r=>r.slug===slug);
 $('#repl').innerHTML=rp.length?rp.map(r=>`<li><b>${esc(r.motivo)}</b> · ${ago(r.ts)}${r.user?' · '+esc(r.user):''}${r.resolvida?' · <b>resolvida</b>':''}<br>${esc(r.texto)}<div style="margin-top:.4rem;display:flex;gap:.4rem;flex-wrap:wrap">${r.resolvida?'':`<button class="btn line xs" data-resrep="${esc(r.id||'')}">Marcar resolvida</button>`}<button class="btn line xs" data-delrep="${esc(r.id||'')}">Excluir</button></div></li>`).join(''):'<li>Nenhuma denúncia.</li>';
}
/* Aplica role */
function applyRole(){
 const L=LVL[RC.role()],u=me();
 $('#btn-fav').hidden=false;
 $('#lock-rev').hidden=L>=1;$('#rev-form').hidden=L<1;$('#btn-report').hidden=L<1;
 $('#btn-fb').hidden=L<2;$('#btn-create').hidden=L<2;
 const la=$('#lock-rev a');if(la)la.href=RC.loginUrl('entrar');
 if(u){const mine=revs().find(r=>r.uid===u.id),f=$('#rev-form');$('#rev-as').textContent='Avaliando como '+u.nome;
  f.querySelectorAll('input[name=nota]').forEach(i=>i.checked=!!mine&&+i.value===mine.n);f.elements.texto.value=mine?mine.t:'';f.querySelector('button[type=submit]').textContent=mine?'Atualizar minha avaliação':'Publicar avaliação'}
}
/* Desenha all */
function renderAll(){renderHero();renderInfo();renderGal();renderHours();renderRevs();renderFb();renderAdmin();applyRole();renderDestinos();renderRot();observeAnim()}

/* ===== construção da interface ===== */


/* ações */
$('#btn-fav').addEventListener('click',()=>{if(!RC.need('favoritar locais'))return;const on=RC.toggleFav(slug);renderHero();toast(on?'Adicionado aos favoritos':'Removido dos favoritos')});
$('#btn-share').addEventListener('click',async()=>{if(navigator.share){try{await navigator.share({title:document.title,url:location.href});return}catch(e){if(e&&e.name==='AbortError')return}}(navigator.clipboard?.writeText(location.href)||Promise.reject()).then(()=>toast('Link copiado!'),()=>toast('Copie o endereço na barra do navegador.'))});
$('#mosaic').addEventListener('click',e=>{const b=e.target.closest('.ph');if(b){showLb(+b.dataset.i);$('#lb').showModal()}});
$('#lb-prev').onclick=()=>showLb(gi-1);$('#lb-next').onclick=()=>showLb(gi+1);$('#lb-x').onclick=()=>$('#lb').close();
$('#lb').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showLb(gi-1);if(e.key==='ArrowRight')showLb(gi+1)});
$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')e.target.close()});
$$('dialog [data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
/* avaliar (1 avaliação por pessoa; dá para atualizar ou excluir a sua) */
const fieldErr=(f,k,m)=>{f.querySelector(`[data-for=${k}]`).textContent=m||''};
$('#rev-form').addEventListener('submit',e=>{e.preventDefault();if(!RC.need('avaliar'))return;const f=e.target,el=f.elements,nota=+(f.querySelector('input[name=nota]:checked')?.value||0),t=el.texto.value.trim(),u=me();
 fieldErr(f,'nota',nota?'':'Escolha uma nota.');fieldErr(f,'texto',t.length>=5?'':'Escreva um comentário.');if(!nota||t.length<5)return;
 const r=revs(),mine=r.find(x=>x.uid===u.id);
 if(mine){mine.n=nota;mine.t=t;mine.ts=Date.now()}else r.push({id:'r'+Date.now(),a:u.nome,uid:u.id,n:nota,t,ts:Date.now()});
 save();renderRevs();renderHero();applyRole();toast(mine?'Avaliação atualizada.':'Avaliação publicada. Obrigado!')});
$('#revs').addEventListener('click',e=>{const b=e.target.closest('[data-delrev]');if(!b)return;const r=revs(),x=r.find(v=>v.id===b.dataset.delrev);if(!x||!mineOrAdmin(x)||!confirm('Excluir esta avaliação?'))return;
 S.rev[slug]=r.filter(v=>v!==x);save();renderRevs();renderHero();applyRole();toast('Avaliação excluída.')});
/* reportar */
$('#btn-report').addEventListener('click',()=>{if(RC.need('reportar um problema'))$('#dlg-rep').showModal()});
$('#rep-form').addEventListener('submit',e=>{e.preventDefault();const f=e.target,t=f.elements.texto.value.trim();fieldErr(f,'texto',t.length>=5?'':'Descreva o problema.');if(t.length<5)return;
 S.rep.push({id:'d'+Date.now(),slug,place:P().n,motivo:f.elements.motivo.value,texto:t,ts:Date.now(),uid:me().id,user:me().nome,resolvida:false});save();f.reset();$('#dlg-rep').close();renderAdmin();toast('Denúncia enviada para análise.')});
/* dica de morador */
$('#btn-fb').addEventListener('click',()=>{if(!RC.need('escrever dicas de morador','morador'))return;const u=me(),f=$('#fb-form').elements;f.autor.value=u.nome;f.autor.readOnly=true;$('#dlg-fb').showModal()});
$('#fb-form').addEventListener('submit',e=>{e.preventDefault();if(!RC.need('escrever dicas de morador','morador'))return;const f=e.target,t=f.elements.texto.value.trim(),u=me();
 fieldErr(f,'texto',t.length>=10?'':'Conte um pouco mais.');if(t.length<10)return;
 fbs().unshift({id:'f'+Date.now(),a:u.nome,uid:u.id,r:`Morador(a) de ${u.cidade}/${u.uf}${u.cepOk?' · localidade verificada':''}`,t,ts:Date.now()});save();f.reset();$('#dlg-fb').close();renderFb();toast('Dica publicada!')});
$('#fbs').addEventListener('click',e=>{const b=e.target.closest('[data-delfb]');if(!b)return;const l=fbs(),x=l.find(v=>v.id===b.dataset.delfb);if(!x||!mineOrAdmin(x)||!confirm('Excluir esta dica?'))return;S.fb[slug]=l.filter(v=>v!==x);save();renderFb();toast('Dica excluída.')});

/* sessão mudou (login, logout, modo demonstração): atualiza a tela toda */
addEventListener('rc:session',()=>{mergeUserPlaces();if(!visible(slug)){slug=SEEDKEYS.find(visible)||SEEDKEYS[0];tema=PLACES[slug].tema;applyTema()}renderAll();if($('#drawer').open)RCConta.drawer(drTab)});

/* ===================== TUDO ABRE DENTRO DESTA TELA ===================== */
const stBadge=x=>`<span class="xst ${x==='aprovado'?'a':x==='pendente'?'p':'r'}">${({aprovado:'Aprovado',pendente:'Em análise',reprovado:'Reprovado'})[x]||x}</span>`;
const nameOfPlace=k=>(RC.placeInfo(k)||{n:k}).n;
/* ---- Explorar outros locais ---- */
const CATSC={'Praias':['#7BE0F2','waves'],'Histórico':['#FFC107','landmark'],'Cidades':['#9DB8FF','building'],'Natureza':['#6BDDA0','mountain'],'Aventura':['#FF9A6B','compass']};
const PLACE_IMG={campeche:'g-copa-aerea',pelourinho:'g-selaron','ouro-preto':'hero-romanticos',paulista:'g-paulista','pao-de-acucar':'hero-montanhas','chapada-diamantina':'hero-natureza','tirolesa-brotas':'g-ponte','amazonia-reserva':'g-trilha'};
const placeImg=k=>{const p=PLACES[k];return(p.photos&&p.photos[0])||IMG((PLACE_IMG[k]||('card-'+p.tema))+'.jpg')};
const catOf=k=>RC.THEME_CAT[PLACES[k].tema]||'Cidades',ufOf=k=>(PLACES[k].loc.split(', ').pop()||'').toUpperCase();
let dF='',dQ='',dUF='',dP='',dLim=8;
/* Desenha destinos */
function renderDestinos(){
 const ks=Object.keys(PLACES).filter(visible),ufs=[...new Set(ks.map(ufOf))].sort();
 $('#d-uf').innerHTML='<option value="">Todos os estados</option>'+ufs.map(u=>`<option ${dUF===u?'selected':''}>${u}</option>`).join('');
 $('#d-fil').innerHTML=`<button type="button" class="dchip" data-df="" aria-pressed="${dF===''}">${ico('grid')}Todos os estilos</button>`+ORDER.map(id=>`<button type="button" class="dchip" data-df="${id}" aria-pressed="${dF===id}">${ico(THEMES[id].icon)}${THEMES[id].label}</button>`).join('');
 $$('#d-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dp===dP));renderDGrid();
}
/* Desenha d grid */
function renderDGrid(){
 const q=dQ.trim().toLowerCase(),all=Object.keys(PLACES).filter(k=>visible(k)&&(!dF||PLACES[k].tema===dF)&&(!dUF||ufOf(k)===dUF)&&(!dP||(dP==='g')===!PLACES[k].pago)&&(!q||(PLACES[k].n+' '+PLACES[k].loc+' '+catOf(k)+' '+THEMES[PLACES[k].tema].label).toLowerCase().includes(q))),ks=all.slice(0,dLim);
 $('#d-count').textContent=all.length?`${all.length} ${all.length>1?'locais encontrados':'local encontrado'}`:'';$('#d-more').hidden=all.length<=dLim;
 $('#d-grid').innerHTML=ks.length?ks.map((k,i)=>{const p=PLACES[k],cat=catOf(k),cc=CATSC[cat]||['#FFC107','pin'],ps=RC.placeStatus(k),fav=RC.isFav(k);
  return `<article class="plc" style="--c:${cc[0]};--d:${i*.05}s"><div class="im" data-view="${esc(k)}"><img src="${placeImg(k)}" alt="" loading="lazy"><button type="button" class="fv" data-favp="${esc(k)}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Favoritar'} ${esc(p.n)}">${ico('heart')}</button><span class="pr ${p.pago?'p':''}">${p.pago?'Pago':'Gratuito'}</span></div>
  <div class="bd"><span class="ct">${ico(cc[1])}${cat}</span><h4 data-view="${esc(k)}">${esc(p.n)}</h4><span class="lc">${ico('pin')}${esc(p.loc)}</span>${ps!=='aprovado'?'<span class="xst p">Em análise</span>':''}<button type="button" class="btn ghost" data-view="${esc(k)}">Ver detalhes</button></div></article>`}).join(''):'<p class="dr-empty" style="grid-column:1/-1">Nenhum local encontrado. Tente limpar os filtros.</p>';
}
/* janela rápida do local (igual à da home, com o clima do próprio local) */
const dv=$('#dlg-view');let viewK=null;
/* Abre view */
function openView(k){
 const p=PLACES[k];if(!p)return;viewK=k;const t=THEMES[p.tema],cat=catOf(k),cc=CATSC[cat]||['#FFC107','pin'];
 dv.style.setProperty('--pvt',t.c);dv.style.setProperty('--pvs',t.ts);dv.style.setProperty('--pvd',t.td);dv.style.setProperty('--c',cc[0]);
 const dica=p.dica||((p.fb&&p.fb[0])?p.fb[0][2]:'')||'Confirme horários e condições antes de ir.',desc=p.desc.length>190?p.desc.slice(0,187)+'…':p.desc;
 dv.innerHTML=`<button class="pvx" type="button" data-x aria-label="Fechar">${ico('x')}</button><div class="pd"><div class="pdi"><img src="${placeImg(k)}" alt="${esc(p.n)}"><span class="pr ${p.pago?'p':''}">${p.pago?'Pago':'Gratuito'}</span></div>
 <div class="pdb"><span class="ct">${ico(cc[1])}${cat}</span><h2>${esc(p.n)}</h2><p class="lc">${ico('pin')}${esc(p.loc)}</p><p class="pdd">${esc(desc)}</p>
 <ul class="pdl"><li><b>Entrada</b>${p.pago?'Paga · '+esc(p.priceTxt||'consulte os valores'):'Gratuita'}</li><li><b>Melhor época</b>${esc(p.melhor||'Consulte')}</li><li><b>Dica</b>${esc(dica)}</li></ul>
 <div class="pda"><button class="btn" type="button" data-route="${esc(k)}">${ico('map')}<span>${RC.inRoute(k)?'No meu roteiro':'Adicionar ao roteiro'}</span></button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.coords?p.coords.lat+','+p.coords.lng:p.n+' '+p.loc)}">${ico('nav')}Ver no mapa</a><button class="btn ghost" type="button" data-openplace>Abrir página do local</button></div></div></div>`;
 dv.showModal();
}
dv.addEventListener('click',e=>{
 if(e.target===dv||e.target.closest('[data-x]')){dv.close();return}
 const r=e.target.closest('[data-route]');if(r){const on=RC.toggleRoute(r.dataset.route);r.querySelector('span').textContent=on?'No meu roteiro':'Adicionar ao roteiro';toast(on?'Adicionado ao seu roteiro.':'Removido do seu roteiro.');return}
 if(e.target.closest('[data-openplace]')){const k=viewK;dv.close();goPlace(k,e)}
});
$('#d-uf').addEventListener('change',e=>{dUF=e.target.value;dLim=8;renderDGrid()});
$('#d-seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;dP=b.dataset.dp;dLim=8;renderDestinos()});
$('#d-clr').addEventListener('click',()=>{dF=dQ=dUF=dP='';dLim=8;$('#d-q').value='';renderDestinos()});
$('#d-more').addEventListener('click',()=>{dLim+=8;renderDGrid()});
/* ---- Roteiros de outras pessoas ---- */
const rots=()=>S.rot[slug]||(S.rot[slug]=((PLACES[slug].rot)||[]).map((r,i)=>({id:slug+'-r'+i,a:r[0],titulo:r[1],dur:r[2],custo:r[3],paradas:r[4],dica:r[5],base:r[6],likers:[],ts:nowMs-(i+2)*86400000})),save(),S.rot[slug]);
const rotLikes=r=>(r.base||0)+(r.likers||[]).length;
/* Desenha rot */
function renderRot(){
 const l=rots(),u=me();
 $('#r-grid').innerHTML=l.length?l.map((r,i)=>{const liked=!!u&&(r.likers||[]).includes(u.id),st=r.paradas||[];
  return `<article class="rcard" style="--d:${i*.06}s"><div class="rh"><h4>${esc(r.titulo)}</h4><span class="rl">${ico('heart')}${rotLikes(r)}</span></div><div class="rb"><div class="rmeta"><span>${ico('clock')}${esc(r.dur)}</span><span>${ico('dollar')}${esc(r.custo)}</span><span>${ico('pin')}${st.length} paradas</span></div>
  <ol class="rsteps">${st.map((x,j)=>`<li class="${j>=3?'hid':''}">${esc(x)}</li>`).join('')}</ol>${st.length>3?'<button type="button" class="linkbtn" data-rexp>Ver roteiro completo</button>':''}${r.dica?`<p class="rtip">${ico('sparkles')}${esc(r.dica)}</p>`:''}
  <div class="rby"><span class="av2" aria-hidden="true">${esc((r.a||'?')[0].toUpperCase())}</span>por ${esc(r.a)} · ${ago(r.ts)}</div></div>
  <div class="rfoot"><button type="button" class="btn ghost xs rsave" data-rsave="${esc(r.id)}" aria-pressed="${liked}">${ico('heart')}${liked?'Salvo':'Salvar roteiro'}</button>${mineOrAdmin(r)?`<button type="button" class="btn danger xs" data-rdel="${esc(r.id)}">${ico('trash')}Excluir</button>`:''}</div></article>`}).join(''):'<p class="dr-empty" style="grid-column:1/-1">Ainda não há roteiros para este local. Seja a primeira pessoa a criar um!</p>';
}
const fr=$('#f-rot');
/* Abre rot */
function openRot(){if(!RC.need('criar um roteiro'))return;fr.reset();$$('[data-for]',fr).forEach(x=>x.textContent='');$('#rot-for').textContent='Roteiro para: '+P().n;$('#dlg-rot').showModal()}
fr.addEventListener('submit',e=>{e.preventDefault();if(!RC.need('criar um roteiro'))return;const el=fr.elements,u=me(),t=el.titulo.value.trim(),st=el.paradas.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8);
 fieldErr(fr,'titulo',t.length>=4?'':'Dê um título ao roteiro.');fieldErr(fr,'paradas',st.length>=2?'':'Informe ao menos 2 paradas (uma por linha).');if(t.length<4||st.length<2)return;
 rots().unshift({id:slug+'-u'+Date.now(),a:u.nome,uid:u.id,titulo:t,dur:el.dur.value,custo:el.custo.value,paradas:st,dica:el.dica.value.trim(),base:0,likers:[],ts:Date.now()});save();$('#dlg-rot').close();renderRot();renderInfo();observeAnim();toast('Roteiro publicado! Obrigado por compartilhar.')});
$('#btn-new-rot').addEventListener('click',openRot);
$('#r-grid').addEventListener('click',e=>{
 const ex=e.target.closest('[data-rexp]');if(ex){const c=ex.closest('.rcard');c.classList.toggle('open');ex.textContent=c.classList.contains('open')?'Mostrar menos':'Ver roteiro completo';return}
 const sv=e.target.closest('[data-rsave]');if(sv){if(!RC.need('salvar roteiros'))return;const r=rots().find(x=>x.id===sv.dataset.rsave),u=me();r.likers=r.likers||[];const k=r.likers.indexOf(u.id);k>=0?r.likers.splice(k,1):r.likers.push(u.id);save();renderRot();toast(k>=0?'Roteiro removido dos salvos.':'Roteiro salvo! Veja em Minha conta › Meus roteiros.');return}
 const dl=e.target.closest('[data-rdel]');if(dl&&confirm('Excluir este roteiro?')){const r=rots().find(x=>x.id===dl.dataset.rdel);if(r&&mineOrAdmin(r)){S.rot[slug]=rots().filter(x=>x!==r);save();renderRot();renderInfo();observeAnim();toast('Roteiro excluído.')}}
});
/* ---- cliques globais, atalhos e voltar ao topo ---- */
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-help]');if(b){RCConta.openHelp(b.dataset.help);return}
 b=e.target.closest('#nav [data-open]');if(b){RCConta.drawer(b.dataset.open);return}
 b=e.target.closest('[data-df]');if(b){dF=b.dataset.df;renderDestinos();return}
 b=e.target.closest('[data-favp]');if(b){e.stopPropagation();if(!RC.need('favoritar locais'))return;const on=RC.toggleFav(b.dataset.favp);renderDGrid();if(b.dataset.favp===slug)renderHero();toast(on?'Adicionado aos favoritos':'Removido dos favoritos');return}
 b=e.target.closest('[data-view]');if(b){openView(b.dataset.view);return}
 b=e.target.closest('[data-jump]');if(b){document.querySelector(b.dataset.jump).scrollIntoView({behavior:reduce?'auto':'smooth'});return}
 b=e.target.closest('[data-fopen]');if(b){if(b.dataset.fopen==='newrot')openRot();else RCConta.drawer(b.dataset.fopen);return}
 b=e.target.closest('[data-resrep]');if(b&&RC.can('admin')){const r=S.rep.find(x=>x.id===b.dataset.resrep);if(r){r.resolvida=true;save();renderAdmin();toast('Denúncia marcada como resolvida.')}return}
 b=e.target.closest('[data-delrep]');if(b&&RC.can('admin')&&confirm('Excluir esta denúncia?')){S.rep=S.rep.filter(x=>x.id!==b.dataset.delrep);save();renderAdmin();toast('Denúncia excluída.');return}
});
document.addEventListener('input',e=>{if(e.target.id==='dQ'){dQ=e.target.value;dLim=8;renderDGrid()}});
$('#rev-sort').addEventListener('change',e=>{revSort=e.target.value;renderRevs()});$('#rev-more').addEventListener('click',()=>{revLimit+=4;renderRevs()});

$('#btn-create').addEventListener('click',()=>RCConta.openPlace());
const lprog=$('#l-prog');addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;lprog.style.width=(h>0?scrollY/h*100:0)+'%'},{passive:true});
const toTop=$('#to-top');addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>700),{passive:true});toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduce?'auto':'smooth'}));

/* destaque da seção atual no menu do local */
const links=$$('.lnav a');
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
$$('.lsec').forEach(s=>io2.observe(s));
/* revelar ao rolar */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));
window.__rcAtualizou=()=>{mergeUserPlaces();renderAll()};
window.RCLocalPagina={openView,openRot};if(qp.get('novoRoteiro'))setTimeout(openRot,400);
applyTema(true);renderAll();
})();

}
