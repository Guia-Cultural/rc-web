/* ============================================================
   Conta global — modal "Minha conta", cadastro de local, ajuda e visualização.
   Extraído do script do Local: agora pertence à NAVBAR e funciona em todas as telas.
   ============================================================ */
import { ouvirSempre, intervaloSempre } from '@/utils/executarLegado'

const __ouvir = (alvo, tipo, fn, op) => ouvirSempre(alvo, tipo, fn, op)
const __intervalo = (fn, ms) => intervaloSempre(fn, ms)

export default function iniciarContaGlobal() {
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const ico=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
 // login, menu do usuário e ações abrem DENTRO desta tela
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
const qp=new URLSearchParams("");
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
let tema=PLACES[slug].tema,front=$('#bg-a'),back=$('#bg-b');
const P=()=>({...PLACES[slug],...(S.edit[slug]||{})});
const T=()=>THEMES[tema];
const nowMs=Date.now();
const revs=()=>S.rev[slug]||(S.rev[slug]=PLACES[slug].rev.map((r,i)=>({id:'s'+i,a:r[0],n:r[1],t:r[2],ts:nowMs-r[3]*60000})),save(),S.rev[slug]);
const fbs=()=>S.fb[slug]||(S.fb[slug]=PLACES[slug].fb.map((r,i)=>({id:'f'+i,a:r[0],r:r[1],t:r[2],ts:nowMs})),save(),S.fb[slug]);
const ago=RC.ago;const toast=m=>RC.toast(m);
const mineOrAdmin=x=>{const u=me();return !!u&&(u.role==='admin'||x.uid===u.id)};


/* ===================== TUDO ABRE DENTRO DESTA TELA ===================== */
const stBadge=x=>`<span class="xst ${x==='aprovado'?'a':x==='pendente'?'p':'r'}">${({aprovado:'Aprovado',pendente:'Em análise',reprovado:'Reprovado'})[x]||x}</span>`;
const nameOfPlace=k=>(RC.placeInfo(k)||{n:k}).n;

/* ---- ajustes para rodar fora da tela Local ---- */
const renderAll=()=>window.__rcAtualizou&&window.__rcAtualizou(),renderHero=renderAll,renderDestinos=renderAll,renderRot=renderAll,observeAnim=()=>{};
const goPlace=k=>window.__irPara('/local?local='+k);
const openView=k=>window.RCLocalPagina?window.RCLocalPagina.openView(k):window.__irPara('/local?local='+k);
const openRot=()=>window.RCLocalPagina?window.RCLocalPagina.openRot():window.__irPara('/local?novoRoteiro=1');
const fieldErr=(f,k,m)=>{const e=f.querySelector('[data-for='+k+']');if(e)e.textContent=m||''};
/* ---- Painel "Minha conta" ---- */
const dr=$('#drawer'),DR=[['dados','Meus dados','user',1],['lugares','Lugares para conhecer','heart',1],['roteiros','Meus roteiros','map',1],['historias','Minhas histórias','pen',1],['cadastrar','Cadastrar local','plus',2],['locais','Meus locais','pin',2],['seguranca','Segurança','lock',1]];
let drTab='dados';
/* Desenha er */
function drawer(tab){
 tab=({favoritos:'lugares',atividades:'dados',plano:'dados'})[tab]||tab;
 const L=LVL[RC.role()];let t=DR.find(d=>d[0]===tab);
 if(L<1){RC.openAuth('entrar','acessar a sua conta');return}
 if(!t||L<t[3])t=DR[0];
 drTab=t[0];drawRender();if(!dr.open)dr.showModal();
}
/* Desenha render */
function drawRender(){
 const L=LVL[RC.role()],u=me();if(!DR.find(d=>d[0]===drTab&&L>=d[3]))drTab='dados';const cur=DR.find(d=>d[0]===drTab);
 $('#dr-tabs').innerHTML=DR.filter(d=>L>=d[3]).map(d=>`<button type="button" role="tab" data-drt="${d[0]}" aria-selected="${d[0]===drTab}">${ico(d[2])}${d[1]}</button>`).join('')+(L>=3?`<button type="button" data-goadmin>${ico('shield')}Área do administrador</button>`:'');
 $('#dr-av').textContent=u?u.nome[0].toUpperCase():'?';$('#dr-t').textContent=u?u.nome:'Visitante';$('#dr-r').textContent=RC.ROLE_LABEL[RC.role()];
 $('#dr-h').innerHTML=ico(cur[2])+cur[1];$('#dr-b').innerHTML=DRR[drTab]();
}
/* Abre admin area */
function openAdminArea(){if(RC.role()!=='admin')return;const h=$('#adm-area');h.innerHTML='';const f=document.createElement('iframe');f.title='Área do administrador';f.style.cssText='border:0;width:100%;height:100%;display:block';f.srcdoc=$('#admSrc').textContent.replace(/<\\\/script/g,'</script');h.appendChild(f);if(dr.open)dr.close();h.hidden=false;document.documentElement.style.overflow='hidden'}
window.addEventListener('message',e=>{if(e.data==='rc-admin-close'){location.reload()}else if(e.data==='rc-admin-logout'){RC.logout();location.reload()}});
/* acompanhamento da análise do cadastro (nativo) */
const jg=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
/* Observa places */
function watchPlaces(){let u=null;try{u=me()}catch(e){}if(!u||u.role!=='morador')return;const k='rc_seen_'+u.id,seen=jg(k,{});let msg='',chg=false;
 RC.userPlaces().filter(p=>p.owner===u.id).forEach(p=>{const prev=seen[p.slug]||'pendente';if(p.status!==prev){chg=true;msg=p.status==='aprovado'?`Seu local “${p.n}” foi APROVADO e já está no site!`:p.status==='reprovado'?`Seu local “${p.n}” foi REPROVADO: ${p.motivo||'sem motivo informado'}.`:msg}seen[p.slug]=p.status});
 try{localStorage.setItem(k,JSON.stringify(seen))}catch(e){}
 if(chg){try{mergeUserPlaces();renderAll()}catch(e){}if(dr.open&&drTab==='locais')drawRender();if(msg)toast(msg)}}
__intervalo(watchPlaces,2000);window.addEventListener('storage',watchPlaces);setTimeout(watchPlaces,600);
/* Histórias de outras pessoas que o usuário salvou na página do blog */
const salvasDoBlog=()=>{try{const d=JSON.parse(localStorage.getItem('rc_blog_v4'))||{};return (d.posts||[]).filter(p=>d.saved&&d.saved[p.id]&&!p.own)}catch(e){return []}};
const DRR={
 roteiros(){const u=me(),r=RC.route().map(k=>RC.placeInfo(k)).filter(Boolean),saved=u?Object.entries(S.rot).flatMap(([k,a])=>a.filter(x=>(x.likers||[]).includes(u.id)).map(x=>({...x,k}))):[];
  return (r.length?`<h4 class="sec-h" style="margin-top:0">Locais no meu roteiro · ${r.length}</h4><ol class="dr-list">${r.map((p,i)=>`<li class="dr-item"><span class="grow"><b>${i+1}. ${esc(p.n)}</b><small>${esc(p.l)} · ${esc(p.p)}</small></span><button type="button" class="btn xs" data-dplace="${esc(p.s)}">Abrir</button><button type="button" class="btn danger xs" data-rmroute="${esc(p.s)}">${ico('trash')}Remover</button></li>`).join('')}</ol>`:'')
  +`<h4 class="sec-h"${r.length?'':' style="margin-top:0"'}>Meus roteiros · ${(window.RCDados?RCDados.listarRoteiros():[]).length}</h4>`+((window.RCDados&&RCDados.listarRoteiros().length)?`<ul class="dr-list">${RCDados.listarRoteiros().map(x=>`<li class="dr-item"><span class="grow"><b>${esc(x.titulo||('Roteiro para '+x.destino))}</b><small>${esc(x.destino||'')} · ${esc(x.dias||'')} dia(s) · ${(x.atracoes||[]).length} atrações</small></span><button type="button" class="btn danger xs" data-rmmyrot="${esc(x.id)}">${ico('trash')}Remover</button></li>`).join('')}</ul>`:'<p class="dr-empty">Você ainda não criou roteiros. Monte um na tela <b>Roteiros</b> e use <b>Adicionar à minha conta</b>.</p>')+`<h4 class="sec-h">Roteiros salvos de outras pessoas</h4>`+(u?(saved.length?`<ul class="dr-list">${saved.map(x=>`<li class="dr-item"><span class="grow"><b>${esc(x.titulo)}</b><small>${esc(nameOfPlace(x.k))} · ${esc(x.dur)} · por ${esc(x.a)}</small></span><button type="button" class="btn xs" data-dplace="${esc(x.k)}">Abrir local</button><button type="button" class="btn danger xs" data-unsaverot="${esc(x.k)}|${esc(x.id)}">${ico('trash')}</button></li>`).join('')}</ul>`:'<p class="dr-empty">Você ainda não salvou roteiros. Use <b>Salvar roteiro</b> na seção Roteiros.</p>'):'<p class="hint">Entre na conta para salvar roteiros. <button type="button" class="linkbtn" data-auth="entrar">Entrar</button></p>')},
 dados(){const u=me(),pt=u.nome.split(' '),pn=pt.shift(),sn=pt.join(' '),demo=u.id.startsWith('demo-');return `<form class="lform" id="fDados" novalidate><div class="pgrid">
   <label>Nome<input name="nome" value="${esc(pn)}"><span class="err" data-for="nome"></span></label><label>Sobrenome<input name="sobrenome" value="${esc(sn)}"></label>
   <label class="full">E-mail<input value="${esc(u.email)}" readonly></label>
   <label class="full">Senha<input value="••••••••" readonly aria-describedby="pwh"><span class="hint" id="pwh">Por segurança a senha é guardada criptografada e não pode ser exibida. <button type="button" class="linkbtn" data-drt="seguranca">Alterar senha</button> · <button type="button" class="linkbtn" data-forgot>Esqueci a senha</button></span></label>
   <label>Cidade<input name="cidade" value="${esc(u.cidade)}"></label><label>UF<input name="uf" maxlength="2" value="${esc(u.uf)}" style="text-transform:uppercase"></label>
   <p class="err full" id="dadosErr" role="alert"></p><div class="full"><button class="btn" type="submit">Salvar alterações</button></div></div></form>
  <h4 class="sec-h">Sessão e conta</h4><div style="display:flex;gap:.6rem;flex-wrap:wrap"><button type="button" class="btn ghost" data-logout>${ico('logout')}Sair</button><button type="button" class="btn danger" data-delacc ${demo?'disabled':''}>${ico('trash')}Excluir conta</button></div>${demo?'<p class="hint" style="margin-top:.6rem">As contas de teste não podem ser excluídas (crie uma conta nova para testar).</p>':''}
  <div id="delBox" class="dr-item" hidden style="flex-direction:column;align-items:stretch;gap:.5rem;margin-top:.8rem"><b>Excluir conta permanentemente</b><small>A exclusão é <b>permanente</b> e não pode ser desfeita: seus dados, lugares e roteiros serão apagados. Para confirmar, digite <b>excluir</b>.</small><input id="delTxt" placeholder="Digite: excluir" autocomplete="off"><div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn danger" id="delOk" disabled>Excluir definitivamente</button><button type="button" class="btn ghost" data-delcancel>Cancelar</button></div></div>`},
 lugares(){const l=RC.favs().map(k=>RC.placeInfo(k)).filter(Boolean);return l.length?`<ul class="dr-list">${l.map(p=>`<li class="dr-item"><span class="grow"><b>${esc(p.n)}</b><small>${esc(p.l)} · ${esc(p.p)}</small></span><button type="button" class="btn xs" data-dplace="${esc(p.s)}">Abrir</button><button type="button" class="btn danger xs" data-unfav="${esc(p.s)}">${ico('trash')}Remover</button></li>`).join('')}</ul>`:'<p class="dr-empty">Sua lista está vazia.<br>Abra um local e clique em <b>Favoritar</b> para guardá-lo aqui.</p>'},
 historias(){const u=me(),st=RC.stories().filter(x=>x.uid===u.id),sv=salvasDoBlog(),
   rv=Object.entries(S.rev).flatMap(([k,a])=>a.filter(x=>x.uid===u.id).map(x=>({k,id:x.id,h:`Avaliou ${nameOfPlace(k)} com ${x.n} ★`,d:x.t,t:x.ts}))),
   tp=Object.entries(S.fb).flatMap(([k,a])=>a.filter(x=>x.uid===u.id).map(x=>({k,id:x.id,h:`Dica em ${nameOfPlace(k)}`,d:x.t,t:x.ts}))),fb=rv.concat(tp).sort((a,b)=>b.t-a.t);
  return `<div class="story-cta"><p class="hint">As histórias são criadas na página do blog, onde dá para escolher categoria, foto e roteiro.</p><a class="btn" href="/blog#escrever">${ico('pen')}Contar minha história</a></div>
   <h4 class="sec-h">Minhas histórias · ${st.length}</h4>`+(st.length?`<ul class="dr-list">${st.map(x=>`<li class="dr-item"><span class="grow"><b>${esc(x.titulo)}</b><small>${ago(x.ts)} · ${esc(x.texto.slice(0,90))}</small></span><button type="button" class="btn danger xs" data-delhist="${esc(x.id)}">${ico('trash')}</button></li>`).join('')}</ul>`:'<p class="dr-empty">Você ainda não publicou histórias.</p>')
   +`<h4 class="sec-h">Histórias de outras pessoas · ${sv.length}</h4>`+(sv.length?`<ul class="dr-list">${sv.map(p=>`<li class="dr-item"><span class="grow"><b>${esc(p.t)}</b><small>${esc(p.a)} · ${esc(p.loc||'')}</small></span><a class="btn xs" href="/blog#post-${p.id}">Ler</a></li>`).join('')}</ul>`:'<p class="dr-empty">Você ainda não salvou histórias de outras pessoas. Use o ícone de salvar no blog.</p>')},
 cadastrar(){return `<p class="hint" style="margin-bottom:.9rem">Informe nome, categoria, descrição, endereço, localização, horários, fotos e contato. Ao enviar, o cadastro segue para a <b>análise do administrador</b>.</p><button type="button" class="btn" data-newplace>${ico('plus')}Abrir formulário de cadastro</button>`},
 locais(){const u=me(),l=RC.userPlaces().filter(p=>p.owner===u.id);
  return `<div style="margin-bottom:1rem"><button type="button" class="btn" data-newplace>${ico('plus')}Cadastrar novo local</button></div>`+(l.length?`<ul class="dr-list">${l.map(p=>`<li class="dr-item"><span class="grow"><b>${esc(p.n)}</b><small>${esc(p.loc)} · ${esc(RC.THEME_LABEL[p.tema])}</small>${p.status==='pendente'?'<small style="color:#8a6d00;font-weight:800">Aguardando análise do administrador…</small>':''}${p.status==='aprovado'?'<small style="color:#0a7a5b;font-weight:800">Aprovado pelo administrador.</small>':''}${p.status==='reprovado'?`<small style="color:#b3261e;font-weight:800">Reprovado: ${esc(p.motivo||'sem motivo informado')}. Edite e reenvie.</small>`:''}</span>${stBadge(p.status)}<button type="button" class="btn xs" data-dplace="${esc(p.slug)}">Ver</button><button type="button" class="btn ghost xs" data-editplace="${esc(p.slug)}">${ico('pen')}Editar</button><button type="button" class="btn danger xs" data-delplace="${esc(p.slug)}">${ico('trash')}Remover</button></li>`).join('')}</ul>`:'<p class="dr-empty">Você ainda não cadastrou locais.</p>')},
 seguranca(){return `<form class="lform" id="fPw" novalidate><h4 class="sec-h" style="margin-top:0">Alterar senha</h4>
   <label>Senha atual<input name="atual" type="password" autocomplete="current-password"><span class="err" data-for="atual"></span></label><label>Nova senha<input name="nova" type="password" autocomplete="new-password"><span class="err" data-for="nova"></span></label><label>Confirmar nova senha<input name="conf" type="password" autocomplete="new-password"><span class="err" data-for="conf"></span></label>
   <button class="btn" type="submit">Salvar nova senha</button></form>`}
};
dr.addEventListener('click',e=>{const t=e.target;let b;
 if(t.closest('[data-goadmin]')){window.__irPara('/admin');return}
 if(t.closest('[data-forgot]')){dr.close();RC.openAuth('recuperar');return}
 if(t.closest('[data-delacc]')){$('#delBox').hidden=false;$('#delTxt').focus();return}
 if(t.closest('[data-delcancel]')){$('#delBox').hidden=true;$('#delTxt').value='';$('#delOk').disabled=true;return}
 if(t.closest('#delOk')){if($('#delTxt').value.trim().toLowerCase()!=='excluir')return;dr.close();RC.deleteUser(me().id);toast('Conta excluída permanentemente.');return}
 b=t.closest('[data-delhist]');if(b&&confirm('Excluir esta história?')){RC.saveStories(RC.stories().filter(x=>x.id!==b.dataset.delhist));drawRender();toast('História excluída.');return}
 b=t.closest('[data-delrv]');if(b&&confirm('Excluir este feedback?')){const[k,id]=b.dataset.delrv.split('|');S.rev[k]=(S.rev[k]||[]).filter(x=>x.id!==id);S.fb[k]=(S.fb[k]||[]).filter(x=>x.id!==id);save();drawRender();renderAll();toast('Feedback excluído.')}
});
dr.addEventListener('input',e=>{if(e.target.id==='delTxt')$('#delOk').disabled=e.target.value.trim().toLowerCase()!=='excluir'});
dr.addEventListener('submit',e=>{const f=e.target;if(f.id!=='fHist')return;const el=f.elements,u=me(),ti=el.titulo.value.trim(),tx=el.texto.value.trim();fieldErr(f,'titulo','');fieldErr(f,'texto','');
 if(ti.length<3)return fieldErr(f,'titulo','Dê um título à história.');if(tx.length<20)return fieldErr(f,'texto','Conte um pouco mais (mínimo 20 caracteres).');
 RC.saveStories([{id:'h'+Date.now(),uid:u.id,a:u.nome,titulo:ti,texto:tx,ts:Date.now()}].concat(RC.stories()));drawRender();toast('História publicada no blog!')});
dr.addEventListener('click',async e=>{
 if(e.target.closest('.dr-x')||e.target===dr){dr.close();return}
 let rb=e.target.closest('[data-rmroute]');if(rb){RC.toggleRoute(rb.dataset.rmroute);drawRender();toast('Removido do seu roteiro.');return}
 rb=e.target.closest('[data-unsaverot]');if(rb){const[k,id]=rb.dataset.unsaverot.split('|'),r=(S.rot[k]||[]).find(x=>x.id===id),u=me();if(r&&u){r.likers=(r.likers||[]).filter(x=>x!==u.id);save();drawRender();if(k===slug)renderRot();toast('Roteiro removido dos salvos.')}return}
 let b=e.target.closest('[data-drt]');if(b){drTab=b.dataset.drt;drawRender();return}
 b=e.target.closest('[data-dplace]');if(b){dr.close();goPlace(b.dataset.dplace,e);return}
 b=e.target.closest('[data-unfav]');if(b){RC.toggleFav(b.dataset.unfav);drawRender();renderHero();toast('Removido dos favoritos.');return}
 if(e.target.closest('[data-newplace]')){dr.close();openPlace();return}
 b=e.target.closest('[data-editplace]');if(b){dr.close();openPlace(b.dataset.editplace);return}
 b=e.target.closest('[data-delplace]');if(b&&confirm('Excluir este local? Esta ação não pode ser desfeita.')){const k=b.dataset.delplace;RC.savePlaces(RC.userPlaces().filter(p=>p.slug!==k));mergeUserPlaces();if(slug===k)goPlace(SEEDKEYS[0]);drawRender();renderDestinos();toast('Local excluído.');return}
 if(e.target.closest('[data-logout]')){dr.close();RC.logout();toast('Você saiu da conta.');return}
 
 if(e.target.closest('[data-auth]')){dr.close();return}
 if(e.target.closest('[data-cepd]')){const f=$('#fDados').elements,m=$('#cepd');m.textContent='Consultando…';const r=await RC.lookupCep(f.cep.value);if(r.ok){f.cidade.value=r.cidade;f.uf.value=r.uf;f.cidade.readOnly=f.uf.readOnly=true;dr._cepOk=true;m.textContent=`Localidade confirmada: ${r.cidade}/${r.uf}.`}else{dr._cepOk=false;m.textContent=r.error}}
});
dr.addEventListener('input',e=>{if(e.target.name==='cep'&&e.target.form&&e.target.form.id==='fDados'){e.target.value=RC.maskCep(e.target.value);dr._cepOk=false;const f=e.target.form.elements;f.cidade.readOnly=f.uf.readOnly=false}});
dr.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,el=f.elements;
 if(f.id==='fDados'){fieldErr(f,'nome','');$('#dadosErr').textContent='';const nome=(el.nome.value+' '+el.sobrenome.value).trim().replace(/\s+/g,' ');
  if(nome.length<3||!/\s/.test(nome))return fieldErr(f,'nome','Informe nome e sobrenome.');
  if(!el.cidade.value.trim()||!/^[A-Za-z]{2}$/.test(el.uf.value.trim()))return($('#dadosErr').textContent='Informe cidade e UF (ou use o CEP).');
  const u=me(),patch={nome,cidade:el.cidade.value.trim(),uf:el.uf.value.trim().toUpperCase()};if(dr._cepOk!==undefined)patch.cepOk=dr._cepOk;
  if(u.role!=='admin'&&el.nativo){patch.nativo=el.nativo.checked;patch.role=el.nativo.checked?'morador':'usuario'}
  RC.updateUser(u.id,patch);toast('Dados atualizados.')}
 if(f.id==='fPlano'){fieldErr(f,'perfil','');if(!el.perfil.value)return fieldErr(f,'perfil','Escolha um perfil de interesse.');
  const p={perfil:el.perfil.value,preco:el.preco.value,cidade:el.cidade.value.trim(),ts:Date.now()};p.items=RC.recommend(p).map(x=>x.s);RC.savePlan(p);drawRender();toast('Plano criado com '+p.items.length+' locais!')}
 if(f.id==='fPw'){['atual','nova','conf'].forEach(k=>fieldErr(f,k,''));if(!el.atual.value)return fieldErr(f,'atual','Informe a senha atual.');if(el.nova.value!==el.conf.value)return fieldErr(f,'conf','As senhas não conferem.');
  const r=await RC.changePassword(me().id,el.atual.value,el.nova.value);if(!r.ok)return fieldErr(f,r.field==='nova'?'nova':'atual',r.error);f.reset();toast('Senha alterada com sucesso.')}
});
/* ---- Cadastrar / editar local ---- */
const fp=$('#f-place'),pe=fp.elements,DAYSN=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];let plPhotos=[],plEdit=null;
$('#pl-days').innerHTML=DAYSN.map((d,i)=>`<div class="day"><b>${d}</b><input type="time" name="o${i}" value="09:00" aria-label="Abre ${d}"><input type="time" name="c${i}" value="17:00" aria-label="Fecha ${d}"><label class="ckl"><input type="checkbox" name="x${i}">Fechado</label></div>`).join('');
const plPh=()=>{$('#pl-photos').innerHTML=plPhotos.map((x,i)=>`<figure><img src="${x}" alt="Foto ${i+1}"><button type="button" data-rmph="${i}" aria-label="Remover foto ${i+1}">${ico('x')}</button></figure>`).join('')};
/* Abre place */
function openPlace(editSlug){
 if(!RC.need('cadastrar locais','morador'))return;const u=me(),off=RC.catsOff();
 fp.reset();plPhotos=[];plEdit=null;$('#pl-err').textContent='';$$('[data-for]',fp).forEach(x=>x.textContent='');$('#pl-geo-msg').textContent='';
 $('#pl-days').style.opacity=1;$('#pl-days').style.pointerEvents='';
 $('#pl-t').innerHTML=ico('plus')+'Cadastrar local';$('#pl-send').textContent='Enviar cadastro';
 $('#pl-note').textContent=u.role==='admin'?'Como administrador, o local é publicado imediatamente.':'Seu cadastro fica "em análise" até a equipe aprovar. Acompanhe em Minha conta › Meus locais.';
 let r=null;if(editSlug){r=RC.userPlaces().find(p=>p.slug===editSlug);if(!r||(r.owner!==u.id&&u.role!=='admin')){toast('Você não pode editar esse local.');return}plEdit=r}
 pe.tema.innerHTML='<option value="">Selecione</option>'+ORDER.filter(id=>!off.includes(id)||(r&&r.tema===id)).map(id=>`<option value="${id}">${THEMES[id].label}</option>`).join('');
 if(r){$('#pl-t').innerHTML=ico('pen')+'Editar local';$('#pl-send').textContent='Salvar alterações';const c=r.contato||{};
  pe.nome.value=r.n;pe.tema.value=r.tema;pe.pago.value=r.pago?'1':'0';pe.priceTxt.value=r.priceTxt||'';pe.desc.value=r.desc;
  pe.end.value=(r.end||'').split(' – ')[0];const lc=(r.loc||'').split(', ');pe.cidade.value=lc[0]||'';pe.uf.value=(lc[1]||'').toUpperCase();if(r.coords){pe.lat.value=r.coords.lat;pe.lng.value=r.coords.lng}
  const h=r.h||[];if(h.length&&h.every(x=>x==='24h')){pe.h24.checked=true;$('#pl-days').style.opacity=.4;$('#pl-days').style.pointerEvents='none'}else h.forEach((x,i)=>{if(!x)pe['x'+i].checked=true;else if(Array.isArray(x)){pe['o'+i].value=x[0];pe['c'+i].value=x[1]}});
  (r.dest||[]).forEach((d,i)=>pe['d'+(i+1)]&&(pe['d'+(i+1)].value=d));['melhor','dur','ideal','acess'].forEach(k=>pe[k].value=r[k]||'');pe.tel.value=c.tel||'';pe.email.value=c.email||'';pe.site.value=c.site||'';plPhotos=[...(r.photos||[])]}
 plPh();$('#dlg-place').showModal();
}
$('#pl-photos').addEventListener('click',e=>{const b=e.target.closest('[data-rmph]');if(b){plPhotos.splice(+b.dataset.rmph,1);plPh()}});
$('#pl-fotos').addEventListener('change',async e=>{fieldErr(fp,'fotos','');for(const file of [...e.target.files]){if(plPhotos.length>=4){fieldErr(fp,'fotos','Máximo de 4 fotos.');break}try{plPhotos.push(await RC.resizeImage(file,900,.76))}catch(x){fieldErr(fp,'fotos',x.message)}}e.target.value='';plPh()});
pe.cep.addEventListener('input',()=>pe.cep.value=RC.maskCep(pe.cep.value));
$('#pl-cep').onclick=async()=>{const r=await RC.lookupCep(pe.cep.value);if(!r.ok){fieldErr(fp,'end',r.error);return}fieldErr(fp,'end','');pe.cidade.value=r.cidade;pe.uf.value=r.uf;if(!pe.end.value)pe.end.value=[r.logradouro,r.bairro].filter(Boolean).join(', ');toast('Endereço preenchido pelo CEP.')};
$('#pl-geo').onclick=()=>{const m=$('#pl-geo-msg');if(!navigator.geolocation){m.textContent='Seu navegador não oferece geolocalização.';return}m.textContent='Obtendo localização…';
 navigator.geolocation.getCurrentPosition(p=>{pe.lat.value=p.coords.latitude.toFixed(5);pe.lng.value=p.coords.longitude.toFixed(5);m.textContent='Localização preenchida.'},x=>m.textContent=x.code===1?'Permissão negada. Digite as coordenadas.':'Não foi possível obter a localização.',{timeout:8000})};
pe.h24.addEventListener('change',()=>{$('#pl-days').style.opacity=pe.h24.checked?.4:1;$('#pl-days').style.pointerEvents=pe.h24.checked?'none':''});
$('#pl-copy').onclick=()=>{for(let i=0;i<7;i++){if(i===1)continue;pe['o'+i].value=pe.o1.value;pe['c'+i].value=pe.c1.value;pe['x'+i].checked=pe.x1.checked}toast('Horário copiado para todos os dias.')};
fp.addEventListener('submit',e=>{e.preventDefault();if(!RC.need('cadastrar locais','morador'))return;const u=me(),admin=u.role==='admin';$('#pl-err').textContent='';let bad=null;
 const chk=(k,ok,m)=>{fieldErr(fp,k,ok?'':m);if(!ok&&!bad)bad=pe[k]||fp};
 const nome=pe.nome.value.trim(),desc=pe.desc.value.trim(),cidade=pe.cidade.value.trim(),uf=pe.uf.value.trim().toUpperCase(),site=pe.site.value.trim();
 chk('nome',nome.length>=3,'Informe o nome do local.');chk('tema',!!pe.tema.value,'Escolha o estilo do local.');chk('desc',desc.length>=30,'Descreva o local (mín. 30 caracteres).');
 chk('end',pe.end.value.trim().length>=3,'Informe o endereço.');chk('cidade',cidade.length>=2,'Informe a cidade.');chk('uf',/^[A-Z]{2}$/.test(uf),'UF com 2 letras.');
 chk('email',!pe.email.value||RC.emailOk(pe.email.value),'E-mail inválido.');chk('site',!site||/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(site),'Use um endereço começando com https://');
 const h=[];let hErr='';for(let i=0;i<7;i++){if(pe.h24.checked){h.push('24h');continue}if(pe['x'+i].checked){h.push(null);continue}const o=pe['o'+i].value,c=pe['c'+i].value;if(!o||!c||o>=c)hErr=`Revise o horário de ${DAYSN[i]} (abre antes de fechar).`;h.push([o,c])}
 if(!pe.h24.checked&&h.every(x=>x===null))hErr='Informe ao menos um dia de funcionamento.';fieldErr(fp,'horarios',hErr);if(hErr&&!bad)bad=$('#pl-days');
 const lat=pe.lat.value.trim().replace(',','.'),lng=pe.lng.value.trim().replace(',','.');let coords=null;if(lat||lng){if(isNaN(+lat)||isNaN(+lng)||Math.abs(+lat)>90||Math.abs(+lng)>180){$('#pl-geo-msg').textContent='Coordenadas inválidas.';if(!bad)bad=pe.lat}else coords={lat:+lat,lng:+lng}}
 if(bad){bad.focus&&bad.focus();return}
 const dest=[pe.d1.value,pe.d2.value,pe.d3.value].map(x=>x.trim()).filter(Boolean),ps=RC.userPlaces(),k=plEdit?plEdit.slug:'u-'+RC.slug(nome)+'-'+Math.random().toString(36).slice(2,6);
 const rec={...(plEdit||{}),slug:k,owner:plEdit?plEdit.owner:u.id,status:admin?'aprovado':'pendente',tema:pe.tema.value,n:nome,loc:`${cidade}, ${uf}`,pago:pe.pago.value==='1',priceTxt:pe.priceTxt.value.trim(),tag:desc.split(/[.!?]/)[0].slice(0,90),desc,dest,melhor:pe.melhor.value.trim(),dur:pe.dur.value.trim(),ideal:pe.ideal.value.trim(),acess:pe.acess.value.trim(),end:`${pe.end.value.trim()} – ${cidade}/${uf}`,h,photos:plPhotos,contato:{tel:pe.tel.value.trim(),email:pe.email.value.trim(),site},coords,created:plEdit?plEdit.created:Date.now(),updated:Date.now()};
 const i=ps.findIndex(p=>p.slug===k);i>=0?ps[i]=rec:ps.unshift(rec);
 if(!RC.savePlaces(ps)){$('#pl-err').textContent='Não foi possível salvar: armazenamento cheio. Remova algumas fotos e tente de novo.';return}
 $('#dlg-place').close();mergeUserPlaces();
 if(admin)goPlace(k);else{renderAll();toast(plEdit?'Local atualizado (volta para análise).':'Cadastro enviado para análise. Obrigado!');drawer('locais')}});
/* ---- Ajuda: sobre, perguntas, guia, contato e termos ---- */
const FAQ=[['Preciso pagar para usar o Rota Cultural?','Não. Explorar locais, favoritar, avaliar e escrever dicas são gratuitos.'],['Como crio minha conta?','Clique em Cadastrar no topo, informe nome, e-mail, CPF, CEP e uma senha com letras e números. A sua localidade é confirmada pelo CEP.'],['Esqueci minha senha. E agora?','Na janela Entrar, clique em Esqueci a senha, informe o e-mail e o código de verificação e crie uma nova senha.'],['Para que serve o CPF?','Evitar contas duplicadas. Ele é guardado de forma protegida e nunca aparece para outras pessoas.'],['O que é um morador nativo?','Pessoa que mora na cidade e quer compartilhar dicas locais. Moradores nativos podem escrever dicas de morador e cadastrar locais.'],['Como cadastro um local?','Entre como morador nativo, abra Cadastrar local no menu do usuário e preencha os dados. A equipe analisa antes de publicar.'],['Por que meu local está "em análise"?','Todo local cadastrado por moradores passa por aprovação. Você acompanha o status em Minha conta › Meus locais.'],['Encontrei uma informação errada. Como aviso?','Na página do local, use Reportar um problema. A equipe recebe e analisa sua denúncia.'],['O que muda quando escolho um estilo?','A tela inteira ganha o clima do estilo (foto, cores e detalhes) e mostra um local desse estilo. A navbar e o rodapé não mudam.'],['Como excluo minha conta?','Em Minha conta › Segurança, use Excluir minha conta.']];
const HT=[['sobre','Sobre nós'],['faq','Perguntas'],['ajuda','Como funciona'],['contato','Fale conosco'],['termos','Termos de uso']];let hTab='sobre';
const sHref=k=>k==='wa'?`https://wa.me/${RC.config.whatsapp||''}?text=${encodeURIComponent(RC.config.whatsappText)}`:RC.config.social[k];
const HB={
 sobre:()=>`<p>O <b>Rota Cultural</b> reúne eventos, museus, pontos turísticos e gastronomia local em um só lugar, para você economizar tempo, planejar melhor e viver uma experiência cultural acessível.</p>
  <h4>O problema</h4><p>As informações ficam espalhadas entre redes sociais e sites de turismo, e os espaços de menor porte quase não aparecem. Só 29,6% dos municípios brasileiros têm museus (IBGE).</p>
  <h4>Nossa resposta</h4><p>Uma plataforma única para descobrir atrações e experiências alinhadas ao seu perfil, seja você turista ou morador.</p>`,
 faq:()=>FAQ.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''),
 ajuda:()=>`<h4>${ico('user')} Criar conta e entrar</h4><ol><li>Clique em <b>Cadastrar</b> no topo.</li><li>Preencha nome, e-mail, CPF, CEP e senha.</li><li>Confirme a localidade e aceite os termos.</li></ol>
  <h4>${ico('heart')} Favoritar e avaliar</h4><ol><li>Clique em <b>Favoritar</b> no topo do local.</li><li>Em <b>Avaliações</b>, dê uma nota e conte como foi.</li><li>Seus favoritos ficam em Minha conta.</li></ol>
  <h4>${ico('sparkles')} Criar um roteiro</h4><ol><li>Abra <b>Roteiros</b> no topo.</li><li>Escolha perfil, preço e cidade.</li><li>Receba a lista de locais e abra cada um.</li></ol>
  <h4>${ico('plus')} Cadastrar um local</h4><ol><li>Crie a conta como <b>morador nativo</b>.</li><li>Abra <b>Cadastrar local</b> no menu do usuário.</li><li>Envie para análise e acompanhe o status.</li></ol>`,
 contato:()=>`<form class="lform" id="fMsg" novalidate><div class="row2"><label>Nome<input name="nome" autocomplete="name"><span class="err" data-for="nome"></span></label><label>E-mail<input name="email" type="email" autocomplete="email"><span class="err" data-for="email"></span></label></div>
  <label>Assunto<select name="assunto"><option>Dúvida</option><option>Sugestão</option><option>Problema técnico</option><option>Parcerias</option><option>Outro</option></select></label>
  <label>Mensagem<textarea name="texto" maxlength="800" placeholder="Como podemos ajudar?"></textarea><span class="err" data-for="texto"></span></label><button class="btn" type="submit">${ico('mail')}Enviar mensagem</button></form>
  <p class="hint" style="margin-top:1rem">Ou fale pelos nossos canais:</p><div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.4rem"><a class="btn ghost xs" target="_blank" rel="noopener noreferrer" href="${sHref('wa')}">${ico('phone')}WhatsApp</a><a class="btn ghost xs" target="_blank" rel="noopener noreferrer" href="${sHref('ig')}">${ico('image')}Instagram</a><a class="btn ghost xs" target="_blank" rel="noopener noreferrer" href="${sHref('fb')}">${ico('users')}Facebook</a></div>`,
 termos:()=>`<p class="hint">Texto-modelo para o projeto acadêmico. Antes de publicar de verdade, revise com um profissional de direito digital.</p>
  <h4>1. Sua conta</h4><p>Você é responsável pelas informações que fornece e pela segurança da senha.</p><h4>2. Conteúdo publicado</h4><ul><li>Publique apenas experiências reais e informações úteis.</li><li>Não é permitido conteúdo ofensivo, discriminatório ou enganoso, nem expor dados pessoais de terceiros.</li><li>Podemos remover conteúdos que violem estas regras.</li></ul>
  <h4>3. Privacidade (LGPD)</h4><p>Coletamos nome, e-mail, CPF, CEP/cidade e suas atividades para criar a conta, verificar a localidade e personalizar recomendações. O CPF serve apenas para evitar contas duplicadas e não é exibido. Você pode corrigir seus dados e excluir a conta a qualquer momento.</p>
  <h4>4. Informações dos locais</h4><p>Horários, preços e descrições podem mudar. Confirme sempre com o local antes de ir.</p>`};
/* Abre help */
function openHelp(tab){hTab=HT.find(t=>t[0]===tab)?tab:'sobre';helpRender();const d=$('#dlg-help');if(!d.open)d.showModal()}
/* Função de apoio: help render */
function helpRender(){$('#h-t').textContent=HT.find(t=>t[0]===hTab)[1];$('#h-tabs').innerHTML=HT.map(([k,l])=>`<button type="button" role="tab" data-ht="${k}" aria-selected="${k===hTab}">${l}</button>`).join('');$('#h-body').innerHTML=HB[hTab]();if(hTab==='contato'){const u=me(),f=$('#fMsg').elements;if(u){f.nome.value=u.nome;f.email.value=u.email}}}
$('#h-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-ht]');if(b){hTab=b.dataset.ht;helpRender()}});
$('#h-body').addEventListener('submit',e=>{e.preventDefault();const f=e.target,el=f.elements;let bad=null;
 const rules={nome:[el.nome.value.trim().length>=2,'Informe seu nome.'],email:[RC.emailOk(el.email.value),'Informe um e-mail válido.'],texto:[el.texto.value.trim().length>=10,'Escreva uma mensagem (mín. 10 caracteres).']};
 for(const k in rules){fieldErr(f,k,rules[k][0]?'':rules[k][1]);if(!rules[k][0]&&!bad)bad=el[k]}if(bad)return bad.focus();
 RC.push('rc_msgs',{id:'m'+Date.now(),nome:el.nome.value.trim(),email:el.email.value.trim(),assunto:el.assunto.value,texto:el.texto.value.trim(),ts:Date.now(),lida:false,uid:(me()||{}).id||null});
 el.texto.value='';f.insertAdjacentHTML('afterend','<p class="hok" role="status">Mensagem enviada! Responderemos pelo e-mail informado.</p>');toast('Mensagem enviada.')});

__ouvir(document,'click',e=>{const b=e.target.closest('[data-rmmyrot]');if(b){RCDados.removerRoteiro(b.dataset.rmmyrot);drawRender()}});
window.RCConta={drawer,openPlace,openHelp,openView,openRot};
__ouvir(window,'rc:open',e=>{const k=e.detail;if(k==='cadastrar')openPlace();else if(k==='admin')window.__irPara('/admin');else drawer(k)});
__ouvir(document,'click',e=>{
 let b=e.target.closest('[data-help]');if(b){openHelp(b.dataset.help);return}
 b=e.target.closest('[data-view]');if(b){openView(b.dataset.view);return}
 b=e.target.closest('[data-fopen]');if(b){if(b.dataset.fopen==='newrot')openRot();else drawer(b.dataset.fopen);return}
});
})();

}
