/* Vuurpijl: vormen, het bouwen van een oplosbare puzzel en de spelregels. Werkt in de browser en in Node. */
(function(root,maak){if(typeof module==='object')module.exports=maak();else root.Kern=maak()})(this,function(){
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],om=d=>d^1;
/* ---------- vormen ---------- */
const doos=(a,b,c,x=0,y=0,z=0)=>{const L=[];for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(let k=0;k<c;k++)L.push([x+i,y+j,z+k]);return L};
/* een plaatje van tekens, uitgerekt tot dikte d, elk teken s hokjes groot */
const plaat=(P,s,d)=>{const L=[];P.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!==' ')L.push(...doos(s,s,d,i*s,(P.length-1-j)*s,0))}));return L};
const VORM={
 kubus:a=>doos(a,a,a),
 balk:a=>doos(a+2,a-1,a),
 toren:a=>doos(a-1,a+3,a-1),
 trap:a=>{const s=Math.max(1,Math.round(a/2.4)),L=[];for(let i=0;i<3;i++)L.push(...doos(s,s*(3-i),s*3-1,i*s,0,0));return L},
 hoek:a=>{const s=Math.max(2,Math.round(a/2.2));return[...doos(s*3,s,s+1),...doos(s,s*2,s+1,0,s,0)]},
 kruis:a=>{const s=Math.max(1,Math.round(a/2.6));return[...doos(s*3,s,s,-s,0,0),...doos(s,s*3,s,0,-s,0),...doos(s,s,s*3,0,0,-s)]},
 piramide:a=>{const s=Math.max(1,Math.round(a/4)),L=[];for(let i=0;i<3;i++)L.push(...doos((3-i)*2*s,s+(a>6?1:0),(3-i)*2*s,i*s,i*(s+(a>6?1:0)),i*s));return L},
 poort:a=>{const s=Math.max(1,Math.round(a/2.8));return plaat(['###','# #','# #'],s,s+1)},
 ring:a=>{const s=Math.max(1,Math.round(a/2.8));return plaat(['###','# #','###'],s,s+1)},
 hart:a=>plaat([' ## ## ','#######','#######',' ##### ','  ###  ','   #   '],a>7?2:1,a>7?4:3),
 vlam:a=>plaat(['   #   ','  ##   ','  ### #',' ######','#######','#######',' ##### '],a>7?2:1,a>7?4:3),
 huis:a=>plaat(['   #   ','  ###  ',' ##### ','#######',' ##### ',' ##### ',' ##### '],a>8?2:1,a>8?5:4),
 kasteel:a=>plaat(['# # # #','#######','#######','### ###','##   ##'],a>8?2:1,a>8?4:3),
 raket:a=>[...doos(3,8,3,2,1,2),...doos(1,2,1,3,9,3),...doos(7,2,1,0,0,3),...doos(1,2,7,3,0,0)],
 jaar:()=>plaat(['### ### ### ###','  # # #   #   #','### # # ###   #','#   # # #     #','### ### ###   #'],1,2),
 dobbel:a=>[...doos(4,4,4),...doos(4,4,4,3,4,3)]};
VORM.jaar=()=>{const P=[['###','  #','###','#  ','###'],['###','# #','# #','# #','###'],['###','  #','###','#  ','###'],['###','  #','  #','  #','  #']];const L=[];P.forEach((p,i)=>L.push(...plaat(p,1,2).map(([x,y,z])=>[x+i*3+i,y,z])));L.push(...doos(15,1,2,0,-1,0));return L};
/* ---------- oppervlak: elk hokje is een zijvlakje van een blokje ---------- */
function vlak(V){const m=[1e9,1e9,1e9],M=[-1e9,-1e9,-1e9],S=new Set();for(const v of V){S.add(v.join());for(let i=0;i<3;i++){m[i]=Math.min(m[i],v[i]);M[i]=Math.max(M[i],v[i])}}const vol=(x,y,z)=>S.has(x+','+y+','+z);
 const H=[],nr=new Map(),gezien=new Set();for(const v of V){const k=v.join();if(gezien.has(k))continue;gezien.add(k);for(let n=0;n<6;n++)if(!vol(v[0]+R[n][0],v[1]+R[n][1],v[2]+R[n][2])){nr.set(k+'/'+n,H.length);H.push({v,n})}}
 const mid=[0,1,2].map(i=>(m[i]+M[i])/2),maat=Math.max(...[0,1,2].map(i=>M[i]-m[i]+1));
 /* buren: [volgend hokje, nieuwe richting, soort] soort 0 vlak, 1 holle hoek, 2 bolle rand */
 for(const h of H){h.b=[];for(let t=0;t<6;t++){if(t>>1===h.n>>1){h.b.push(null);continue}const a=R[t],n=R[h.n],v=h.v,q=[v[0]+a[0]+n[0],v[1]+a[1]+n[1],v[2]+a[2]+n[2]],w=[v[0]+a[0],v[1]+a[1],v[2]+a[2]];
   if(vol(...q))h.b.push([nr.get(q.join()+'/'+om(t)),h.n,1]);else if(vol(...w))h.b.push([nr.get(w.join()+'/'+h.n),t,0]);else{
     let vrij=true;for(let k=2;k<40&&vrij;k++)if(vol(v[0]+a[0]*k+n[0],v[1]+a[1]*k+n[1],v[2]+a[2]*k+n[2]))vrij=false;
     /* de lijn waar deze rand op ligt, om randen als geheel koper te maken */
     const as=[0,1,2].find(i=>i!==t>>1&&i!==h.n>>1),L=[Math.min(t,h.n),Math.max(t,h.n),v[t>>1],v[h.n>>1]].join(':');h.b.push([nr.get(v.join()+'/'+t),om(h.n),2,vrij,L,as])}}}
 return{H,mid,maat,vol}}
/* de baan voor een pijlkop: hokjes die vrij moeten zijn. null = komt nooit weg */
function baan(P,c,t){const L=[],z=new Set([c]);for(let i=0;i<400;i++){const b=P.H[c].b[t];if(b[2]===2&&!P.koper.has(b[4]))return b[3]?{L,uit:[c,t]}:null;c=b[0];t=b[1];if(z.has(c))return null;z.add(c);L.push(c)}return null}
/* ---------- niveau's ---------- */
const SOORT=['kubus','balk','kubus','trap','toren','kubus','hoek','kruis','hart','kubus','piramide','poort','huis','balk','ring','vlam','kasteel','raket','dobbel','kubus'];
const NIEUW={4:'rand',9:'dubbel',14:'slot',20:'ijs',27:'bom',35:'koper'};
function recept(n){if(n===2027)return{vorm:'jaar',a:6,f:.7,n};const a=Math.min(9,3+Math.floor(Math.pow(n-1,.62)/1.55)),f=Math.min(1,(n-1)/90),r=rng(n*977+5);let vorm=n<4?['kubus','balk','kubus'][n-1]:n<21?SOORT[(n-1)%SOORT.length]:SOORT[Math.floor(r()*SOORT.length)];return{n,vorm,a:n>30?Math.min(9,a-1+Math.floor(r()*3)):a,f}}
const cache=new Map();
function maakNiveau(n){if(cache.has(n))return cache.get(n);const c=recept(n);while(c.a>4&&n!==2027&&vlak(VORM[c.vorm](c.a)).H.length>(n<20?200:n<60?330:430))c.a--;let beste=null;for(let k=0;k<14;k++){const p=probeer(c,k);if(!p)continue;const w=p.vol-(p.vrij0/p.pijlen.length)*(.25+.5*c.f);if(!beste||w>beste.w)beste={...p,w}}if(!beste)throw Error('niveau '+n);cache.clear();cache.set(n,beste);return beste}
function probeer(c,k){const{n,f}=c,r=rng(n*7919+k*104729+3),P=vlak(VORM[c.vorm](c.a)),H=P.H;P.koper=new Set();P.n=n;P.vorm=c.vorm;
 const schud=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 if(n>=35&&(n===35||r()<.55)){const L=schud([...new Set(H.flatMap(h=>h.b.filter(b=>b&&b[2]===2).map(b=>b[4])))]);for(const l of L.slice(0,Math.max(2,Math.round(L.length*(.12+.22*f)))))P.koper.add(l)}
 const bezet=new Int16Array(H.length).fill(-1),A=[],over=n>=4,lmax=Math.round(3+Math.min(9,n*.35)+4*f),lmin=n<3?2:3;
 const top=n===1?7:n===2?11:n===3?15:999;let mis=0;while(mis<H.length*5&&A.length<top){const c0=Math.floor(r()*H.length);if(bezet[c0]>=0){mis++;continue}
  /* kies een richting met vrije baan, liefst een lange */
  let best=null;for(let t=0;t<6;t++){if(!H[c0].b[t])continue;const b=baan(P,c0,t);if(!b||b.L.some(q=>bezet[q]>=0))continue;const w=b.L.length*(.4+r())+r();if(!best||w>best.w)best={t,b,w}}
  if(!best){mis++;continue}
  const verbod=new Set(best.b.L),lijf=[c0],doel=lmin+Math.floor(Math.pow(r(),1.25)*(lmax-lmin+1));let q=c0,d=om(best.t);const pad=new Set(lijf);
  while(lijf.length<doel){const opt=[];for(let t=0;t<6;t++){const b=H[q].b[t];if(!b||b[2]===2&&!over)continue;if(lijf.length===1&&t!==d)continue;const z=b[0];if(bezet[z]>=0||pad.has(z)||verbod.has(z))continue;opt.push([z,b[1],t===d?1.25:1])}
   if(!opt.length)break;let s=0;for(const o of opt)s+=o[2];let u=r()*s,o=opt[0];for(const x of opt){u-=x[2];if(u<=0){o=x;break}}q=o[0];d=o[1];lijf.push(q);pad.add(q)}
  if(lijf.length<lmin&&!(mis>H.length*2&&lijf.length>1)){mis++;continue}
  mis=0;const id=A.length;lijf.reverse();for(const z of lijf)bezet[z]=id;A.push({id,L:lijf,t:best.t,kl:Math.floor(r()*6)})}
 if(A.length<3)return null;P.pijlen=A;P.vol=1-[...bezet].filter(q=>q<0).length/H.length;
 /* bijzondere pijlen. De volgorde van weghalen is omgekeerd aan die van bouwen */
 const N=A.length,rij=schud(A.map(a=>a.id)),vrije=()=>rij.find(i=>!A[i].x);
 if(n>=9){for(const i of rij.slice(0,Math.round(N*(n===9?.35:.06+.10*r())))){const a=A[i],h=a.L[0],v=a.L[1];const t2=[0,1,2,3,4,5].find(t=>H[h].b[t]&&(b=>b[0]===v&&b[2]!==2||false)(H[h].b[om(t)]||[]));if(t2===undefined)continue;const b=baan(P,h,t2);if(b&&!b.L.some(q=>a.L.includes(q))){a.t2=t2;a.x='dubbel'}}}
 const proef=()=>oplosbaar(P);
 if(n>=14&&(n===14||r()<.6)){const m=n===14?2:1+Math.floor(r()*(1+3*f));for(let j=0;j<m;j++){const s=vrije();if(s===undefined)break;const sl=rij.filter(i=>!A[i].x&&i>s);if(!sl.length)continue;const k_=sl[Math.floor(r()*sl.length)];A[s].x='slot';A[s].sleutel=k_;A[s].sk=j;A[k_].x='sleutel';A[k_].sk=j;if(!proef()){delete A[s].x;delete A[s].sleutel;delete A[k_].x}}}
 if(n>=20&&(n===20||r()<.55)){const m=n===20?3:1+Math.floor(r()*(2+4*f));for(let j=0;j<m;j++){const i=vrije();if(i===undefined)break;A[i].x='ijs';A[i].ijs=Math.max(2,Math.min(N-1-i,2+Math.floor(r()*(4+N*.25))));if(!proef()){delete A[i].x;delete A[i].ijs}}}
 if(n>=27&&(n===27||r()<.5)){const m=n===27?1:1+Math.floor(r()*(1+2*f));for(let j=0;j<m;j++){const i=vrije();if(i===undefined)break;const nodig=keten(P,i);A[i].x='bom';A[i].bom=nodig+3+Math.ceil(nodig*(.7-.35*f))+Math.floor(r()*3);if(A[i].bom>N){delete A[i].x;delete A[i].bom}}}
 if(!proef())return null;
 /* de tip moet elk niveau foutloos kunnen uitspelen, anders krijgt de bom meer tijd */
 for(let j=0;j<12;j++){const s=new Spel(P);let g=0;while(!s.op&&g++<999){const i=s.tip();if(i<0)break;s.tik(i)}if(s.op==='win')break;if(s.waarom!=='bom')return null;const a=A[s.knal];a.bom+=3;if(a.bom>N||j===11){delete a.bom;delete a.x}}
 const s=new Spel(P);P.vrij0=A.filter(a=>s.kan(a.id).ok).length;return P}
/* alles wat eerst weg moet voor pijl i vrij is, hemzelf meegeteld */
function keten(P,i){const s=new Spel(P),nodig=new Set(),st=[i];while(st.length){const q=st.pop();if(nodig.has(q))continue;nodig.add(q);const a=P.pijlen[q];if(a.sleutel!==undefined)st.push(a.sleutel);const L=baan(P,a.L[a.L.length-1],a.t).L;for(const c of L)if(s.bezet[c]>=0&&s.bezet[c]!==q)st.push(s.bezet[c]);if(nodig.size>400)break}return nodig.size}
function oplosbaar(P){const s=new Spel(P);s.levens=1e9;s.zonderBom=true;let g=true;while(g){g=false;for(const a of P.pijlen)if(!s.weg[a.id]&&s.kan(a.id).ok){s.tik(a.id);g=true}}return s.over===0}
/* ---------- het spel ---------- */
class Spel{
 constructor(P,o={}){this.P=P;this.o=o;this.bezet=new Int16Array(P.H.length).fill(-1);this.weg=P.pijlen.map(()=>false);for(const a of P.pijlen)for(const c of a.L)this.bezet[c]=a.id;this.over=P.pijlen.length;this.levens=o.rustig?1e9:3;this.gedaan=0;this.fouten=0;this.op=null}
 /* kan deze pijl weg? geeft {ok, kant, baan, tot, door, reden} */
 kan(i){const a=this.P.pijlen[i],K=[];if(this.weg[i])return{ok:false};const poging=(c,t,kant)=>{const b=baan(this.P,c,t);if(!b)return{ok:false,kant,L:[],door:-1,tot:0};for(let j=0;j<b.L.length;j++){const q=this.bezet[b.L[j]];if(q>=0)return{ok:false,kant,L:b.L,tot:j,door:q,uit:b.uit}}return{ok:true,kant,L:b.L,uit:b.uit}};
  K.push(poging(a.L[a.L.length-1],a.t,0));if(a.t2!==undefined)K.push(poging(a.L[0],a.t2,1));const g=K.find(k=>k.ok);
  if(a.x==='slot'&&!this.weg[a.sleutel])return{...(g||K[0]),ok:false,reden:'slot'};if(a.x==='ijs'&&this.gedaan<a.ijs)return{...(g||K[0]),ok:false,reden:'ijs'};
  return g||K.sort((x,y)=>y.tot-x.tot)[0]}
 tik(i,kant){if(this.op||this.weg[i])return null;const k=this.kan(i);if(!k.ok){if(!k.reden){this.fouten++;this.levens--;if(this.levens<1){this.op='mis';this.waarom='levens'}}return k}
  this.weg[i]=true;for(const c of this.P.pijlen[i].L)this.bezet[c]=-1;this.over--;this.gedaan++;if(!this.over)this.op='win';
  else if(!this.zonderBom)for(const a of this.P.pijlen)if(a.x==='bom'&&!this.weg[a.id]&&this.gedaan>=a.bom){this.op='mis';this.waarom='bom';this.knal=a.id;break}return k}
 /* tip: zet eerst op weg naar de bom met de minste tijd, anders de pijl die het meeste vrijmaakt */
 tip(){const vrij=this.P.pijlen.filter(a=>!this.weg[a.id]&&this.kan(a.id).ok);if(!vrij.length)return-1;const b=this.P.pijlen.filter(a=>a.x==='bom'&&!this.weg[a.id]).sort((x,y)=>x.bom-y.bom)[0];if(b){const z=new Set(),st=[b.id];while(st.length){const q=st.pop();if(z.has(q))continue;z.add(q);const k=this.kan(q);if(k.ok)return q;const a=this.P.pijlen[q];if(k.reden==='slot')st.push(a.sleutel);for(const c of k.L)if(this.bezet[c]>=0&&this.bezet[c]!==q)st.push(this.bezet[c])}}return vrij[0].id}
 get sterren(){return this.op!=='win'?0:this.fouten<1?3:this.fouten<2?2:1}
}
const dagNr=d=>1e6+d.getFullYear()*400+d.getMonth()*32+d.getDate();
return{R,om,rng,VORM,vlak,baan,maakNiveau,recept,Spel,keten,oplosbaar,NIEUW,dagNr}});
