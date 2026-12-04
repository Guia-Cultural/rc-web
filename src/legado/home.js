/* ============================================================
   Comportamento legado da tela Home — lógica original do protótipo, isolada neste módulo
   (será substituída por hooks/API conforme a evolução do projeto)
   ============================================================ */
export default function iniciarHome() {

const IMG=window.__IMG;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ico=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
$$('img[data-i]').forEach(i=>i.src=IMG[i.dataset.i]);
// ===== Sobre nós + comunidade + janelas =====
(()=>{
const BLOG_URL='https://claude.ai/artifact/By1BDHKeEvxNvhDRUgWLdk'; // trocar pela rota real da tela do blog
const AS_=n=>IMG[n];
$$('img[data-as]').forEach(i=>i.src=AS_(i.dataset.as));
const gt=m=>{const t=$('#gtoast');t.textContent=m;t.classList.add('show');clearTimeout(gt.k);gt.k=setTimeout(()=>t.classList.remove('show'),2800)};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc2=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const dlg=$('#dlg'),dbody=dlg.querySelector('.dbody');
/* Mostra o item */
function show(html,w){dbody.innerHTML=html;dlg.classList.toggle('wide',!!w);dbody.classList.toggle('np',!!w);if(!dlg.open)dlg.showModal();if(!w){const f=dbody.querySelector('input,textarea');f&&setTimeout(()=>f.focus(),50)}}
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
const EM=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// ----- conta -----
const user=()=>{const u=window.RC&&window.RC.user&&window.RC.user();return u?{...u,n:u.nome,e:u.email}:null};
/* Função de apoio: auth view */
function authView(mode,reason){const r=mode==='register';
 show(`<div class="tabs" role="tablist"><button role="tab" aria-selected="${r}" data-tab="register">Criar conta</button><button role="tab" aria-selected="${!r}" data-tab="login">Entrar</button></div>
 <h2>${r?'Faça parte da comunidade':'Que bom ver você de novo'}</h2><p class="dsub">${reason||(r?'Publique histórias, curta, comente e salve seus lugares favoritos.':'Entre para acessar a comunidade.')}</p>
 <form id="af" data-mode="${mode}" novalidate>${r?'<label>Nome<input name="n" autocomplete="name"><span class="err" data-e="n"></span></label>':''}
 <label>E-mail<input name="e" type="email" autocomplete="email"><span class="err" data-e="e"></span></label>
 <label>Senha<span class="pw"><input name="p" type="password" autocomplete="${r?'new-password':'current-password'}"><button type="button" data-eye aria-label="Mostrar senha"><svg class="i" aria-hidden="true"><use href="#i-eye"/></svg></button></span><span class="err" data-e="p"></span></label>
 <button class="btn wide" type="submit">${r?'Criar minha conta':'Entrar'}</button>
 ${r?'':'<p class="dsub sm"><button type="button" class="lnk2" data-forgot>Esqueci minha senha</button></p>'}
 <p class="dsub sm">${r?'Ao criar a conta você concorda com os <button type="button" class="lnk2" data-dlgb="terms">Termos de uso</button>.':'Ainda não tem conta? <button type="button" class="lnk2" data-tab="register">Criar conta grátis</button>'}</p></form>`)}
/* Desenha auth */
function renderAuth(){return;const u=user(),acts=$('.acts');
 acts.querySelectorAll('a[data-auth]').forEach(a=>a.hidden=!!u);let ac=$('#acct');
 if(u){if(!ac){ac=document.createElement('div');ac.id='acct';ac.className='acct';acts.prepend(ac)}
  ac.innerHTML=`<button class="ab" aria-haspopup="true" aria-expanded="false"><span class="av2">${esc2(u.n[0].toUpperCase())}</span><span class="nm">${esc2(u.n.split(' ')[0])}</span> ▾</button><div class="am"><a href="${BLOG_URL}" target="_blank" rel="noopener"><svg class="i" aria-hidden="true"><use href="#i-users"/></svg> Ir para a comunidade</a><button data-out><svg class="i" aria-hidden="true"><use href="#i-user"/></svg> Sair</button></div>`}
 else if(ac)ac.remove();
 $('#bt-ctas').innerHTML=u?`<a class="btn" href="${BLOG_URL}" target="_blank" rel="noopener">Ir para a comunidade <svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>`:'<button class="btn" data-auth="cadastrar">Criar conta grátis <svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></button><button class="btn ghost" data-auth="entrar">Já tenho conta</button>';
 $$('.bt-lock .btn').forEach(b=>{b.textContent=u?'Abrir a comunidade':'Entrar na comunidade'});typeof fillPlan==='function'&&fillPlan()}
/* Define err */
function setErr(f,k,m){const s=f.querySelector(`[data-e="${k}"]`);s&&(s.textContent=m||'');return !!m}
dlg.addEventListener('click',e=>{const t=e.target;
 const tab=t.closest('[data-tab]');if(tab)return authView(tab.dataset.tab);
 const eye=t.closest('[data-eye]');if(eye){const i=eye.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password';return}
 const db=t.closest('[data-dlgb]');if(db)return view(db.dataset.dlgb);
 if(t.closest('[data-forgot]')){const f=$('#af'),m=f.elements.e.value.trim();if(setErr(f,'e',EM.test(m)?'':'Informe o e-mail da conta.'))return;
  show(`<div class="ok2"><svg class="i" aria-hidden="true"><use href="#i-check"/></svg><h2>Confira seu e-mail</h2><p class="dsub">Enviamos as instruções para redefinir a senha para <b>${esc2(m)}</b>.</p><button class="btn" data-close>Fechar</button></div>`)}});
dlg.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.id==='af'){const r=f.dataset.mode==='register',v=Object.fromEntries(new FormData(f)),us=ls.get('rc_users',[]);
  let bad=false;
  if(r)bad=setErr(f,'n',(v.n||'').trim().length<2?'Informe seu nome.':'')||bad;
  bad=setErr(f,'e',EM.test(v.e)?'':'Informe um e-mail válido.')||bad;
  bad=setErr(f,'p',(v.p||'').length<6?'A senha precisa ter ao menos 6 caracteres.':'')||bad;if(bad)return;
  const em=v.e.trim().toLowerCase(),ex=us.find(u=>u.e===em);let u;
  if(r){if(ex)return setErr(f,'e','Este e-mail já tem conta. Entre na sua conta.');u={n:v.n.trim(),e:em};us.push(u);ls.set('rc_users',us)}
  else{if(!ex)return setErr(f,'e','Não encontramos essa conta. Crie uma conta grátis.');u=ex}
  ls.set('rc_session',u);dlg.close();renderAuth();gt(r?`Conta criada! Bem-vindo(a), ${u.n.split(' ')[0]}.`:`Olá de novo, ${u.n.split(' ')[0]}!`);return}
 if(f.id==='cf'){const v=Object.fromEntries(new FormData(f));let bad=false;
  bad=setErr(f,'n',v.n.trim().length<2?'Informe seu nome.':'')||bad;bad=setErr(f,'e',EM.test(v.e)?'':'Informe um e-mail válido.')||bad;bad=setErr(f,'m',v.m.trim().length<10?'Escreva ao menos 10 caracteres.':'')||bad;if(bad)return;
  show(`<div class="ok2"><svg class="i" aria-hidden="true"><use href="#i-check"/></svg><h2>Mensagem enviada!</h2><p class="dsub">Obrigado, ${esc2(v.n.trim().split(' ')[0])}. Responderemos em <b>${esc2(v.e)}</b>.</p><button class="btn" data-close>Fechar</button></div>`)}});
const FAQ=[['O Rota Cultural é gratuito?','Sim. Explorar destinos, filtrar locais e criar sua conta não custam nada. Locais com entrada paga aparecem com a indicação “Pago”.'],['Como funcionam as recomendações?','Você informa seu perfil de interesse e montamos um plano com lugares alinhados ao seu estilo. Avisamos por e-mail quando ele estiver pronto.'],['Quem pode publicar na comunidade?','A comunidade é exclusiva para contas cadastradas, o que mantém as conversas seguras e respeitosas.'],['Os preços e horários estão atualizados?','Os valores são referenciais. Confirme sempre no canal oficial da atração antes de ir.']];
/* Função de apoio: view */
function view(k){
 if(k==='faq'||k==='help')show(`<h2>${k==='faq'?'Perguntas frequentes':'Central de ajuda'}</h2><p class="dsub">${k==='faq'?'As dúvidas mais comuns sobre o Rota Cultural.':'Encontre respostas rápidas ou fale com a gente.'}</p>${FAQ.map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}<p class="dsub sm">Não achou o que procurava? <button class="lnk2" data-dlgb="contact">Fale conosco</button></p>`);
 else if(k==='terms')show(`<h2>Termos de uso</h2><p class="dsub">Resumo das regras para usar o Rota Cultural.</p><details open><summary>Uso da plataforma</summary><p>O conteúdo é informativo. Valores, horários e disponibilidade devem ser confirmados no canal oficial de cada local.</p></details><details open><summary>Comunidade</summary><p>Seja gentil, fale de experiências reais e não divulgue dados pessoais. Conteúdo ofensivo pode ser removido.</p></details><details><summary>Privacidade</summary><p>Usamos seus dados apenas para criar sua conta, enviar recomendações e melhorar sua experiência.</p></details>`);
 else show(`<h2>Fale conosco</h2><p class="dsub">Conte como podemos ajudar. Respondemos por e-mail.</p><form id="cf" novalidate><label>Nome<input name="n" autocomplete="name"><span class="err" data-e="n"></span></label><label>E-mail<input name="e" type="email" autocomplete="email"><span class="err" data-e="e"></span></label><label>Mensagem<textarea name="m" rows="4"></textarea><span class="err" data-e="m"></span></label><button class="btn wide" type="submit">Enviar mensagem</button></form>`)}
// ----- cliques globais -----
document.addEventListener('click',e=>{
 
 
 const o=e.target.closest('[data-out]');if(o){ls.set('rc_session',null);renderAuth();gt('Você saiu da conta.');return}
 const ab=e.target.closest('.acct .ab');if(ab){const c=ab.parentElement;c.classList.toggle('open');ab.setAttribute('aria-expanded',c.classList.contains('open'));return}
 if(!e.target.closest('.acct'))$('#acct')?.classList.remove('open')});
// ----- teaser do blog -----
const CT=['Históricas','Natureza','Praias','Cidades','Aventura'],CI={Históricas:'x-church',Natureza:'x-fall',Praias:'card-praias',Cidades:'x-rio',Aventura:'surf'};
const TP=[['Lucas Silva','Históricas','Três horas no centro histórico sem gastar nada','Roteiro a pé por igrejas, praças e casarões. Vá cedo: a luz da manhã deixa tudo mais bonito.',41,2],['Bruno Martins','Históricas','O museu pequeno que roubou a cena','Entrada gratuita aos domingos e um acervo que conta a história da cidade em meia hora.',18,4],
['Camila Ribeiro','Natureza','Primeira vez em uma trilha: o que levar','Água, boné, lanche leve e tênis com aderência. Comece por trilhas curtas e avise o trajeto.',33,5],['Juliana Prado','Natureza','Amanhecer no lago vale acordar às 5h','Chegamos no escuro e esperamos o sol tocar as montanhas. O reflexo na água é a recompensa.',19,3],
['Lucas Almeida','Praias','Praia tranquila fora da temporada','Em dia de semana a areia fica quase vazia e os quiosques têm preço mais justo.',12,1],['Ana Paula','Praias','Pôr do sol sem multidão','Caminhe até o fim da orla: a vista é a mesma, só que sem fila para a foto.',16,2],
['Rafael Souza','Cidades','Programas gratuitos para o fim de semana','Museus abertos aos domingos, feiras de artesanato e saraus em praças da cidade.',24,6],['Mariana Silva','Cidades','Um fim de semana a pé na capital','Metrô, centro antigo e um parque para fechar o dia. Dá para fazer tudo sem carro.',21,2],
['Pedro Lima','Aventura','Tirolesa na mata: vale o frio na barriga','Reserve com antecedência, vá de roupa leve e deixe o celular guardado.',27,7],['Larissa Costa','Aventura','Um dia de barco pelos rios da Amazônia','Passeio com guia local, araras no céu e parada em comunidade ribeirinha.',15,3]];
let cat='Todos';
const chips=$('#bt-chips'),stack=$('#bt-stack');
chips.innerHTML=['Todos',...CT].map(c=>`<button data-c="${c}" aria-pressed="${c===cat}">${c}</button>`).join('');
/* Função de apoio: feed */
function feed(){chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));
 const l=(cat==='Todos'?[...TP].sort((a,b)=>b[4]-a[4]):TP.filter(p=>p[1]===cat)),sh=l.slice(0,2),lk=TP.filter(p=>!sh.includes(p)&&p[1]!==sh[0]?.[1])[1]||TP[3];
 stack.innerHTML=[...sh,lk].map((p,i)=>`<article class="bp${i===2?' lk':''}" style="--d:${i*.09}s" data-gate="Entre para ler a história completa e comentar."><div class="ph"><img src="${AS_(CI[p[1]])}" alt="" loading="lazy"><span class="tg">${p[1]}</span></div><div class="bd"><div class="au"><span class="av">${p[0][0]}</span>${p[0]}</div><h4>${esc2(p[2])}</h4><p>${esc2(p[3])}</p><div class="ac"><button data-gate="Crie sua conta para curtir as histórias."><svg class="i" aria-hidden="true"><use href="#i-heart"/></svg> ${p[4]}</button><button data-gate="Entre para comentar e conversar."><svg class="i" aria-hidden="true"><use href="#i-chat"/></svg> ${p[5]}</button><button data-gate="Entre para compartilhar e salvar nos favoritos."><svg class="i" aria-hidden="true"><use href="#i-share"/></svg></button></div></div></article>`).join('')}
chips.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){cat=b.dataset.c;feed()}});
stack.addEventListener('click',e=>{const g=e.target.closest('[data-gate]');if(!g)return;e.stopPropagation();if(user())return window.open(BLOG_URL,'_blank','noopener');authView('register',g.dataset.gate)});
const LV=['Lucas publicou em Históricas · agora há pouco','Camila curtiu “Primeira vez em uma trilha”','Rafael comentou em “Programas gratuitos”','Ana Paula salvou um roteiro em Praias','Pedro publicou em Aventura · há 2 min'];let li=0;const lv=$('#bt-live');
const tick=()=>{lv.style.opacity=0;setTimeout(()=>{lv.textContent=LV[li++%LV.length];lv.style.opacity=1},350)};tick();setInterval(tick,3800);
// ===== Home: hero, explorar, locais, tour, plano =====
const CATS={Praias:['#7BE0F2','wave','Paraísos Tropicais','Sol, mar e paisagens inesquecíveis.','card-praias','#00B8D9','#0891B2','#00B8D9'],História:['#FFC107','landmark','Riqueza Cultural','História, arte e tradição em cada esquina.','stairs','#FF6B00','#EA580C','#FFC107'],Cidades:['#9DB8FF','building','Grandes Metrópoles','Cultura, gastronomia e novas experiências.','card-cidades','#5B4BFF','#5B3DF5','#6B7CFF'],Natureza:['#6BDDA0','mountain','Aventuras Naturais','Paisagens que renovam a alma.','macaw','#12B76A','#15803D','#22C55E'],Aventura:['#FF9A6B','compass','Viva o Extraordinário','Para quem busca emoção e liberdade.','surf','#E8222B','#DC2626','#FF6B3D']};
const PL=[['Praia do Campeche','Florianópolis, SC','Praias',0,'hero-praias','Faixa de areia clara e mar azul, longe da muvuca. Ótima para caminhar, surfar e ver o pôr do sol.','Abril a setembro','Leve protetor e água: há poucos quiosques no trecho sul.'],
['Pelourinho','Salvador, BA','História',0,'card-historico','Casarões coloridos, igrejas barrocas e música nas ladeiras. Um dos conjuntos coloniais mais vivos do país.','O ano todo','Vá à tarde e fique para o pôr do sol e a música nas ruas.'],
['Centro História de Ouro Preto','Ouro Preto, MG','História',0,'x-church','Ladeiras de pedra, igrejas do ciclo do ouro e museus pequenos a poucos passos uns dos outros.','Maio a setembro','Use calçado confortável: o centro é todo de ladeira.'],
['Avenida Paulista','São Paulo, SP','Cidades',0,'card-cidades','Museus, livrarias, cinema e comida de todo canto. Aos domingos fecha para carros e vira área de lazer.','O ano todo','Aos domingos há feira, música e muita gente caminhando.'],
['Pão de Açúcar','Rio de Janeiro, RJ','Cidades',1,'x-rio','Bondinho com vista da Baía de Guanabara e do Cristo. O pôr do sol aqui vale a fila.','Abril a outubro','Compre o ingresso online e vá no fim da tarde.'],
['Chapada Diamantina','Lençóis, BA','Natureza',1,'x-fall','Cachoeiras, grutas e mirantes em trilhas guiadas. Um dos melhores lugares do país para quem ama natureza.','Maio a setembro','Contrate guia local: muitas trilhas exigem acompanhamento.'],
['Tirolesa na floresta','Brotas, SP','Aventura',1,'card-aventura','Tirolesas, rapel e boia-cross em meio à mata. Aventura para iniciantes e para quem já é veterano.','Março a outubro','Reserve com antecedência e vá de roupa leve.'],
['Reserva na Amazônia','Manaus, AM','Natureza',1,'hero-amazonia','Passeios de barco pelos rios, observação de aves e visita a comunidades ribeirinhas.','Julho a dezembro','Leve repelente e roupa de manga longa.'],
['Centro História de Paraty','Paraty, RJ','História',0,'x-colonial','Ruas de pedra que alagam com a maré, casario colonial e muita cachaça artesanal.','Março a novembro','Caminhe pela manhã, antes dos passeios de barco chegarem.'],
['Tiradentes','Tiradentes, MG','História',0,'x-street','Cidade pequena, cheia de museus, ateliês e uma das melhores gastronomias de Minas.','Maio a setembro','No fim de semana a cidade enche: prefira a sexta.'],
['Serra da Mantiqueira','Campos do Jordão, SP','Natureza',0,'hero-montanhas','Montanhas, lagos e trilhas curtas com clima de serra. Perfeita para quem quer descansar.','Maio a agosto','Leve agasalho: mesmo no verão as manhãs são frias.'],
['Rio Sucuri','Bonito, MS','Aventura',1,'boat','Rios de água cristalina para flutuação e mergulho, grutas e cachoeiras.','Março a novembro','Os passeios exigem reserva prévia em agências locais.'],
['Escadaria Selarón','Rio de Janeiro, RJ','Cidades',0,'stairs','Mais de 200 degraus cobertos de azulejos de todo o mundo, com as cores da bandeira do Brasil no meio da Lapa.','O ano todo','Vá cedo: a escadaria lota no meio da tarde.'],
['Surfe em Itacaré','Itacaré, BA','Aventura',1,'surf','Ondas para todos os níveis, com aulas e aluguel de prancha. Mata Atlântica de um lado, mar do outro.','Abril a setembro','Faça uma aula com instrutor local antes de entrar no mar.'],
['Praia do Forte','Mata de São João, BA','Praias',0,'flip','Piscinas naturais, coqueiros e um projeto de preservação de tartarugas marinhas. Ideal para ir de chinelo e sem pressa.','Setembro a março','Vá na maré baixa para aproveitar as piscinas naturais.'],
['Mergulho em Fernando de Noronha','Fernando de Noronha, PE','Aventura',1,'bubble','Águas transparentes, tartarugas e peixes coloridos. Há opções de snorkel e mergulho para iniciantes.','Agosto a janeiro','Reserve com antecedência: a ilha limita o número de visitantes.'],
['Pantanal','Poconé, MT','Natureza',1,'capy','Capivaras, jacarés, araras e uma das maiores planícies alagadas do planeta, em passeios de barco, a pé ou a cavalo.','Maio a outubro','Escolha pousadas com guia local para ver mais animais.'],
['Turismo rural na serra','Gonçalves, MG','Natureza',0,'cows','Fazendas com café da manhã mineiro, queijo fresco e vista para as montanhas. Perfeito para um fim de semana tranquilo.','Abril a setembro','Pergunte pelo ordenha das 7h: crianças adoram.']];
const TH=['Praias','História','Cidades','Natureza','Aventura'],TF={Praias:[0,'hero-praias','Sol, mar e paisagens inesquecíveis. Descubra praias para todos os gostos e bolsos.'],História:[2,'x-church','Ladeiras, igrejas e museus que contam a história do Brasil em cada esquina.'],Cidades:[3,'hero-cidades','Cultura, gastronomia e novas experiências nas grandes metrópoles.'],Natureza:[5,'hero-natureza','Cachoeiras, trilhas e paisagens que renovam a alma.'],Aventura:[13,'surf','Emoção e liberdade para quem quer viver o extraordinário.']};
const pr=p=>p[3]?'Pago':'Gratuito',mapsU=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p[0]+' '+p[1]);
// ----- hero -----
const hero=$('#inicio');let hi=0,hOn=1,hTimer,hAuto=true;
$('#themes').insertAdjacentHTML('beforeend',TH.map((t,i)=>`<button class="th" data-t="${i}" aria-pressed="${i===0}">${ico(CATS[t][1])}${t}</button>`).join(''));
/* Função de apoio: theme */
function theme(i,manual){hi=i;const t=TH[i],f=TF[t],p=PL[f[0]];hero.style.setProperty('--theme-outline',CATS[t][5]);
 $$('.th').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const sub=$('#hsub');sub.style.opacity=0;setTimeout(()=>{sub.textContent=f[2];sub.style.opacity=1},250);
 const a=$('#hi'+hOn),b=$('#hi'+(3-hOn));b.src=IMG[f[1]];b.classList.remove('off');b.classList.add('on');a.classList.add('off');a.classList.remove('on');hOn=3-hOn;
 $('#hn').textContent=p[0];$('#hc').textContent=p[1];$('#hct').textContent=t;$('#hct').style.background=CATS[t][5];hero.style.setProperty('--tt',CATS[t][6]);$('#hcap').dataset.p=f[0];
 $$('#hseg i').forEach((s,k)=>{s.className=k<i?'dn':k===i?'on':''});$('#hseg').classList.toggle('man',!hAuto||!!manual);
 if(manual){hAuto=false;clearInterval(hTimer);$('#hseg').classList.add('man')}}
$('#themes').onclick=e=>{const b=e.target.closest('[data-t]');if(b)theme(+b.dataset.t,1)};
hTimer=setInterval(()=>hAuto&&theme((hi+1)%TH.length),6500);
$('#hcap').onclick=()=>detail(+$('#hcap').dataset.p);$('#hcap').onkeydown=e=>{if(e.key==='Enter')detail(+$('#hcap').dataset.p)};
$('#hs').onsubmit=e=>{e.preventDefault();const q=$('#hq').value.trim();P.q=q;P.cat=TH.find(c=>c.toLowerCase()===q.toLowerCase())||null;if(P.cat)P.q='';$('#pq').value=P.q;P.n=8;plist();$('#locais').scrollIntoView();gt(q?`Buscando por “${q}”`:'Mostrando todos os locais')};
// ----- explorar -----
const P={cat:null,q:'',uf:'',price:'all',n:8};
$('#cats').innerHTML=TH.map(c=>{const d=CATS[c];return`<button class="cat rv" style="--c:${d[0]};--ac:${d[7]};--r:${c.length%2?'3deg':'-3deg'}" data-c="${c}" aria-pressed="false"><span class="im"><img src="${IMG[d[4]]}" alt="${d[2]}"></span><span class="tg">${ico(d[1])}${c}</span><span class="tx"><b>${d[2]}</b><small>${d[3]}</small></span><span class="go"><svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></span></button>`}).join('');
const ufs=[...new Set(PL.map(p=>p[1].split(', ').pop()))].sort();$('#puf').innerHTML='<option value="">Todos os estados</option>'+ufs.map(u=>`<option>${u}</option>`).join('');
RC.registrarLocais(PL.map(p=>({s:RC.slug(p[0]),n:p[0],l:p[1],p:p[3]?'Pago':'Gratuito'})));
const favs=()=>PL.map(p=>p[0]).filter(n=>RC.favs().includes(RC.slug(n)));
/* Função de apoio: plist */
function plist(){$$('.cat').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===P.cat));$$('#pp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===P.price));
 const q=P.q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const l=PL.map((p,i)=>({p,i})).filter(({p})=>(!P.cat||p[2]===P.cat)&&(!P.uf||p[1].endsWith(P.uf))&&(P.price==='all'||(P.price==='free')===!p[3])&&(!q||nz(p[0]+p[1]+p[2]).includes(q)));
 $('#pcount').textContent=`${l.length} ${l.length===1?'local encontrado':'locais encontrados'}${P.cat?' em '+P.cat:''}`;const fv=favs();
 $('#pgrid').innerHTML=l.length?l.slice(0,P.n).map(({p,i},k)=>`<article class="pl-c" style="--d:${k%4*.07}s"><div class="im" data-d="${i}"><img src="${IMG[p[4]]}" alt="${p[0]}" loading="lazy"><span class="pr ${p[3]?'p':''}">${pr(p)}</span><button class="fav" data-f="${i}" aria-pressed="${fv.includes(p[0])}" aria-label="Favoritar ${p[0]}"><svg class="i" aria-hidden="true"><use href="#i-heart"/></svg></button></div><div class="bd"><span class="ct" style="--c:${CATS[p[2]][0]}">${ico(CATS[p[2]][1])}${p[2]}</span><h4 data-d="${i}">${p[0]}</h4><span class="lc"><svg class="i" aria-hidden="true"><use href="#i-pin"/></svg>${p[1]}</span><button class="btn ghost" data-d="${i}">Ver detalhes</button></div></article>`).join(''):'<div class="pempty"><h3>Nenhum local encontrado</h3><p>Tente outra categoria ou limpe os filtros.</p><button class="btn" data-clr>Limpar filtros</button></div>';
 $('#pmore').hidden=l.length<=P.n}
$('#cats').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;P.cat=P.cat===b.dataset.c?null:b.dataset.c;P.n=8;plist();if(P.cat)$('#locais').scrollIntoView()};
$('#pq').oninput=e=>{P.q=e.target.value.trim();P.n=8;plist()};$('#puf').onchange=e=>{P.uf=e.target.value;P.n=8;plist()};
$('#pp').onclick=e=>{const b=e.target.closest('[data-v]');if(b){P.price=b.dataset.v;P.n=8;plist()}};$('#pmore button').onclick=()=>{P.n+=4;plist()};
document.addEventListener('click',e=>{if(e.target.closest('[data-clr]')||e.target.closest('#pclr')){Object.assign(P,{cat:null,q:'',uf:'',price:'all',n:8});$('#pq').value='';$('#puf').value='';plist()}
 const c=e.target.closest('[data-cat]');if(c){e.preventDefault();P.cat=c.dataset.cat;P.n=8;plist();$('#locais').scrollIntoView()}});
$('#pgrid').addEventListener('click',e=>{const f=e.target.closest('[data-f]');if(f){e.stopPropagation();const p=PL[+f.dataset.f];if(!RC.need('salvar seus locais favoritos'))return;const salvo=RC.toggleFav(RC.slug(p[0]));plist();gt(salvo?'Salvo em Lugares para conhecer':'Removido dos favoritos');return}
 const d=e.target.closest('[data-d]');if(d)detail(+d.dataset.d)});
/* Função de apoio: detail */
function detail(i){const p=PL[i],r=ls.get('rc_route',[]);show(`<div class="pd"><div class="pdi"><img src="${IMG[p[4]]}" alt="${p[0]}"><span class="pr ${p[3]?'p':''}">${pr(p)}</span></div><div class="pdb"><span class="ct" style="--c:${CATS[p[2]][0]}">${ico(CATS[p[2]][1])}${p[2]}</span><h2>${p[0]}</h2><p class="lc"><svg class="i" aria-hidden="true"><use href="#i-pin"/></svg>${p[1]}</p><p>${p[5]}</p><ul class="pdl"><li><b>Entrada</b>${p[3]?'Paga (confirme o valor no site oficial)':'Gratuita'}</li><li><b>Melhor época</b>${p[6]}</li><li><b>Dica</b>${p[7]}</li></ul><div class="pda"><button class="btn" data-add="${i}"><svg class="i" aria-hidden="true"><use href="#i-map"/></svg>Ver local</button><a class="btn ghost" href="${mapsU(p)}" target="_blank" rel="noopener">Ver no mapa</a></div></div></div>`,1)}
dlg.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(!a)return;const p=PL[+a.dataset.add];const T={Praias:'praias','História':'historico',Cidades:'cidades',Natureza:'natureza',Aventura:'aventura'};dlg.close();window.__irPara('/local?local='+(window.RC?RC.slug(p[0]):'')+'&tema='+(T[p[2]]||'natureza'))});
// ----- tour (vídeo) -----
const TOUR=[['x-rio','Rio de Janeiro, RJ','Uma baía que parece pintura'],['hero-praias','Litoral brasileiro','Mar azul e areia clara'],['x-fall','Chapada Diamantina, BA','Cachoeiras no meio da mata'],['x-colonial','Paraty, RJ','Ruas de pedra e casario colonial'],['hero-montanhas','Serra da Mantiqueira','Montanhas ao amanhecer']];let ti=0,tt;
/* Função de apoio: tshow */
function tshow(i){ti=(i+TOUR.length)%TOUR.length;const s=TOUR[ti];$('#tImg').src=IMG[s[0]];$('#tT').textContent=s[1];$('#tS').textContent=s[2];$$('.tb').forEach((b,k)=>{b.className='tb'+(k<ti?' dn':k===ti?' on':'')});clearTimeout(tt);tt=setTimeout(()=>tshow(ti+1),3400)}
$('#vid').onclick=()=>{show(`<div class="tour"><div class="tbars">${TOUR.map(()=>'<span class="tb"><i></i></span>').join('')}</div><img id="tImg" alt=""><div class="tcap"><b id="tT"></b><span id="tS"></span></div><button class="tn" data-ts="-1" aria-label="Anterior">‹</button><button class="tn r" data-ts="1" aria-label="Próximo">›</button></div>`,1);tshow(0)};
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-ts]');if(b)tshow(ti+ +b.dataset.ts)});dlg.addEventListener('close',()=>clearTimeout(tt));
// ----- plano -----
const IN=['Praias','História','Cidades','Natureza','Aventura'];let pick=new Set();
$('#pch').innerHTML=IN.map(c=>`<button type="button" data-i="${c}" style="--c:${CATS[c][0]}" aria-pressed="false">${ico(CATS[c][1])}${c}</button>`).join('');
$('#pch').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;pick.has(b.dataset.i)?pick.delete(b.dataset.i):pick.add(b.dataset.i);b.setAttribute('aria-pressed',pick.has(b.dataset.i))};
/* Função de apoio: confetti */
function confetti(){const cs=['#FFC107','#FF6B00','#0B5BFF','#12B76A','#E91E8C'];for(let i=0;i<44;i++){const s=document.createElement('i');s.className='cf2';const rb=($('#pf button[type=submit]')||$('#pf')).getBoundingClientRect();s.style.left=(rb.left+rb.width/2)+'px';s.style.top=(rb.top+rb.height/2)+'px';s.style.background=cs[i%5];s.style.setProperty('--x',(Math.random()*600-300)+'px');s.style.setProperty('--y',(Math.random()*400-120)+'px');s.style.setProperty('--rr',(Math.random()*720)+'deg');document.body.appendChild(s);setTimeout(()=>s.remove(),1800)}}
/* Função de apoio: fill plan */
function fillPlan(){const u=user();if(u){$('#pn').value=u.n;$('#pe').value=u.e}}fillPlan();
$('#pf').onsubmit=e=>{e.preventDefault();const n=$('#pn').value.trim(),m=$('#pe').value.trim(),f = $('#pbud').value, loc = ($('#ploc').value || '').trim().toLowerCase();let err='';
 if(n.length<2)err='Informe seu nome.';else if(!EM.test(m))err='Informe um e-mail válido.';else if(!pick.size)err='Escolha ao menos um interesse.';$('#perr').textContent=err;if(err)return;
 const sc=PL.map((p,i)=>({p,i,s: (pick.has(p[2]) ? 90 : 55) + (loc && p[1].toLowerCase().includes(loc) ? 8 : 0)+((i*7+n.length*3)%9)-(f==='free'&&p[3]?30:0)})).filter(x=>!(f==='free'&&x.p[3])).sort((a,b)=>b.s-a.s).slice(0,3);
 ls.set('rc_plan',{n,m,i:[...pick],f});$('#pres').innerHTML=`<div class="ok">✓</div><h3>${esc2(n.split(' ')[0])}, seu plano está pronto!</h3><p class="dsub" style="margin:.2rem 0 .8rem">Enviamos uma cópia para <b>${esc2(m)}</b>. Estes são os lugares com mais a ver com você:</p>${sc.map((x,k)=>`<div class="rc" style="--d:${k*.12}s"><img src="${IMG[x.p[4]]}" alt=""><span><b>${x.p[0]}</b><small>${x.p[1]} · ${pr(x.p)}</small></span><span class="sc">${Math.min(99,x.s)}% a ver</span></div>`).join('')}<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem"><a class="btn blue" href="#explorar">Explorar mais locais <svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></a><button class="btn ghost" type="button" id="pagain">Refazer plano</button></div>`;
 $('#pcard').classList.add('done');confetti()};
document.addEventListener('click',e=>{if(e.target.id==='pagain'){$('#pcard').classList.remove('done')}});
// ----- números, navegação, newsletter -----
const nio=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;nio.unobserve(en.target);en.target.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,t0=performance.now(),f=k=>(to*k).toFixed(1).replace('.',',')+el.dataset.suf;const st=t=>{const k=Math.min(1,(t-t0)/1600);el.textContent=f(1-Math.pow(1-k,3));k<1&&requestAnimationFrame(st)};requestAnimationFrame(st)})}),{threshold:.4});$$('#stats').forEach(el=>nio.observe(el));
const rio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');rio.unobserve(en.target)}}),{threshold:.1});$$('.rv,.ab-steps,.ab-st').forEach(el=>rio.observe(el));
const secs=['inicio','explorar','plano','sobre','blogs'].map(id=>$('#'+id)),lk=$$('#nav a');
const sio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)lk.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>s&&sio.observe(s));
addEventListener('scroll',()=>$('#top').classList.toggle('sc',scrollY>10),{passive:true});

$('#nl')&&($('#nl').onsubmit=e=>{e.preventDefault();const v=$('#nle').value.trim();if(!EM.test(v))return gt('Informe um e-mail válido.');$('#nle').value='';gt('Pronto! Você vai receber nossas dicas de viagem.')});
theme(0);plist();

feed();renderAuth();
})();


;
(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const im=n=>(typeof IMG!=='undefined'&&IMG[n])||'';
const E=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const brl=n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.1});
const sp=`<svg style="display:none"><symbol id="h-bed" viewBox="0 0 24 24"><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.5"/></symbol><symbol id="h-fork" viewBox="0 0 24 24"><path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8M6 7h4M17 21V3c-2 1-3.500 4-3.500 8 0 1.500 1 2.500 3.500 2.500"/></symbol><symbol id="h-bus" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/></symbol><symbol id="h-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/></symbol><symbol id="h-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol><symbol id="h-cal" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></symbol><symbol id="h-foot" viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="4.500" ry="6" fill="currentColor" stroke="none"/><circle cx="7.500" cy="7.500" r="1.600" fill="currentColor" stroke="none"/><circle cx="11" cy="5.500" r="1.600" fill="currentColor" stroke="none"/><circle cx="14.500" cy="5.500" r="1.600" fill="currentColor" stroke="none"/><circle cx="17.500" cy="7.800" r="1.500" fill="currentColor" stroke="none"/></symbol><symbol id="h-tk" viewBox="0 0 24 24"><path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3zM14 6v12"/></symbol></svg>`;
document.body.insertAdjacentHTML('afterbegin',sp);
['x-colonial','vendor','x-hiker','boat','stairs'].forEach(()=>0);
/* ---- painéis "tudo que você precisa" ---- */
const PN=[
['Onde ficar','Hospedagem e a região certa para dormir.',['Hotel','Pousada','Hostel','Região'],'x-colonial','#FFC107','h-bed'],
['Onde comer','Gastronomia do café da manhã à janta.',['Comida local','Comida de rua','Cafés','Bares'],'vendor','#FF6B00','h-fork'],
['Onde ir','Atrações e experiências, grátis ou pagas.',['Pontos turísticos','Passeios','Shows','Vida noturna'],'x-hiker','#00B8D9','i-compass'],
['Deslocamento','Como ir de um ponto ao outro.',['A pé','Metrô','Ônibus','Carro'],'boat','#12B76A','h-bus'],
['Dicas de viajante','Época, documentos, segurança e golpes.',['Melhor época','Documentos','Segurança','Golpes'],'stairs','#E91E8C','h-bulb']];
const CK=['#FFC107','#FF6B00','#12A5F0','#12B76A','#E91E8C'],KT=['#B98600','#D95700','#0C86C8','#0A8A4F','#C2187A'],KEY=['sleep','eat','go','move','end'];
const crumbs=n=>Array.from({length:n},(_,i)=>`<i style="--x:${8+i*9}%;--y:${(i%3)*22+12}px;--s:${6+(i*7)%7}px;--dl:${i*.12}s"></i>`).join('');
const DECO={sleep:'<svg class="mo" viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z" fill="currentColor"/></svg><b class="zz z1">z</b><b class="zz z2">z</b><b class="zz z3">Z</b>',eat:crumbs(9),go:[0,1,2,3].map(i=>`<svg class="cmp" viewBox="0 0 24 24" style="--x:${8+i*20}%;--s:${46-i*8}px;--dl:${i*.2}s"><use href="#i-compass"/></svg>`).join(''),move:Array.from({length:6},(_,i)=>`<svg class="pegada" viewBox="0 0 24 24" style="--x:${6+i*15}%;--y:${i%2?34:6}px;--dl:${i*.18}s"><use href="#h-foot"/></svg>`).join(''),end:'<svg class="flag" viewBox="0 0 24 24"><use href="#i-pin"/></svg><span class="fin">Ponto final</span>'};
q('#trail').innerHTML='<i class="tr-line"></i><i class="tr-fill" id="trFill"></i><svg class="tr-plane" id="trPlane" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-plane"/></svg>'+PN.map((p,i)=>`<div class="tr-s ${i%2?'r':'l'}" style="--c:${CK[i]};--kt:${KT[i]}"><div class="tr-card"><img src="${im(p[3])}" alt=""><div><h3>${p[0]}</h3><p>${p[1]}</p><em>${p[2].join(' · ')}</em></div></div><div class="tr-deco ${KEY[i]}" aria-hidden="true">${DECO[KEY[i]]}</div></div>`).join('');
const trl=q('#trail'),trF=q('#trFill'),trP=q('#trPlane'),trS=qa('.tr-s');
const trScroll=()=>{const r=trl.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height)),y=p*r.height;trP.style.top=(y-22)+'px';trF.style.height=y+'px';trS.forEach(s=>{if(s.offsetTop+s.offsetHeight/2<=y+40)s.classList.add('in')})};
addEventListener('scroll',trScroll,{passive:true});trScroll();
q('#rt-rib').innerHTML=Array(4).fill(['Onde ficar','Onde comer','Onde ir','Deslocamento','Dicas de viajante'].map(x=>`<span>${x}</span>`).join('')).join('');
/* ---- imagens e revelação das novas seções ---- */
qa('.plan.v2 img[data-i]').forEach(i=>i.src=im(i.dataset.i));
qa('#roteiros .rv,.plan.v2 .rv').forEach(e=>io.observe(e));
const pr=[...qa('[data-par]')];if(pr.length&&!reduce)addEventListener('scroll',()=>{const y=scrollY;pr.forEach(e=>e.style.translate='0 '+(y*parseFloat(e.dataset.par))+'px')},{passive:true});
const cs=q('#cats');if(cs&&q('#cprev')){const mv=d=>{const c=cs.querySelector('.cat');cs.scrollBy({left:d*(c?c.offsetWidth+32:300),behavior:'smooth'})};q('#cprev').onclick=()=>mv(-1);q('#cnext').onclick=()=>mv(1)}
/* faixas rolantes: repete o conjunto até cobrir a tela, para o loop nunca abrir um vazio */
const fixRib=()=>qa('.rib .trk,.ab-ribbon .trk').forEach(t=>{if(!t.dataset.o)t.dataset.o=t.innerHTML;t.innerHTML=t.dataset.o;const ch=[...t.children],n=ch.length/2;let set=ch;if(Number.isInteger(n)&&n>0&&ch.slice(0,n).map(x=>x.textContent).join('|')===ch.slice(n).map(x=>x.textContent).join('|'))set=ch.slice(0,n);const u=set.map(x=>x.outerHTML).join('');t.innerHTML=u;const w=t.getBoundingClientRect().width;if(!w)return;let k=1;while(w*k<innerWidth*1.3&&k<14)k++;t.innerHTML=u.repeat(k*2);t.style.setProperty('--mqd',(w*k/80)+'s')});
fixRib();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fixRib);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(fixRib,200)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('rcd'))e.target.click()});
const TC={Praias:'#00B8D9',História:'#FF6B00',Cidades:'#5B4BFF',Natureza:'#12B76A',Aventura:'#E8222B'};
qa('.th').forEach(b=>{const k=b.textContent.trim();if(TC[k])b.style.setProperty('--thc',TC[k])});
})();

}
