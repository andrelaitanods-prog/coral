// abre os arquivos criptografados com a senha; a chave fica guardada so neste aparelho
const COFRE=(()=>{const SAL='a752ae51c27105d3dc9ee8406009ba3f',IT=600000,LG='coro-chave';let K=null;const rede=window.fetch.bind(window),hex=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16)),T=new TextEncoder();
const nome=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',T.encode(SAL+p)))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);
const tipo=p=>/json$/.test(p)?'application/json':/png$/.test(p)?'image/png':'audio/mpeg';
async function le(p){const r=await rede('c/'+await nome(p),{cache:'no-cache'});if(!r.ok)return new Response(null,{status:r.status});const b=new Uint8Array(await r.arrayBuffer());
 const a=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:T.encode(p)},K,b.subarray(12));return new Response(a,{headers:{'content-type':tipo(p)}})}
const usa=async b=>{K=await crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);const r=await le('pecas/lista.json');if(!r.ok)throw Error('rede');return r.json()};
window.fetch=(u,o)=>typeof u=='string'&&u.startsWith('pecas/')?le(u):typeof u=='string'&&u.startsWith('api/')?Promise.resolve(new Response(null,{status:404})):rede(u,o);
return{async senha(s){const k=await crypto.subtle.importKey('raw',T.encode(s),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hex(SAL),iterations:IT},k,256)),L=await usa(b);try{localStorage[LG]=[...b].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{}return L},
async abre(){let h;try{h=localStorage[LG]}catch{}if(!h)return null;try{return await usa(hex(h))}catch(e){if(e.name=='OperationError')try{delete localStorage[LG]}catch{}return null}},
sai(){try{delete localStorage[LG]}catch{}location.reload()},
async paginas(P){P.img={};await Promise.all(P.pgs.map(async f=>{P.img[+f.match(/\d+/)[0]]=URL.createObjectURL(await(await le(P.base+f)).blob())}))}}})();
