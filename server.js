// IA do Valdeci — Programação de Valdeci Gomes dos Santos
// Aplicativo próprio, sem propaganda. Um arquivo só, sem dependências.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const DATA_DIR=process.env.DATA_DIR||path.join(__dirname,'data');
try{fs.mkdirSync(DATA_DIR,{recursive:true})}catch(e){}
const DBF=path.join(DATA_DIR,'ia-valdeci.json');
let db={rules:[],apps:[],items:[],messages:[],system:{name:'IA do Valdeci',mode:'Secretária',style:'curta',greeting:'Olá, Valdeci! Como posso ajudar?',orders:'',created:'Criada por Valdeci Gomes dos Santos, criador e dono.',version:1},protection:null};
try{if(fs.existsSync(DBF))db={...db,...JSON.parse(fs.readFileSync(DBF,'utf8'))}}catch(e){}
function save(){try{fs.writeFileSync(DBF,JSON.stringify(db,null,2))}catch(e){}}
const id=()=>crypto.randomBytes(6).toString('hex');
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function json(res,o,code=200){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(o))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}})})}
const BLOCK=['tigrinho','aposta','trapaça','trapaca','cheat','hackear','invadir conta','golpe','senha dos outros','apagar fotos','apaga minhas fotos','apagar minhas fotos'];
function calc(expr){const e=expr.replace(/,/g,'.').replace(/x/g,'*').replace(/[^0-9+\-*/(). ]/g,'');if(!e.trim()||!/\d/.test(e))return null;try{const v=Function('"use strict";return('+e+')')();return isFinite(v)?Math.round(v*10000)/10000:null}catch(_){return null}}
function answer(q){
 const n=norm(q);
 for(const r of db.rules){if(r.on!==false&&n&&norm(r.when)&&(n===norm(r.when)||n.includes(norm(r.when))))return r.then}
 if(BLOCK.some(b=>n.includes(norm(b))))return 'Isso eu não faço, Valdeci: trapaça, golpe, entrar em conta dos outros ou apagar fotos do celular não dá. Posso ajudar de outro jeito, dentro das regras.';
 if(/^(oi|ola|bom dia|boa tarde|boa noite)\b/.test(n))return db.system.greeting;
 if(n.includes('seu nome')||n.includes('quem e voce')||n.includes('quem criou'))return 'Sou a '+db.system.name+', criada para Valdeci Gomes dos Santos, meu criador e dono. Meu sistema agora é '+db.system.mode+', versão '+db.system.version+'.';
 if(n.includes('que horas')||n.includes('que dia'))return 'Agora é '+new Date().toLocaleString('pt-BR',{timeZone:'America/Campo_Grande'})+'.';
 const m=n.match(/(?:quanto e|calcule|calcula)\s+(.+)/);if(m){const v=calc(m[1].replace(/\bmais\b/g,'+').replace(/\bmenos\b/g,'-').replace(/\bvezes\b/g,'*').replace(/dividido por/g,'/'));if(v!==null)return 'Dá '+v+'.'}
 if(/^[\d\s+\-*/().x,]+$/.test(n)&&/\d/.test(n)){const v=calc(n);if(v!==null)return 'Dá '+v+'.'}
 let mm=q.match(/me lembra(?: de)?\s+(.+)/i);if(mm){db.items.push({id:id(),kind:'lembrete',text:mm[1],done:false,at:Date.now()});save();return 'Guardado nos lembretes: '+mm[1]}
 mm=q.match(/(?:anota|anotar)\s+(.+)/i);if(mm){db.items.push({id:id(),kind:'anotacao',text:mm[1],done:false,at:Date.now()});save();return 'Anotado: '+mm[1]}
 mm=q.match(/(?:coloca|adiciona|poe) (.+) na lista/i);if(mm){db.items.push({id:id(),kind:'lista',text:mm[1],done:false,at:Date.now()});save();return 'Coloquei na lista: '+mm[1]}
 if(n.includes('resumo do meu dia')||n.includes('meu dia')){const p=db.items.filter(i=>!i.done);return 'Hoje é '+new Date().toLocaleDateString('pt-BR',{timeZone:'America/Campo_Grande',weekday:'long',day:'numeric',month:'long'})+'. Você tem '+p.length+' coisa(s) aberta(s)'+(p.length?': '+p.slice(0,8).map(i=>i.text).join('; '):'')+'.'}
 if(n.includes('camera'))return 'Abre a aba Câmeras do mundo: só câmeras públicas e livres, nada de câmera privada.';
 if(n.includes('tempo')||n.includes('chuva'))return 'Abre Ferramentas > Tempo da cidade e escreve a cidade. Eu mostro a previsão.';
 if(n.includes('criar aplicativo')||n.includes('criar programa')||n.includes('criar app'))return 'Abre Ferramentas > Criar meu aplicativo: eu monto o plano completo e guardo o projeto. Aplicativo funcionando de verdade quem constrói é o Muse, com o plano na mão.';
 if(n.includes('ajuda')||n.includes('o que voce faz')||n.includes('ordens'))return 'Posso: conversar, guardar ordens que você ensina, lembrar, anotar, fazer lista, calcular, escrever texto e letra de música, montar plano de aplicativo, mostrar câmeras públicas e o tempo. Fala comigo ou abre a aba Ferramentas.';
 if(db.system.orders)return 'Entendi, Valdeci. Pelo seu sistema ('+db.system.mode+'): '+db.system.orders+' — me fala mais um pouco do que você quer que eu faça.';
 return 'Entendi, Valdeci. Posso guardar isso, lembrar, calcular, escrever ou montar um plano. Me fala o que você quer: por exemplo “me lembra de...”, “quanto é 60 mais 81?” ou abre a aba Ferramentas.';
}
function ownerOk(pw){if(!db.protection)return null;if(!pw)return false;return crypto.createHash('sha256').update(db.protection.salt+pw).digest('hex')===db.protection.hash}
function setOwner(pw){const salt=crypto.randomBytes(8).toString('hex');db.protection={salt,hash:crypto.createHash('sha256').update(salt+pw).digest('hex')}}
function generate(kind,topic){
 const t=topic||'meu tema';
 const T={
  letra:`LETRA DE MÚSICA — ${t}\nAutor: Valdeci Gomes dos Santos\n\n[Verso]\nNo caminho eu te encontrei, ${t},\nmeu coração logo se abriu.\n\n[Refrão]\n${t}, fica comigo,\nque o amor não tem fim.\n\n(Troque as palavras do seu jeito e cante com sua voz.)`,
  documento:`DOCUMENTO — ${t}\nValdeci Gomes dos Santos\n\n1. O que é: ${t}.\n2. Para que serve: ajudar as pessoas.\n3. Como funciona: passo a passo, um de cada vez.\n4. Próximo passo: apresentar e pedir opinião.\n\nAssinatura: Valdeci Gomes dos Santos`,
  curriculo:`CURRÍCULO\nNome: Valdeci Gomes dos Santos\nTrabalho que procuro: ${t}\nExperiência: trabalho na roça e com gado, serviço pesado e responsabilidade.\nQualidades: pontual, esforçado, aprende rápido.\nContato: pelo WhatsApp.`,
  plano:`PLANO — ${t}\n1. Começar pequeno, com o que tem.\n2. Testar com poucas pessoas.\n3. Arrumar o que não funcionar.\n4. Crescer aos poucos, sem gastar o que não tem.\n5. Guardar um pouco todo mês.`,
  aplicativo:`PLANO DO APLICATIVO — ${t}\nDono: Valdeci Gomes dos Santos\n\n1. Nome e para que serve: ${t}.\n2. Quem vai usar: começar com poucas pessoas.\n3. Telas: entrar, tela principal, perfil.\n4. O que a pessoa faz: o principal primeiro, simples.\n5. Dinheiro: só depois de muita gente usando, sem promessa.\n6. Próximo passo: mostrar este plano ao Muse para construir.`,
  historia:`HISTÓRIA — ${t}\nEra uma vez ${t}. Um dia, tudo mudou...\n(Meio: o que aconteceu. Fim: como terminou bem.)`,
  aula:`AULA — ${t}\n1. O que é ${t}, em palavras simples.\n2. Um exemplo do dia a dia.\n3. Um exercício pequeno para treinar.\n4. Resumo em uma frase.`,
  negocio:`PLANO DE NEGÓCIO — ${t}\n1. O que vende: ${t}.\n2. Para quem: pessoas da região.\n3. Começo: pouco gasto, testar primeiro.\n4. Preço: justo, sem prejuízo.\n5. Crescer só quando vender de verdade.`,
  ideia:`IDEIAS — ${t}\n1. Começar pelo mais simples de ${t}.\n2. Mostrar para um amigo e ouvir opinião.\n3. Melhorar uma coisa de cada vez.\n4. Não gastar dinheiro antes de testar.`
 };
 return T[kind]||T.ideia;
}
const HTML=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>IA do Valdeci</title><link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#14532d">
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,Arial;background:linear-gradient(160deg,#14532d,#166534 45%,#facc15 160%);color:#111;min-height:100vh}
header{color:#fff;padding:14px;text-align:center}header h1{margin:0;font-size:26px}.sig{font-style:italic;opacity:.95}
nav{display:flex;gap:6px;overflow-x:auto;padding:8px}nav button{flex:1;white-space:nowrap;padding:11px 8px;border:0;border-radius:12px;background:#ffffffcc;font-weight:700}
nav button.on{background:#facc15}main{padding:10px;max-width:760px;margin:auto}.card{background:#fff;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 2px 10px #0003}
input,textarea,select{width:100%;padding:12px;border:1px solid #bbb;border-radius:10px;font-size:16px;margin:6px 0}
button.act{width:100%;padding:13px;border:0;border-radius:12px;background:#15803d;color:#fff;font-size:17px;font-weight:700;margin:6px 0}
button.alt{background:#e5e7eb;color:#111}.row{display:flex;gap:8px}.row>*{flex:1}
.bub{padding:10px 12px;border-radius:14px;margin:8px 0;max-width:88%;white-space:pre-wrap}.me{background:#dcfce7;margin-left:auto}.her{background:#f3f4f6}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.grid button{padding:14px 8px;border:0;border-radius:12px;background:#fef9c3;font-weight:700}
.small{font-size:13px;color:#555}.item{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #eee}
a.btn{display:block;text-align:center;padding:13px;border-radius:12px;background:#15803d;color:#fff;text-decoration:none;font-weight:700;margin:6px 0}
.hide{display:none}</style></head><body>
<header><h1 id="title">IA do Valdeci</h1><div>Programação de <span class="sig">Valdeci Gomes dos Santos</span></div>
<div class="small" style="color:#e7f6ec">Criada por Valdeci Gomes dos Santos — criador e dono</div>
<button class="act" style="max-width:340px;margin:10px auto 0" id="install" hidden>Instalar aplicativo</button></header>
<nav id="tabs"></nav><main id="main"></main>
<script>
let S=null,tab='Conversar',deferred=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;install.hidden=false});
install.onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;install.hidden=true}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
const $=s=>document.querySelector(s);
async function api(p,m='GET',b){const r=await fetch(p,{method:m,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});return r.json()}
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';speechSynthesis.speak(u)}catch(e){}}
function listen(el){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){alert('O microfone não funciona aqui. Escreve, por favor.');return}const r=new R();r.lang='pt-BR';r.onresult=e=>{el.value=e.results[0][0].transcript};r.start()}
const TABS=['Conversar','Ensinar ordem','Meu Sistema','Aplicativos','Ferramentas','Câmeras'];
function drawTabs(){$('#tabs').innerHTML=TABS.map(t=>'<button class="'+(t===tab?'on':'')+'" onclick="tab=\\''+t+'\\';render()">'+t+'</button>').join('')}
async function load(){S=await api('/api/state');$('#title').textContent=S.system.name;render()}
function render(){drawTabs();({Conversar:vChat,'Ensinar ordem':vTeach,'Meu Sistema':vSystem,Aplicativos:vApps,Ferramentas:vTools,'Câmeras':vCams}[tab])()}
function vChat(){$('#main').innerHTML='<div class="card"><div id="msgs">'+S.messages.slice(-40).map(m=>'<div class="bub '+(m.who==='me'?'me':'her')+'">'+m.text.replace(/</g,'&lt;')+(m.who==='her'?'<br><button onclick="speak(this.parentNode.innerText)">Ouvir</button>':'')+'</div>').join('')+'</div>'+
'<input id="q" placeholder="Fala ou escreve sua ordem"><div class="row"><button class="act alt" onclick="listen(document.querySelector(\\'#q\\'))">🎤 Falar</button><button class="act" onclick="send()">Enviar</button></div>'+
'<p class="small">Exemplos: “me lembra de pagar a conta”, “quanto é 60 mais 81?”, “resumo do meu dia”.</p></div>';scrollTo(0,9e9)}
async function send(){const q=$('#q').value.trim();if(!q)return;await api('/api/chat','POST',{q});await load()}
function vTeach(){$('#main').innerHTML='<div class="card"><h3>Ensinar ordem</h3><label>Quando eu falar</label><input id="w" placeholder="Ex.: bom dia minha ia"><button class="act alt" onclick="listen(document.querySelector(\\'#w\\'))">🎤 Falar</button>'+
'<label>Você responde/faz</label><textarea id="t" rows="3" placeholder="O que ela deve responder"></textarea><button class="act" onclick="teach()">Guardar ordem</button></div>'+
'<div class="card"><h3>Minhas ordens ('+S.rules.length+')</h3>'+S.rules.map(r=>'<div class="item"><span><b>'+r.when.replace(/</g,'&lt;')+'</b><br>'+r.then.replace(/</g,'&lt;')+'</span><span><button onclick="testRule(\\''+r.id+'\\')">Testar</button> <button onclick="delRule(\\''+r.id+'\\')">Apagar</button></span></div>').join('')+'</div>'}
async function teach(){await api('/api/rules','POST',{when:$('#w').value,then:$('#t').value});await load()}
async function delRule(id){await api('/api/rules/'+id,'DELETE');await load()}
async function testRule(id){const r=S.rules.find(x=>x.id===id);await api('/api/chat','POST',{q:r.when});tab='Conversar';await load()}
function vSystem(){const s=S.system;$('#main').innerHTML='<div class="card"><h3>Meu Sistema — acesso manual</h3><p class="small">Certidão: '+(s.created||'')+' Sistema atual: <b>'+s.mode+'</b>, versão '+s.version+'.</p>'+
'<label>Nome da IA</label><input id="sn" value="'+s.name.replace(/"/g,'&quot;')+'"><label>Sistema</label><select id="sm">'+['Secretária','Professora','Amiga de conversa','Ajudante de trabalho','Criadora','Programadora','Pesquisadora'].map(m=>'<option '+(m===s.mode?'selected':'')+'>'+m+'</option>').join('')+'</select>'+
'<label>Frase de cumprimento</label><input id="sg" value="'+s.greeting.replace(/"/g,'&quot;')+'"><label>Ordens do sistema</label><textarea id="so" rows="3">'+s.orders.replace(/</g,'&lt;')+'</textarea>'+
'<label>Senha do dono (só Valdeci muda)</label><input id="sp" type="password" placeholder="Sua senha do dono"><p class="small">Na primeira vez, a senha que você escrever aqui vira a senha do dono. Depois, só com ela muda o sistema.</p><button class="act" onclick="saveSystem()">Trocar o sistema agora</button><button class="act alt" onclick="copySystem()">Copiar meu sistema</button></div>'+
'<div class="card"><h3>Proteção</h3><p class="small">Senha opcional, guardada só aqui. Nunca mande sua senha no chat.</p><input id="pw" type="password" placeholder="Nova senha (se quiser)"><button class="act alt" onclick="setPw()">Guardar senha</button><p class="small">'+(S.hasProtection?'Proteção ligada.':'Proteção desligada.')+'</p></div>'+
'<div class="card"><h3>O que ela sabe de mim</h3><p>'+S.items.filter(i=>!i.done).length+' coisa(s) aberta(s), '+S.rules.length+' ordem(ns) ensinada(s), '+S.apps.length+' aplicativo(s) autorizado(s).</p><button class="act alt" onclick="backup()">Cópia de tudo</button></div>'}
async function saveSystem(){const r=await api('/api/system','POST',{name:$('#sn').value,mode:$('#sm').value,greeting:$('#sg').value,orders:$('#so').value,created:$('#sc').value,password:$('#sp').value});if(r&&r.error){alert(r.error);return}await load();alert('Sistema trocado!')}
function copySystem(){navigator.clipboard&&navigator.clipboard.writeText(JSON.stringify(S.system,null,2));alert('Copiado.')}
async function setPw(){await api('/api/protection','POST',{password:$('#pw').value});await load()}
function backup(){const a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(S,null,2));a.download='ia-do-valdeci-copia.json';a.click()}
function vApps(){$('#main').innerHTML='<div class="card"><h3>Aplicativos autorizados</h3><p>Todos os aplicativos que você colocar aqui têm a sua autorização para ela ajudar.</p><p class="small">Ela não entra na sua conta, não apaga fotos nem manda dentro de outro aplicativo — nisso ela te guia toque por toque, porque o celular não deixa.</p>'+
'<input id="an" placeholder="Nome do aplicativo"><input id="al" placeholder="Link (se tiver)"><input id="aw" placeholder="O que ela pode fazer nele"><button class="act" onclick="addApp()">Colocar aplicativo</button>'+
'<button class="act alt" onclick="alert(\\'Guia: 1) Escreve o nome do aplicativo. 2) Cola o link, se tiver. 3) Escreve o que ela pode fazer. 4) Toca em Colocar aplicativo. 5) Para abrir, toca em Abrir.\\')">Guia: como colocar o aplicativo</button></div>'+
'<div class="card">'+S.apps.map(a=>'<div class="item"><span><b>'+a.name.replace(/</g,'&lt;')+'</b><br><span class="small">'+(a.what||'').replace(/</g,'&lt;')+'</span></span><span>'+(a.link?'<a href="'+a.link.replace(/"/g,'')+'" target="_blank">Abrir</a> ':'')+'<button onclick="delApp(\\''+a.id+'\\')">Tirar</button></span></div>').join('')+'</div>'}
async function addApp(){await api('/api/apps','POST',{name:$('#an').value,link:$('#al').value,what:$('#aw').value});await load()}
async function delApp(id){await api('/api/apps/'+id,'DELETE');await load()}
const TOOLS=[['aplicativo','Criar meu aplicativo'],['letra','Letra de música'],['documento','Documento'],['curriculo','Currículo'],['plano','Plano'],['negocio','Plano de negócio'],['historia','História e roteiro'],['aula','Aula'],['ideia','Ideias']];
function vTools(){$('#main').innerHTML='<div class="card"><h3>Criar</h3><input id="topic" placeholder="Tema (ex.: meu aplicativo de vendas)"><div class="grid">'+TOOLS.map(t=>'<button onclick="gen(\\''+t[0]+'\\')">'+t[1]+'</button>').join('')+'</div><textarea id="out" rows="10" placeholder="O resultado aparece aqui"></textarea><div class="row"><button class="act alt" onclick="speak(document.querySelector(\\'#out\\').value)">Ouvir</button><button class="act alt" onclick="navigator.clipboard&&navigator.clipboard.writeText(document.querySelector(\\'#out\\').value)">Copiar</button></div><p class="small">Ela monta o plano completo. Aplicativo funcionando de verdade quem constrói é o Muse.</p></div>'+
'<div class="card"><h3>Organizar meu dia</h3><select id="ik"><option value="lembrete">Lembrete</option><option value="lista">Lista de compras/tarefas</option><option value="anotacao">Anotação/projeto</option></select><input id="it" placeholder="Escreve aqui"><button class="act" onclick="addItem()">Guardar</button>'+
S.items.map(i=>'<div class="item"><span>'+(i.done?'✅ ':'')+'<b>'+i.kind+'</b>: '+i.text.replace(/</g,'&lt;')+'</span><span><button onclick="doneItem(\\''+i.id+'\\')">Pronto</button> <button onclick="delItem(\\''+i.id+'\\')">Apagar</button></span></div>').join('')+'</div>'+
'<div class="card"><h3>Conta, tempo e voz</h3><input id="calc" placeholder="Conta: 60+81"><button class="act alt" onclick="doCalc()">Calcular</button><p id="calcOut"></p>'+
'<input id="city" placeholder="Cidade para o tempo"><button class="act alt" onclick="weather()">Tempo da cidade</button><p id="wOut"></p>'+
'<button class="act alt" onclick="genPw()">Senha forte</button><p id="pwOut"></p>'+
'<input id="km" type="number" placeholder="Quilômetros"><button class="act alt" onclick="document.querySelector(\\'#kmOut\\').textContent=(document.querySelector(\\'#km\\').value*1000)+\\' metros\\'">Converter km → metros</button><p id="kmOut"></p>'+
'<textarea id="read" rows="3" placeholder="Texto para ler pra mim"></textarea><button class="act alt" onclick="speak(document.querySelector(\\'#read\\').value)">Ler pra mim</button></div>'+
'<div class="card"><h3>Estudar como a IA nasceu</h3><p>Uma IA aprende lendo muitos textos e treinando para responder. Ela não é gente e não tem sentimento. As melhores IAs do mundo usam computadores muito grandes e equipes inteiras. Esta aqui é simples, feita para você, com a sua assinatura — e ninguém pode prometer que é a mais avançada do mundo.</p></div>'}
async function gen(k){const r=await api('/api/generate','POST',{kind:k,topic:$('#topic').value});$('#out').value=r.text}
async function addItem(){await api('/api/items','POST',{kind:$('#ik').value,text:$('#it').value});await load()}
async function doneItem(id){await api('/api/items/'+id+'/done','POST',{});await load()}
async function delItem(id){await api('/api/items/'+id,'DELETE');await load()}
async function doCalc(){const r=await api('/api/chat','POST',{q:'quanto é '+$('#calc').value});$('#calcOut').textContent=r.reply;S=await api('/api/state')}
async function weather(){const c=$('#city').value||'Nova Xavantina';$('#wOut').textContent='Buscando...';try{const g=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(c)+'&count=1&language=pt')).json();const p=g.results[0];const w=await(await fetch('https://api.open-meteo.com/v1/forecast?latitude='+p.latitude+'&longitude='+p.longitude+'&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto')).json();$('#wOut').textContent=p.name+': agora '+w.current.temperature_2m+'°C. Hoje máxima '+w.daily.temperature_2m_max[0]+'°C, mínima '+w.daily.temperature_2m_min[0]+'°C, chuva '+w.daily.precipitation_probability_max[0]+'%.'}catch(e){$('#wOut').textContent='Não consegui buscar agora. Tenta de novo.'}}
function genPw(){const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#';let p='';for(let i=0;i<16;i++)p+=c[Math.floor(Math.random()*c.length)];$('#pwOut').textContent=p}
function vCams(){const cams=[['Times Square — Nova York','times+square+live+cam'],['Copacabana — Rio de Janeiro','copacabana+ao+vivo+camera'],['Praias do Brasil ao vivo','praia+brasil+camera+ao+vivo'],['Cidades do mundo ao vivo','city+live+cam+world'],['Natureza e animais ao vivo','nature+live+cam+animals'],['Espaço — Terra ao vivo','earth+live+from+space']];
$('#main').innerHTML='<div class="card"><h3>Câmeras do mundo</h3><p>Só câmeras públicas e livres, para ver como o mundo é. Nada de câmera privada de ninguém.</p>'+
cams.map(c=>'<a class="btn" target="_blank" href="https://www.youtube.com/results?search_query='+c[1]+'">'+c[0]+'</a>').join('')+'</div>'}
load();
</script></body></html>`;
const MANIFEST=JSON.stringify({name:'IA do Valdeci',short_name:'IA do Valdeci',start_url:'/',display:'standalone',background_color:'#14532d',theme_color:'#14532d',icons:[]});
const SW="self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request).catch(()=>caches.match('/')))});self.addEventListener('install',e=>{e.waitUntil(caches.open('ia1').then(c=>c.add('/')))});";
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 if(p==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(HTML)}
 if(p==='/manifest.json'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(MANIFEST)}
 if(p==='/sw.js'){res.writeHead(200,{'Content-Type':'application/javascript'});return res.end(SW)}
 if(p==='/api/config')return json(res,{ok:true,name:'IA do Valdeci',owner:'Valdeci Gomes dos Santos',version:'1.0.0'});
 if(p==='/api/state'&&req.method==='GET')return json(res,{rules:db.rules,apps:db.apps,items:db.items,messages:db.messages,system:db.system,hasProtection:!!db.protection});
 if(p==='/api/chat'&&req.method==='POST'){const b=await body(req),q=String(b.q||'').slice(0,2000);const reply=answer(q);db.messages.push({who:'me',text:q,at:Date.now()},{who:'her',text:reply,at:Date.now()});db.messages=db.messages.slice(-200);save();return json(res,{reply})}
 if(p==='/api/rules'&&req.method==='POST'){const b=await body(req);if(b.when&&b.then)db.rules.push({id:id(),when:String(b.when).slice(0,300),then:String(b.then).slice(0,2000),on:true});save();return json(res,{ok:true})}
 if(p.startsWith('/api/rules/')&&req.method==='DELETE'){db.rules=db.rules.filter(r=>r.id!==p.split('/')[3]);save();return json(res,{ok:true})}
 if(p==='/api/system'&&req.method==='POST'){const b=await body(req);const ok=ownerOk(b.password);if(ok===false)return json(res,{error:'Senha do dono errada. Só Valdeci, o dono, muda o sistema.'},403);if(ok===null){if(!b.password||String(b.password).length<4)return json(res,{error:'Cria a senha do dono (4 ou mais letras/números) para trancar o sistema.'},400);setOwner(String(b.password))}db.system={name:String(b.name||db.system.name).slice(0,60),mode:String(b.mode||db.system.mode).slice(0,40),style:db.system.style,greeting:String(b.greeting||db.system.greeting).slice(0,300),orders:String(b.orders||'').slice(0,2000),created:String(b.created||db.system.created||'').slice(0,500),version:(db.system.version||1)+1};save();return json(res,{ok:true,system:db.system})}
 if(p==='/api/apps'&&req.method==='POST'){const b=await body(req);if(b.name)db.apps.push({id:id(),name:String(b.name).slice(0,80),link:/^https?:\/\//.test(b.link||'')?b.link:'',what:String(b.what||'').slice(0,300)});save();return json(res,{ok:true})}
 if(p.startsWith('/api/apps/')&&req.method==='DELETE'){db.apps=db.apps.filter(a=>a.id!==p.split('/')[3]);save();return json(res,{ok:true})}
 if(p==='/api/items'&&req.method==='POST'){const b=await body(req);if(b.text)db.items.push({id:id(),kind:String(b.kind||'anotacao'),text:String(b.text).slice(0,500),done:false,at:Date.now()});save();return json(res,{ok:true})}
 if(/^\/api\/items\/[^/]+\/done$/.test(p)&&req.method==='POST'){const it=db.items.find(i=>i.id===p.split('/')[3]);if(it)it.done=true;save();return json(res,{ok:true})}
 if(p.startsWith('/api/items/')&&req.method==='DELETE'){db.items=db.items.filter(i=>i.id!==p.split('/')[3]);save();return json(res,{ok:true})}
 if(p==='/api/generate'&&req.method==='POST'){const b=await body(req);return json(res,{text:generate(String(b.kind||'ideia'),String(b.topic||'').slice(0,200))})}
 if(p==='/api/protection'&&req.method==='POST'){const b=await body(req);if(db.protection&&ownerOk(b.current)!==true)return json(res,{error:'Senha atual do dono errada.'},403);if(b.password)setOwner(String(b.password));else db.protection=null;save();return json(res,{ok:true})}
 json(res,{error:'não achei'},404);
});
server.listen(PORT,()=>console.log('IA do Valdeci no ar na porta '+PORT));
