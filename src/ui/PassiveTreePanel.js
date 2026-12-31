import { PASSIVE_TREE as treeData } from '../config/passiveTreeData.js';
import { getPassivePoints } from '../config/experience.js';

const ATTR_COLORS = { for: 0xff1433, des: 0x1fff3c, int: 0x1466ff };
const ATTR_NAMES = { for: 'FOR', des: 'DES', int: 'INT' };
const NEUTRAL = 0x8e9ac8;
const CENTER = treeData.lado / 2;
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const colorInt = (r,g,b) => (Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(b);
function mixColors(colors) {
  if (!colors.length) return NEUTRAL;
  const a=colors.map(rgb);
  return colorInt(...[0,1,2].map(k=>a.reduce((s,c)=>s+c[k],0)/a.length));
}
function blend(a,b,t) {
  const x=rgb(a),y=rgb(b);
  return colorInt(x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t);
}

export class PassiveTreePanel {
  constructor(scene,onClose,player) {
    this.scene=scene; this.onClose=onClose; this.player=player; this.visible=false;
    this.selected=new Map([['centro',-1]]);
    this.nodes=new Map(treeData.nos.map(n=>[n.id,n]));
    this.neighbors=new Map(treeData.nos.map(n=>[n.id,[]]));
    for(const [a,b] of treeData.ligacoes){this.neighbors.get(a)?.push(b);this.neighbors.get(b)?.push(a);}
    this.root=scene.add.container(0,0).setScrollFactor(0).setDepth(240);
    this.zoom=1; this.drag=null; this.pan={x:0,y:0}; this.elapsed=0; this.resetConfirmUntil=0;
    this.layout=()=>this.render(true); scene.scale.on('resize',this.layout);
    scene.events.once('shutdown',()=>scene.scale.off('resize',this.layout));
    this.render(true); this.root.setVisible(false);
  }
  // O nó central não custa ponto
  usedPoints(){return this.selected.size-1;}
  freePoints(){return getPassivePoints(this.player.stats.level)-this.usedPoints();}
  add(o){this.root.add(o.setScrollFactor?.(0)??o);return o;}
  text(x,y,value,style={}) {
    return this.add(this.scene.add.text(x,y,value,{
      fontFamily:'system-ui, sans-serif',fontSize:'12px',color:'#e8ecff',
      stroke:'#070818',strokeThickness:3,align:'center',...style
    }).setOrigin(0.5));
  }
  attrs(n) {
    const choice=this.selected.get(n.id);
    return n.escolha?(choice>=0?n.escolha[choice]:null):n.atributos;
  }
  colors(n){const a=this.attrs(n);return a?Object.keys(a).filter(k=>a[k]>0).map(k=>ATTR_COLORS[k]):[];}
  color(n,t=this.elapsed) {
    if(n.tipo==='centro')return 0x21e6ff;
    if(n.tipo==='pequena')return 0xff3fd0;
    if(n.tipo==='maior')return 0xffd23f;
    const c=this.colors(n); if(!c.length)return NEUTRAL;if(c.length===1)return c[0];
    const p=(t*.7+n.x*.003)%1,i=Math.floor(p*c.length);
    return blend(c[i],c[(i+1)%c.length],(p*c.length)%1);
  }
  render(reset=false) {
    this.root.removeAll(true); this.info=null; this.headerStats=null;
    const w=this.scene.scale.width,h=this.scene.scale.height,compact=w<560||h<430;
    const bg=this.add(this.scene.add.rectangle(0,0,w,h,0x070818,.99).setOrigin(0).setInteractive());
    bg.on('pointerdown',p=>{this.drag={x:p.x,y:p.y,sx:p.x,sy:p.y,moved:false};});
    const top=compact?94:102,bottom=h-72,viewH=Math.max(120,bottom-top);
    const base=Math.min((w-24)/treeData.lado,viewH/treeData.lado);
    if(reset||!this.pan.initialized){
      this.zoom=Math.min(1,Math.max(.45,base));
      this.pan={x:w/2-CENTER*this.zoom,y:(top+bottom)/2-CENTER*this.zoom,initialized:true};
    }
    this.treeLayer=this.scene.add.container(this.pan.x,this.pan.y).setScale(this.zoom);
    this.root.add(this.treeLayer);
    this.edgeGraphics=this.scene.add.graphics(); this.nodeGraphics=this.scene.add.graphics();
    this.treeLayer.add([this.edgeGraphics,this.nodeGraphics]);
    const regionLabels=['INT','DES + INT','DES','FOR + DES','FOR','FOR + INT'];
    const regionColors=['#1466ff','#28b6a0','#1fff3c','#b4a52b','#ff1433','#9a3f99'];
    regionLabels.forEach((label,i)=>{
      const angle=(-90+60*i)*Math.PI/180, distance=CENTER-48;
      const x=CENTER+distance*Math.cos(angle), y=CENTER+distance*Math.sin(angle);
      const tag=this.scene.add.text(x,y,label,{
        fontFamily:'system-ui, sans-serif',fontSize:'54px',fontStyle:'bold',
        color:regionColors[i],stroke:'#070818',strokeThickness:5
      }).setOrigin(.5).setAlpha(.9);
      this.treeLayer.add(tag);
    });
    this.add(this.scene.add.rectangle(0,0,w,compact?88:96,0x0b0f26,.97).setOrigin(0).setStrokeStyle(1,0x21e6ff,.4));
    this.add(this.scene.add.rectangle(0,h-57,w,57,0x0b0f26,.95).setOrigin(0).setStrokeStyle(1,0xff3fd0,.55));
    this.text(w/2,compact?12:14,'ÁRVORE DE PASSIVAS',{fontSize:compact?'12px':'15px',fontStyle:'bold',color:'#f1f4ff'});
    this.statBadges=[];
    const badgeWidth=Math.min(compact?112:170,w*(compact?.29:.28));
    const badgeY=compact?43:47;
    [['strength','FORÇA',ATTR_COLORS.for],['dexterity','DES',ATTR_COLORS.des],['intelligence','INT',ATTR_COLORS.int]].forEach(([key,label,color],i)=>{
      const x=w/2+(i-1)*(badgeWidth+8);
      this.add(this.scene.add.rectangle(x,badgeY,badgeWidth,compact?25:29,0x151b39,.98).setStrokeStyle(1.4,color,.95));
      const tx=this.text(x,badgeY,label+' 0',{fontSize:compact?'10px':'13px',fontStyle:'bold',color:'#'+color.toString(16).padStart(6,'0')});
      this.statBadges.push({key,label,color,text:tx});
    });
    this.headerCounts=this.text(w/2,compact?72:81,'',{fontSize:compact?'11px':'12px',fontStyle:'bold',color:'#ffffff'});
    this.refreshStats();
    const close=this.add(this.scene.add.text(w-24,15,'✕',{fontSize:'21px',color:'#fff',backgroundColor:'#342039',padding:{x:7,y:3}}).setOrigin(.5).setInteractive());
    close.on('pointerdown',()=>this.hide());
    const y=h-29,btn=(x,label,fn,bw=58)=>{
      const r=this.add(this.scene.add.rectangle(x,y,bw,39,0x121638,1).setStrokeStyle(1.3,0x21e6ff,.9).setInteractive());
      this.text(x,y,label,{fontSize:'11px',fontStyle:'bold'});r.on('pointerdown',fn);
    };
    btn(w-216,'+',()=>this.setZoom(this.zoom*1.4),38);
    btn(w-171,'−',()=>this.setZoom(this.zoom/1.4),38);
    btn(w-108,'VER TUDO',()=>this.fitTree(),70);
    btn(w-39,'ZERAR',()=>this.resetTree(),68);
    this.info=this.text(w/2,h-68,'Toque em um nó ligado para ativar. Arraste para explorar.',{fontSize:compact?'9px':'10px'});
    this.drawTree();
  }
  refreshStats() {
    if(!this.statBadges?.length)return;
    const v=this.player?.stats?.values||{};
    for(const badge of this.statBadges){
      const value=badge.key==='strength'?(v.strength??0):badge.key==='dexterity'?(v.dexterity??0):(v.intelligence??0);
      badge.text.setText(`${badge.label}  ${value}`);
    }
    let small=0,medium=0;
    for(const id of this.selected.keys()){const t=this.nodes.get(id)?.tipo;if(t==='pequena')small++;if(t==='maior')medium++;}
    this.headerCounts?.setText(`PONTOS LIVRES ${this.freePoints()}   •   USADOS ${this.usedPoints()}   •   PEQUENAS ${small}   •   MÉDIAS ${medium}`);
  }
  polygon(g,n,r,sides) {
    g.beginPath();
    for(let i=0;i<sides;i++){const a=Math.PI/6+i*Math.PI*2/sides,x=n.x+Math.cos(a)*r,y=n.y+Math.sin(a)*r;if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}
    g.closePath();
  }
  drawTree() {
    if(!this.edgeGraphics||!this.nodeGraphics)return;
    const e=this.edgeGraphics,g=this.nodeGraphics,t=this.elapsed,canSpend=this.freePoints()>0;e.clear();g.clear();
    for(const [ai,bi] of treeData.ligacoes){
      const a=this.nodes.get(ai),b=this.nodes.get(bi);if(!a||!b)continue;
      const on=this.selected.has(ai)&&this.selected.has(bi);
      const special=a.tipo==='pequena'||a.tipo==='maior'?a:(b.tipo==='pequena'||b.tipo==='maior'?b:null);
      const base=special?this.color(special,t):NEUTRAL;
      if(!on){e.lineStyle(3,base,.34);e.lineBetween(a.x,a.y,b.x,b.y);continue;}
      const glow=this.color(a,t);
      e.lineStyle(15,glow,.16);e.lineBetween(a.x,a.y,b.x,b.y);
      e.lineStyle(6,glow,.95);e.lineBetween(a.x,a.y,b.x,b.y);
      e.lineStyle(2,0xffffff,.9);
      const len=Math.hypot(b.x-a.x,b.y-a.y),dx=(b.x-a.x)/len,dy=(b.y-a.y)/len,step=43,offset=(t*42)%step;
      for(let p=-offset;p<len;p+=step){const s=Math.max(0,p),q=Math.min(len,p+15);if(q>s)e.lineBetween(a.x+dx*s,a.y+dy*s,a.x+dx*q,a.y+dy*q);}
    }
    for(const n of treeData.nos){
      const on=this.selected.has(n.id),available=!on&&canSpend&&this.neighbors.get(n.id)?.some(id=>this.selected.has(id));
      const c=this.color(n,t),r=n.tipo==='centro'?60:n.tipo==='maior'?24:n.tipo==='pequena'?13:15;
      const sides=n.tipo==='centro'?0:n.tipo==='pequena'?16:n.tipo==='maior'?8:6;
      if(on||available){
        if(sides)this.polygon(g,n,r+(on?9:5+3*Math.sin(t*4)),sides);
        else {g.fillStyle(c,.2);g.fillCircle(n.x,n.y,r+9);}
        if(sides){g.fillStyle(c,on?.28:.16);g.fillPath();}
      }
      if(sides)this.polygon(g,n,r,sides);else{g.beginPath();g.arc(n.x,n.y,r,0,Math.PI*2);g.closePath();}
      g.fillStyle(on?c:0x0b0f26,1);g.fillPath();
      g.lineStyle(3.5,c,on||available?1:.65);g.strokePath();
      if(sides)this.polygon(g,n,r*.34,sides);else{g.beginPath();g.arc(n.x,n.y,r*.34,0,Math.PI*2);g.closePath();}
      g.fillStyle(on?0xffffff:c,1);g.fillPath();
      if(n.tipo==='centro'){
        g.fillStyle(0x0b0f26,1);g.fillCircle(n.x,n.y-14,14);g.fillRect(n.x-28,n.y+2,56,26);
        g.fillStyle(0x21e6ff,1);g.fillCircle(n.x,n.y-14,9);g.fillRoundedRect(n.x-19,n.y+9,38,21,9);
      }
    }
  }
  setZoom(next) {
    const w=this.scene.scale.width,h=this.scene.scale.height,old=this.zoom;
    this.zoom=Phaser.Math.Clamp(next,.08,3);
    this.pan.x=w/2-(w/2-this.pan.x)*this.zoom/old;
    this.pan.y=h/2-(h/2-this.pan.y)*this.zoom/old;this.render(false);
  }
  fitTree(){this.render(true);}
  resetTree(){
    if(Date.now()>this.resetConfirmUntil){this.resetConfirmUntil=Date.now()+2500;this.showInfo('Toque em ZERAR novamente para confirmar.');return;}
    this.resetConfirmUntil=0;this.selected=new Map([['centro',-1]]);this.applyAttributes();this.render(false);
  }
  activateNode(n) {
    if(!n||n.id==='centro')return;
    if(this.selected.has(n.id)){
      if(!this.canRemove(n.id)){this.showInfo('Remova primeiro os nós seguintes deste caminho.');return;}
      this.selected.delete(n.id);this.applyAttributes();this.render(false);return;
    }
    if(!this.neighbors.get(n.id).some(id=>this.selected.has(id))){this.showInfo('Ative primeiro um nó vizinho ligado.');return;}
    if(this.freePoints()<=0){this.showInfo('Sem pontos livres. Suba de nível para ganhar mais.');return;}
    if(n.escolha?.length){this.openAttributeChoices(n);return;}
    this.selected.set(n.id,-1);this.applyAttributes();this.render(false);
  }
  openAttributeChoices(n) {
    const w=this.scene.scale.width,h=this.scene.scale.height,compact=w<560;
    const panel=this.add(this.scene.add.container(0,0).setDepth(30));
    panel.add(this.scene.add.rectangle(0,0,w,h,0x02040d,.72).setOrigin(0).setInteractive());
    const ph=Math.min(300,compact?260:290),y=h-ph;
    panel.add(this.scene.add.rectangle(0,y,w,ph,0x0b0f26,1).setOrigin(0).setStrokeStyle(2,0xff3fd0,.95));
    panel.add(this.scene.add.text(w/2,y+24,'ESCOLHA O ATRIBUTO',{fontSize:'15px',fontStyle:'bold',color:'#e8ecff'}).setOrigin(.5));
    n.escolha.forEach((a,i)=>{
      const label=Object.entries(a).map(([k,v])=>`+${v} ${ATTR_NAMES[k]}`).join('  ');
      const x=w*(i%2?.75:.25),by=y+66+Math.floor(i/2)*48,c=mixColors(Object.keys(a).map(k=>ATTR_COLORS[k]));
      const b=this.scene.add.rectangle(x,by,w*.44,39,0x121638,1).setStrokeStyle(2,c,1).setInteractive();
      const tx=this.scene.add.text(x,by,label,{fontSize:compact?'11px':'13px',fontStyle:'bold',color:'#fff'}).setOrigin(.5);
      b.on('pointerdown',()=>{panel.destroy();this.selected.set(n.id,i);this.applyAttributes();this.render(false);});
      panel.add([b,tx]);
    });
    const close=this.scene.add.text(w/2,h-18,'FECHAR',{fontSize:'11px',color:'#21e6ff',fontStyle:'bold'}).setOrigin(.5).setInteractive();
    close.on('pointerdown',()=>panel.destroy());panel.add(close);this.choicePanel=panel;
  }
  showInfo(message){if(this.info?.active)this.info.setText(message);}
  canRemove(id) {
    const remaining=new Set(this.selected.keys());remaining.delete(id);
    const visited=new Set(['centro']),queue=['centro'];
    while(queue.length){const current=queue.shift();for(const next of this.neighbors.get(current)||[])if(remaining.has(next)&&!visited.has(next)){visited.add(next);queue.push(next);}}
    return visited.size===remaining.size;
  }
  applyAttributes() {
    const totals={for:0,des:0,int:0};
    for(const [id,choice] of this.selected){const n=this.nodes.get(id),a=n?.escolha?n.escolha[choice]:n?.atributos;if(a)for(const k of Object.keys(totals))totals[k]+=a[k]||0;}
    this.player?.stats?.setModifiers?.('passive-tree',[
      {stat:'strength',kind:'flat',value:totals.for},
      {stat:'dexterity',kind:'flat',value:totals.des},
      {stat:'intelligence',kind:'flat',value:totals.int}
    ]);
  }
  show() {
    this.visible=true;this.root.setVisible(true);this.render(true);
    this.scene.input.on('pointermove',this.handleDragMove,this);
    this.scene.input.on('pointerup',this.handleDragEnd,this);
    this.scene.input.on('pointerupoutside',this.handleDragEnd,this);
  }
  handleDragMove(p) {
    if(!this.visible||!this.drag||!p.isDown)return;
    const dx=p.x-this.drag.x,dy=p.y-this.drag.y;this.drag.x=p.x;this.drag.y=p.y;
    if(Math.hypot(p.x-this.drag.sx,p.y-this.drag.sy)>9)this.drag.moved=true;
    this.pan.x+=dx;this.pan.y+=dy;this.treeLayer?.setPosition(this.pan.x,this.pan.y);
  }
  handleDragEnd(p) {
    if(!this.visible||!this.drag)return;const tap=!this.drag.moved;this.drag=null;if(!tap||!p)return;
    const wx=(p.x-this.pan.x)/this.zoom,wy=(p.y-this.pan.y)/this.zoom;
    let nearest=null,distance=Infinity;
    for(const n of treeData.nos){const d=Math.hypot(n.x-wx,n.y-wy);if(d<distance){distance=d;nearest=n;}}
    if(nearest&&distance<=Math.max(26,26/this.zoom))this.activateNode(nearest);
  }
  hide() {
    if(!this.visible)return;this.visible=false;this.drag=null;
    this.scene.input.off('pointermove',this.handleDragMove,this);
    this.scene.input.off('pointerup',this.handleDragEnd,this);
    this.scene.input.off('pointerupoutside',this.handleDragEnd,this);
    this.root.setVisible(false);this.onClose?.();
  }
  update(time,delta=16) {
    if(!this.visible)return;this.elapsed+=Math.min(delta,50)/1000;this.drawTree();
  }
}
