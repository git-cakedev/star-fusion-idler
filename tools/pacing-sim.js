const fs=require('fs');
const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const core=h.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const X=new Function(core+";return {ELEMENTS,UPGRADES,fresh,mps,perSec,unitCost,growth,advance,addMass,bodyMass,newSky,stepSky,tapSky};")();
const {ELEMENTS,UPGRADES,fresh,mps,perSec,unitCost,growth,advance,addMass,bodyMass,newSky,stepSky,tapSky}=X;
// Seeded random so runs are repeatable.
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// dust: stardust owned. tps: taps per second (0 = idle). Each tap aims at the oldest drifting body, landing a random
// distance (uniform in a disc of radius err px) from its centre. err 0 is perfect aim. 14 is a plausible human.
function run(dust,tps,err=14){
  const S=fresh(); S.dust=dust; if(globalThis.HOLES) S.holes=HOLES; let t=0; const marks={};
  const sky=newSky(), rnd=rng(1234+dust), SUB=4, tapEvery=tps?Math.round(SUB/tps):0;
  const goals=[0.08,1,10,100,1000,3000,10000,20000];
  while(t<12*3600 && S.size<20000){
    advance(S,1); t++;
    for(let s=0;s<SUB;s++){
      for(const b of stepSky(S,sky,1/SUB,rnd)) addMass(S,bodyMass(S,b));
      if(tapEvery&&((t*SUB+s)%tapEvery===0)){ const b=sky.list[0]; if(b){ const ang=rnd()*6.2832, r=err*Math.sqrt(rnd()); tapSky(S,sky,Math.cos(b.a)*b.d+Math.cos(ang)*r,Math.sin(b.a)*b.d+Math.sin(ang)*r); } }
    }
    for(let guard=0;guard<200;guard++){
      let best=null,bs=0;
      const base=mps(S), g=growth(S);
      for(const e of ELEMENTS){ if(S.size<e.unlock) continue; const n=S.owned[e.id]||0; const cost=unitCost(e,n,g); if(cost>S.mass) continue;
        S.owned[e.id]=n+1; const d=mps(S)-base; S.owned[e.id]=n; const sc=d/cost; if(sc>bs){bs=sc;best={k:'e',e,cost};} }
      for(const u of UPGRADES){ if(S.upg[u.id]||S.size<u.req||u.cost>S.mass) continue; S.upg[u.id]=1; const d=mps(S)-base; delete S.upg[u.id]; const sc=(d/u.cost)||(u.type==='click'?1e-9:0); if(sc>bs){bs=sc;best={k:'u',u,cost:u.cost};} }
      if(!best) break;
      S.mass-=best.cost; if(best.k==='e') S.owned[best.e.id]=(S.owned[best.e.id]||0)+1; else S.upg[best.u.id]=1;
    }
    for(const g of goals) if(S.size>=g&&!marks[g]) marks[g]=t;
  }
  const fin=S.size>=20000?'':' (not reached in 12h)';
  console.log('dust',dust,'taps/s',tps,'aim err',err+'px',Object.entries(marks).map(([k,v])=>k+':'+(v/60).toFixed(1)+'m').join(' '),'owned',JSON.stringify(S.owned)+fin);
}
for(const d of [0,2,5,10]) run(d,1);
console.log('--- idle (no taps) ---');
for(const d of [0,2]) run(d,0);
console.log('--- 2 taps/s ---');
run(0,2);
console.log('--- aim quality at 1 tap/s, 0 stardust ---');
run(0,1,0); run(0,1,28);
