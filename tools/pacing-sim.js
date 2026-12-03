const fs=require('fs');
const h=fs.readFileSync(process.env.SIM_HTML||__dirname+'/../index.html','utf8');
const core=h.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const X=new Function(core+";return {ELEMENTS,UPGRADES,BURN,fresh,mps,perSec,unitCost,growth,advance,addMass,bodyMass,newSky,stepSky,tapSky,burnOn,burnLayer,burnDone,burnStep,burnLine,spent,stable,HYPER_AT,upCost,upOpen,IGNITE,nextComet,cometPrize,grantComet,canBuild,BH_AT};")();
const {ELEMENTS,UPGRADES,BURN,fresh,mps,perSec,unitCost,growth,advance,addMass,bodyMass,newSky,stepSky,tapSky,burnOn,burnLayer,burnDone,burnStep,burnLine,spent,stable,HYPER_AT,upCost,upOpen,IGNITE,nextComet,cometPrize,grantComet,canBuild,BH_AT}=X;
// Seeded random so runs are repeatable.
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// Value of one more reactor of element e: its rate gain times how long it is expected to keep running (capped at a 150 s horizon).
// Before the burn that is the horizon. During it, a unit of a layer that has not burnt yet is drained around the middle of that
// layer's window, and the layer burning now drains over what is left of its window.
function lifeOf(S,e){
  if(!burnOn(S)) return 150;
  const k=ELEMENTS.indexOf(e), kk=burnLayer(S);
  if(k<kk) return 0;
  const life=k>kk?(k+0.5)*BURN.step-S.burn:((k+1)*BURN.step-S.burn)/2;
  return Math.max(0,Math.min(150,life));
}
// dust: stardust owned. tps: taps per second (0 = idle). Each tap aims at the oldest drifting body, landing a random
// distance (uniform in a disc of radius err px) from its centre. err 0 is perfect aim. 14 is a plausible human.
// The run goes through the whole burn and stops when the last fuel layer is spent (or after 12 h).
// opts.noBurn: ignore the burn (the old behaviour) and stop at opts.stopSize (default 20,000 M☉), for comparison. opts.quiet: no printing.
function run(dust,tps,err=14,opts={}){
  const S=fresh(); S.dust=dust; S.novae=dust>0?Math.max(1,Math.round(dust/3)):0; /* stardust implies past supernovae (for precious asteroids) */ if(globalThis.HOLES) S.holes=HOLES; let t=0; const marks={}, ev={}, win={bh:0,hyper:0,stable:0};
  // comets use their own random stream so the sky stays identical; a tapping player catches 80%, an idle one none (opts.noComets: off)
  const crnd=rng(777+dust); let cometAt=nextComet(crnd), comets=0, planets=0;
  let ema=0; // smoothed mass per second from landed bodies, used to value the asteroid upgrades
  const sky=newSky(), rnd=rng(1234+dust), SUB=4, tapEvery=tps?Math.round(SUB/tps):0;
  const goals=[0.08,1,10,100,1000,3000,10000,20000];
  while(t<12*3600 && (opts.noBurn?S.size<(opts.stopSize||20000):!burnDone(S))){
    advance(S,1); t++; let landed=0;
    if(S.size>=IGNITE&&!opts.noComets&&t>=cometAt){ cometAt=t+nextComet(crnd); if(tps&&crnd()<.8){ const p=cometPrize(S); if(p){ grantComet(S,p); comets++; } } }
    if(sky.formed&&sky.formed.length){ planets+=sky.formed.length; sky.formed.length=0; }
    if(!opts.noBurn) burnStep(S,1);
    if(stable(S)&&S.size>(win.maxStable||0)) win.maxStable=S.size;
    if(stable(S)){ win.stable++; if(ev.stable==null) ev.stable=t; if(S.size>=BH_AT){ win.bh++; if(ev.bh==null) ev.bh=t; } if(S.size>=HYPER_AT){ win.hyper++; if(ev.hyper==null) ev.hyper=t; } }
    for(let s=0;s<SUB;s++){
      if(sky.gems) sky.gems.length=0;
      for(const b of stepSky(S,sky,1/SUB,rnd)){ const g=bodyMass(S,b); landed+=g; addMass(S,g); }
      if(tapEvery&&((t*SUB+s)%tapEvery===0)){ const b=sky.list[0]; if(b){ const ang=rnd()*6.2832, r=err*Math.sqrt(rnd()); tapSky(S,sky,Math.cos(b.a)*b.d+Math.cos(ang)*r,Math.sin(b.a)*b.d+Math.sin(ang)*r); } }
    }
    ema+=(landed-ema)/60;
    for(let guard=0;guard<200;guard++){
      let best=null,bs=0;
      const base=mps(S), g=growth(S);
      for(const e of ELEMENTS){ if(S.size<e.unlock||spent(S,e)||(!opts.noBurn&&!canBuild(S))) continue; const n=S.owned[e.id]||0; const cost=unitCost(e,n,g); if(cost>S.mass) continue;
        S.owned[e.id]=n+1; const d=mps(S)-base; S.owned[e.id]=n; const sc=d*lifeOf(S,e)/cost; if(sc>bs){bs=sc;best={k:'e',e,cost};} }
      for(const u of UPGRADES){ const uc=upCost(S,u); if(!upOpen(S,u)||S.size<u.req||uc>S.mass) continue; const had=S.upg[u.id]; S.upg[u.id]=(had||0)+1; const d=u.type==='click'?ema*(u.mult-1):mps(S)-base; if(had) S.upg[u.id]=had; else delete S.upg[u.id]; const sc=(d*150/uc)||(u.type==='click'?1e-9:0); if(sc>bs){bs=sc;best={k:'u',u,cost:uc};} }
      if(!best) break;
      S.mass-=best.cost; if(best.k==='e') S.owned[best.e.id]=(S.owned[best.e.id]||0)+1; else S.upg[best.u.id]=(S.upg[best.u.id]||0)+1;
    }
    for(const g of goals) if(S.size>=g&&!marks[g]) marks[g]=t;
    for(const m of [BH_AT,HYPER_AT]) if(S.size>=m&&!ev[m]) ev[m]=t;
  }
  const mm=v=>v==null?'never':(v/60).toFixed(1)+'m';
  const res={dust,tps,err,marks,t,size:S.size,stable:stable(S),stableAt:ev.stable,t50:ev[50000],t100:ev[100000],bhAt:ev.bh,comets,planets,hyperAt:ev.hyper,win,owned:S.owned};
  if(!opts.quiet){
    const early=Object.entries(marks).filter(([k])=>+k>=1).map(([k,v])=>k+':'+mm(v)).join(' ');
    const best=win.hyper?'hypernova':win.bh?'black hole':'supernova';
    console.log('dust',dust,'taps/s',tps,'aim',err+'px','|',early,opts.noBurn?'(no burn)':'| burn ends '+mm(t)+', size then '+S.size.toFixed(0)+', stable at end '+(stable(S)?'yes':'no')+' | best event '+best+(win.bh?' (black hole open '+win.bh+' s'+(win.hyper?', hypernova '+win.hyper+' s':'')+')':'')+', first stable '+mm(ev.stable)+', comets caught '+comets+', planets '+planets);
  }
  return res;
}
if(require.main===module){
  console.log('--- 1 tap/s, 14 px aim, by stardust ---');
  for(const d of [0,2,5,10]) run(d,1);
  console.log('--- idle (no taps) ---');
  for(const d of [0,2]) run(d,0);
  console.log('--- 2 taps/s ---');
  run(0,2);
  console.log('--- aim quality at 1 tap/s, 0 stardust ---');
  run(0,1,0); run(0,1,28);
  console.log('--- same, ignoring the burn (time to 20,000 M☉) ---');
  run(0,1,14,{noBurn:true});
}
module.exports={run,BURN};
