const FUNCOES=['Mestre','Encarregado','Pedreiro','Carpinteiro','Armador','Azulejista','Eletricista','Encanador','Pintor','Servente'];
const TEMPOS=[['Sol','☀️'],['Nublado','⛅'],['Chuva','🌧️']];
const DIAS=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
const LISTAS={
 atividades:[['desc','Atividade / local'],['qtd','Quantidade do dia'],['avanco','Avanço acumulado (%)'],['situacao','Situação',['Em andamento','Concluída','Paralisada','Não iniciada']]],
 ocorrencias:[['tipo','Tipo de ocorrência'],['desc','Descrição']],
 equipamentos:[['desc','Equipamento'],['qtd','Quantidade'],['situacao','Situação',['Operando','Parado','Em manutenção']],['horas','Horas']],
 movimentos:[['mov','Movimento',['Entrada','Saída']],['cat','Categoria',['Material','Equipamento']],['desc','Descrição'],['qtd','Quantidade'],['nf','Nota fiscal']],
 visitas:[['nome','Nome'],['empresa','Empresa / órgão'],['motivo','Motivo'],['hora','Horário']]};
const $=s=>document.querySelector(s);
let db,obras=[],atual=null,timer=null;

const req=r=>new Promise((ok,err)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error)});
const store=(n,m='readonly')=>db.transaction(n,m).objectStore(n);
function abrirDB(){const r=indexedDB.open('diario-pisom',1);
 r.onupgradeneeded=()=>{r.result.createObjectStore('obras',{keyPath:'id'});r.result.createObjectStore('diarios',{keyPath:'key'})};
 return req(r)}
function el(tag,props={},...filhos){const e=Object.assign(document.createElement(tag),props);e.append(...filhos);return e}
function vazio(obra,data){return{key:obra+'|'+data,obra,data,numero:'',manha:'',tarde:'',condManha:'Praticável',condTarde:'Praticável',resumo:'',observacoes:'',assRT:'',assFiscal:'',assContratante:'',atividades:[{}],ocorrencias:[],equipamentos:[],movimentos:[],visitas:[],fotos:[],equipe:FUNCOES.map(f=>({f,q:''}))}}
const preenchido=(i,ks)=>ks.some(k=>i[k]);
const CHAVES={atividades:['desc','qtd','avanco'],ocorrencias:['tipo','desc'],equipamentos:['desc','qtd','horas'],movimentos:['desc','qtd','nf'],visitas:['nome','empresa','motivo','hora']};
function temConteudo(d){return !!(d.manha||d.tarde||d.resumo||d.observacoes||d.fotos.length||d.equipe.some(e=>e.q)||Object.keys(CHAVES).some(l=>d[l].some(i=>preenchido(i,CHAVES[l]))))}
function mudou(){clearTimeout(timer);$('#status').textContent='Salvando…';timer=setTimeout(gravar,500)}
async function gravar(){clearTimeout(timer);timer=null;if(!atual)return;
 try{if(temConteudo(atual))await req(store('diarios','readwrite').put(atual));
 $('#status').textContent='Rascunho guardado no celular';await historico()}
 catch(e){$('#status').textContent='ERRO ao guardar: '+e.message}}

function desenharObras(sel){const s=$('#obra');s.replaceChildren(...obras.map(o=>el('option',{value:o.id,textContent:o.nome})));if(sel)s.value=sel}
async function carregar(){if(timer)await gravar();
 const obra=$('#obra').value,data=$('#data').value;
 atual=null;$('#form').hidden=!obra;if(!obra||!data){await historico();return}
 const salvo=await req(store('diarios').get(obra+'|'+data));
 atual=salvo||vazio(obra,data);
 if(!salvo){const ant=await anterior();atual.numero=ant?(+ant.numero||0)+1:1;if(ant)for(const k of['assRT','assFiscal','assContratante'])atual[k]=ant[k]}
 const o=obras.find(o=>o.id===obra);document.querySelectorAll('[data-o]').forEach(e=>e.value=o[e.dataset.o]||'');
 localStorage.obra=obra;desenhar();await historico();$('#status').textContent=salvo?'Diário carregado':'Novo diário'}

function desenhar(){
 $('#semana').textContent=DIAS[new Date(atual.data+'T12:00').getDay()];
 document.querySelectorAll('[data-k]').forEach(e=>e.value=atual[e.dataset.k]??'');
 for(const t of ['manha','tarde'])$('#'+t).replaceChildren(...TEMPOS.map(([n,i])=>el('button',{type:'button',className:atual[t]===n?'on':'',onclick:()=>{atual[t]=atual[t]===n?'':n;desenhar();mudou()}},el('b',{textContent:i}),n)));
 Object.keys(LISTAS).forEach(lista);fotos();equipe()}
function lista(nome){$('#'+nome).replaceChildren(...atual[nome].map((item,i)=>{
 const box=el('div',{className:'item'});
 for(const[k,rot,op]of LISTAS[nome]){
  let c;if(op){c=el('select',{},...op.map(o=>el('option',{textContent:o})));item[k]=item[k]||op[0]}else c=el('input');
  c.value=item[k]||'';if(!op)c.maxLength=300;if(k==='avanco'){c.type='number';c.min=0;c.max=100}if(k==='hora')c.type='time';c.oninput=()=>{item[k]=c.value;mudou()};box.append(el('label',{},rot,c))}
 box.append(el('button',{className:'del',textContent:'Remover',onclick:()=>{atual[nome].splice(i,1);lista(nome);mudou()}}));return box}))}
function fotos(){$('#fotos').replaceChildren(...atual.fotos.map((f,i)=>{
 const l=el('input',{value:f.local,maxLength:80}),o=el('textarea',{value:f.obs,maxLength:300});
 l.oninput=()=>{f.local=l.value;mudou()};o.oninput=()=>{f.obs=o.value;mudou()};
 return el('div',{className:'item'},el('img',{src:f.src,alt:'Foto '+(i+1)}),el('label',{},'Local',l),el('label',{},'Observação',o),
  el('button',{className:'del',textContent:'Remover foto',onclick:()=>{if(confirm('Remover esta foto?')){atual.fotos.splice(i,1);fotos();mudou()}}}))}))}
function total(){$('#total').textContent=atual.equipe.reduce((s,e)=>s+(+e.q||0),0)}
function equipe(){$('#equipe').replaceChildren(...atual.equipe.flatMap(e=>{
 const q=el('input',{type:'number',min:0,inputMode:'numeric',value:e.q,ariaLabel:'Quantidade de '+e.f});
 q.oninput=()=>{e.q=q.value;total();mudou()};return[el('span',{textContent:e.f}),q]}));total()}

async function reduzir(arquivo){const img=await createImageBitmap(arquivo,{imageOrientation:'from-image'});
 const k=Math.min(1,1280/Math.max(img.width,img.height)),c=el('canvas',{width:Math.round(img.width*k),height:Math.round(img.height*k)});
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 return{src:c.toDataURL('image/jpeg',.75),w:c.width,h:c.height,local:'',obs:''}}

async function anterior(){const t=await req(store('diarios').getAll());
 return t.filter(d=>d.obra===atual.obra&&d.data<atual.data).sort((a,b)=>b.data.localeCompare(a.data))[0]}
async function historico(){const obra=$('#obra').value,t=await req(store('diarios').getAll());
 $('#historico').replaceChildren(...t.filter(d=>d.obra===obra).sort((a,b)=>b.data.localeCompare(a.data)).map(d=>
  el('button',{textContent:d.data.split('-').reverse().join('/'),onclick:()=>{$('#data').value=d.data;carregar();scrollTo(0,0)}})))}

const nomeArquivo=(obra,data)=>'D.O.-'+(obra.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'')||'Obra')+'-'+data.slice(2).replace(/-/g,'')+'.pdf';

const limpo=v=>typeof v==='string'?v.replace(/[^\n\x20-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/g,''):Array.isArray(v)?v.map(limpo):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,k==='src'?x:limpo(x)])):v;
function dadosPDF(d,o){
 const data=new Date(d.data+'T12:00'),cheios=l=>d[l].filter(i=>preenchido(i,CHAVES[l]));
 const dias=o.inicio?Math.max(0,Math.round((data-new Date(o.inicio+'T12:00'))/864e5)+1):null;
 return limpo({numero:String(d.numero||'-'),data:data.toLocaleDateString('pt-BR'),diaSemana:DIAS[data.getDay()],obra:o.nome,
  empresa:'PISOM Construções'+(o.empresa?'  ·  '+o.empresa:''),contratante:o.contratante||'',local:o.local||'',fiscal:o.fiscal||'',contrato:o.contrato||'',prazo:+o.prazo||0,decorrido:dias,
  clima:[['Manhã',d.manha,d.condManha],['Tarde',d.tarde,d.condTarde]],
  atividades:cheios('atividades').map(a=>[a.desc,a.qtd,a.avanco||'0',a.situacao]),resumo:d.resumo,
  ocorrencias:cheios('ocorrencias').map(x=>[(x.tipo||'Ocorrência').toUpperCase(),x.desc||'']),observacoes:d.observacoes,fotos:d.fotos,
  equipe:d.equipe.filter(e=>+e.q).map(e=>[e.f,+e.q]),
  equipamentos:cheios('equipamentos').map(e=>[e.desc,e.qtd,e.situacao,e.horas]),
  movimentos:cheios('movimentos').map(m=>[m.mov,m.cat,m.desc,m.qtd,m.nf]),
  visitas:cheios('visitas').map(x=>[x.nome,x.empresa,x.motivo,x.hora]),
  assinaturas:[[d.assRT||'Responsável técnico',d.assRT?'Responsável técnico':'PISOM Construções'],[d.assFiscal||'Fiscalização',d.assFiscal?'Fiscalização':'Fiscal da obra'],[d.assContratante||'Contratante',d.assContratante?'Contratante':'Representante']],
  rodape:'PISOM Construções'+(o.empresa?'  ·  '+o.empresa.slice(0,90):'')})}
function baixar(blob,nome){const u=URL.createObjectURL(blob),a=el('a',{href:u,download:nome});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}

async function iniciar(){
 $('#logo').src=LOGO.src;db=await abrirDB();navigator.storage?.persist?.();
 obras=await req(store('obras').getAll());desenharObras(localStorage.obra);
 const h=new Date();$('#data').value=new Date(h-h.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 $('#obra').onchange=$('#data').onchange=carregar;
 document.querySelectorAll('[data-o]').forEach(e=>e.oninput=async()=>{const o=obras.find(o=>o.id===$('#obra').value);o[e.dataset.o]=e.value;await req(store('obras','readwrite').put(o))});
 $('#nova').onclick=async()=>{const nome=prompt('Nome da obra:')?.trim();if(!nome)return;
  if(obras.some(o=>nomeArquivo(o.nome,'2000-01-01')===nomeArquivo(nome,'2000-01-01')))return alert('Já existe uma obra com esse nome.');
  const o={id:'o'+Date.now(),nome};await req(store('obras','readwrite').put(o));if(timer)await gravar();obras.push(o);desenharObras(o.id);carregar()};
 $('#renomear').onclick=async()=>{const o=obras.find(o=>o.id===$('#obra').value);if(!o)return;const nome=prompt('Novo nome:',o.nome)?.trim();if(!nome)return;o.nome=nome;await req(store('obras','readwrite').put(o));desenharObras(o.id)};
 document.querySelectorAll('[data-k]').forEach(e=>e.oninput=()=>{if(atual){atual[e.dataset.k]=e.value;mudou()}});
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{atual[b.dataset.add].push({});lista(b.dataset.add);mudou()});
 document.querySelectorAll('.pick').forEach(i=>i.onchange=async()=>{const alvo=atual;$('#status').textContent='Preparando fotos…';
  for(const f of i.files){try{alvo.fotos.push(await reduzir(f))}catch{alert('Não consegui abrir: '+f.name)}}
  i.value='';if(alvo===atual){fotos();mudou()}else await req(store('diarios','readwrite').put(alvo))});
 $('#addfunc').onclick=()=>{const f=prompt('Nome da profissão:')?.trim();if(f){atual.equipe.push({f,q:''});equipe();mudou()}};
 $('#copiar').onclick=async()=>{const a=await anterior();if(!a)return alert('Não há diário anterior desta obra.');atual.equipe=a.equipe.map(e=>({...e}));equipe();mudou()};
 $('#salvar').onclick=async()=>{if(!atual)return alert('Cadastre a obra primeiro (+ Nova obra).');
  try{await gravar();await req(store('diarios','readwrite').put(atual));await historico();
   const obra=obras.find(o=>o.id===atual.obra).nome,nome=nomeArquivo(obra,atual.data);
   baixar(gerarRDO(window.jspdf.jsPDF,LOGO,dadosPDF(atual,obras.find(o=>o.id===atual.obra))).output('blob'),nome);$('#status').textContent='PDF salvo em Downloads: '+nome}
  catch(e){alert('Não foi possível gerar o PDF: '+e.message)}};
 $('#exportar').onclick=async()=>{await gravar();const j={obras,diarios:await req(store('diarios').getAll())};
  baixar(new Blob([JSON.stringify(j)],{type:'application/json'}),'copia-diario-obras-'+$('#data').value+'.json')};
 $('#importar').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());
   if(!Array.isArray(j.obras)||!Array.isArray(j.diarios))throw Error();
   if(!confirm('Restaurar a cópia? Diários da mesma obra e data serão substituídos.'))return;
   for(const o of j.obras)await req(store('obras','readwrite').put(o));
   for(const d of j.diarios)await req(store('diarios','readwrite').put(d));
   timer=null;atual=null;location.reload()}catch{alert('Arquivo de cópia inválido.')}e.target.value=''};
 addEventListener('visibilitychange',()=>{if(document.hidden&&timer)gravar()});
 await carregar();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
}
iniciar().catch(e=>$('#status').textContent='Erro ao abrir: '+e.message);
