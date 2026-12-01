const fs=require('fs');
const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const core=h.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const X=new Function(core+";return {ELEMENTS,UPGRADES,fresh,mps,perSec,clickGain,unitCost,advance};")();
const {ELEMENTS,UPGRADES,fresh,mps,perSec,clickGain,unitCost,advance}=X;
function run(dust){
  const S=fresh(); S.dust=dust; if(globalThis.HOLES) S.holes=HOLES; let t=0; const marks={};
  const goals=[0.08,1,10,100,1000,3000,10000,20000];
  while(t<12*3600 && S.size<20000){
    advance(S,1); t++;
    const c=clickGain(S); S.mass+=c; S.size+=c; // 1 click/sec
    for(let guard=0;guard<200;guard++){
      let best=null,bs=0;
      const base=mps(S);
      for(const e of ELEMENTS){ if(S.size<e.unlock) continue; const n=S.owned[e.id]||0; const cost=unitCost(e,n); if(cost>S.mass) continue;
        S.owned[e.id]=n+1; const d=mps(S)-base; S.owned[e.id]=n; const sc=d/cost; if(sc>bs){bs=sc;best={k:'e',e,cost};} }
      for(const u of UPGRADES){ if(S.upg[u.id]||S.size<u.req||u.cost>S.mass) continue; S.upg[u.id]=1; const d=mps(S)-base; delete S.upg[u.id]; const sc=(d/u.cost)||(u.type==='click'?1e-9:0); if(sc>bs){bs=sc;best={k:'u',u,cost:u.cost};} }
      if(!best) break;
      S.mass-=best.cost; if(best.k==='e') S.owned[best.e.id]=(S.owned[best.e.id]||0)+1; else S.upg[best.u.id]=1;
    }
    if(t%600===0&&dust===0) console.log(t,S.size.toFixed(2),S.mass.toFixed(2),mps(S).toFixed(3),JSON.stringify(S.owned),Object.keys(S.upg).join());
    for(const g of goals) if(S.size>=g&&!marks[g]) marks[g]=t;
  }
  console.log('dust',dust,Object.entries(marks).map(([k,v])=>k+':'+(v/60).toFixed(1)+'m').join(' '), 'owned',JSON.stringify(S.owned));
}
run(0);
