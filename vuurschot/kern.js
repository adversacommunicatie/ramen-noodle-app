/* Vuurschot: stad, opdrachten, kogelbaan en gedrag van de machines. Werkt in de browser en in Node. */
(function(root,maak){if(typeof module==='object')module.exports=maak();else root.Kern=maak()})(this,function(){
const OOG=[0,24,0],V0=640,G=9.81,WK=1.1,LAMPZ=30;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* plekken: halve straatbreedte W, breedte in ramen, verdiepingen, kans op steeg, daksoort, gevels */
const PLEK=[
 {k:'amsterdam',W:17,b:[2,3],v:[3,4],steeg:.07,dak:'gevel',g:[0],gracht:1,lx:3.4},
 {k:'phnompenh',W:13,b:[2,5],v:[2,6],steeg:.16,dak:'plat',g:[1,1,1,3],lx:2.6},
 {k:'parijs',W:18,b:[4,7],v:[4,5],steeg:.05,dak:'mansarde',g:[4],lx:4.2},
 {k:'newyork',W:15,b:[4,8],v:[4,15],steeg:.07,dak:'plat',g:[5,5,5,3],lx:3},
 {k:'siemreap',W:15,b:[3,6],v:[1,2],steeg:.16,dak:'schuin',g:[2],lx:2.6},
 {k:'tokio',W:11,b:[2,4],v:[2,8],steeg:.2,dak:'plat',g:[6,6,6,3],lx:2.2},
 {k:'haven',W:19,b:[2,4],v:[1,5],steeg:.35,dak:'plat',g:[7],kaal:2.475,lx:4},
 {k:'alpen',W:14,b:[3,4],v:[2,3],steeg:.75,ruim:[4,11],dak:'schuin',g:[8],kaal:3.3,lx:3},
 {k:'marrakech',W:11,b:[3,5],v:[1,3],steeg:.12,dak:'plat',g:[9],kaal:3.3,lx:2.2}];
const THEMA=PLEK.map(p=>p.k);
/* ---------- stad ---------- */
function maakStad(nr,ti){const P=PLEK[ti],r=rng(nr*7717+ti*131+3),tus=(a,b)=>a+(b-a)*r(),kies=([a,b])=>a+Math.floor(r()*(b-a+1)),W=P.W,G_=[],dozen=[];
 for(const s of[-1,1]){let z=-20;while(z>-430){const n=P.k==='haven'?kies(P.b)*2:kies(P.b),b=n*3;let v=kies(P.v);if(P.k==='newyork'&&r()<.55)v=Math.min(v,5);
   const st=r()<P.steeg?tus(...(P.ruim||[3,6])):0;z-=st;const h=P.kaal?v*P.kaal:4+v*3.3,g={s,z1:z,z0:z-b,b,v,h,d:14,x:s*W,tint:r(),dak:P.dak,vorm:1+Math.floor(r()*3),gevel:P.g[Math.floor(r()*P.g.length)],zaad:r()};
   g.nok=P.dak==='gevel'?tus(3.2,4.6):P.dak==='mansarde'?4.2:P.dak==='schuin'?2.6:0;G_.push(g);dozen.push(s>0?[W,0,g.z0,W+14,h,g.z1]:[-W-14,0,g.z0,-W,h,g.z1]);if(P.dak==='gevel'){const q=b*.24;dozen.push(s>0?[W,h,g.z0+q,W+10,h+g.nok*.8,g.z1-q]:[-W-10,h,g.z0+q,-W,h+g.nok*.8,g.z1-q])}if(P.dak==='mansarde')dozen.push(s>0?[W+.8,h,g.z0,W+14,h+3.6,g.z1]:[-W-14,h,g.z0,-W-.8,h+3.6,g.z1]);z-=b}}
 dozen.push([-70,0,-470,70,22,-446]);const lampen=[];for(let i=1;i<14;i++)for(const s of[-1,1])lampen.push([s*(W-P.lx),6.4,-(i+.5)*LAMPZ]);
 return{nr,ti,th:P.k,P,W,gracht:!!P.gracht,gebouwen:G_,dozen,lampen}}
/* waar raakt lijnstuk a>b een doos? geeft deel 0..1, of 2 als het vrij is */
function raakDoos(D,a,b){let best=2,nr=-1;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 for(let i=0;i<D.length;i++){const d=D[i];let t0=0,t1=1,ok=true;for(let k=0;k<3;k++){const o=a[k],v=k===0?dx:k===1?dy:dz,lo=d[k],hi=d[k+3];if(Math.abs(v)<1e-9){if(o<lo||o>hi){ok=false;break}}else{let p=(lo-o)/v,q=(hi-o)/v;if(p>q){const z=p;p=q;q=z}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>t1){ok=false;break}}}if(ok&&t0<best){best=t0;nr=i}}
 return[best,nr]}
const vrij=(D,a,b)=>raakDoos(D,a,[a[0]+(b[0]-a[0])*.997,a[1]+(b[1]-a[1])*.997,a[2]+(b[2]-a[2])*.997])[0]>1;
const len=v=>Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]),min=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=v=>{const l=len(v)||1;return[v[0]/l,v[1]/l,v[2]/l]},afst=(a,b)=>len(min(a,b));
/* ---------- opdrachten ---------- */
const VAST=['lampion','gek','drone','robot','vuurwerk','ketting','camera','kabel','kaats','baas'],GEK=['clown','pop','eend','kabouter','flamingo','disco'];
function soortVan(n){if(n<=10)return VAST[n-1];if(n%10===0)return'baas';const r=rng(n*331+7);const rij=['robot','drone','lampion','robot','kabel','camera','ketting','bescherm','kaats','vuurwerk','gek','gek'];return rij[(n*7+(r()*3|0))%12]}
const stadVan=n=>Math.floor((n-1)/2);
const cache={};const haalStad=(k,ti)=>{const q=k+'/'+ti;return cache[q]||(cache[q]=maakStad(k,ti))};
function maakMissie(n,plek){const nr=stadVan(n),ti=plek===undefined||plek===null||plek<0?nr%PLEK.length:plek;for(let k=0;k<900;k++){const m=probeer(n,k,haalStad(nr,ti));if(m)return m}throw Error('geen opdracht '+n+' '+ti)}
function probeer(n,k,st){
 const D=st.dozen,W=st.W,r=rng(n*9301+k*49297+11),tus=(a,b)=>a+(b-a)*r(),f=Math.min(1,(n-1)/60),soort=soortVan(n),ams=st.gracht;
 const zmin=55+25*f,zmax=115+230*f,Z=()=>-tus(zmin,zmax),stoep=()=>(r()<.5?-1:1)*(ams?tus(W-7.5,W-4.4):tus(2,W-4));
 const m={n,soort,st,th:st.th,doelen:[],decor:[],D:[...D],wind:n<4?0:Math.round((r()<.5?-1:1)*tus(.5,1.5+6.5*f)*10)/10,regen:n>5&&r()<({alpen:.7,tokio:.6,haven:.4,amsterdam:.4,parijs:.3,phnompenh:.25,newyork:.12}[st.th]||0),tijd:0,kogels:8};let id=0;
 const doel=o=>{o.id=id++;o.hp=o.hp||1;o.leeft=true;m.doelen.push(o);return o},zicht=p=>vrij(m.D,OOG,p),ver=(p,d)=>m.doelen.every(q=>afst(q.p,p)>d);
 /* slinger van lampions over de straat */
 const slinger=(z,y,rood)=>{const N=ams?9:7,P=[];for(let i=0;i<N;i++){const u=(i+1)/(N+1);P.push([-W+2*W*u,y-1.7*4*u*(1-u)-.55,z])}m.decor.push({w:'slinger',z,y,W,P,rood});return P};
 const daken=st.gebouwen.filter(g=>g.dak==='plat'&&g.h<21&&-g.z1>zmin&&-g.z0<zmax+30);
 const dakplek=()=>{if(!daken.length)return null;const g=daken[r()*daken.length|0];return[g.s*(W+tus(.9,2)),g.h,tus(g.z0+1,g.z1-1)]};
 const straat=()=>[stoep(),0,Z()];
 const robot=(o={})=>{for(let q=0;q<40;q++){const dk=!o.straat&&r()<.35&&dakplek();let a,b;if(dk){const g=daken.find(g=>dk[2]>g.z0&&dk[2]<g.z1&&Math.sign(dk[0])===g.s);a=[dk[0],g.h,g.z0+.8];b=[dk[0],g.h,g.z1-.8]}else{a=straat();const L=tus(4,10+8*f);b=r()<.5||ams?[a[0],0,a[2]-L]:[a[0]>0?a[0]-Math.min(L,a[0]+W-4):a[0]+Math.min(L,W-4-a[0]),0,a[2]]}
   const hf=u=>[a[0]+(b[0]-a[0])*u,a[1]+1.5,a[2]+(b[2]-a[2])*u];if(![0,.2,.4,.6,.8,1].every(u=>{const q=hf(u);return zicht(q)&&zicht([q[0],q[1]-1,q[2]])}))continue;if(!ver(a,7))continue;const l=afst(a,b);return doel({s:'robot',a,b,p:[...a],v:tus(.65,.95+.6*f),l,rust:tus(2.6,4.6-1.6*f),fase:tus(0,20),hp:3,pantser:!!o.pantser,moet:o.moet!==false})}return null};
 const drone=(o={})=>{for(let q=0;q<40;q++){const z=Z(),c=[tus(-W+5,W-5),tus(9,24),z],R=[tus(3,W-6),tus(.8,3),tus(3,10)],w=[tus(.10,.17+.35*f),tus(.25,.45+.2*f),tus(.08,.16+.3*f)],e=doel({s:'drone',c,R,w,fase:tus(0,6),p:[...c],moet:true,...o});let ok=0;for(let i=0;i<12;i++)if(zicht(plek(e,i*1.3)))ok++;if(ok>9)return e;m.doelen.pop();id--}return null};
 const aantal=(a,b)=>Math.round(a+(b-a)*f);
 if(soort==='lampion'){const S=2+(n>12)+(n>35),rood=aantal(3,6),al=[];for(let i=0;i<S;i++){const z=-tus(zmin+(zmax-zmin)*i/S,zmin+(zmax-zmin)*(i+.8)/S);al.push(...slinger(z,tus(9.5,17)).map(p=>({p,z})))}const zb=al.filter(o=>zicht(o.p));if(zb.length<rood+6)return null;for(let i=0;i<rood;i++){const o=zb.splice(r()*zb.length|0,1)[0];doel({s:'lampion',p:o.p,rood:true,moet:true,sl:tus(0,6)})}for(const o of al)if(!m.doelen.some(d=>d.p===o.p))doel({s:'lampion',p:o.p,moet:false,verboden:true,sl:tus(0,6)});m.kogels=rood+Math.round(5-2*f);if(n>12)m.tijd=150-30*f}
 if(soort==='drone'){for(let i=0,N=aantal(2,6);i<N;i++)if(!drone())return null;m.tijd=n<11?210:180-20*f;m.kogels=m.doelen.length+7}
 if(soort==='robot'){for(let i=0,N=aantal(2,6);i<N;i++)if(!robot())return null;m.kogels=m.doelen.length*2+6;m.schiet=true}
 if(soort==='vuurwerk'){for(let i=0,N=aantal(3,6);i<N;i++){let p,z=0;do{p=(r()<.5&&dakplek())||straat();p=[p[0],p[1]+.45,p[2]]}while((!zicht(p)||!ver(p,9))&&++z<40);if(z>=40)return null;doel({s:'vuurwerk',p,moet:true})}m.tijd=170-40*f;m.kogels=m.doelen.length+5;if(n>20&&!robot({moet:false}))return null;m.schiet=n>20}
 if(soort==='ketting'){let p=straat();const N=aantal(4,8);if(!zicht([p[0],.5,p[2]]))return null;const eerste=r()*N|0;for(let i=0;i<N;i++){if(i===eerste||zicht([p[0],.5,p[2]]))doel({s:'gas',p:[p[0],.5,p[2]],moet:true});else return null;let q,z=0;do{const h=tus(0,6.28),d=tus(4,5);q=[p[0]+Math.cos(h)*d,0,p[2]+Math.sin(h)*d*1.2]}while((Math.abs(q[0])>W-3.5||(ams&&Math.abs(q[0])<W-7.7)||!m.doelen.every(o=>afst([o.p[0],0,o.p[2]],q)>3.6)||-q[2]>zmax+25)&&++z<60);if(z>=60)return null;p=q}
  /* twee bommen die te ver weg staan mogen niet mee: alles moet in een keer */m.kogels=3;m.eenSchot=true;if(n>12){const b=m.doelen[N/2|0];b.s='gas'}}
 if(soort==='camera'){const N=aantal(3,6);for(let i=0;i<N;i++){let p,z=0;do{const g=st.gebouwen[r()*st.gebouwen.length|0];p=[g.s*(W-.55),tus(Math.min(4.6,g.h-.8),Math.min(g.h-.5,12)),tus(g.z0+1,g.z1-1)]}while((-p[2]<zmin||-p[2]>zmax||!zicht(p)||!ver(p,8))&&++z<120);if(z>=120)return null;doel({s:'camera',p,moet:true})}m.tijd=180-40*f;m.kogels=N+5;if(n>15){if(!robot({moet:false}))return null;m.schiet=true}}
 if(soort==='kabel'){const N=1+(n>25)+(n>55);for(let i=0;i<N;i++){const e=robot({pantser:true,straat:true});if(!e)return null;const u=e.b,y=tus(10,16),k=[u[0],y,u[2]],top=[u[0],y+tus(3,5),u[2]];if(!zicht(k)||!zicht([k[0],k[1]+1.2,k[2]]))return null;e.rust=tus(2.4,3.6);doel({s:'kabel',p:[k[0],(k[1]+1.2+top[1])/2,k[2]],y0:k[1]+1.2,y1:top[1],last:[...k],voor:e.id,moet:false,x:u[0],z:u[2]});m.decor.push({w:'span',z:u[2],y:top[1],W,x:u[0]})}m.kogels=5+N*2;m.schiet=n>10}
 if(soort==='kaats'){const N=1+(n>22)+(n>48);for(let i=0;i<N;i++){let ok=false;for(let q=0;q<160&&!ok;q++){const s=r()<.5?-1:1,z=Z(),pl=[s*(W-1.2),tus(3,9),z],T=[pl[0]-s*tus(4,W*1.2),tus(1,5),z+tus(6,20)];
    /* doel staat achter een stalen schild: alleen via de plaat te raken */
    if(-T[2]<40||Math.abs(T[0])>W-2.5||(ams&&Math.abs(T[0])<W-7.7))continue;T[1]=1.35;if(!zicht(pl)||!vrij(m.D,pl,T)||!ver(T,8))continue;const zijde=nrm([OOG[0]-T[0],0,OOG[2]-T[2]]);const sc=[T[0]+zijde[0]*1.5,0,T[2]+zijde[2]*1.5];const sd=[sc[0]-1.5,0,sc[2]-.12,sc[0]+1.5,3.6,sc[2]+.12];const D2=[...m.D,sd];if(vrij(D2,OOG,T)||vrij(D2,OOG,[T[0],T[1]+.45,T[2]])||!vrij(D2,pl,T)||!vrij(D2,OOG,pl))continue;
    const a=nrm(min(pl,OOG)),b=nrm(min(T,pl)),nn=nrm(min(b,a));if(a[0]*nn[0]+a[1]*nn[1]+a[2]*nn[2]>-.25)continue;m.D.push(sd);m.decor.push({w:'schild',p:sc});const g=doel({s:'kern',p:T,r:.42,moet:true});doel({s:'plaat',p:pl,n:nn,r:.75,moet:false,vast:true,voor:g.id});ok=true}if(!ok)return null}m.kogels=5+N*2}
 if(soort==='bescherm'){let g,z=0;do{g=straat();g[2]=-tus(60,90+50*f)}while(!zicht([g[0],1.2,g[2]])&&++z<50);if(z>=50)return null;m.post=[g[0],1.3,g[2]];const N=aantal(5,13);for(let i=0;i<N;i++){let a,q=0;do{a=[tus(-W+3,W-3),tus(14,30),g[2]-tus(70,130)]}while(!vrij(m.D,a,m.post)&&++q<30);if(q>=30)return null;doel({s:'drone',aanval:true,a,b:m.post,start:5+i*(8-2.5*f),v:tus(4.5,6+2.5*f),fase:tus(0,6),p:[...a],moet:true})}m.leven=3;m.kogels=N+8}
 if(soort==='baas'){let z=0,p;do{p=[0,0,-tus(80,120+60*f)];if(ams)p[0]=0}while(!zicht([0,5,p[2]])&&++z<20);const B=doel({s:'baas',p:[...p],c:p,bw:Math.min(W-6,8),hp:3+(n>25)+(n>50),moet:true});B.max=B.hp;for(let i=0;i<(n>15?1+(n>40):0);i++)drone();m.kogels=14+(n>30?4:0);m.schiet=true;m.tijd=0}
 /* gekke doelen: een hele opdracht vol, of een als bonus */
 const gek=(w,o={})=>{for(let q=0;q<60;q++){let p;if(w==='disco'){p=[tus(-W+4,W-4),tus(8,13),Z()]}else if(r()<.3&&dakplek()&&w!=='pop')p=dakplek();else p=straat();const e={s:'gek',w,p},B=bollen(e);if(!B.every(b=>zicht(b))||!ver(p,7))continue;return doel({...e,fase:tus(0,6),moet:true,...o})}return null};
 if(soort==='gek'){const N=aantal(4,7),van=r()*6|0;for(let i=0;i<N;i++)if(!gek(GEK[(van+i)%6]))return null;m.kogels=N+6;m.tijd=n>20?170:0}
 else if(['lampion','drone','robot','vuurwerk','camera','baas'].includes(soort)&&r()<.65)gek(GEK[r()*6|0],{moet:false,bonus:true});
 if(!m.doelen.some(d=>d.moet))return null;return m}
/* plek van een bewegend doel op tijd t */
function plek(d,t){if(d.s==='robot'){const p=d.stil||(()=>{const T=2*(d.l/d.v+d.rust),u=(t+d.fase)%T,h=d.l/d.v;let q,l=1;if(u<h)q=u/h;else if(u<h+d.rust){q=1;l=0}else if(u<2*h+d.rust){q=1-(u-h-d.rust)/h;l=-1}else{q=0;l=0}d.loop=l;return[d.a[0]+(d.b[0]-d.a[0])*q,d.a[1],d.a[2]+(d.b[2]-d.a[2])*q]})();return p}
 if(d.s==='drone'){if(d.aanval){const L=afst(d.a,d.b),u=Math.max(0,Math.min(1,(t-d.start)*d.v/L));return[d.a[0]+(d.b[0]-d.a[0])*u+Math.sin(t*1.7+d.fase)*1.6*(1-u),d.a[1]+(d.b[1]-d.a[1])*u+Math.sin(t*2.3+d.fase)*.8*(1-u),d.a[2]+(d.b[2]-d.a[2])*u]}return[d.c[0]+Math.sin(t*d.w[0]+d.fase)*d.R[0],d.c[1]+Math.sin(t*d.w[1]+d.fase*2)*d.R[1],d.c[2]+Math.cos(t*d.w[2]+d.fase)*d.R[2]]}
 if(d.s==='baas')return[d.c[0]+Math.sin(t*.22)*d.bw,0,d.c[2]+Math.sin(t*.13)*9];
 return d.p}
/* kwetsbare plekken: [x,y,z,straal,naam] */
function bollen(d){const p=d.p;switch(d.s){case'robot':return[[p[0],p[1]+1.78,p[2],.25,'kop'],[p[0],p[1]+1.32,p[2],.17,'kern'],[p[0],p[1]+1.25,p[2],.40,'lijf'],[p[0],p[1]+.65,p[2],.33,'lijf']];case'drone':return[[p[0],p[1],p[2],.62,'']];case'baas':return[[p[0],p[1]+5.1,p[2]+1.75,.55,'kern'],[p[0],p[1]+5.2,p[2],1.9,'lijf']];case'lampion':return[[p[0],p[1],p[2],.36,'']];case'gas':return[[p[0],p[1]-.1,p[2],.36,''],[p[0],p[1]+.35,p[2],.34,'']];case'vuurwerk':return[[p[0],p[1],p[2],.55,'']];case'camera':return[[p[0],p[1],p[2],.32,'']];case'gek':{const b=(y,s,n='')=>[p[0],p[1]+y,p[2],s,n];return{clown:[b(2.15,.42,'kop'),b(1.45,.36),b(.55,.62)],pop:[b(4.55,.5),b(3.7,.5),b(2.9,.5),b(2.1,.5),b(1.3,.5)],eend:[b(1.75,.62,'kop'),b(.85,.95)],kabouter:[b(1.35,.38,'kop'),b(.65,.5)],flamingo:[b(2.45,.4,'kop'),b(1.75,.35),b(.75,.85)],disco:[b(0,.68)]}[d.w]}case'kern':return[[p[0],p[1],p[2],.42,'']];default:return[]}}
class Spel{
 constructor(m,o={}){this.m=m;this.o={snel:0,demper:0,...o};this.t=0;this.kogels=m.kogels;this.schoten=0;this.raak=0;this.bal=[];this.val=[];this.straks=[];this.leven=100;this.post=m.leven||0;this.op=null;this.alarm=0;this.fout=0;this.verst=0;this.meld=()=>{};this.stap(0)}
 get v0(){return V0*(1+.09*this.o.snel)}
 resten(){return this.m.doelen.filter(d=>d.moet&&d.leeft).length}
 schiet(o,r){if(this.op||this.kogels<1)return null;this.kogels--;this.schoten++;const v=this.v0,b={p:[...o],v:[r[0]*v,r[1]*v,r[2]*v],t:0,pad:[[...o]],kaats:0,af:0};this.bal.push(b);if(this.m.schiet)this.straks.push({t:this.t+.4,f:()=>this.hoor()});return b}
 hoor(){if(!this.alarm&&Math.random()<.55-.1*this.o.demper)this.alarmeer(2.2)}
 alarmeer(na=1){if(this.alarm)return;this.alarm=this.t+na+.5*this.o.demper;this.meld('alarm');for(const d of this.m.doelen)if(d.s==='robot'&&d.leeft)d.vuurT=this.alarm+3.5+Math.random()*4}
 weg(d,hoe){if(!d.leeft)return;d.leeft=false;d.tw=this.t;if(d.verboden){this.fout++;this.meld('fout',d)}else if(d.moet)this.raak++;else if(d.bonus){this.bonus=(this.bonus||0)+1;this.kogels++;this.meld('bonus',d)}this.meld('stuk',d,hoe);
  if(d.s==='gas')this.boem([d.p[0],d.p[1],d.p[2]],6.3);if(d.s==='vuurwerk')this.boem(d.p,3);if(d.s==='kabel'){this.val.push({d,y:d.last[1],vy:0})}
  if(d.s==='robot'&&!this.alarm)for(const q of this.m.doelen)if(q.s==='robot'&&q.leeft&&q!==d&&afst(q.p,d.p)<22){this.straks.push({t:this.t+1.2,f:()=>this.alarmeer(1.5)});break}}
 boem(p,R){this.meld('boem',p,R);for(const q of this.m.doelen){if(!q.leeft||q.s==='plaat'||q.s==='kabel'||q.s==='baas')continue;const d=afst(q.p,p);if(d<R&&d>.01)this.straks.push({t:this.t+.12+d*.045,f:()=>this.weg(q,'boem')})}}
 treft(d,naam,b,punt){d.hitT=this.t;b.af=afst(punt,OOG);this.verst=Math.max(this.verst,d.leeft&&!d.verboden?b.af:0);if(d.s==='plaat'){return}
  if(d.pantser){this.meld('ketst',punt);return}if(d.s==='baas'){if(naam==='kern'&&this.kernOpen(d)){d.hp--;this.meld('kernraak',punt,d);if(d.hp<1){this.weg(d,'kogel');this.boem([d.p[0],5,d.p[2]],8)}}else this.meld('ketst',punt);return}
  if(d.s==='robot'){d.hp-=naam==='kop'||naam==='kern'?3:1;if(d.hp<1)this.weg(d,naam);else{this.meld('schamp',punt,d);this.alarmeer(.8)}return}this.weg(d,'kogel')}
 kernOpen(d){return(this.t%5)<3.4}
 stap(dt){const m=this.m;this.t+=dt;for(const d of m.doelen)if(d.leeft&&!d.vast)d.p=plek(d,this.t);
  for(const s of this.straks.slice())if(this.t>=s.t){this.straks.splice(this.straks.indexOf(s),1);s.f()}
  /* kogels */
  for(const b of this.bal.slice()){let rest=dt;while(rest>1e-7){const h=Math.min(rest,1/300);rest-=h;b.t+=h;b.v[1]-=G*h;b.v[0]+=m.wind*WK*h;const a=b.p,c=[a[0]+b.v[0]*h,a[1]+b.v[1]*h,a[2]+b.v[2]*h];let best=raakDoos(m.D,a,c)[0],wat=best<=1?'muur':null,wie,naam;if(c[1]<0&&a[1]>0){const u=a[1]/(a[1]-c[1]);if(u<best){best=u;wat='grond'}}
    const d=min(c,a),dd=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];
    for(const q of m.doelen){if(!q.leeft)continue;if(q.s==='plaat'){const den=d[0]*q.n[0]+d[1]*q.n[1]+d[2]*q.n[2];if(den<0){const u=((q.p[0]-a[0])*q.n[0]+(q.p[1]-a[1])*q.n[1]+(q.p[2]-a[2])*q.n[2])/den;if(u>=0&&u<best){const p=[a[0]+d[0]*u,a[1]+d[1]*u,a[2]+d[2]*u];if(afst(p,q.p)<q.r){best=u;wat='plaat';wie=q}}}continue}
     if(q.s==='kabel'){const u=d[2]?(q.p[2]-a[2])/d[2]:-1;if(u>=0&&u<=1&&u<best&&Math.abs(a[0]+d[0]*u-q.p[0])<.17){const y=a[1]+d[1]*u;if(y>q.y0&&y<q.y1){best=u;wat='doel';wie=q;naam=''}}continue}
     if(Math.abs(q.p[2]-a[2])>8&&!(q.s==='baas'))continue;for(const s of bollen(q)){const e=[a[0]-s[0],a[1]-s[1],a[2]-s[2]],B=e[0]*d[0]+e[1]*d[1]+e[2]*d[2],C=e[0]*e[0]+e[1]*e[1]+e[2]*e[2]-s[3]*s[3],K=B*B-dd*C;if(K<0)continue;const u=(-B-Math.sqrt(K))/dd;if(u>=0&&u<=1&&(u<best||(wie===q&&(s[4]==='kop'||s[4]==='kern')&&naam==='lijf'))){best=Math.min(u,best);wat='doel';wie=q;naam=s[4]}else if(u>=0&&u<=1&&wie===q&&naam==='lijf'&&(s[4]==='kern'||s[4]==='kop'))naam=s[4]}}
    if(!wat){b.p=c;b.pad.push(c);continue}
    const p=[a[0]+d[0]*best,a[1]+d[1]*best,a[2]+d[2]*best];b.pad.push(p);if(wat==='plaat'&&b.kaats<3){const n=wie.n,k=2*(b.v[0]*n[0]+b.v[1]*n[1]+b.v[2]*n[2]);b.v=[(b.v[0]-k*n[0])*.94,(b.v[1]-k*n[1])*.94,(b.v[2]-k*n[2])*.94];b.p=[p[0]+n[0]*.02,p[1]+n[1]*.02,p[2]+n[2]*.02];b.kaats++;this.meld('kaats',p,wie);continue}
    this.bal.splice(this.bal.indexOf(b),1);b.klaar=true;if(wat==='doel'){this.meld('raak',p,wie,naam,b);this.treft(wie,naam,b,p)}else{this.meld('mis',p,wat);if(m.schiet&&!this.alarm&&m.doelen.some(q=>q.s==='robot'&&q.leeft&&afst(q.p,p)<14))this.alarmeer(1)}break}
   if(b.t>2.5&&!b.klaar)this.bal.splice(this.bal.indexOf(b),1)}
  /* vallende lading */
  for(const v of this.val.slice()){v.vy-=G*dt;v.y+=v.vy*dt;v.d.valY=v.y;if(v.y<=1){v.d.valY=1;this.val.splice(this.val.indexOf(v),1);this.meld('plof',[v.d.x,0,v.d.z]);for(const q of m.doelen)if(q.leeft&&q.s==='robot'&&Math.hypot(q.p[0]-v.d.x,q.p[2]-v.d.z)<2.6)this.weg(q,'plet');const e=m.doelen[v.d.voor];if(e.leeft)this.straks.push({t:this.t+3,f:()=>{v.d.leeft=true;v.d.valY=undefined;v.d.p=[v.d.x,(v.d.y0+v.d.y1)/2,v.d.z];this.meld('nieuw',v.d)}})}}
  if(this.op)return;if(this.dekking)this.leven=Math.min(100,this.leven+dt*16);else if(this.t-(this.pijnT||0)>5)this.leven=Math.min(100,this.leven+dt*.8);
  /* machines die terugschieten */
  if(this.alarm&&this.t>this.alarm)for(const d of m.doelen)if(d.s==='robot'&&d.leeft&&!d.pantser){if(!d.stil)d.stil=[...d.p];if(!d.vuurT)d.vuurT=this.t+3.5;if(!d.mikt&&this.t>d.vuurT-1.3&&vrij(m.D,[d.p[0],d.p[1]+1.5,d.p[2]],OOG)){d.mikt=true;this.meld('mik',d)}if(this.t>d.vuurT){const N=m.doelen.filter(q=>q.s==='robot'&&q.leeft&&!q.pantser).length;d.vuurT=this.t+(4.4+Math.random()*2.6)*Math.max(1,N*.72);d.mikt=false;if(vrij(m.D,[d.p[0],d.p[1]+1.5,d.p[2]],OOG))this.salvo(d,7+Math.min(4,m.n*.05),.5)}}
  for(const d of m.doelen)if(d.s==='baas'&&d.leeft){if(!d.vuurT)d.vuurT=this.t+9;if(!d.mikt&&this.t>d.vuurT-1.5){d.mikt=true;this.meld('mik',d)}if(this.t>d.vuurT){d.vuurT=this.t+6.5;d.mikt=false;this.salvo(d,11+Math.min(6,m.n*.06),.5)}}
  for(const d of m.doelen)if(d.aanval&&d.leeft&&afst(d.p,d.b)<.6){d.leeft=false;d.moet=false;this.post--;this.meld('boem',d.p,2.5);this.meld('post');if(this.post<1)return this.klaar(false,'post')}
  if(!this.resten()&&!this.straks.length)return this.klaar(true);if(m.tijd&&this.t>m.tijd&&!this.bal.length&&!this.straks.length)return this.klaar(false,'tijd');
  if(this.fout>1)return this.klaar(false,'fout');if(m.eenSchot&&this.schoten&&!this.bal.length&&!this.straks.length&&this.raak&&this.resten())return this.klaar(false,'ketting');
  if(this.kogels<1&&!this.bal.length&&!this.straks.length&&!this.val.length&&this.resten()){this.leegT=(this.leegT||0)+dt;if(this.leegT>1.2)this.klaar(false,'leeg')}else this.leegT=0}
 /* de eerste salvo's gaan altijd naast en na een treffer heb je even rust */
 salvo(d,k,kans){this.salvos=(this.salvos||0)+1;const tref=!this.dekking&&this.salvos>2&&this.t-(this.pijnT===undefined?-9:this.pijnT)>4&&Math.random()<kans;this.meld('vuur',d,tref);if(tref)this.pijn(k)}
 pijn(k){this.pijnT=this.t;this.leven=Math.max(0,this.leven-k);this.meld('pijn',k);if(this.leven<=0)this.klaar(false,'leven')}
 klaar(w,waarom){if(this.op)return;this.op=w?'win':'mis';this.waarom=waarom;if(w){const z=this.schoten<=Math.max(1,this.m.eenSchot?1:Math.ceil(this.m.doelen.filter(d=>d.moet).length*1.34+(this.m.soort==='baas'?2:0)));this.sterren=1+(z?1:0)+(this.fout===0&&this.leven>65&&(!this.m.leven||this.post===this.m.leven)?1:0)}else this.sterren=0;this.meld('klaar',w,waarom)}
}
/* richting om punt p te raken, met val en wind (en voorhouden bij beweging) */
function richt(p,v,wind,beweeg){let q=p,t=0;for(let i=0;i<6;i++){const d=afst(q,OOG);t=d/v;q=beweeg?beweeg(t):p}const doel=[q[0]-.5*wind*WK*t*t,q[1]+.5*G*t*t,q[2]];return nrm(min(doel,OOG))}
return{PLEK,maakStad,haalStad,stadVan,maakMissie,Spel,plek,bollen,vrij,richt,raakDoos,soortVan,OOG,V0,G,WK,LAMPZ,THEMA,rng,afst,nrm,min}});
