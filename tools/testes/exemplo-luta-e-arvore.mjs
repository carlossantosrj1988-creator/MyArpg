import {open} from './abrir.mjs';const {p,G,errs,shot,end}=await open({who:'piromante',level:20,phase:1});
await G(()=>{god(600);g.supports.levels={pira:5};g.supports.skill='pira';const k=g.stageMap.packs[1];g.player.body.reset(k.x-120,k.y);g.player.stats.setModifiers('t',[{stat:'additionalProjectiles',kind:'flat',value:2}])});
await p.waitForTimeout(600);await G(()=>{g.enemySystem.group.getChildren().forEach(e=>{e.type={...e.type,hp:90000};e.hp=90000});g.player.stats.addModifier({stat:'mana',kind:'flat',value:900});g.player.stats.addModifier({stat:'igniteChance',kind:'flat',value:50});g.player.stats.mana.refill();g.useSkill(0)});await p.waitForTimeout(500);
console.log('3 piras', await G(()=>[g.attacks?.current?.().projectiles,g.enemySystem.afflictions.sick.size]));
await p.waitForTimeout(900);await shot('qm_0');
await G(()=>{g.player.stats.setModifiers('t',[]);g.enemySystem.afflictions.sick.forEach(e=>{e.burns=null});window.jumps=0;const A=g.enemySystem.afflictions,o=A.onSpread;A.onSpread=(...a)=>{jumps++;o(...a)};g.supports.of('pira').splice(0,2,'wildfire',null)});
await p.waitForTimeout(3000);await shot('qm_1');
console.log('queimada',await G(()=>[g.enemySystem.afflictions.sick.size,g.enemySystem.group.getChildren().filter(e=>Math.hypot(e.x-g.player.x,e.y-g.player.y)<300).length,Math.round(jogo.loop.actualFps),jumps]));
await G(()=>{g.saveNow();g.backToCamp()});await p.waitForTimeout(2300);
await G(()=>{window.c=jogo.scene.getScene('Camp');c.tree.toggle?c.tree.toggle():c.tree.show()});await p.waitForTimeout(1500);
for(const [i,id,z] of [[2,'tocha-6',1.1],[3,'tita-fogo-6',0.9]]){await G(([id,z])=>{const n=c.tree.tree.nodes.get(id);c.tree.open(n);c.tree.centerOn(n.x+(id[1]=='o'?-60:160),n.y-30,z)},[id,z]);await p.waitForTimeout(1500);await shot('qm_'+i)}
console.log(errs.slice(0,3));await end();
