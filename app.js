const $=s=>document.querySelector(s),COR={Soprano:'#b8325a',Contralto:'#7b3fb3',Tenor:'#14716b',Baixo:'#1f5fc6'},PAN={Soprano:.3,Contralto:.43,Tenor:.57,Baixo:.7};
let P,ctx,no,pos=0,toca=false,occ=-1,loop=null,meio=false,aba='',E={naipe:'Soprano',vista:'minha',vol:{},tim:{},meu:null,minha:'voz',outras:'voz',vel:100,pno:70,pnoLiga:true,pronto:'destaque',fundo:40,ext:'mp3',voz:{},forma:matchMedia('(prefers-reduced-motion:reduce)').matches?'linhas':'rolagem'};
try{Object.assign(E,JSON.parse(localStorage.coro||'{}'))}catch{}
const guarda=()=>{try{localStorage.coro=JSON.stringify(E)}catch{}},aviso=t=>$('#aviso').textContent=t||'',
 enche=r=>r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)*100+'%'),
 min=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const tFim=i=>i+1<P.ordem.length?P.ordem[i+1][1]:P.fim, acha=t=>{let i=0;while(i+1<P.ordem.length&&P.ordem[i+1][1]<=t+.01)i++;return i};

async function inicia(){
 const id=new URLSearchParams(location.search).get('peca')||(await(await fetch('pecas/lista.json')).json())[0].id;
 P=await(await fetch(`pecas/${id}/peca.json`,{cache:'no-cache'})).json();P.base=`pecas/${id}/`;await COFRE.paginas(P);
 document.title=P.titulo+' · Coro Virtual';$('#titulo').textContent=P.titulo;$('#credito').textContent=P.credito;
 if(!P.vozes.includes(E.naipe))E.naipe=P.vozes[0];
 $('#naipes').innerHTML=P.vozes.map(v=>`<button data-n="${v}" style="--cor:${COR[v]||'#1f5fc6'}">${v}</button>`).join('');
 $('#vols').innerHTML=P.vozes.map((v,i)=>`<div class="lin"><span><label for="v${i}">${v}</label>${P.audio[v].length>1?`<select data-i="${i}" aria-label="Voz do ${v}">${P.audio[v].map(a=>`<option>${a.nome}</option>`).join('')}</select>`:''}</span><input type="range" id="v${i}" min="0" max="100" step="5"><output></output><button class="som" data-t="${v}"></button></div>`).join('')+(P.piano?.length?`<div class="lin"><span><label for="vp">Piano da partitura</label></span><input type="range" id="vp" min="0" max="100" step="5"><output></output><button class="som" id="b-pno"></button></div>`:'');
 $('[data-bx=acomp]').hidden=!P.piano?.length;document.body.classList.toggle('cpiano',!!P.piano?.length);if(P.piano?.length)$('[data-bx=piano] small').textContent='o piano da partitura';
 const r=$('#vel');r.min=Math.round(P.bpm*.5);r.max=Math.max(200,Math.round(P.bpm));E.vel=Math.max(+r.min,Math.min(+r.max,bpm()))/P.bpm*100;
 if(!Object.keys(E.vol).length||!Object.keys(E.tim).length)prontoVol(E.pronto||'destaque');
 tudo();desenha();pinta(true);leObs()}

// cada compasso e' um recorte da partitura; as linhas se formam conforme a largura da tela
function desenha(){
 document.body.classList.toggle('corre',E.forma=='rolagem');if(E.forma=='rolagem')return fita();
 const M=$('#partitura'),W=Math.min(1100,M.clientWidth-24),iv=P.vozes.indexOf(E.naipe),todas=E.vista=='todas';
 const alvo=W<600?(todas?1.45:1.75):1.6; // ampliacao minima em px por ponto
 M.innerHTML='';let i=0;
 while(i<P.compassos.length){
  let s=i,w=0;const sis=P.compassos[i].sis;
  while(i<P.compassos.length&&P.compassos[i].sis==sis){const c=P.compassos[i],l=c.x1-c.x0;if(i>s&&(w+l)*alvo>W)break;w+=l;i++}
  // evita um compasso sozinho no fim do sistema
  if(i<P.compassos.length&&P.compassos[i].sis==sis&&P.compassos[i+1]?.sis!=sis&&i-s>2){i--;w-=P.compassos[i].x1-P.compassos[i].x0}
  const k=Math.min(W/w,alvo*1.45),f=P.faixas[sis],y0=todas?f[0][0]:f[iv][0],y1=todas?f.at(-1)[1]:f[iv][1],L=document.createElement('div');L.className='ls';L.style.width=w*k+'px';
  for(let j=s;j<i;j++){const c=P.compassos[j],[pw,ph]=P.paginas[c.pg],b=document.createElement('button');b.className='k';b.dataset.c=c.n;b.setAttribute('aria-label','Compasso '+c.n);
   b.style.cssText=`width:${(c.x1-c.x0)*k}px;height:${(y1-y0)*k}px;background-image:url(${P.img[c.pg]});background-size:${pw*k}px ${ph*k}px;background-position:${-c.x0*k}px ${-y0*k}px`;
   L.append(b)}
  M.append(L)}
 occ=-1;marcaTrecho();desenhaObs()}

function pinta(forca){
 const i=acha(pos),corre=E.forma=='rolagem';
 if(aba=='corrigir'&&i!=COcc&&!toca)telaCorrigir();
 if(i!=occ||forca){document.querySelectorAll('.k.at').forEach(x=>x.classList.remove('at'));const k=document.querySelector(corre?`.k[data-o="${i}"]`:`.k[data-c="${P.ordem[i][0]}"]`);
  if(k)k.classList.add('at');if(k&&!corre){const M=$('#partitura'),a=k.getBoundingClientRect(),b=M.getBoundingClientRect();
   const alta=a.height>b.height*.6;if(a.top<b.top-2||(alta?a.top>b.top+30:a.bottom>b.bottom-a.height*.6))M.scrollTo({top:M.scrollTop+a.top-b.top-(a.height<b.height*.4?a.height*.5:6),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||forca?'auto':'smooth'})}
  occ=i}
 const c=P.ordem[i][0],vez=P.ordem.slice(0,i+1).filter(o=>o[0]==c).length,tot=P.ordem.filter(o=>o[0]==c).length;
 $('#onde').textContent=`Comp. ${c}${tot>1?`, ${vez}ª vez`:''} · ${min(pos)} / ${min(P.fim)}`;{const o=toca&&OBS.find(o=>pra(o)&&c>=o.a&&c<=o.b);if(o)$('#onde').textContent=`Comp. ${c} · Regente: ${o.t}`}
 const l=$('#linha');if(!l.matches(':active')){l.value=pos/P.fim*1000;enche(l)}
 letra()}
// ---- partitura correndo: uma fita unica na ordem cantada (o ritornelo ja vem desdobrado)
let F=null,mao=false,maoT=0,est=0,marco=0,pausaRol=0;
function fita(){
 const M=$('#partitura'),W=M.clientWidth,A=M.clientHeight,iv=P.vozes.indexOf(E.naipe),vs=E.vista=='todas'?P.vozes.map((_,i)=>i):[iv];
 const sobe=v=>Math.max(...P.faixas.map((f,s)=>P.pautas[s][v]-f[v][0])),desce=v=>Math.max(...P.faixas.map((f,s)=>f[v][1]-P.pautas[s][v]));
 const lin=vs.map(v=>({v,s:sobe(v),h:sobe(v)+desce(v)})),H=lin.reduce((a,l)=>a+l.h,0),k=Math.max(.55,Math.min((A-16)/H,W/(W<600?135:330),4));
 const rec=(l,sis,pg,x0,x1,soClave)=>{const t=P.pautas[sis][l.v],f=soClave?[t-8.5,t+31]:P.faixas[sis][l.v],[pw,ph]=P.paginas[pg],top=l.s-(t-f[0]);
  return `<span class="fila" style="height:${l.h*k}px"><span class="rec" style="top:${top*k}px;width:${(x1-x0)*k}px;height:${(f[1]-f[0])*k}px;background-image:url(${P.img[pg]});background-size:${pw*k}px ${ph*k}px;background-position:${-x0*k}px ${-f[0]*k}px"></span></span>`};
 const S=60/P.bpm,an=[];let X=0,h='',ant=0;const xo=[];
 P.ordem.forEach(([c,t],o)=>{const q=P.compassos[c-1],ini=q.n==1||P.compassos[c-2].sis!=q.sis,x0=q.n==1?P.claves[q.sis][1]+1:ini?q.on[0][1]-14:q.x0,w=q.x1-x0;
  xo.push(X);q.on.forEach(([b,x])=>an.push([t+b*S,X+x-x0]));
  h+=`<button class="k" tabindex="-1" data-c="${c}" data-o="${o}" aria-label="Compasso ${c}" style="width:${w*k}px;height:${H*k}px"><i>${c}</i>${o&&c!=ant+1?`<em>${c<ant?'volta ao '+c:'vai ao '+c}</em>`:''}${lin.map(l=>rec(l,q.sis,q.pg,x0,q.x1)).join('')}</button>`;X+=w;ant=c});
 an.unshift([0,an[0][1]-12]);an.push([P.fim,X-3]);
 const larg=s=>(P.claves[s][1]-P.claves[s][0]+3)*k,maxC=Math.max(...P.claves.map((_,s)=>larg(s))),cab=Math.max(maxC+16*k,W>900?W*.28:0);
 M.innerHTML=`<div class="fita" style="padding-left:${cab-an[0][1]*k}px;padding-right:${Math.max(0,W-cab)}px">${h}</div>`;
 const C=$('#clave');C.innerHTML='';const topo=Math.max(0,(A-H*k)/2);C.style.top=topo+'px';C.style.height=H*k+'px';const G=$('#agora');G.style.cssText=`left:${cab}px;top:${topo+10}px;height:${H*k-12}px`;
 F={k,an,xo,x0:an[0][1],rec:s=>lin.map(l=>rec(l,s,P.compassos.find(q=>q.sis==s).pg,P.claves[s][0],P.claves[s][1],true)).join(''),larg,clave:-1};
 est=pos;frase=-2;occ=-1;marcaTrecho();desenhaMarcas();desenhaObs();segue(pos)}
const inter=(v,a,b)=>{const L=F.an;let i=0,j=L.length-1;while(j-i>1){const m=(i+j)>>1;if(L[m][a]<=v)i=m;else j=m}const p=L[i],q=L[j],d=q[a]-p[a];return p[b]+(d?Math.max(0,Math.min(1,(v-p[a])/d)):0)*(q[b]-p[b])};
function clave(){const i=acha(pos),c=P.compassos[P.ordem[i][0]-1].clave;if(c!==F.clave){F.clave=c;const C=$('#clave');C.style.width=F.larg(c)+'px';C.innerHTML=F.rec(c)}}
function segue(t){$('#partitura').scrollLeft=(inter(t,0,1)-F.x0)*F.k;clave()}
function quadro(agora){const dt=Math.min(.1,(agora-marco)/1000);marco=agora;
 if(F&&P&&E.forma=='rolagem'&&!mao){
  if(toca&&rodando){est+=dt*E.vel/100;const d=alvoPos-est+(agora-alvoT)/1000*E.vel/100;est=Math.abs(d)>.3?est+d:est+d*Math.min(1,dt*6)}else est=pos;
  segue(Math.max(0,est))}
 requestAnimationFrame(quadro)}
let alvoPos=0,alvoT=0,rodando=false;requestAnimationFrame(quadro);
// arrastar a partitura com o dedo, o mouse ou a roda leva a musica para aquele ponto
function pega(){if(E.forma!='rolagem'||!F)return;mao=true;clearTimeout(maoT)}
function solta(){clearTimeout(maoT);maoT=setTimeout(()=>{if(dedo)return;if(mexeu)vai(pos);mao=false;mexeu=false},180)}
let dedo=false,mexeu=false,rato=null,arrastou=false;{const M=$('#partitura');
 M.addEventListener('touchstart',()=>{dedo=true;pega()},{passive:true});for(const e of['touchend','touchcancel'])M.addEventListener(e,()=>{dedo=false;solta()});
 M.addEventListener('wheel',e=>{if(E.forma!='rolagem')return;e.preventDefault();pega();M.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?30:1);solta()},{passive:false});
 M.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&!e.button&&E.forma=='rolagem'&&!sel){rato=[e.clientX,M.scrollLeft];arrastou=false}});
 addEventListener('pointermove',e=>{if(!rato)return;const d=e.clientX-rato[0];if(!arrastou&&Math.abs(d)<5)return;if(!arrastou){arrastou=true;dedo=true;pega();rato[1]=M.scrollLeft+d;M.classList.add('arrasta')}M.scrollLeft=rato[1]-d});
 addEventListener('pointerup',()=>{if(!rato)return;rato=null;if(arrastou){dedo=false;M.classList.remove('arrasta');solta();setTimeout(()=>arrastou=false)}});
 M.addEventListener('scroll',()=>{if(!mao||!F)return;mexeu=true;pos=inter(M.scrollLeft/F.k+F.x0,1,0);est=pos;clave();pinta();if(!dedo)solta()},{passive:true})}

let frase=-2;
function letra(){const L=P.letra[E.naipe];let i=-1;while(i+1<L.length&&L[i+1][0]<=pos+.02)i++;
 if(i===frase)return;frase=i;
 let a=Math.max(0,i);if(L[a][1]===null&&a+1<L.length)a++;
 let s=a,e=a;while(s>0&&L[s-1][1]!==null&&!/[,.;:!?]$/.test(L[s-1][1])&&a-s<14)s--;while(e+1<L.length&&L[e][1]!==null&&!/[,.;:!?]$/.test(L[e][1])&&L[e+1][1]!==null&&e-s<18)e++;
 const D=$('#letra');D.textContent='';for(let j=s;j<=e;j++){const x=document.createElement(j==i?'b':'span');if(j<i)x.className='ja';x.textContent=L[j][1]+(L[j][2]?'':' ');D.append(x)}
 const b=D.querySelector('b');if(b&&D.scrollWidth>D.clientWidth)D.scrollLeft=b.offsetLeft-D.offsetLeft-D.clientWidth/2;else D.scrollLeft=0}

const NOMES={destaque:'Minha em destaque',so:'Só a minha',sem:'Sem a minha',iguais:'Todas iguais',meu:'Meu mix'},bpm=()=>Math.round(P.bpm*E.vel/100);
function tudo(){
 const ap=(s,f)=>document.querySelectorAll(s).forEach(b=>b.setAttribute('aria-pressed',f(b)));
 ap('#naipes button',b=>b.dataset.n==E.naipe);{const c=COR[E.naipe]||'#1f5fc6';document.body.style.setProperty('--cor',c);try{localStorage.cor=c}catch{}}ap('#vista button',b=>b.dataset.v==E.vista);ap('#prontos button',b=>b.dataset.p==E.pronto);
 const o=P.vozes.filter(v=>v!=E.naipe);const som=v=>E.vol[v]?E.tim[v]:'muda';ap('#eu button',b=>som(E.naipe)==b.dataset.eu);ap('#ou button',b=>o.length&&o.every(v=>som(v)==b.dataset.ou));
 P.vozes.forEach((v,i)=>{const r=$('#v'+i);r.value=E.vol[v];r.style.setProperty('--b',COR[v]||'#5c5f72');enche(r);r.nextElementSibling.textContent=r.value+'%'});
 document.querySelectorAll('.som[data-t]').forEach(b=>{const pi=E.tim[b.dataset.t]=='piano';b.textContent=pi?'Piano':'Voz';b.setAttribute('aria-pressed',pi);b.setAttribute('aria-label',`${b.dataset.t}: ${pi?'piano':'voz'}. Trocar`)});
 if(P.piano?.length){const r=$('#vp'),b=$('#b-pno');r.value=E.pno;r.style.setProperty('--b','#5c5f72');enche(r);r.nextElementSibling.textContent=E.pno+'%';b.textContent=E.pnoLiga?'Toca':'Mudo';b.setAttribute('aria-pressed',!E.pnoLiga);b.setAttribute('aria-label','Piano da partitura: '+(E.pnoLiga?'toca':'mudo')+'. Trocar')}
 const r=$('#vel');r.value=bpm();enche(r);$('#velo').textContent=$('#r-tempo').textContent='♩ = '+bpm();$('#r-tempo').parentElement.setAttribute('aria-label','Andamento '+bpm()+'. Mais opções');$('[data-aba=tempo]').classList.toggle('ligado',bpm()!=P.bpm);
 document.querySelectorAll('[data-vel]').forEach(b=>b.setAttribute('aria-pressed',Math.round(P.bpm*b.dataset.vel/100)==bpm()));
 pintaDivisi();$('#r-mix').textContent=NOMES[E.pronto];
 $('#forma').textContent=E.forma=='rolagem'?'Ver em linhas':'Ver correndo';
 document.querySelectorAll('#vols select').forEach(s=>s.value=E.voz[P.vozes[s.dataset.i]]||P.audio[P.vozes[s.dataset.i]][0].nome);
 no?.port.postMessage({vol:[...vols('voz'),0],volP:[...vols('piano'),volPno()],vel:E.vel/100});textoBaixar();if(aba=='corrigir')telaCorrigir();guarda()}
// o piano escrito na partitura e' uma faixa a mais, depois das vozes; os acordes pedem menos volume por nota
const GP=.5,volPno=()=>E.pnoLiga?(E.pno/100)**1.6*GP:0;
const vols=t=>P.vozes.map(v=>E.tim[v]==t?(E.vol[v]/100)**1.6:0);
// "Meu mix" guarda volumes e timbres que a pessoa ajustou; os prontos nunca o apagam
function prontoVol(p){
 if(p=='meu'){E.meu??={vol:{...E.vol},tim:{...E.tim}};E.vol={...E.meu.vol};E.tim={...E.meu.tim};E.pronto='meu';return}
 E.pronto=p;P.vozes.forEach(v=>{const m=v==E.naipe;E.vol[v]=p=='iguais'?80:p=='so'?(m?100:0):p=='sem'?(m?0:80):m?100:45;E.tim[v]=m?E.minha:E.outras})}
// botoes grandes: voz, piano ou muda, para a minha voz e para as outras; nunca deixa tudo mudo
function timbre(meu,q){
 const o=P.vozes.filter(v=>v!=E.naipe),alvo=meu?[E.naipe]:o;if(!alvo.length)return;
 if(q=='muda'){prontoVol(meu?'sem':'so');return tudo()}
 E[meu?'minha':'outras']=q;alvo.forEach(v=>E.tim[v]=q);
 if(alvo.every(v=>!E.vol[v]))prontoVol('destaque');
 if(E.pronto=='meu')mexi();else tudo()}
function mexi(){E.pronto='meu';E.meu={vol:{...E.vol},tim:{...E.tim}};tudo()}
function ritmo(b){E.vel=Math.max(+$('#vel').min,Math.min(+$('#vel').max,b))/P.bpm*100;tudo()}
// piano de cauda gravado (MS Basic, licenca MIT): uma amostra de 5 s a cada 3 semitons, de 36 a 84; as vizinhas mudam no maximo 1 semitom
// piano2.wav: as notas de fora dessa faixa (21 a 33 e 87 a 108), que so o piano da partitura usa
const PI={};const gravado=(f='piano.wav')=>PI[f]??=(async()=>{const r=await fetch(f);if(!r.ok)throw Error('piano');return (await new OfflineAudioContext(1,1,44100).decodeAudioData(await r.arrayBuffer())).getChannelData(0)})().catch(e=>{delete PI[f];throw e});
async function tecla(m){const fora=m<35||m>85,x=await gravado(fora?'piano2.wav':'piano.wav'),n=fora?13:17,T=x.length/n,k=fora?(m<35?Math.max(0,Math.min(4,Math.round((m-21)/3))):5+Math.max(0,Math.min(7,Math.round((m-87)/3)))):Math.max(0,Math.min(n-1,Math.round((m-36)/3))),r=2**((m-(fora?(k<5?21+3*k:72+3*k):36+3*k))/12),a=k*T,N=Math.floor((T-3)/r),y=new Float32Array(N);
 for(let i=0;i<N;i++){const p=i*r,q=Math.floor(p),f=p-q,c=x[a+q],d=x[a+q+1],b=q?x[a+q-1]:c,e=x[a+q+2];y[i]=c+.5*f*(d-b+f*(2*b-5*c+4*d-e+f*(3*(c-d)+e-b)))}return y}
async function piano(){const B={};for(const m of new Set([...P.vozes.flatMap(v=>[...P.notas[v],...P.divisi?.[v]?.baixo.notas||[]]),...P.piano||[]].map(n=>n[2])))B[m]=await tecla(m);return B}

// divisi: o naipe que se divide em duas notas pode soar com as duas, so a de cima ou so a de baixo
const dvDe=()=>P.divisi?.[E.naipe]?E.naipe:Object.keys(P.divisi||{})[0],dvQ=v=>E.divi?.[v]||'duas',dvA=(v,q=dvQ(v))=>P.divisi?.[v]?.[q],nts=v=>dvA(v)?.notas||P.notas[v];
function pintaDivisi(){const v=dvDe(),g=$('#divisi');g.hidden=!v;if(!v)return;const c=P.divisi[v].comps,n=c.length;g.style.setProperty('--cor',COR[v]||'#1f5fc6');
 $('#m-dv').textContent='Divisi do '+v;$('#dv-ir').textContent='Ir para o compasso '+c[0];document.querySelectorAll('#divisi [data-dv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dv==dvQ(v)))}
async function poeDivisi(q){const v=dvDe();E.divi={...E.divi,[v]:q};tudo();if(!no)return;const buf=await som(v);if(dvQ(v)==q)no.port.postMessage({troca:{i:P.vozes.indexOf(v),buf,notas:nts(v)}},[buf])}
async function som(v,q){const a=dvA(v,q)||P.audio[v].find(x=>x.nome==E.voz[v])||P.audio[v][0],r=await fetch(P.base+a.arquivo);if(!r.ok)throw Error(a.arquivo);
 const b=await new OfflineAudioContext(1,1,44100).decodeAudioData(await r.arrayBuffer()),f=b.getChannelData(0),o=new Int16Array(f.length);for(let i=0;i<f.length;i++)o[i]=Math.max(-1,Math.min(1,f[i]))*32767;return o.buffer}
let pronto;
const liga=()=>pronto??=(async()=>{
 ctx=new AudioContext({sampleRate:44100,latencyHint:'playback'});ctx.resume();aviso('Carregando as vozes…');
 await ctx.audioWorklet.addModule('tocador.js');no=new AudioWorkletNode(ctx,'tocador',{numberOfInputs:0,outputChannelCount:[2]});
 const [tc,...b]=await Promise.all([piano(),...P.vozes.map(som)]);
 // sala curta e discreta, so para as vozes nao soarem secas
 const n=ctx.sampleRate*.9,ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let z=0;for(let i=Math.floor(.012*ctx.sampleRate);i<n;i++){z+=(Math.random()*2-1-z)*.35;d[i]=z*Math.exp(-i/ctx.sampleRate*7)}}
 const cv=new ConvolverNode(ctx,{buffer:ir}),s=new GainNode(ctx,{gain:.22}),g=new GainNode(ctx,{gain:.9}),lim=new DynamicsCompressorNode(ctx,{threshold:-4,ratio:16,knee:3,attack:.003,release:.15});
 no.connect(g).connect(lim).connect(ctx.destination);no.connect(cv).connect(s).connect(g);
 no.port.onmessage=({data:m})=>{if(mao||!m.acabou&&performance.now()<segura)return;const at=(ctx.outputLatency||ctx.baseLatency||0)*E.vel/100;pos=m.toca&&!(loop&&m.pos-at<loop[0])?Math.max(0,m.pos-at):m.pos;alvoPos=pos;alvoT=performance.now();rodando=m.toca;pinta()
  if(m.acabou)estado(false)};
 no.port.postMessage({vozes:[...b.map((buf,i)=>({buf,pan:PAN[P.vozes[i]]??.5,vol:vols('voz')[i],volP:vols('piano')[i],notas:nts(P.vozes[i])})),{buf:new ArrayBuffer(0),pan:.5,vol:0,volP:volPno(),notas:P.piano||[]}],piano:tc,fim:P.fim,vel:E.vel/100,pos,loop},b);aviso('')
})().catch(e=>{pronto=null;aviso('Não consegui carregar o som. Feche, abra de novo pelo INICIAR e tente outra vez.');console.error(e);setTimeout(aviso,6000);throw e});
let segura=0;
function estado(t){toca=t;if(!t)rodando=false;document.body.classList.toggle('toca',t);$('#play').setAttribute('aria-label',t?'Pausar':'Tocar')}
async function play(){const t=!toca;estado(t);try{await liga();await ctx.resume();no.port.postMessage({toca})}catch{estado(false)}}
function vai(t){pos=Math.max(0,Math.min(P.fim-.1,t));est=alvoPos=pos;alvoT=performance.now();segura=performance.now()+120;no?.port.postMessage({pos});pinta();if(F&&E.forma=='rolagem'&&!mao)segue(pos)}
const vaiOcc=i=>vai(P.ordem[i][1]-(i?0:.3));

// ---- escolher o trecho arrastando o mouse: em qualquer ponto com um painel de trecho aberto, ou sempre pela faixa dos numeros
const ESCOLHE=()=>['trecho','praticar','obs'].includes(aba);let sel=null;
{const M=$('#partitura'),qual=(x,y)=>{const r=M.getBoundingClientRect();return document.elementFromPoint(Math.max(r.left+2,Math.min(r.right-2,x)),E.forma=='rolagem'?r.top+r.height/2:Math.max(r.top+2,Math.min(r.bottom-2,y)))?.closest('.k')},
  ix=k=>k?.dataset.o!=null?+k.dataset.o:k?perto(+k.dataset.c,acha(pos)):-1;
 const pinta2=()=>{const[a,b]=[Math.min(sel.a,sel.b),Math.max(sel.a,sel.b)];document.querySelectorAll('.k').forEach(k=>{const i=ix(k);k.classList.toggle('tre',i>=a&&i<=b)})};
 M.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.button||!P)return;const k=qual(e.clientX,e.clientY);if(!k)return;if(!ESCOLHE()&&e.clientY-k.getBoundingClientRect().top>24)return;sel={a:ix(k),b:ix(k),x:e.clientX,y:e.clientY,vai:false};e.preventDefault()},true);
 const anda=()=>{if(!sel?.vai)return;const r=M.getBoundingClientRect(),v=sel.x<r.left+60?-1:sel.x>r.right-60?1:0;if(v&&E.forma=='rolagem'){mao=true;M.scrollLeft+=v*9}else if(v==0&&E.forma!='rolagem'){if(sel.y>r.bottom-30)M.scrollTop+=8;else if(sel.y<r.top+30)M.scrollTop-=8}
  const i=ix(qual(sel.x,sel.y));if(i>=0&&i!=sel.b){sel.b=i;pinta2()}requestAnimationFrame(anda)};
 addEventListener('pointermove',e=>{if(!sel)return;if(!sel.vai){if(Math.hypot(e.clientX-sel.x,e.clientY-sel.y)<6)return;sel.vai=true;document.body.classList.add('sele');pinta2();requestAnimationFrame(anda)}sel.x=e.clientX;sel.y=e.clientY});
 const fim=()=>{if(!sel)return;const s=sel;sel=null;document.body.classList.remove('sele');if(!s.vai)return;clearTimeout(maoT);mao=false;mexeu=false;arrastou=true;setTimeout(()=>arrastou=false,60);meio=false;poeLoop(Math.min(s.a,s.b),Math.max(s.a,s.b))};
 M.addEventListener('click',e=>{if(loop&&!arrastou&&!e.target.closest('.k'))semLoop()});
 addEventListener('pointerup',fim);addEventListener('pointercancel',()=>{if(sel){sel=null;mao=false;document.body.classList.remove('sele');marcaTrecho()}})}

// ---- pratica: cada cantor guarda, neste aparelho, os trechos que quer treinar e marca os que ja sabe
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),chPR=()=>'pratica:'+P.base.split('/')[1];
const PR=()=>{try{return JSON.parse(localStorage[chPR()]||'[]').filter(x=>x.l[1]<P.ordem.length&&P.vozes.includes(x.n))}catch{return[]}},gPR=L=>{try{localStorage[chPR()]=JSON.stringify(L)}catch{aviso('Este navegador não deixou guardar a prática.');setTimeout(aviso,5000)}resumoPR()};
const nomeTre=(a,b)=>a==b?'Compasso '+a:`Compassos ${a} a ${b}`;
function versos(n,a,b){let s='';for(const[t,x,h]of P.letra[n]||[])if(t>=P.ordem[a][1]-.02&&t<tFim(b)-.02)s+=x+(h?'':' ');return s.trim()}
function resumoPR(){const L=PR();$('#r-praticar').textContent=L.length?`${L.filter(x=>x.ok).length} de ${L.length} ${L.length>1?'prontos':'pronto'}`:'Praticar'}
function telaPratica(){const L=PR(),l=loop?E.lp:[acha(pos),acha(pos)],f=L.filter(x=>x.ok).length;resumoPR();
 $('#pr-conta').textContent=L.length?(f==L.length?`Tudo pronto: ${f} de ${L.length}.`:`${f} de ${L.length} ${L.length>1?'trechos prontos':'trecho pronto'}.`):'Guarde os trechos difíceis e marque quando estiverem prontos. Arraste o mouse na partitura ou toque no primeiro e no último compasso.';
 $('#pr-guarda').textContent='Guardar '+nomeTre(P.ordem[l[0]][0],P.ordem[l[1]][0]).toLowerCase();$('#pr-guarda').disabled=L.some(x=>x.n==E.naipe&&x.l[0]==l[0]&&x.l[1]==l[1]);
 $('#pr-lista').innerHTML=L.map((x,i)=>`<li class="${x.ok?'ok':''}${loop&&E.lp[0]==x.l[0]&&E.lp[1]==x.l[1]&&x.n==E.naipe?' agora':''}"><label><input type="checkbox" data-pr="${i}" ${x.ok?'checked':''}><span><b>${nomeTre(P.ordem[x.l[0]][0],P.ordem[x.l[1]][0])} · ${x.n}</b><small>${esc(versos(x.n,...x.l))||'sem letra'}</small></span></label><button data-prt="${i}">Treinar</button><button data-prx="${i}" class="tira" aria-label="Tirar da prática">✕</button></li>`).join('')}
function treina(x){if(x.n&&x.n!=E.naipe){E.naipe=x.n;prontoVol(E.pronto);tudo();frase=-2;desenha();pinta(true)}meio=false;poeLoop(x.l[0],x.l[1]);if(!toca)play()}

// ---- observacoes do regente: ficam com a musica (observacoes.json). So escreve quem abre o app no computador do regente
let OBS=[],OBed=null,podeObs=false;const pra=o=>o.n=='Todos'||o.n==E.naipe,faixa=o=>{const a=perto(o.a,acha(pos));let b=a;while(b+1<P.ordem.length&&P.ordem[b][0]!=o.b)b++;return P.ordem[b][0]==o.b?[a,b]:[a,a]};
async function leObs(){const q=await fetch(P.base+'observacoes.json',{cache:'no-store'}).catch(()=>null);try{OBS=q?.ok?await q.json():[]}catch{OBS=[]}
 const r=await fetch('api/observacoes?id='+P.base.split('/')[1]).catch(()=>null);podeObs=!!r?.ok&&/json/.test(r.headers.get('content-type'));telaObs();desenhaObs();resumoPR()}
function desenhaObs(){document.querySelectorAll('.ob').forEach(x=>x.remove());const v={};OBS.forEach(o=>{if(!pra(o)||v[o.a])return;v[o.a]=1;document.querySelectorAll(`.k[data-c="${o.a}"]`).forEach(k=>{const e=document.createElement('u');e.className='ob';e.textContent='Obs.';k.append(e)})})}
function telaObs(){const n=OBS.filter(pra).length;$('#r-obs').textContent=n?`${n} ${n>1?'observações':'observação'}`:podeObs?'Escrever':'Nenhuma ainda';$('[data-aba=obs]').classList.toggle('ligado',!!n);
 const l=loop?E.lp:[acha(pos),acha(pos)];$('#ob-form').hidden=!podeObs;$('#ob-onde').textContent=(OBed!=null?'Mudar a observação: ':'Nova observação: ')+nomeTre(P.ordem[l[0]][0],P.ordem[l[1]][0]).toLowerCase();$('#ob-desiste').hidden=OBed==null;
 const s=$('#ob-para');if(s.options.length!=P.vozes.length+1)s.innerHTML=['Todos',...P.vozes].map(v=>`<option value="${v}">${v=='Todos'?'Para todos':'Para '+v}</option>`).join('');
 $('#ob-lista').innerHTML=OBS.map((o,i)=>podeObs||pra(o)?`<li><span><b>${nomeTre(o.a,o.b)} · ${o.n}</b><small>${esc(o.t)}</small></span><button data-obt="${i}">Treinar</button>${podeObs?`<button data-obe="${i}">Mudar</button><button data-obx="${i}" class="tira" aria-label="Apagar observação">✕</button>`:''}</li>`:'').join('')||(podeObs?'':'<li><span>O regente ainda não escreveu observações nesta música.</span></li>')}
async function gravaObs(L,msg){try{const r=await fetch('api/observacoes?id='+P.base.split('/')[1],{method:'POST',body:JSON.stringify(L)}),j=await r.json();if(!r.ok)throw Error(j.erro);OBS=j;OBed=null;$('#ob-texto').value='';telaObs();desenhaObs();aviso(msg);setTimeout(aviso,2500)}catch(e){aviso(e.message||'Não consegui guardar.');setTimeout(aviso,6000)}}
$('#ob-form').addEventListener('submit',e=>{e.preventDefault();const t=$('#ob-texto').value.trim();if(!t){$('#ob-texto').focus();return}const l=loop?E.lp:[acha(pos),acha(pos)];let a=P.ordem[l[0]][0],b=P.ordem[l[1]][0];if(b<a)b=a;const o={a,b,n:$('#ob-para').value,t},L=[...OBS];if(OBed!=null)L[OBed]=o;else L.push(o);gravaObs(L,'Observação guardada.')});

// ---- trecho em repeticao: com o painel aberto, tocar em dois compassos escolhe inicio e fim
const numOcc=i=>{const c=P.ordem[i][0],t=P.ordem.filter(o=>o[0]==c).length;return c+(t>1?` (${P.ordem.slice(0,i+1).filter(o=>o[0]==c).length}ª vez)`:'')};
function marcaTrecho(){document.querySelectorAll('.k.tre').forEach(k=>k.classList.remove('tre'));const l=loop&&E.lp;
 if(l)for(let i=l[0];i<=l[1];i++)document.querySelector(E.forma=='rolagem'?`.k[data-o="${i}"]`:`.k[data-c="${P.ordem[i][0]}"]`)?.classList.add('tre');
 $('#r-trecho').textContent=l?(l[0]==l[1]?`Só o ${P.ordem[l[0]][0]}`:`${P.ordem[l[0]][0]} a ${P.ordem[l[1]][0]}`):'Música toda';$('[data-aba=trecho]').classList.toggle('ligado',!!l);
 $('#dica').textContent=!l?'Arraste o mouse sobre os compassos, ou toque no primeiro e no último.':meio?'Agora toque no último compasso.':'Repetindo este trecho. Para trocar, arraste ou toque em outro compasso. Para desmarcar, clique no trecho.';
 if(aba=='praticar')telaPratica();if(aba=='obs')telaObs();
 $('#limites').hidden=$('#limpa').hidden=$('#tira-sel').hidden=!l;if(l){$('#l0').textContent=numOcc(l[0]);$('#l1').textContent=numOcc(l[1])}}
function poeLoop(a,b,vaiInicio=true){E.lp=[a,b];loop=[P.ordem[a][1],tFim(b)];no?.port.postMessage({loop});if(vaiInicio||pos<loop[0]||pos>=loop[1])vai(loop[0]);marcaTrecho()}
function semLoop(){loop=null;meio=false;no?.port.postMessage({loop:null});marcaTrecho()}
function estaFrase(){const L=P.letra[E.naipe],i=Math.max(0,L.findLastIndex(n=>n[0]<=pos+.02));let s=i,e=i;const fim=n=>n[1]===null||/[,.;:!?]$/.test(n[1]);
 if(L[i][1]===null&&L[i+1])s=e=i+1;while(s>0&&!fim(L[s-1]))s--;while(e+1<L.length&&!fim(L[e]))e++;
 meio=false;poeLoop(acha(L[s][0]),acha(L[e][0]))}
const perto=(c,r)=>{let m=-1;P.ordem.forEach((o,i)=>{if(o[0]==c&&(m<0||Math.abs(i-r)<Math.abs(m-r)))m=i});return m};
function tocaCompasso(c,o){
 const qual=r=>o===undefined?perto(c,r):+o;const o1=qual(acha(pos));if(loop&&!meio&&(!ESCOLHE()||o1>=E.lp[0]&&o1<=E.lp[1])){semLoop();return ESCOLHE()?undefined:vaiOcc(o1)}if(!ESCOLHE())return vaiOcc(o1);
 if(loop&&meio){let a=E.lp[0],b=qual(a);if(b<a)[a,b]=[b,a];meio=false;poeLoop(a,b)}else{const a=qual(acha(pos));meio=true;poeLoop(a,a)}}
function abre(q){aba=aba==q?'':q;meio=false;for(const a of['mix','tempo','trecho','praticar','obs','baixar','corrigir']){$('#p-'+a).hidden=a!=aba;$(`[data-aba=${a}]`).setAttribute('aria-expanded',a==aba)}document.body.classList.toggle('aberto',!!aba);document.body.classList.toggle('corr',aba=='corrigir');marcaTrecho();if(aba=='praticar')telaPratica();if(aba=='obs'){OBed=null;$('#ob-texto').value='';telaObs()}if(aba=='corrigir'){if(toca)play();telaCorrigir()}else if(CN)botaoCor();if(E.forma=='rolagem'){desenha();pinta(true)}}
async function darNota(){const L=P.letra[E.naipe],n=L.find(x=>x[3]&&x[0]>=pos-.05)||L.find(x=>x[3]);try{await liga();await ctx.resume()}catch{return}
 const y=await tecla(nts(E.naipe).findLast(q=>Math.abs(q[0]-n[0])<.08)?.[2]??n[3]),b=ctx.createBuffer(1,y.length,44100);b.copyToChannel(y,0);const t=ctx.currentTime+.02,g=new GainNode(ctx,{gain:1.1});g.gain.setValueAtTime(1.1,t+1.6);g.gain.exponentialRampToValueAtTime(.001,t+2.4);
 const o=new AudioBufferSourceNode(ctx,{buffer:b});o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+2.5)}

// ---- baixar: a mesma mistura do app, calculada de uma vez e entregue em MP3 (feito pelo servidor) ou WAV
let baixando=false;
function textoBaixar(){textoCombo();$('#r-baixar').textContent=E.naipe;$('#q-baixar').textContent=`${E.naipe}, música inteira, ♩ = ${bpm()}. Outra voz: toque no nome dela lá em cima.`;
 const r=$('#fundo');r.value=E.fundo;enche(r);$('#o-fundo').textContent=E.fundo;document.querySelectorAll('[data-ext]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ext==E.ext))}
async function mistura(tipo,naipe=E.naipe){
 const vel=E.vel/100,f=(E.fundo/100)**1.6,oc=new OfflineAudioContext(2,Math.ceil((P.fim/vel+1)*44100),44100);await oc.audioWorklet.addModule('tocador.js');
 const tem=!!P.piano?.length,vozes=await Promise.all(P.vozes.map(async v=>{const eu=v==naipe&&tipo!='acomp';return{buf:eu||tipo=='coro'?await som(v):new ArrayBuffer(0),pan:eu?.5:PAN[v]??.5,vol:eu?1:tipo=='coro'?f:0,volP:!eu&&tipo=='piano'&&!tem?f:0,notas:eu?[]:nts(v)}}));
 // com piano na partitura, 'voz + piano' e' o acompanhamento de verdade; no coro ele entra se estiver ligado no volume
 if(tem)vozes.push({buf:new ArrayBuffer(0),pan:.5,vol:0,volP:tipo=='acomp'?GP*1.4:tipo=='piano'?f*GP*3:tipo=='coro'?volPno():0,notas:P.piano});
 const m={vozes,fim:P.fim,vel,pos:0,toca:true};if(tipo!='so')m.piano=await piano();
 new AudioWorkletNode(oc,'tocador',{numberOfInputs:0,outputChannelCount:[2],processorOptions:{m}}).connect(oc.destination);return oc.startRendering()}
function emWav(b){const c=[b.getChannelData(0),b.getChannelData(1)],n=b.length;let p=0;for(const x of c)for(let i=0;i<n;i++)p=Math.max(p,Math.abs(x[i]));const g=32767*Math.min(1.4,p?.89/p:1),o=new Int16Array(22+n*2),d=new DataView(o.buffer);
 [0x52494646,0x57415645,0x666d7420,0x64617461].forEach((x,i)=>d.setUint32([0,8,12,36][i],x));d.setUint32(4,36+n*4,true);d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,44100,true);d.setUint32(28,176400,true);d.setUint16(32,4,true);d.setUint16(34,16,true);d.setUint32(40,n*4,true);
 for(let i=0;i<n;i++){o[22+2*i]=c[0][i]*g;o[23+2*i]=c[1][i]*g}return new Blob([o],{type:'audio/wav'})}
async function emMp3(a){const r=await fetch('api/mp3',{method:'POST',body:a}).catch(()=>null);return r?.ok&&/mpeg/.test(r.headers.get('content-type'))?r.blob():null}
const limpo=s=>s.replace(/[\\/:*?"<>|]/g,'');
function entrega(a,nome){const l=document.createElement('a');l.href=URL.createObjectURL(a);l.download=limpo(nome);document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),120000)}
// combinacoes: cada voz passa uma vez pelo tocador (no andamento atual) e as misturas sao somas dessas pistas
const PN_='Piano',temP=()=>!!P.piano?.length,combo=()=>{const T=[...P.vozes,...temP()?[PN_]:[]],c=(E.combo||P.vozes).filter(v=>T.includes(v));return c},
 LADO={cima:' (linha de cima)',baixo:' (linha de baixo)'},nomeV=v=>v+(P.divisi?.[v]?LADO[dvQ(v)]||'':''),andou=()=>bpm()==Math.round(P.bpm)?'':` - andamento ${bpm()}`;
function textoCombo(){const c=combo();$('#cb').innerHTML=[...P.vozes,...temP()?[PN_]:[]].map(v=>`<button data-cb="${v}" aria-pressed="${c.includes(v)}" style="--cor:${COR[v]||'#4b4e63'}">${v}</button>`).join('');
 const b=$('#cb-baixa');b.textContent=c.length?'Baixar '+(c.length==P.vozes.length+ +temP()?'todas juntas':c.map(nomeV).join(' + ')):'Escolha pelo menos uma';b.disabled=!c.length||baixando;
 if(!tcPara)$('#tc-baixa').textContent=`Baixar os ${todasComb().length} arquivos`;$('#tc-txt').textContent=`Cada voz sozinha, de duas em duas, de três em três e assim por diante${temP()?', sem e com o piano':''}. Vem tudo em MP3, num arquivo .zip.`}
async function pista(v,q){const vel=E.vel/100,oc=new OfflineAudioContext(1,Math.ceil((P.fim/vel+1)*44100),44100),pn=v==PN_;await oc.audioWorklet.addModule('tocador.js');
 const m={vozes:[{buf:pn?new ArrayBuffer(0):await som(v,q),pan:0,vol:pn?0:1,volP:pn?1:0,notas:pn?P.piano:[]}],fim:P.fim,vel,pos:0,toca:true};if(pn)m.piano=await piano();
 const no=new AudioWorkletNode(oc,'tocador',{numberOfInputs:0,outputChannelCount:[2],processorOptions:{m}}),s=new ChannelSplitterNode(oc,{numberOfOutputs:2});no.connect(s);s.connect(oc.destination,0);return (await oc.startRendering()).getChannelData(0)}
function soma(T,c){const n=T[c[0]].length,L=new Float32Array(n),R=new Float32Array(n),um=c.filter(v=>v!=PN_).length<2,f=(E.fundo/100)**1.6*GP*3;
 for(const v of c){const x=T[v],p=(um||v==PN_?.5:PAN[v.split(' (')[0]]??.5)*Math.PI/2,g=v==PN_?(c.length>1?f:GP*1.4):1,l=Math.cos(p)*g,r=Math.sin(p)*g;for(let i=0;i<n;i++){L[i]+=x[i]*l;R[i]+=x[i]*r}}
 return{length:n,getChannelData:k=>k?R:L}}
async function baixarCombo(){const c=combo(),nome=`${P.titulo} - ${c.map(nomeV).join(' + ')}${andou()}`;if(baixando||!c.length)return;baixando=true;textoCombo();
 try{const T={};for(const v of c){aviso(`Preparando: ${v}…`);T[v]=await pista(v)}let a=emWav(soma(T,c)),ext='wav',d='';
  if(false){aviso('Convertendo em MP3…');const r=await emMp3(a);if(r){a=r;ext='mp3'}else d=' Não deu para fazer MP3, então foi em WAV.'}
  entrega(a,nome+'.'+ext);aviso('Pronto: está na pasta Downloads.'+d)}catch(e){console.error(e);aviso('Não consegui preparar o áudio. Tente de novo.')}
 baixando=false;textoCombo();setTimeout(aviso,6000)}
// todas: cada grupo de vozes, sem e com o piano da partitura; mais as linhas separadas de quem tem divisi
function todasComb(){const V=P.vozes,o=[];for(let b=1;b<1<<V.length;b++)o.push(V.filter((_,i)=>b>>i&1));o.sort((a,b)=>a.length-b.length||V.indexOf(a[0])-V.indexOf(b[0]));
 const dv=Object.keys(P.divisi||{}).flatMap(v=>['cima','baixo'].map(q=>[v+LADO[q]])),pasta=c=>c.length==V.length?'Coro completo':c.length==1?'1 voz':c.length+' vozes';
 const s=[...o,...dv].map(c=>({c,p:pasta(c)}));return temP()?[...s,...s.map(({c,p})=>({c:[...c,PN_],p:'Com piano/'+p})),{c:[PN_],p:'Com piano'}]:s}
let tcPara=null;
async function baixarTodas(){if(tcPara){tcPara.sim=true;$('#tc-baixa').textContent='Parando…';return}if(baixando)return;baixando=true;const eu=tcPara={sim:false},L=todasComb(),and=andou(),tit=limpo(P.titulo),bt=$('#tc-baixa'),Z=[];textoCombo();let fim='Parado. Nada foi baixado.',k=0;
 const conta=t=>{aviso(t);if(!eu.sim)bt.textContent='Parar'};document.querySelectorAll('[data-bx]').forEach(x=>x.disabled=true);
 try{const T={};for(const v of new Set(L.flatMap(x=>x.c))){if(eu.sim)throw eu;conta(`Preparando: ${v}…`);const q=v.includes(LADO.cima)?'cima':v.includes(LADO.baixo)?'baixo':'duas';T[v]=await pista(v.split(' (')[0],q)}
  // dois por vez na conversao, para nao travar o computador
  let i=0;const um=async()=>{while(i<L.length){if(eu.sim)throw eu;const j=i++,{c,p}=L[j],m=await emMp3(emWav(soma(T,c)));if(!m)throw Error('mp3');Z[j]=[`${tit}${and}/${p}/${tit} - ${c.join(' + ')}${and}.mp3`,new Uint8Array(await m.arrayBuffer())];conta(`Fazendo os arquivos: ${++k} de ${L.length}`)}};
  conta(`Fazendo os arquivos: 0 de ${L.length}`);await Promise.all([um(),um()]);entrega(zip(Z),`${tit} - todas as combinações${and}.zip`);fim=`Pronto: ${L.length} arquivos na pasta Downloads, dentro do .zip.`}
 catch(e){if(e!=eu){eu.sim=true;console.error(e);fim=e.message=='mp3'?'Não deu para converter em MP3. Nada foi baixado.':'Não consegui preparar os arquivos. Tente de novo.'}}
 baixando=false;tcPara=null;document.querySelectorAll('[data-bx]').forEach(x=>x.disabled=false);textoCombo();aviso(fim);setTimeout(aviso,9000)}
// zip sem compressao (MP3 ja e' comprimido)
function zip(F){const tb=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=tb[(c^u[i])&255]^c>>>8;return(c^-1)>>>0};
 const d=new Date,dt=(d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate())<<16|d.getHours()<<11|d.getMinutes()<<5,A=[],C=[];let o=0,t=0;
 for(const[nm,u]of F){const n=new TextEncoder().encode(nm),cr=crc(u),cab=(tam,x)=>{const b=new DataView(new ArrayBuffer(tam));x.forEach(([p,v,k])=>k==2?b.setUint16(p,v,true):b.setUint32(p,v,true));return b.buffer};
  A.push(cab(30,[[0,0x04034b50],[4,20,2],[6,0x800,2],[10,dt],[14,cr],[18,u.length],[22,u.length],[26,n.length,2]]),n,u);
  C.push(cab(46,[[0,0x02014b50],[4,20,2],[6,20,2],[8,0x800,2],[12,dt],[16,cr],[20,u.length],[24,u.length],[28,n.length,2],[42,o]]),n);o+=30+n.length+u.length;t+=46+n.length}
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,F.length,true);e.setUint16(10,F.length,true);e.setUint32(12,t,true);e.setUint32(16,o,true);return new Blob([...A,...C,e.buffer],{type:'application/zip'})}
async function baixar(tipo){if(baixando)return;baixando=true;const n=E.naipe,b=bpm(),B=[...document.querySelectorAll('[data-bx],#cb-baixa,#tc-baixa')];B.forEach(x=>x.disabled=true);
 try{aviso('Preparando o áudio…');let a=emWav(await mistura(tipo,n)),ext='wav',dica='';
  if(false){aviso('Convertendo em MP3…');const r=await emMp3(a);if(r){a=r;ext='mp3'}else dica=' Não deu para fazer MP3, então foi em WAV.'}
  entrega(a,`${P.titulo} - ${tipo=='acomp'?'Piano':n+' - '+{so:'só a voz',piano:'voz e piano',coro:'voz e coro'}[tipo]}${b==Math.round(P.bpm)?'':` - andamento ${b}`}.${ext}`);
  aviso('Pronto: está na pasta Downloads.'+dica)}
 catch(e){console.error(e);aviso('Não consegui preparar o áudio. Tente de novo.')}
 baixando=false;B.forEach(x=>x.disabled=false);setTimeout(aviso,6000)}

// ---- corrigir nota ou letra: um compasso por vez; o servidor guarda e canta de novo so o naipe que mudou
let CN=null,CR={},COcc=-1;const SOL=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'],BEM=['Dó','Ré♭','Ré','Mi♭','Mi','Fá','Sol♭','Sol','Lá♭','Lá','Si♭','Si'],IDP=()=>P.base.split('/')[1],
 totCR=()=>[...Object.values(CR),...Object.values(MK)].reduce((a,o)=>a+Object.keys(o).length,0);
// cortes e respiracoes por colcheia: MK guarda o que ainda nao foi cantado; CN.marcas, o que ja foi
let MK={},modoC='notas',fer='c';
const salva=(k,c,p)=>(CN.marcas?.[k]||[]).find(m=>m[0]==c&&m[1]==p)?.[2]||'',marca=(k,c,p)=>MK[k]?.[c+':'+p]??salva(k,c,p),
 NOTINHA='<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="18" rx="4.2" ry="3.1" transform="rotate(-20 9 18)"/><path d="M13 17V4c.6 3 4.600 3.600 4.600 7.500"/></svg>';
function poeMarca(k,c,p,t){const o=MK[k]??={};if(t==salva(k,c,p))delete o[c+':'+p];else o[c+':'+p]=t;if(!Object.keys(o).length)delete MK[k]}
function telaCortes(){const i=acha(pos),c=P.ordem[i][0]-1,B=CN.colcheias?.[E.naipe]?.[i]||[],[n,d]=(CN.tempo?.[c]||'4/4').split('/').map(Number),g=d==8&&n%3==0?3:2;
 $('#c-onde').textContent=`Compasso ${c+1} · ${n}/${d}`;
 $('#c-col').innerHTML=B.length?B.map((b,k)=>{const p=k/2,m=marca(E.naipe,c,p),resp=m=='r'||(b.auto&&m!='n'&&m!='c'),pode=b.v.includes(fer)||m==fer,txt=m=='c'?'corte':resp?'respira':'';
  return`<button data-col="${k}" class="${k%g==0&&k?'tempo ':''}${m=='c'?'corta':resp?'resp':''}${MK[E.naipe]?.[c+':'+p]!=null?' nova':''}${b.som||b.s?'':' pausa'}" ${pode?'':'disabled'} aria-pressed="${m=='c'||resp}" aria-label="Colcheia ${k+1}${b.s?', '+b.s:b.som?', nota continua':', pausa'}${txt?', '+txt:''}"><small>${k+1}</small>${NOTINHA}<b>${(b.s||(b.som?'—':'pausa')).replace(/</g,'&lt;')}</b><i>${txt}</i></button>`}).join(''):'<p>Esta voz ainda não tem as colcheias. Cante a música de novo uma vez para usar os cortes.</p>';
 $('#c-dica').textContent=fer=='c'?'Toque na colcheia do corte. A consoante final soa nela; se a palavra termina em vogal, o som para ali.':'Toque na colcheia em que se respira: o som já terminou quando ela começa. Toque de novo para tirar.';
 document.querySelectorAll('[data-fer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fer==fer))}
function tocaCol(k){const i=acha(pos),c=P.ordem[i][0]-1,p=k/2,N=E.naipe,b=CN.colcheias[N][i][k],m=marca(N,c,p),lim=s=>s.toLowerCase().replace(/[^\p{L}]/gu,''),
  novo=fer=='c'?(m=='c'?'':'c'):m=='r'?(b.auto?'n':''):m=='n'?'':m=='c'?'r':b.auto?'n':'r';
 for(const v of $('#c-todas').checked?P.vozes:[N]){const q=CN.colcheias[v]?.[i]?.[k];if(!q||v!=N&&(lim(q.de)!=lim(b.de)||novo&&novo!='n'&&!q.v.includes(novo)||novo=='n'&&!q.auto))continue;
  // um corte so por silaba neste compasso: marcar outra colcheia da mesma nota muda o corte de lugar
  if(novo=='c')CN.colcheias[v][i].forEach((z,j)=>{if(j!=k&&z.de==q.de&&marca(v,c,j/2)=='c'&&!CN.colcheias[v][i].slice(Math.min(j,k),Math.max(j,k)).some(y=>y.s))poeMarca(v,c,j/2,'')});
  poeMarca(v,c,p,novo)}
 telaCorrigir();desenhaMarcas();$(`[data-col="${k}"]`)?.focus()}
// marcas desenhadas na partitura corrida, so na pauta da minha voz
function desenhaMarcas(){document.querySelectorAll('.mk').forEach(x=>x.remove());if(!CN||E.forma!='rolagem'||E.vista!='minha'||!F)return;
 const S=60/P.bpm,q0={};for(const[c,p,t]of CN.marcas?.[E.naipe]||[])q0[c+':'+p]=t;Object.assign(q0,MK[E.naipe]);
 document.querySelectorAll('.fita .k').forEach(b=>{const o=+b.dataset.o,c=+b.dataset.c-1,t0=P.ordem[o][1];for(const ch in q0){const[cc,p]=ch.split(':').map(Number),t=q0[ch];if(cc!=c||t!='c'&&t!='r')continue;
  const e=document.createElement('u');e.className='mk '+t;const x0=F.xo[o];e.style.left=(inter(t0+p*S+.001,0,1)-x0)*F.k+'px';e.textContent=t=='c'?'corte':'’';b.append(e)}})}
function ondeCor(){const i=acha(pos),c=P.ordem[i][0]-1,L=CN.naipes[E.naipe]?.[c]||[],pas=CN.ordem[i]?.[1]||1;let v=1;for(const n of L)for(const q in n.s)if(+q<=pas&&+q>v)v=+q;return{i,c,L,v}}
function telaCorrigir(){if(!CN)return;const cor=modoC=='cortes';$('#c-notas').hidden=$('#c-ouvir').hidden=cor;$('#c-cortes').hidden=!cor;document.querySelectorAll('[data-mc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mc==modoC));$('#c-ttodas').textContent=cor?'Marcar também nas vozes que cantam a mesma sílaba':'Mudar a letra também nas outras vozes que cantam igual';if(cor){COcc=acha(pos);telaCortes();return botaoCor()}const{i,c,L,v}=ondeCor(),o=CR[E.naipe]||{},n=totCR();COcc=i;$('#c-onde').textContent=`Compasso ${c+1}`;
 $('#c-notas').innerHTML=L.map((x,k)=>{const r=o[`${c}:${k}:${v}`]||{},m=(o[`${c}:${k}:0`]||{}).m??x.m,s=r.s??(x.s[v]||'').replace('_',' ');
  return`<div class="cn"><button data-st="1" data-k="${k}" aria-label="Subir a nota ${k+1}">▲</button><b class="${m!=x.m?'mud':''}">${(CN.tom[c]<0?BEM:SOL)[m%12]}</b><button data-st="-1" data-k="${k}" aria-label="Descer a nota ${k+1}">▼</button><input data-sil="${k}" value="${s.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Sílaba da nota ${k+1}" class="${r.s!=null?'mud':''}"></div>`}).join('')||'<p>Esta voz não canta neste compasso.</p>';
 $('#c-dica').textContent='Toque em outro compasso na partitura para ir até ele. O hífen no fim (Noi-) junta com a próxima sílaba; em branco, a nota segura a anterior.'+(P.ordem.filter(q=>q[0]==c+1).length>1?' A nota muda em todas as repetições deste compasso.':'');
 botaoCor(n)}
function botaoCor(n=totCR()){$('#c-canta').disabled=$('#c-desfaz').disabled=!n;$('#c-canta').textContent=n?`Cantar de novo (${n} ${n>1?'mudanças':'mudança'})`:'Cantar de novo';$('#r-corrigir').textContent=aba=='corrigir'?'Fechar':n?`${n} por cantar`:'Corrigir'}
function poeCor(ch,q){const o=CR[E.naipe]??={};if(q)o[ch]=q;else delete o[ch]}
async function sobeNota(d,k){const{c,L}=ondeCor(),ch=`${c}:${k}:0`,m=(CR[E.naipe]?.[ch]?.m??L[k].m)+d;if(m<30||m>96)return;poeCor(ch,m==L[k].m?null:{m});telaCorrigir();$(`[data-st="${d}"][data-k="${k}"]`)?.focus();toquinho([m])}
async function toquinho(ms){try{await liga();await ctx.resume()}catch{return}let t=ctx.currentTime+.03;for(const m of ms){const y=await tecla(m),b=ctx.createBuffer(1,y.length,44100);b.copyToChannel(y,0);const g=new GainNode(ctx,{gain:1.1}),o=new AudioBufferSourceNode(ctx,{buffer:b});t=Math.max(t,ctx.currentTime+.02);g.gain.setValueAtTime(1.1,t+.5);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1);t+=.55}}
function ouveCorrecao(){const{c,L}=ondeCor();toquinho(L.map((x,k)=>CR[E.naipe]?.[`${c}:${k}:0`]?.m??x.m))}
async function cantaDeNovo(){const muda={};for(const k in CR)for(const ch in CR[k]){const[c,i,v]=ch.split(':').map(Number);(muda[k]??=[]).push({c,i,v:v||1,...CR[k][ch]})}
 const marcas={};for(const k in MK)marcas[k]=Object.entries(MK[k]).map(([ch,t])=>[...ch.split(':').map(Number),t]);if(!totCR())return;$('#c-canta').disabled=true;aviso('Guardando a correção…');
 try{const r=await fetch('api/corrigir?id='+IDP(),{method:'POST',body:JSON.stringify({muda,marcas,todas:$('#c-todas').checked})}),j=await r.json();if(!r.ok)throw Error(j.erro);CR={};MK={};abre('corrigir');espera(true)}
 catch(e){aviso(e.message||'Não consegui guardar.');setTimeout(aviso,7000);botaoCor()}}
async function espera(novo){$('#b-corrigir').disabled=true;aviso(novo?'Correção guardada. Estou cantando de novo; você pode continuar ouvindo.':'');if(novo)setTimeout(aviso,5000);
 for(;;){let d;try{d=await(await fetch('api/peca?id='+IDP())).json()}catch{}
  if(d&&d.estado=='pronta'){aviso('Pronto: a correção já está na música.');sessionStorage.cor=JSON.stringify([IDP(),pos]);setTimeout(()=>location.reload(),1500);return}
  if(d&&d.estado!='cantando'){$('#b-corrigir').disabled=false;$('#r-corrigir').textContent='Corrigir';aviso(d.erro||'Parou no meio. Abra “Músicas e partituras” e crie as vozes de novo.');setTimeout(aviso,9000);return}
  if(d)$('#r-corrigir').textContent=d.falta?`Cantando, ${d.falta} min`:'Cantando…';await new Promise(r=>setTimeout(r,4000))}}
async function temCorrecao(){const r=await fetch('api/notas?id='+IDP()).catch(()=>null);if(!r?.ok||!/json/.test(r.headers.get('content-type')))return;CN=await r.json();if(CN.ordem.length!=P.ordem.length&&CN.estado!='cantando')return;$('#b-corrigir').hidden=false;desenhaMarcas();if(CN.estado=='cantando')espera()}
document.addEventListener('change',e=>{const k=e.target.dataset?.sil;if(k===undefined)return;const{c,L,v}=ondeCor(),s=e.target.value.trim(),x=(L[k].s[v]||'').replace('_',' ');poeCor(`${c}:${k}:${v}`,s==x?null:{s});e.target.classList.toggle('mud',s!=x);botaoCor()});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!P)return;
 if(b.dataset.n){E.naipe=b.dataset.n;prontoVol(E.pronto);tudo();frase=-2;desenha();pinta(true)}
 else if(b.dataset.v){E.vista=b.dataset.v;tudo();desenha();pinta(true)}
 else if(b.dataset.p){prontoVol(b.dataset.p);tudo()}
 else if(b.id=='forma'){E.forma=E.forma=='rolagem'?'linhas':'rolagem';tudo();desenha();pinta(true)}
 else if(b.dataset.aba)abre(b.dataset.aba)
 else if(b.dataset.dv)poeDivisi(b.dataset.dv)
 else if(b.id=='dv-ir'){semLoop();vaiOcc(Math.max(0,P.ordem.findIndex(o=>o[0]==P.divisi[dvDe()].comps[0])))}
 else if(b.dataset.eu)timbre(true,b.dataset.eu)
 else if(b.dataset.ou)timbre(false,b.dataset.ou)
 else if(b.dataset.t){E.tim[b.dataset.t]=E.tim[b.dataset.t]=='piano'?'voz':'piano';mexi()}
 else if(b.id=='b-pno'){E.pnoLiga=!E.pnoLiga;if(E.pnoLiga&&!E.pno)E.pno=70;tudo()}
 else if(b.dataset.bpm)ritmo(bpm()+ +b.dataset.bpm)
 else if(b.dataset.vel)ritmo(Math.round(P.bpm*b.dataset.vel/100))
 else if(b.dataset.l){const[q,d]=b.dataset.l.split(',').map(Number),l=[...E.lp];l[q]=Math.max(0,Math.min(P.ordem.length-1,l[q]+d));if(l[0]<=l[1]){meio=false;poeLoop(l[0],l[1],q==0)}}
 else if(b.id=='frase')estaFrase();else if(b.id=='limpa'||b.id=='tira-sel')semLoop()
 else if(b.dataset.c){if(!arrastou)tocaCompasso(+b.dataset.c,b.dataset.o)}
 else if(b.dataset.cb){const c=combo(),v=b.dataset.cb,T=[...P.vozes,PN_];E.combo=T.filter(x=>x==v?!c.includes(v):c.includes(x));guarda();textoCombo();document.querySelector(`[data-cb="${v}"]`).focus()}
 else if(b.id=='cb-baixa')baixarCombo()
 else if(b.id=='tc-baixa')baixarTodas()
 else if(b.dataset.bx)baixar(b.dataset.bx)
 else if(b.dataset.cc){vaiOcc(Math.max(0,Math.min(P.ordem.length-1,acha(pos)+ +b.dataset.cc)));telaCorrigir()}
 else if(b.dataset.st)sobeNota(+b.dataset.st,+b.dataset.k)
 else if(b.id=='c-ouvir')ouveCorrecao();else if(b.id=='c-desfaz'){CR={};MK={};telaCorrigir();desenhaMarcas()}else if(b.dataset.mc){modoC=b.dataset.mc;telaCorrigir()}else if(b.dataset.fer){fer=b.dataset.fer;telaCorrigir()}else if(b.dataset.col)tocaCol(+b.dataset.col);else if(b.id=='c-canta')cantaDeNovo()
 else if(b.id=='pr-guarda'){const l=loop?E.lp:[acha(pos),acha(pos)],L=PR();if(!L.some(x=>x.n==E.naipe&&x.l[0]==l[0]&&x.l[1]==l[1]))L.push({n:E.naipe,l:[...l],ok:false});gPR(L);if(!loop)poeLoop(l[0],l[1]);telaPratica()}
 else if(b.dataset.prt!=null)treina(PR()[b.dataset.prt])
 else if(b.dataset.prx!=null){const L=PR();L.splice(b.dataset.prx,1);gPR(L);telaPratica()}
 else if(b.dataset.obt!=null){treina({l:faixa(OBS[b.dataset.obt])})}
 else if(b.dataset.obe!=null){OBed=+b.dataset.obe;const o=OBS[OBed],f=faixa(o);meio=false;poeLoop(f[0],f[1]);$('#ob-texto').value=o.t;$('#ob-para').value=o.n;$('#ob-texto').focus()}
 else if(b.dataset.obx!=null){const L=OBS.filter((_,i)=>i!=b.dataset.obx);gravaObs(L,'Observação apagada.')}
 else if(b.id=='ob-desiste'){OBed=null;$('#ob-texto').value='';telaObs()}
 else if(b.dataset.ext){E.ext=b.dataset.ext;tudo()}
 else if(b.id=='play')play();else if(b.id=='nota')darNota()
 else if(b.id=='inicio')vai(0)
 else if(b.id=='volta'){const i=acha(pos);vaiOcc(pos-P.ordem[i][1]>.8?i:Math.max(0,i-1))}
 else if(b.id=='avanca')vaiOcc(Math.min(P.ordem.length-1,acha(pos)+1))});
document.addEventListener('input',e=>{const r=e.target;if(r.id=='linha'){enche(r);vai(r.value/1000*P.fim)}
 else if(r.id=='vel')ritmo(+r.value)
 else if(r.id=='fundo'){E.fundo=+r.value;tudo()}
 else if(r.id=='vp'){E.pno=+r.value;E.pnoLiga=E.pno>0;tudo()}
 else if(/^v\d$/.test(r.id)){E.vol[P.vozes[r.id[1]]]=+r.value;mexi()}});
document.addEventListener('change',async e=>{const s=e.target;if(s.dataset.pr!=null){const L=PR();L[s.dataset.pr].ok=s.checked;gPR(L);return telaPratica()}if(s.tagName!='SELECT'||s.dataset.i==null)return;const v=P.vozes[s.dataset.i];E.voz[v]=s.value;guarda();if(no){const buf=await som(v);no.port.postMessage({troca:{i:+s.dataset.i,buf}},[buf])}});
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='Escape'&&loop){e.preventDefault();return semLoop()}if(e.code=='Space'){e.preventDefault();play()}else if(e.key=='Home'){e.preventDefault();$('#inicio').click()}else if(e.key=='ArrowLeft')$('#volta').click();else if(e.key=='ArrowRight')$('#avanca').click()});
let w=innerWidth,wh=innerHeight,rt;addEventListener('resize',()=>{if(innerWidth==w&&(E.forma!='rolagem'||Math.abs(innerHeight-wh)<90))return;w=innerWidth;wh=innerHeight;clearTimeout(rt);rt=setTimeout(()=>{desenha();pinta(true)},150)});
// a area da partitura muda quando um painel abre ou cresce: refaz a fita para a clave e o marcador acompanharem
let altA=0;new ResizeObserver(()=>{const h=$('#partitura').clientHeight;if(F&&E.forma=='rolagem'&&Math.abs(h-altA)>2&&!mao){altA=h;desenha();pinta(true)}}).observe($('#partitura'));
inicia().then(()=>{temCorrecao();const s=JSON.parse(sessionStorage.cor||'null');delete sessionStorage.cor;if(s&&s[0]==IDP())vai(s[1])}).catch(e=>{console.error(e);aviso('Não encontrei a peça.')});
// o banco so existe no computador de quem cuida do projeto; no celular do corista o link nao aparece
fetch('api/banco').then(r=>{if(r.ok&&/json/.test(r.headers.get('content-type')))$('#lnk-banco').hidden=false}).catch(()=>{});
