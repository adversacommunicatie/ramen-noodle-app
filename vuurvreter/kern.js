/* Vuurvreter: natuurkunde en levelmaker. Rekent alleen met + - * / en wortels, zodat elk toestel precies hetzelfde level maakt. */
(function(root,maak){if(typeof module==='object')module.exports=maak();else root.Kern=maak()})(this,function(){
const DT=1/120,G=-15,R=.5,HOEK=.95,VONK=.9,WARM=1.45;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const af=(a,b,c,d)=>Math.sqrt((a-c)*(a-c)+(b-d)*(b-d));
/* vanaf welk level doet iets mee */
const NIEUW={balg:4,ballon:7,lont:10,kaars:13,rail:17,trampoline:21,pijp:26,water:31};
const LONT=1.1;/* seconden dat een lont brandt */
const waterAan=(w,t)=>(t*DT+w.fase)%w.duur<w.aan;

class Sim{
 constructor(lv,meld){this.lv=lv;this.meld=meld;this.t=0;this.x=lv.x;this.y=lv.y;this.vx=0;this.vy=0;this.gaar=0;this.op=null;this.ballon=-1;this.pijp=0;
  this.touw=lv.touw.map(q=>({x:q.x,y:q.y,L:q.L,aan:true,brand:0,doel:q.x,vx:0,q}));this.vonk=(lv.vonken||[]).map(()=>true);this.vol=(lv.ballon||[]).map(()=>true);this.balgT=(lv.balg||[]).map(()=>-99);this.raak=new Set()}
 doe(a){const m=this.meld;if(this.op)return false;
  if(a.w==='snij'){const r=this.touw[a.i];if(!r.aan||r.brand)return false;if(r.q.lont){r.brand=this.t+Math.round(LONT/DT);m&&m('lont',a.i)}else{r.aan=false;m&&m('snij',a.i)}return true}
  if(a.w==='blaas'){if(this.t-this.balgT[a.i]<42)return false;this.balgT[a.i]=this.t;const k=this.kracht(a.i);if(k){this.vx+=this.lv.balg[a.i].d*k;this.vy+=.8;this.raak.add('balg'+a.i)}m&&m('blaas',a.i);return true}
  if(a.w==='prik'){if(this.ballon<0)return false;this.ballon=-1;m&&m('prik');return true}
  if(a.w==='schuif'){const r=this.touw[a.i],q=r.q.rail;r.doel=Math.max(q[0],Math.min(q[1],a.x));this.raak.add('rail'+a.i);return true}}
 kracht(i){const b=this.lv.balg[i],d=(this.x-b.x)*b.d;return this.pijp||d<.3||d>5.2||Math.abs(this.y-b.y)>1.25?0:7.5*(1-d/6.5)}
 stap(){if(this.op)return;const L=this.lv,m=this.meld;this.t++;
  for(let i=0;i<this.touw.length;i++){const r=this.touw[i];if(r.brand&&r.aan&&this.t>=r.brand){r.aan=false;m&&m('snij',i)}
   const d=r.doel-r.x;r.vx=0;if(d){const s=Math.max(-4*DT,Math.min(4*DT,d));r.x+=s;r.vx=s/DT}}
  if(this.pijp){if(--this.pijp===0){const p=L.pijp[0],v=Math.max(6,this.pv);this.x=p.ux+p.dx*.7;this.y=p.uy+p.dy*.7;this.vx=p.dx*v;this.vy=p.dy*v;m&&m('uit')}else return}
  if(this.ballon>=0){this.vy+=(2.3-this.vy)*DT*3.2;this.vx-=this.vx*DT*1.3}else this.vy+=G*DT;
  let vast=false;this.x+=this.vx*DT;this.y+=this.vy*DT;
  for(let k=0;k<5;k++)for(const r of this.touw){if(!r.aan)continue;vast=true;const dx=this.x-r.x,dy=this.y-r.y,d=Math.sqrt(dx*dx+dy*dy);if(d>r.L){const nx=dx/d,ny=dy/d;this.x=r.x+nx*r.L;this.y=r.y+ny*r.L;const vn=(this.vx-r.vx)*nx+this.vy*ny;if(vn>0){this.vx-=nx*vn;this.vy-=ny*vn}}}
  if(vast){this.vx*=.9988;this.vy*=.9988}
  const x=this.x,y=this.y;
  (L.trampoline||[]).forEach((b,i)=>{const dx=x-b.x,dy=y-b.y,s=dx*b.nx+dy*b.ny-R,q=Math.abs(-dx*b.ny+dy*b.nx),vn=this.vx*b.nx+this.vy*b.ny;if(s<0&&s>-.7&&q<1.15&&vn<0){const u=Math.max(8.5,-vn*.88);this.vx+=b.nx*(u-vn);this.vy+=b.ny*(u-vn);this.x-=b.nx*s;this.y-=b.ny*s;this.raak.add('trampoline'+i);m&&m('bons',i)}});
  (L.ballon||[]).forEach((b,i)=>{if(this.vol[i]&&this.ballon<0&&af(x,y,b.x,b.y)<.95){this.vol[i]=false;this.ballon=i;this.raak.add('ballon'+i);m&&m('vang',i)}});
  const p=L.pijp&&L.pijp[0];if(p&&!vast&&this.ballon<0&&af(x,y,p.x,p.y)<.7){this.pv=Math.min(11,Math.sqrt(this.vx*this.vx+this.vy*this.vy));this.pijp=42;this.raak.add('pijp0');m&&m('in')}
  for(const k of L.kaars||[]){const d=af(x,y,k.x,k.y+.75);if(d<WARM)this.gaar+=DT*1.15*(1-d/WARM*.75)}
  for(let i=0;i<this.vonk.length;i++)if(this.vonk[i]&&af(x,y,L.vonken[i][0],L.vonken[i][1])<VONK){this.vonk[i]=false;m&&m('vonk',i)}
  for(const w of L.water||[])if(Math.abs(x-w.x)<.55&&y<w.y&&waterAan(w,this.t))return this.klaar('nat');
  if(L.doel&&af(x,y,L.doel[0],L.doel[1])<HOEK)return this.klaar('hap');
  if(y<-1.6||x<-6||x>6||y>17.5)this.klaar('weg')}
 klaar(w){this.op=w;this.meld&&this.meld('klaar',w)}
 get sterren(){return this.vonk.filter(v=>!v).length}
}
const goud=g=>g>=.35&&g<=1;
/* speel een lijst handelingen af */
function speel(lv,acties,max=2400){const s=new Sim(lv);let i=0;while(!s.op&&s.t<max){while(i<acties.length&&acties[i].t<=s.t)s.doe(acties[i++]);s.stap()}return s}

function poging(n,k){
 const r=rng(Math.imul(n,7368787)+Math.imul(k,104729)+17),tus=(a,b)=>a+(b-a)*r(),kans=p=>r()<p,rond=v=>Math.round(v*1000)/1000;
 const f=Math.min(1,(n-1)/70),vrij=Object.keys(NIEUW).filter(q=>NIEUW[q]<=n),nieuw=Object.keys(NIEUW).find(q=>n>=NIEUW[q]&&n<NIEUW[q]+2);
 /* wat doet er mee in dit level: hangt alleen van n af, de plek van k */
 const rn=rng(n*48271+5),wil=new Set();if(nieuw)wil.add(nieuw);const aantal=Math.min(vrij.length,n<4?0:1+(n>14)+(n>30&&rn()<.6)+(n>55&&rn()<.6));for(let i=0;i<30&&wil.size<aantal;i++)wil.add(vrij[rn()*vrij.length|0]);
 const lv={n,k,touw:[]},el=[],past=(x,y,d)=>el.every(e=>af(x,y,e[0],e[1])>d);
 const cx=tus(-2.6,2.6),cy=tus(8.2,11.3),nt=n===1?1:n===2?2:1+(r()*(2+(n>8)+(n>40))|0)+(n>3&&kans(.35));
 for(let i=0;i<nt;i++){let ax,ay,z=0;do{ax=tus(-4.1,4.1);ay=tus(cy+1.2,13.6)}while((!past(ax,ay,1.3)||(i===0&&Math.abs(ax-cx)>2.6))&&++z<30);if(z>=30)return null;el.push([ax,ay]);const d=af(ax,ay,cx,cy);lv.touw.push({x:rond(ax),y:rond(ay),L:rond(d*tus(1,1.04)+(i>1&&kans(.5)?tus(.5,2.5):0))})}
 if(wil.has('lont')){lv.touw[r()*nt|0].lont=true}
 if(wil.has('rail')){const q=lv.touw[r()*nt|0];if(q.lont&&nt>1)return null;const a=Math.max(-4.2,q.x-tus(1,4)),b=Math.min(4.2,q.x+tus(1,4));if(b-a<2.4)return null;if(lv.touw.some(o=>o!==q&&o.x>a-.6&&o.x<b+.6&&Math.abs(o.y-q.y)<.9))return null;q.rail=[rond(a),rond(b)]}
 /* laten uithangen */
 lv.x=rond(cx);lv.y=rond(cy);let s=new Sim(lv);for(let i=0;i<900;i++){s.stap();s.vx*=.97;s.vy*=.97}if(s.op||Math.abs(s.vx)+Math.abs(s.vy)>.02||s.y<5.5||Math.abs(s.x)>4)return null;lv.x=rond(s.x);lv.y=rond(s.y);
 el.push([lv.x,lv.y]);
 const zet=(naam,m,maakt)=>{lv[naam]=[];for(let i=0;i<m;i++){let e,z=0;do{e=maakt(i)}while(e&&!past(e.x,e.y,1.75)&&++z<25);if(!e||z>=25)return false;for(const q in e)if(typeof e[q]==='number')e[q]=rond(e[q]);lv[naam].push(e);el.push([e.x,e.y])}return true};
 if(wil.has('balg')&&!zet('balg',1+(n>20&&kans(.4)),()=>{const d=kans(.5)?1:-1;return{x:-d*tus(2.6,3.3),y:kans(.6)?lv.y+tus(-.9,.6):tus(3,11),d}}))return null;
 if(wil.has('ballon')&&!zet('ballon',1+(n>24&&kans(.3)),()=>({x:tus(-3.7,3.7),y:tus(2.5,8.5)})))return null;
 if(wil.has('trampoline')&&!zet('trampoline',1+(n>40&&kans(.35)),()=>{const q=[[0,1],[.316,.949],[-.316,.949],[.555,.832],[-.555,.832],[.707,.707],[-.707,.707]][r()*7|0];return{x:tus(-3.6,3.6),y:tus(1,6),nx:q[0],ny:q[1]}}))return null;
 if(wil.has('pijp')){if(!zet('pijp',1,()=>({x:tus(-3.7,3.7),y:tus(1.2,7)})))return null;const p=lv.pijp[0];let z=0;do{p.ux=rond(tus(-3.6,3.6));p.uy=rond(tus(4,11.5))}while(!past(p.ux,p.uy,2)&&++z<25);if(z>=25)return null;const q=[[1,0],[-1,0],[.707,.707],[-.707,.707],[0,-1],[0,1]][r()*6|0];p.dx=q[0];p.dy=q[1];el.push([p.ux,p.uy])}
 /* willekeurig spelen en het pad onthouden */
 const act=[],pad=[];s=new Sim(lv);let vol=40+(r()*60|0),sinds=0;
 while(!s.op&&s.t<1900){
  if(s.t>=vol){const M=[];s.touw.forEach((q,i)=>{if(q.aan&&!q.brand)M.push({w:'snij',i},{w:'snij',i});if(q.aan&&q.q.rail)M.push({w:'schuif',i,x:rond(tus(...q.q.rail))},{w:'schuif',i,x:rond(tus(...q.q.rail))})});
   (lv.balg||[]).forEach((b,i)=>{if(s.kracht(i)>2.5)M.push({w:'blaas',i},{w:'blaas',i},{w:'blaas',i})});if(s.ballon>=0&&s.t-sinds>50)M.push({w:'prik',i:0},{w:'prik',i:0});
   if(M.length){const a={...M[r()*M.length|0],t:s.t};if(s.doe(a))act.push(a);if(act.length>9)return null;vol=s.t+30+(r()*r()*190|0)}else vol=s.t+12}
  const b0=s.ballon;s.stap();if(s.ballon!==b0)sinds=s.t;pad.push([s.x,s.y,s.pijp?0:1,s.raak.size])}
 if(act.length<(n===1?1:n<4?1:n<12?2:2+(f>.3)))return null;
 /* spullen die het pad raakt blijven, van de rest soms een als afleiding */
 const raak=s.raak;let nodig=[...wil].filter(w=>['balg','ballon','trampoline','pijp'].includes(w));if(nodig.some(w=>![...raak].some(q=>q.startsWith(w))))return null;if(wil.has('rail')&&![...raak].some(q=>q.startsWith('rail')))return null;
 const t0=act[0].t,eerste=n===1?1:Math.min(act.length,n<12?2:3),na=act[eerste-1].t+10;
 let beste=null;
 for(let z=0;z<14;z++){const T=na+(r()*(pad.length-na)|0),P=pad[T];if(!P||!P[2]||P[1]<.9||P[1]>8||Math.abs(P[0])>4||P[3]<raak.size-(raak.size>2))continue;const gx=rond(P[0]),gy=rond(P[1]-.35);
  if(!past(gx,gy,1.9)||af(gx,gy,lv.x,lv.y)<3.2)continue;let ok=true;for(let i=0;i<T-34&&ok;i+=3)if(af(pad[i][0],pad[i][1],gx,gy)<1.7)ok=false;if(!ok)continue;
  /* drie vonken op het pad */
  let bv=null,bs=1.35;for(let q=0;q<70;q++){const I=[0,1,2].map(()=>t0+8+(r()*(T-t0-20)|0)).sort((a,b)=>a-b),V=I.map(i=>pad[i]);if(V.some(p=>!p||!p[2]||p[1]>13||Math.abs(p[0])>4.5||af(p[0],p[1],gx,gy)<1.75||(Math.abs(p[0]-gx)<.95&&p[1]>gy&&p[1]<gy+2.9)||af(p[0],p[1],lv.x,lv.y)<1.45||lv.touw.some(o=>af(p[0],p[1],o.x,o.y)<.8)||(lv.balg||[]).some(o=>af(p[0],p[1],o.x,o.y)<1.3)))continue;const m=Math.min(af(...V[0].slice(0,2),...V[1].slice(0,2)),af(...V[1].slice(0,2),...V[2].slice(0,2)),af(...V[0].slice(0,2),...V[2].slice(0,2)));if(m>bs){bs=m;bv=V}}
  if(!bv)continue;const kand={...lv,doel:[gx,gy],vonken:bv.map(p=>[rond(p[0]),rond(p[1])])};
  const vrijP=(x,y,d)=>past(x,y,d)&&af(x,y,gx,gy)>d&&kand.vonken.every(v=>af(x,y,v[0],v[1])>d*.6);
  if(wil.has('kaars')){let ok=false;for(let q=0;q<40&&!ok;q++){const p=pad[Math.min(T-1,t0*.3+r()*(T-t0*.3)|0)],x=rond(p[0]+tus(-.9,.9)),y=rond(p[1]-tus(1.1,1.7));if(y<1.2||Math.abs(x)>4.2||af(lv.x,lv.y,x,y+.75)<WARM+.15||!vrijP(x,y,1.35))continue;let dicht=false;for(let i=0;i<T;i+=4)if(Math.abs(pad[i][0]-x)<.7&&pad[i][1]<y+.55&&pad[i][1]>y-1.3){dicht=true;break}if(dicht)continue;kand.kaars=[{x,y}];const e=speel(kand,act);if(e.op==='hap'&&e.gaar>.42&&e.gaar<.92)ok=true}if(!ok)continue}
  if(wil.has('water')){let ok=false;for(let q=0;q<30&&!ok;q++){const x=rond(tus(-3.8,3.8)),y=rond(tus(5,12));if(Math.abs(x-lv.x)<1.1||Math.abs(x-gx)<1.5||el.some(e=>Math.abs(e[0]-x)<1.1&&e[1]<y+1))continue;if((kand.kaars||[]).some(c=>Math.abs(c.x-x)<1.1))continue;if(!pad.slice(t0,T).some(p=>Math.abs(p[0]-x)<.4&&p[1]<y))continue;kand.water=[{x,y,fase:rond(tus(0,3)),duur:rond(tus(2.6,3.4)),aan:rond(tus(1,1.5))}];if(speel(kand,act).op==='hap')ok=true}if(!ok)continue}
  const e=speel(kand,act);if(e.op!=='hap'||e.sterren<3)continue;const A=act.filter(a=>a.t<e.t);if(A.length<eerste)continue;
  /* niet cadeau: meteen alles doorsnijden mag geen drie vonken geven */
  if(n>2){const alles=speel(kand,lv.touw.map((_,i)=>({w:'snij',i,t:1})));if(alles.op==='hap'&&alles.sterren>1)continue}
  /* hoe precies moet je zijn? */
  let goed=0;const w=n<10?16:12;for(let q=0;q<12;q++){let sch=0;const B=A.map(a=>{sch+=Math.round((r()-.5)*2*w);return{...a,t:Math.max(1,a.t+sch),x:a.x===undefined?undefined:a.x+(r()-.5)*.3}});const u=speel(kand,B);if(u.op==='hap')goed+=.4+.2*u.sterren}
  const zuiver=goed/12,mik=.92-.5*f;if(zuiver<mik-.28)continue;
  const score=-Math.abs(zuiver-mik)*4+bs*.5+Math.min(A.length,3+f*4)*.5+raak.size*.4-(e.t>1300?1:0);
  if(!beste||score>beste.score)beste={score,lv:{...kand,oplossing:A,duur:e.t,zuiver}}}
 return beste}
function maakLevel(n,max=9000){let b=null,goed=0,k=0;const genoeg=n<4?6:10;for(;k<max&&goed<genoeg;k++){const p=poging(n,k);if(p){goed++;if(!b||p.score>b.score)b=p}}
 if(!b)return maakLevel(n+1000003,max);b.lv.pogingen=k;return b.lv}
return{Sim,maakLevel,speel,DT,R,NIEUW,LONT,waterAan,goud,rng,HOEK}});
