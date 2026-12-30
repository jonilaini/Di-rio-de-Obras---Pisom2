// Layout do RDO PISOM. gerarRDO(jsPDF, LOGO, dados) devolve o documento.
function gerarRDO(jsPDF,LOGO,d){
 const p=new jsPDF({unit:'mm',format:'a4',compress:true}),X=12,W=186,FIM=280;let y=12;
 const AZUL=[24,59,251],ESCURO=[18,31,134],CLARO=[235,238,255],CINZA=[108,114,130],LINHA=[218,221,232],PRETO=[20,22,30];
 const txt=(t,x,yy,{s=9,b=false,c=PRETO,a='left'}={})=>{p.setFont('helvetica',b?'bold':'normal');p.setFontSize(s);p.setTextColor(...c);p.text(t,x,yy,{align:a})};
 const quebra=(t,w,s=9,b=false)=>{p.setFont('helvetica',b?'bold':'normal');p.setFontSize(s);return p.splitTextToSize(String(t||'-'),w)};
 const fill=(x,yy,w,h,c,r=0)=>{p.setFillColor(...c);r?p.roundedRect(x,yy,w,h,r,r,'F'):p.rect(x,yy,w,h,'F')};
 const borda=(x,yy,w,h)=>{p.setDrawColor(...LINHA);p.setLineWidth(.25);p.roundedRect(x,yy,w,h,1.5,1.5,'S')};
 const reta=(x1,yy,x2,c=LINHA,l=.2)=>{p.setDrawColor(...c);p.setLineWidth(l);p.line(x1,yy,x2,yy)};
 const nova=()=>{p.addPage();y=12;txt('RDO nº '+d.numero,X,y,{s:8,b:true,c:AZUL});txt(d.data+'  ·  '+d.obra,X+22,y,{s:8,c:CINZA});reta(X,y+2.5,X+W);y+=8};
 const cabe=h=>{if(y+h>FIM){nova();return true}return false};
 const secao=(t,min=18)=>{cabe(min);fill(X,y,W,7,CLARO);fill(X,y,1.4,7,AZUL);txt(t,X+4,y+4.8,{s:10,b:true,c:ESCURO});y+=9};
 function tabela(titulo,cols,linhas){ // cols: [rótulo, largura, tipo]
  const cab=()=>{fill(X,y,W,6,[247,248,252]);let x=X;cols.forEach(([r,w])=>{txt(r.toUpperCase(),x+2,y+4,{s:7,b:true,c:CINZA});x+=w});y+=6;reta(X,y,X+W,[180,186,205],.35)};
  secao(titulo,28);cab();
  (linhas.length?linhas:[cols.map((_,i)=>i?'':'Nada a registrar')]).forEach(l=>{
   const partes=cols.map(([,w,tipo],i)=>tipo?[]:quebra(l[i]||'-',w-4,8.5));
   const h=Math.max(cols.some(c=>c[2])?8:6,...partes.map(a=>a.length*3.6+2.6));if(cabe(h))cab();
   let x=X;cols.forEach(([,w,tipo],i)=>{
    if(tipo==='avanco'){const v=Math.max(0,Math.min(100,+l[i]||0));txt(v+'%',x+2,y+3.6,{s:7.5,b:true});fill(x+2,y+5,w-8,1.6,[232,234,242],.8);if(v)fill(x+2,y+5,(w-8)*v/100,1.6,AZUL,.8)}
    else if(tipo==='situacao'){const cor={'Concluída':[[222,245,232],[10,120,75]],'Em andamento':[CLARO,AZUL],'Paralisada':[[253,230,230],[190,30,30]]}[l[i]]||[[238,239,244],CINZA];
     p.setFont('helvetica','bold');p.setFontSize(7);const lw=p.getTextWidth(l[i]||'-')+5;fill(x+2,y+1.8,lw,4.6,cor[0],2.3);txt(l[i]||'-',x+4.5,y+5,{s:7,b:true,c:cor[1]})}
    else txt(partes[i],x+2,y+4.2,{s:8.5});x+=w});
   y+=h;reta(X,y,X+W)});y+=4}
 function campo(rotulo,valor){let l=quebra(valor,W-52),r=rotulo;while(l.length){cabe(7);const n=Math.max(1,Math.floor((FIM-y-3)/4)),parte=l.splice(0,n),h=parte.length*4+3;txt(r,X+2,y+4.3,{s:8.5,c:CINZA});txt(parte,X+50,y+4.3,{s:8.5});y+=h;reta(X,y,X+W);y+=1;r=''}}
 // cabeçalho
 const lw=56;p.addImage(LOGO.src,'PNG',X,y,lw,lw*LOGO.h/LOGO.w,'logo');
 txt('Relatório Diário de Obra',X+103,y+7,{s:15,b:true,c:ESCURO,a:'center'});
 txt(quebra(d.obra,70,9).slice(0,2),X+103,y+13,{c:CINZA,a:'center'});
 fill(X+W-34,y,34,23,AZUL,2);const B=[255,255,255];
 txt('RDO Nº',X+W-17,y+5,{s:7,c:B,a:'center'});txt(String(d.numero),X+W-17,y+12,{s:18,b:true,c:B,a:'center'});
 txt(d.data,X+W-17,y+17,{s:8,c:B,a:'center'});txt(d.diaSemana,X+W-17,y+21,{s:8,c:B,a:'center'});
 y+=26;txt(d.empresa,X,y,{s:7.5,c:CINZA});y+=3;reta(X,y,X+W,AZUL,.7);y+=4;

 // dados da obra e prazo
 const info=[['OBRA',d.obra],['CONTRATANTE',d.contratante],['LOCAL',d.local],['FISCALIZAÇÃO',d.fiscal]];
 const linhasInfo=info.map(([r,v])=>[r,quebra(v,80,8.5)]),alt=Math.max(38,linhasInfo.reduce((s,[,l])=>s+l.length*3.6+4.8,8));
 borda(X,y,120,alt);let yy=y+4;linhasInfo.forEach(([r,l],i)=>{txt(r,X+3,yy+4,{s:7,c:CINZA});txt(l,X+35,yy+4,{s:8.5});yy+=l.length*3.6+4.8;if(i<3)reta(X+2,yy,X+118)});
 const px=X+123,pw=W-123,pct=d.prazo&&d.decorrido!=null?Math.round(d.decorrido/d.prazo*100):0;fill(px,y,pw,alt,CLARO,1.5);
 [['CONTRATO',d.contrato||'-'],['PRAZO CONTRATUAL',d.prazo?d.prazo+' dias':'-'],['PRAZO DECORRIDO',d.decorrido!=null?d.decorrido+' dias':'-'],['PRAZO A VENCER',d.prazo&&d.decorrido!=null?(d.prazo-d.decorrido)+' dias':'-']].forEach(([r,v],i)=>{txt(r,px+3,y+6+i*6,{s:7,c:CINZA});txt(String(v),px+pw-3,y+6+i*6,{s:8.5,b:true,a:'right'})});
 fill(px+3,y+29,pw-6,2.2,[255,255,255],1.1);if(pct)fill(px+3,y+29,(pw-6)*Math.min(100,pct)/100,2.2,AZUL,1.1);
 txt(pct+'% do prazo decorrido',px+3,y+35,{s:7,c:CINZA});y+=alt+3;

 const total=d.equipe.reduce((s,e)=>s+e[1],0);
 [[total,'MÃO DE OBRA'],[d.atividades.length,'ATIVIDADES'],[d.ocorrencias.length,'OCORRÊNCIAS'],[d.fotos.length,'FOTOS']].forEach(([n,r],i)=>{const x=X+i*47;borda(x,y,45,14);fill(x,y+1,1.2,12,AZUL);txt(String(n),x+4,y+7,{s:15,b:true,c:ESCURO});txt(r,x+4,y+11.5,{s:7,c:CINZA})});y+=18;

 tabela('Condições climáticas',[['Turno',40],['Tempo',80],['Condição',66]],d.clima);
 tabela('Atividades executadas',[['Atividade / local',86],['Qtd. do dia',28],['Avanço acumulado',40,'avanco'],['Situação',32,'situacao']],d.atividades);
 campo('Resumo dos serviços do dia',d.resumo);y+=3;

 secao('Ocorrências e observações',24);
 if(!d.ocorrencias.length)campo('Ocorrências','Nada a registrar');
 d.ocorrencias.forEach((o,i)=>{const l=quebra(o[1],W-16,8.5),h=l.length*3.6+8;cabe(h);
  p.setFillColor(...AZUL);p.circle(X+5,y+4,2.8,'F');txt(String(i+1).padStart(2,'0'),X+5,y+5,{s:7,b:true,c:[255,255,255],a:'center'});
  txt(o[0],X+12,y+3.8,{s:7.5,b:true,c:ESCURO});txt(l,X+12,y+8,{s:8.5});y+=h;reta(X,y,X+W);y+=1});
 campo('Observações gerais',d.observacoes);y+=3;

 if(d.fotos.length){const col=91,img=58;
  for(let i=0;i<d.fotos.length;i+=2){const par=d.fotos.slice(i,i+2);
   const leg=par.map(f=>[quebra('Local: '+(f.local||'-'),col-6,8,true),quebra('Obs.: '+(f.obs||'-'),col-6,8)]);
   const h=img+9+Math.max(...leg.map(([a,b])=>(a.length+b.length)*3.5));
   if(!i)secao('Registro fotográfico ('+d.fotos.length+')',h+10);else if(cabe(h+3))secao('Registro fotográfico (continuação)');
   par.forEach((f,j)=>{const x=X+j*(col+4),[a,b]=leg[j];borda(x,y,col,h);
    if(f.src){const k=Math.min((col-4)/f.w,img/f.h);p.addImage(f.src,'JPEG',x+(col-f.w*k)/2,y+2+(img-f.h*k)/2,f.w*k,f.h*k)}
    else{fill(x+2,y+2,col-4,img,[238,240,247]);txt('Espaço da foto',x+col/2,y+2+img/2,{c:CINZA,a:'center'})}
    txt('FOTO '+String(i+j+1).padStart(2,'0'),x+3,y+img+6,{s:7,b:true,c:AZUL});txt(a,x+3,y+img+10,{s:8,b:true});txt(b,x+3,y+img+10+a.length*3.5,{s:8,c:CINZA})});
   y+=h+3}y+=2}

 secao('Equipe envolvida  ·  '+total+' pessoas',26);
 const cards=[...d.equipe,['Total',total]];
 cards.forEach(([f,n],i)=>{const c=i%5;if(!c){if(i)y+=17;cabe(17)}const x=X+c*37.5,fim=i===cards.length-1;
  fim?fill(x,y,36,15,AZUL,1.5):borda(x,y,36,15);txt(String(n),x+18,y+7,{s:13,b:true,c:fim?[255,255,255]:ESCURO,a:'center'});txt(f,x+18,y+12,{s:7,c:fim?[255,255,255]:CINZA,a:'center'})});y+=20;

 tabela('Equipamentos na obra',[['Equipamento',86],['Qtd.',28],['Situação',48],['Horas',24]],d.equipamentos);
 tabela('Entradas e saídas de materiais e equipamentos',[['Movimento',24],['Categoria',28],['Descrição',82],['Qtd.',28],['Nota fiscal',24]],d.movimentos);
 tabela('Visitas e fiscalização',[['Nome',46],['Empresa / órgão',52],['Motivo',66],['Horário',22]],d.visitas);

 cabe(42);secao('Aprovações e assinaturas');
 d.assinaturas.forEach(([n,r],i)=>{const x=X+i*63;borda(x,y,60,30);reta(x+4,y+19,x+56,ESCURO,.3);txt(quebra(n,54,8.5,true)[0],x+30,y+23.5,{s:8.5,b:true,a:'center'});txt(r,x+30,y+27.5,{s:7,c:CINZA,a:'center'})});

 const n=p.getNumberOfPages();for(let i=1;i<=n;i++){p.setPage(i);reta(X,286,X+W);txt(d.rodape,X,290,{s:7,c:CINZA});txt(i+' / '+n,X+W,290,{s:7,c:CINZA,a:'right'})}
 return p}
if(typeof module!=='undefined')module.exports=gerarRDO;
