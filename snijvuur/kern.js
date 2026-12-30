/* Snijvuur: spelregels, levels en natuurkunde. Werkt in de browser en in Node. */
(function(root,maak){if(typeof module==='object')module.exports=maak(require('./matter.min.js'));else root.Kern=maak(root.Matter)})(this,function(M){
const {Engine,Body,Composite,Vertices}=M;
const B=400,DOEL=.8,MOND=[120,280],MES_Y=616;
const AANTAL=60;
/* rx, ry = straal; sap = kleur van het sap */
const FRUIT={
 sinaasappel:{rx:38,ry:37,sap:'#ff9a1f'},meloen:{rx:76,ry:73,sap:'#f0343c'},appel:{rx:35,ry:34,sap:'#f6d98a'},groeneappel:{rx:35,ry:34,sap:'#dbe88a'},geleappel:{rx:34,ry:34,sap:'#ffd87a'},aardbei:{rx:19,ry:22,sap:'#e8203a'},
 kiwi:{rx:28,ry:24,sap:'#8ccf2e'},citroen:{rx:36,ry:27,sap:'#ffe23b'},draak:{rx:44,ry:52,sap:'#ff4fa0'},mango:{rx:52,ry:39,sap:'#ffb01f'},
 mangosteen:{rx:33,ry:32,sap:'#b04a9a'},ananas:{rx:43,ry:58,sap:'#ffd23a'},kokos:{rx:45,ry:44,sap:'#f4efe4',hard:1},banaan:{rx:64,ry:32,sap:'#ffe9a0'},papaya:{rx:44,ry:66,sap:'#ff7a2a'},
 doerian:{rx:60,ry:64,sap:'#ffe48a'},jackfruit:{rx:66,ry:86,sap:'#ffc02a',groot:1},lychee:{rx:20,ry:21,sap:'#ffd9dc'},kers:{rx:15,ry:14.5,sap:'#c4122a',klein:1},framboos:{rx:15,ry:17,sap:'#ee2f5c',klein:1},braam:{rx:15,ry:18,sap:'#6a1a5c',klein:1},
 blauwebes:{rx:12,ry:11.5,sap:'#5a5fc0',klein:1},rodebes:{rx:9.5,ry:9.5,sap:'#f0202a',klein:1},zwartebes:{rx:10.5,ry:10.5,sap:'#5a1440',klein:1},wittebes:{rx:9.5,ry:9.5,sap:'#fff0c0',klein:1},kruisbes:{rx:12,ry:13.5,sap:'#b8d650',klein:1},
 vuurbal:{rx:20,ry:20,sap:'#ff6a00',bal:1}};
const VRIJ=[['sinaasappel',1],['meloen',2],['appel',3],['kers',3],['citroen',4],['banaan',5],['framboos',5],['kiwi',6],['groeneappel',7],['blauwebes',7],['ananas',8],['draak',9],['aardbei',9],['mango',10],['rodebes',11],['papaya',12],['lychee',13],['kokos',14],['braam',14],['doerian',16],['kruisbes',17],['mangosteen',18],['geleappel',19],['wittebes',19],['jackfruit',20],['zwartebes',22]];
const VORMEN=[['trechter',1],['pennen',5],['dubbel',8],['molen',11],['schuif',15],['planken',19],['molens',28]];
/* messneden: door de robotspeler gemeten (par) */
const PAR=[8,14,9,9,8,6,6,11,11,11,9,14,9,14,11,12,19,14,8,21,14,13,12,18,16,18,19,18,20,17,24,11,19,15,21,26,22,18,23,21,24,30,26,28,26,15,23,19,24,22,27,25,29,37,23,36,38,34,30,29];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function maakLevel(n){
 const r=rng(n*7919+13),f=Math.min(1,(n-1)/(AANTAL-1));
 const nieuwV=VORMEN.find(v=>v[1]===n),vs=VORMEN.filter(v=>v[1]<=n);
 const vorm=n<5?'trechter':nieuwV?nieuwV[0]:vs[(n*3+(r()*2|0))%vs.length][0];
 let gat=n===1?58:Math.round(72-24*Math.pow(f,.8));if(vorm==='dubbel')gat=Math.min(gat,58);
 const vrij=VRIJ.filter(v=>v[1]<=n).map(v=>v[0]),pool=vrij.filter(k=>!FRUIT[k].klein),kl=vrij.filter(k=>FRUIT[k].klein),nieuw=VRIJ.find(v=>v[1]===n&&!FRUIT[v[0]].klein),nieuwK=VRIJ.find(v=>v[1]===n&&FRUIT[v[0]].klein);
 let doel=(30000+44000*Math.pow(f,.7))*({planken:.62,molens:.8,pennen:.85}[vorm]||1),opp=0;
 const lijst=[];if(n===1)lijst.push('sinaasappel','sinaasappel','sinaasappel','sinaasappel');
 else{if(nieuw)lijst.push(nieuw[0],nieuw[0]);if(n===2)lijst.push('sinaasappel','sinaasappel');
  const soort=[...pool].sort(()=>r()-.5).slice(0,4+(n>20));if(!nieuw&&n%3===0&&!soort.includes('meloen'))soort.push('meloen');
  lijst.forEach(k=>opp+=Math.PI*FRUIT[k].rx*FRUIT[k].ry);
  while(opp<doel&&n>2){let k=soort[r()*soort.length|0];const G=['meloen','jackfruit','doerian'];if(G.includes(k)&&lijst.filter(q=>G.includes(q)).length>=(n>35?2:1)){const a=soort.filter(q=>!G.includes(q));k=a[r()*a.length|0]}lijst.push(k);opp+=Math.PI*FRUIT[k].rx*FRUIT[k].ry}}
 if(kl.length&&(nieuwK||n%3!==1)){const e=nieuwK?nieuwK[0]:kl[r()*kl.length|0],q=n>15?kl[r()*kl.length|0]:e;for(let i=0,m=8+(r()*7|0);i<m;i++)lijst.splice(r()*(lijst.length+1)|0,0,i%2?q:e)}
 const ballen=n<10?0:n===10?1:n%4===2?1+(n>30)+(n>50):0;for(let i=0;i<ballen;i++)lijst.splice(1+(r()*(lijst.length-1)|0),0,'vuurbal');
 const cx=vorm==='trechter'&&n>6?200+Math.round((r()-.5)*(150-gat)):200;
 return{n,vorm,gat,cx,lijst,seed:n,par:PAR[n-1]||12,zetten:(PAR[n-1]||12)+Math.max(2,Math.round(5-3*f)),nieuw:nieuw&&nieuw[0]};
}
const ST={isStatic:true,friction:.02,restitution:.05};
const poly=(p,o)=>{const v=p.map(([x,y])=>({x,y}));return Body.create({position:Vertices.centre(Vertices.clockwiseSort(v)),vertices:v,...ST,...o})};
class Spel{
 constructor(n,meld){
  this.meld=meld||(()=>{});this.lv=maakLevel(n);const L=this.lv;this.t=0;this.zetten=L.zetten;this.gebruikt=0;this.schuds=3;this.klaar=0;this.stil=0;this.totaal=0;this.weg=0;this.vast=[];this.beweeg=[];
  this.e=Engine.create({positionIterations:8,velocityIterations:6});this.e.gravity.y=1;const w=this.e.world;
  const vast=(p,s)=>{const b=poly(p);b.soort=s||'staal';this.vast.push(b);Composite.add(w,b);return b};
  vast([[-60,-3000],[0,-3000],[0,620],[-60,620]],'muur');vast([[400,-3000],[460,-3000],[460,620],[400,620]],'muur');
  const g=L.gat/2;
  if(L.vorm==='dubbel'){vast([[0,430],[120,550],[120,580],[0,580]]);vast([[400,430],[280,550],[280,580],[400,580]]);const k=80-L.gat;vast([[200,520],[200+k,556],[200+k,580],[200-k,580],[200-k,556]])}
  else if(L.vorm==='schuif'){vast([[0,430],[112,546],[0,546]]);vast([[400,430],[288,546],[400,546]]);
   for(const z of[-1,1]){const b=poly(z<0?[[-160,552],[200-g,552],[200-g,574],[-160,574]]:[[200+g,552],[560,552],[560,574],[200+g,574]]);b.soort='plaat';b.x0=b.position.x;Composite.add(w,b);this.beweeg.push(b)}}
  else{vast([[0,430],[L.cx-g,550],[L.cx-g,580],[0,580]]);vast([[400,430],[L.cx+g,550],[L.cx+g,580],[400,580]])}
  const pen=(x,y,s)=>{const b=M.Bodies.circle(x,y,s,ST);b.soort='pen';b.straal=s;this.vast.push(b);Composite.add(w,b)};
  if(L.vorm==='pennen'){for(const x of[75,200,325])pen(x,330,9);for(const x of[137,263])pen(x,420,9)}
  if(L.vorm==='planken'){vast([[0,235],[205,295],[205,309],[0,255]],'plank');vast([[400,365],[245,408],[245,422],[400,385]],'plank')}
  const molen=(x,y,l,v)=>{for(const a of[0,Math.PI/2]){const b=M.Bodies.rectangle(x,y,l*2,13,{...ST,angle:a});b.soort='molen';b.v=v;b.lang=l;Composite.add(w,b);this.beweeg.push(b)}};
  if(L.vorm==='molen')molen(200,440,56,.013);
  if(L.vorm==='molens'){molen(105,380,52,.013);molen(295,380,52,-.013)}
  /* fruit stapelen */
  const r=rng(L.seed*31+7);let y=({planken:200,pennen:300,molen:350,molens:310}[L.vorm]||400),x=0,rij=0;this.fruit=[];
  for(const k of L.lijst){const F=FRUIT[k];if(x+F.rx*2+8>B){x=0;y-=rij+4;rij=0}
   if(x===0)x=r()*Math.max(0,B-F.rx*2-8)*.5;const px=x+F.rx+4;x+=F.rx*2+6;rij=Math.max(rij,F.ry*2);this.voeg(k,px,y-F.ry,(r()-.5)*.7)}
 }
 voeg(k,x,y,a){const F=FRUIT[k],v=[],wr=([px,py])=>[x+px*Math.cos(a)-py*Math.sin(a),y+px*Math.sin(a)+py*Math.cos(a)];let D,N=[];
  if(k==='banaan'){/* ketting van zes bolle delen langs een boog */
   const p=(i,z)=>{const u=i/6*2-1,h=u*.86,w=15.5*(1-.62*Math.abs(u)**5),R=74+z*w;return wr([Math.sin(h)*R,Math.cos(h)*R-60])};D=[];for(let i=0;i<6;i++){D.push([p(i,-1),p(i+1,-1),p(i+1,1),p(i,1)]);if(i<5)N.push([p(i+1,-1),p(i+1,1)])}}
  else{const n=F.rx>60?28:F.rx>30?22:F.klein?10:16;for(let i=0;i<n;i++){const h=i/n*2*Math.PI;let px=Math.cos(h)*F.rx,py=Math.sin(h)*F.ry;const q=py/F.ry;
   if(k==='aardbei')px*=q>0?1-.45*q*q:1;if(k==='papaya'){const t=Math.min(1,Math.max(0,(.35-q)/1.35));px*=.70+.30*(1-t*t*(3-2*t))}if(k==='citroen'&&Math.abs(Math.cos(h))>.97)px*=1.1;v.push(wr([px,py]))}D=[v]}
  const b=this.stuk(D,N,k,x,y,a,true);if(!F.bal)this.totaal+=b.area;return b}
 /* D = bolle delen, N = naden tussen deel i en i+1 */
 stuk(D,N,k,cx,cy,fa,heel){const o={isStatic:false,friction:.03,frictionStatic:.12,frictionAir:.006,restitution:.12,density:.001,slop:.04};let b;
  if(D.length<2)b=poly(D[0],o);else b=Body.create({parts:D.map(v=>poly(v,o)),...o});
  b.k=k;b.fx=cx-b.position.x;b.fy=cy-b.position.y;b.fa=fa;b.naden=N.map(n=>n.map(([x,y])=>[x-b.position.x,y-b.position.y]));b.heel=heel;b.hp=FRUIT[k].hard&&heel?2:1;this.fruit.push(b);Composite.add(this.e.world,b);return b}
 delen(b){return b.parts.length>1?b.parts.slice(1):[b]}
 midden(b){const c=Math.cos(b.angle),s=Math.sin(b.angle);return{x:b.position.x+b.fx*c-b.fy*s,y:b.position.y+b.fx*s+b.fy*c,a:b.angle+b.fa}}
 /* welke stukken raakt deze snede? */
 raak(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/d,uy=(y2-y1)/d,e=12;x1-=ux*e;y1-=uy*e;x2+=ux*e;y2+=uy*e;const uit=[];
  const L=d+2*e,zij=(x,y)=>(x-x1)*uy-(y-y1)*ux,op=p=>{let o=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];o+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(o/2)};
  for(const b of this.fruit){if(b.bounds.max.x<Math.min(x1,x2)||b.bounds.min.x>Math.max(x1,x2)||b.bounds.max.y<Math.min(y1,y2)||b.bounds.min.y>Math.max(y1,y2))continue;
   const D=this.delen(b),kn=[],per=[],S=[];
   D.forEach((deel,di)=>{const V=deel.vertices,n=V.length,s=V.map(p=>zij(p.x,p.y)),A=[],C=[],P=[];
    for(let i=0;i<n;i++){const j=(i+1)%n,p=V[i],q=V[j];(s[i]>=0?A:C).push([p.x,p.y]);if((s[i]>=0)!==(s[j]>=0)){const t=s[i]/(s[i]-s[j]),X=[p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t];A.push(X);C.push(X);P.push(X)}}
    const door=P.length===2&&P.every(([x,y])=>{const t=(x-x1)*ux+(y-y1)*uy;return t>=0&&t<=L})&&(D.length<2||Math.min(op(A),op(C))>1);per[di]=[];
    if(door){S.push(P);for(const[v,z]of[[A,1],[C,-1]]){per[di].push(kn.length);kn.push({v,z,di,g:kn.length})}}else{per[di].push(kn.length);kn.push({v:V.map(p=>[p.x,p.y]),z:0,di,g:kn.length})}});
   if(!S.length)continue;
   /* welke brokken zitten nog aan elkaar vast? */
   const co=Math.cos(b.angle),si=Math.sin(b.angle),wl=([x,y])=>[b.position.x+x*co-y*si,b.position.y+x*si+y*co],heelN=[];
   for(let i=0;i<D.length-1;i++){const[p,q]=b.naden[i].map(wl);for(const f of per[i])for(const g of per[i+1]){const F=kn[f],G=kn[g];let a=p,c=q;const z=F.z||G.z;if(F.z&&G.z&&F.z!==G.z)continue;
     if(z){const u=zij(...p)*z,w=zij(...q)*z;if(u<=.5&&w<=.5)continue;if((u<0)!==(w<0)){const t=u/(u-w),X=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];if(u<0)a=X;else c=X}}
     heelN.push({f,g,n:[a,c]});const oud=G.g,nw=F.g;for(const h of kn)if(h.g===oud)h.g=nw}}
   const groep=[...new Set(kn.map(h=>h.g))].map(g=>{const K=kn.filter(h=>h.g===g);return{D:K.map(h=>h.v),N:K.slice(1).map((h,i)=>(heelN.find(q=>kn[q.f]===K[i]&&kn[q.g]===h)||{n:[h.v[0],h.v[1]]}).n),op:K.reduce((o,h)=>o+op(h.v),0),z:(K.find(h=>h.z)||{z:0}).z}});
   if(!FRUIT[b.k].bal&&(groep.length<2||groep.some(g=>g.op<35)))continue;uit.push({b,groep,S,P:S[0],ux,uy})}
  return uit}
 snij(x1,y1,x2,y2){if(this.klaar||this.zetten<1)return 0;const R=this.raak(x1,y1,x2,y2);if(!R.length)return 0;this.zetten--;this.gebruikt++;this.stil=0;let knal=0;
  for(const{b,groep,S,P,ux,uy}of R){const m=this.midden(b),F=FRUIT[b.k];
   if(F.bal){knal++;this.haal(b);this.zetten=Math.max(0,this.zetten-2);for(const o of this.fruit){const dx=o.position.x-b.position.x,dy=o.position.y-b.position.y,d=Math.hypot(dx,dy)||1;if(d<190){const k=(1-d/190)*13;Body.setVelocity(o,{x:o.velocity.x+dx/d*k,y:o.velocity.y+dy/d*k-2})}}this.meld('knal',b.position);continue}
   if(b.hp>1){b.hp--;b.barst=[P,m];const c=Math.cos(-m.a),s=Math.sin(-m.a);b.barst=P.map(([x,y])=>[(x-m.x)*c-(y-m.y)*s,(x-m.x)*s+(y-m.y)*c]);this.meld('barst',{P,k:b.k});continue}
   this.haal(b);for(const{D,N,z}of groep){const s=this.stuk(D,N,b.k,m.x,m.y,m.a,false);s.vers=this.t;Body.setVelocity(s,{x:b.velocity.x+uy*z*.9,y:b.velocity.y-ux*z*.9})}
   for(const P of S)this.meld('snee',{P,k:b.k})}
  return R.length}
 haal(b){Composite.remove(this.e.world,b);this.fruit.splice(this.fruit.indexOf(b),1)}
 schud(){if(this.klaar||this.schuds<1)return false;this.schuds--;this.stil=0;for(const b of this.fruit){Body.setVelocity(b,{x:(Math.random()-.5)*9,y:-3-Math.random()*5});Body.setAngularVelocity(b,(Math.random()-.5)*.25)}return true}
 get deel(){return this.weg/this.totaal}
 stap(){this.t++;const t=this.t;
  for(const b of this.beweeg){if(b.soort==='molen')Body.setAngle(b,b.angle+b.v,true);else Body.setPosition(b,{x:b.x0+Math.sin(t*.014)*Math.min(46,76-this.lv.gat/2),y:b.position.y},true)}
  /* de machine trilt, zodat niets eeuwig blijft klemmen */
  if(t%18===0)for(const b of this.fruit)if(b.position.y>380&&b.speed<.6){Body.setVelocity(b,{x:b.velocity.x+(Math.random()-.5)*1.5,y:b.velocity.y-Math.random()*1.1});Body.setAngularVelocity(b,b.angularVelocity+(Math.random()-.5)*.07)}
  Engine.update(this.e,1000/120);Engine.update(this.e,1000/120);this.stil++;
  for(const b of[...this.fruit]){if(b.bounds.max.y>MES_Y&&b.position.y>584||b.position.y>640){this.haal(b);this.stil=0;if(!FRUIT[b.k].bal)this.weg+=b.area;this.meld('hap',b)}
   else if(b.position.x<-20||b.position.x>420){this.haal(b);this.weg+=b.area}}
  if(!this.klaar){const over=this.fruit.some(b=>!FRUIT[b.k].bal);if(!over)this.einde(true);else if(this.zetten<1&&this.stil>(this.schuds?420:270))this.einde(false)}}
 einde(alles){this.klaar=1;const d=this.deel;this.sterren=alles?(this.gebruikt<=this.lv.par?3:2):d>=DOEL?1:0;this.meld('einde',{sterren:this.sterren,alles})}
}
return{Spel,FRUIT,maakLevel,AANTAL,DOEL,MOND,MES_Y,B,rng}});
