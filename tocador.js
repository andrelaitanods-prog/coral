// Toca varias vozes juntas mudando o andamento sem mudar a altura (WSOLA por voz).
const N=2048,H=1024,BUSCA=512,JAN=new Float32Array(N);for(let i=0;i<N;i++)JAN[i]=.5-.5*Math.cos(2*Math.PI*i/N);
class Tocador extends AudioWorkletProcessor{
  constructor(o){super();this.v=[];this.vel=1;this.pos=0;this.toca=false;this.loop=null;this.fim=0;this.env=0;this.cont=0;
    this.port.onmessage=({data:m})=>{
      if(m.vozes){this.v=m.vozes.map(x=>({x:new Int16Array(x.buf),pan:x.pan,g:0,alvo:x.vol,gp:0,alvoP:x.volP||0,notas:x.notas||[],soando:[],prox:-1,ant:-1,cauda:new Float32Array(H)}));this.fim=m.fim*sampleRate;this.fila=H;this.L=new Float32Array(H);this.R=new Float32Array(H)}
      if(m.troca){const v=this.v[m.troca.i];v.x=new Int16Array(m.troca.buf);v.ant=-1;if(m.troca.notas){v.notas=m.troca.notas;v.prox=-1;for(const s of v.soando)s.fim=Math.min(s.fim,s.i)}}
      if(m.vol)m.vol.forEach((g,i)=>{if(this.v[i])this.v[i].alvo=g});
      if(m.volP)m.volP.forEach((g,i)=>{if(this.v[i])this.v[i].alvoP=g});
      if(m.piano)this.piano=m.piano;
      if(m.vel)this.vel=m.vel;
      if('loop' in m)this.loop=m.loop&&m.loop.map(s=>s*sampleRate);
      if('pos' in m){this.fila=H;this.pos=m.pos*sampleRate;this.salta()}
      if('toca' in m)this.toca=m.toca;
      this.avisa()};
    const m=o?.processorOptions?.m;if(m)this.port.onmessage({data:m})}
  salta(){for(const v of this.v){v.ant=-1;v.prox=-1;for(const s of v.soando)s.fim=Math.min(s.fim,s.i)}}
  avisa(){this.port.postMessage({pos:Math.max(0,this.pos-(this.fila<H?(H-this.fila)*this.vel:0))/sampleRate,toca:this.toca})}
  // melhor encaixe: procura perto de p o trecho mais parecido com a continuacao natural do pedaco anterior
  encaixe(v,p){const x=v.x,n=x.length;if(v.ant<0)return p;const q=v.ant+H;if(Math.abs(q-p)<2)return q;
    const a=Math.max(0,p-BUSCA),b=Math.min(n-N-1,p+BUSCA);if(b<=a||q+H>=n)return p;let m=-1e30,o=p;
    const nota=(k,s)=>{let c=0,e=1;for(let i=0;i<H;i+=s){const y=x[k+i];c+=y*x[q+i];e+=y*y}return c/Math.sqrt(e)};
    for(let k=a;k<=b;k+=8){const c=nota(k,8);if(c>m){m=c;o=k}}
    const c0=o;m=-1e30;for(let k=Math.max(a,c0-8);k<=Math.min(b,c0+8);k++){const c=nota(k,4);if(c>m){m=c;o=k}}
    return o}
  // piano: cada nota da partitura dispara uma amostra, entao o ataque continua nitido em qualquer andamento
  teclas(v,p,l,r){const L=this.L,R=this.R,sr=sampleRate,N=v.notas;
    if(v.prox<0){v.prox=0;while(v.prox<N.length&&N[v.prox][0]*sr<p)v.prox++;const a=N[v.prox-1];if(a&&(a[0]+a[1])*sr-p>.3*sr)v.soando.push({x:this.piano[a[2]],f:a[3]??1,i:0,ini:0,fim:((a[0]+a[1])*sr-p)/this.vel})}
    while(v.prox<N.length&&N[v.prox][0]*sr<p+H*this.vel){const n=N[v.prox++];v.soando.push({x:this.piano[n[2]],f:n[3]??1,i:0,ini:Math.max(0,Math.round((n[0]*sr-p)/this.vel)),fim:n[1]*sr/this.vel-.02*sr})}
    const g0=v.gp,g1=g0+(v.alvoP-g0)*.5,cai=Math.exp(-1/(.07*sr));
    for(const s of v.soando){if(!s.x){s.morto=1;continue}let a=s.a??1;for(let i=s.ini;i<H;i++){if(s.i>=s.x.length||a<.0005){s.morto=1;break}if(s.i>s.fim)a*=cai;const y=s.x[s.i++]*a*s.f*(g0+(g1-g0)*i/H);L[i]+=y*l;R[i]+=y*r}s.a=a;s.ini=0}
    v.soando=v.soando.filter(s=>!s.morto);v.gp=g1}
  bloco(){const L=this.L,R=this.R;L.fill(0);R.fill(0);
    if(this.loop&&this.pos>=this.loop[1]){this.pos=this.loop[0];this.salta()}
    const p=Math.round(this.pos);
    for(const v of this.v){if(this.piano)this.teclas(v,p,Math.cos(v.pan*Math.PI/2),Math.sin(v.pan*Math.PI/2));const x=v.x,k=this.encaixe(v,p),c=v.cauda,g0=v.g,g1=g0+(v.alvo-g0)*.5,l=Math.cos(v.pan*Math.PI/2)/32768,r=Math.sin(v.pan*Math.PI/2)/32768;
      for(let i=0;i<H;i++){const s=((x[k+i]||0)*JAN[i]+c[i])*(g0+(g1-g0)*i/H);L[i]+=s*l;R[i]+=s*r;c[i]=(x[k+H+i]||0)*JAN[H+i]}
      v.g=g1;v.ant=k}
    this.pos+=H*this.vel;
    if(this.pos>=this.fim&&!this.loop){this.toca=false;this.pos=0;this.salta();this.port.postMessage({pos:0,toca:false,acabou:true})}}
  process(_,[s]){if(!this.v.length)return true;const n=s[0].length;
    for(let i=0;i<n;i++){
      this.env+=((this.toca?1:0)-this.env)*(this.toca?.004:.002);
      if(this.fila>=H&&(this.toca||this.env>.001)){this.bloco();this.fila=0}
      if(this.fila<H){const e=this.env;s[0][i]=this.L[this.fila]*e;if(s[1])s[1][i]=this.R[this.fila]*e;if(this.toca||e>.001)this.fila++}}
    if(this.toca&&(this.cont+=n)>1400){this.cont=0;this.avisa()}
    return true}}
registerProcessor('tocador',Tocador);
