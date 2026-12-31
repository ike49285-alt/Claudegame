const reset=(o={})=>{State.variables={};PASSAGES.StoryInit();Object.assign(State.variables,{energy:80,hunger:70,thirst:70},o)};
const smart=f=>{ if(!f.round) return 'start'; if(f.pos==='down') return 'up'; if(f.pos==='over') return 'punch'; if(f.pos==='close'&&!f.held) return 'throw'; if(f.held) return f.intent==='heavy'?'dodge':'swing'; if(!f.read) return Math.random()<.5?'punch':'block'; return {jab:Math.random()<.5?'block':'punch',heavy:'dodge',guard:'swing',grab:'dodge',wait:'swing'}[f.intent]; };
const dumb=f=>f.round?['punch','swing','block','dodge'][random(0,3)]:'start', mash=f=>f.round?'punch':'start';
const run=f=>'run', talk=f=>f.talks<7?'talk':'run';
const N=3000;
for(const [who,o] of [['new',{}],['weak & hungry',{phys:12,hunger:15,energy:35}],['fit',{phys:60}],['veteran',{phys:60,skills:{brawl:60}}]]) for(const id of ['mugger1','drunk1','dock1','spar1','yard1']){
  const out=[];
  for(const [pn,p] of Object.entries({smart,mash,dumb,run,talk})){ let win=0,lose=0,r=0,h=0;
    for(let i=0;i<N;i++){reset({...o});startFight(all.foes[id],'Street');place='Fight';let k=0,hp;while(State.variables.fight&&k++<80){const f=State.variables.fight;fightMove(p(f));hp=f.hp;if(!State.variables.fight){r+=f.round;if(f.hp<=0)lose++;else if(f.foeHp<=0||(f.nerve<=0&&!f.calmed))win++;}State.variables.msg='';}h+=hurt()}
    out.push(`${pn} W${Math.round(win/N*100)} L${Math.round(lose/N*100)} r${(r/N).toFixed(1)} hurt${Math.round(h/N)}`);}
  console.log(who.padEnd(14),id.padEnd(8),out.join(' | '));
}
// ambush odds per arrival
for(const [t,m] of [['noon',720],['8pm',1200],['midnight',1500]]) for(const a of ['home','lantern1','hill1']) { const row=[]; for(const w of [START_WEAR,{outer:'hood1',upper:'tee1',lower:'cargo1',shoes:'shoes1'},{outer:'leath1',upper:'black1',lower:'tight1',shoes:'shine1'}]){ reset({minutes:m,area:a,wear:w,hygiene:80}); let n=0; for(let i=0;i<20000;i++) if(ambush('Street')) n++; row.push(`looks ${looks()} allure ${allure()} -> ${(n/200).toFixed(1)}%`);} console.log(t,a,row.join('  |  ')); }
// physique over 20 days
for(const [n,f] of Object.entries({'cans + greasy meals':d=>{for(let i=0;i<4;i++)setup.collectCans();setup.buyMeal();setup.buyMeal();}, 'labor + proper meals':d=>{setup.pickChance=()=>100;setup.dayLabor();setup.buyGoodMeal();setup.buyGoodMeal()}, 'starving, idle':d=>{State.variables.hunger=10;setup.pass(8)}, 'fed, idle':d=>{setup.pass(8)} })) { reset(); const v=State.variables; for(let d=0;d<20;d++){v.energy=95;v.hunger=60;v.thirst=95;v.collapsed='';f(d);v.collapsed='';if(!/starv/.test(n))v.hunger=60;v.thirst=95;setup.pass(8,true);} console.log(n,'physique 30 ->',Math.round(phys()),'brawl',skill('brawl'),'smarts',Math.round(skill('smarts'))); }
