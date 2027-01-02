import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
// Abre o jogo no Chrome, sem tela, já dentro de uma partida. Ver LEIA.md
const R=path.resolve(import.meta.dirname,'../..'),OUT=process.env.SAIDA||'/tmp/t';
const T={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg'};
export async function open({w=800,h=360,level=50,stage=60,phase=null,seed=7,who='errante'}={}){
 const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(8124);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message+(e.stack||'').slice(0,400)));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text())&&errs.push(m.text()));
 await p.route('**/phaser.min.js',r=>r.fulfill({path:`${OUT}/node_modules/phaser/dist/phaser.min.js`,contentType:'text/javascript'}));
 const G=(f,a)=>p.evaluate(f,a);
 await p.goto('http://localhost:8124/');await p.waitForFunction(()=>window.jogo?.scene.getScene('Menu')?.title?.planes,null,{timeout:30000}).catch(e=>{console.log(errs);throw e});
 await G((who)=>{const m=jogo.scene.getScene('Menu');document.querySelectorAll('.title-screen').forEach(e=>e.remove());m.registry.get('save').create(who);m.registry.set('slot',0);},who);await G((st)=>{const m=jogo.scene.getScene('Menu');if(st)m.registry.set('stage',st);m.scene.start('Game')},phase&&{phase:1,hard:false,level:phase,seed});
 await p.waitForFunction(()=>jogo.scene.isActive('Game')&&jogo.scene.getScene('Game').loaded);
 await G(([level,stage])=>{window.g=jogo.scene.getScene('Game');for(let i=0;i<4000&&g.player.stats.level<level;i++)g.gainExperience({x:0,y:0,type:{level:60,category:'common'}});if(stage)g.enemySystem.setLevel(stage);
  window.god=(life=90000)=>{g.player.stats.setModifiers('god',[{stat:'life',kind:'flat',value:life}]);g.player.stats.life.refill()};
  window.clearAll=()=>{g.enemySystem.turn++;for(const e of [...g.enemySystem.group.getChildren()]){g.enemySystem.group.remove(e);e.destroy()}}},[level,phase?0:stage]);
 return {p,G,errs,shot:(k,clip)=>p.screenshot({path:`${OUT}/${k}.png`,clip}),end:async()=>{await b.close();s.close();process.exit(0)}};
}
