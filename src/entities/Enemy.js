const BAR = { width: 42, height: 5 };
export class Enemy extends Phaser.GameObjects.Container {
  constructor(scene,x,y,type){
    super(scene,x,y);this.type=type;this.hp=type.hp;this.state='chase';this.stateTimer=0;
    this.attackImpact=false;this.walkClock=Math.random()*Math.PI*2;this.baseSpriteY=16;
    if(scene.textures.exists('ashen-brute')){
      this.sprite=scene.add.image(0,this.baseSpriteY,'ashen-brute').setOrigin(0.5,1).setDisplaySize(78,104);this.add(this.sprite);
    }else{this.shape=scene.add.circle(0,0,type.radius,type.color);this.add(this.shape);}
    const barY=-91,back=scene.add.rectangle(0,barY,BAR.width,BAR.height,0x080b10,0.85);
    this.barFill=scene.add.rectangle(-BAR.width/2,barY,BAR.width,BAR.height,0x8bcf62).setOrigin(0,0.5);
    this.add([back,this.barFill]);scene.add.existing(this);this.setSize(type.radius*2,type.radius*2);this.setDepth(9);
  }
  setupBody(){this.body.setCircle(this.type.radius);this.body.setCollideWorldBounds(true);}
  updateAI(target,delta,targetRadius){
    const dx=target.x-this.x,dy=target.y-this.y,distance=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
    if(this.sprite)this.sprite.setFlipX(dx<0);
    if(this.state==='chase'){
      if(distance<=this.type.attackRange+targetRadius){this.state='windup';this.stateTimer=this.type.windup;this.attackImpact=false;this.body.setVelocity(0,0);}
      else{this.body.setVelocity(dx/distance*this.type.speed,dy/distance*this.type.speed);this.animateWalk(delta);}return;
    }
    this.stateTimer-=delta;
    if(this.state==='windup'){
      this.body.setVelocity(0,0);
      if(this.sprite){const p=1-Math.max(this.stateTimer,0)/this.type.windup;this.sprite.setRotation(-Math.sin(p*Math.PI)*0.20);}
      if(this.stateTimer<=0){this.state='strike';this.stateTimer=this.type.strikeDuration;this.attackImpact=true;
        this.body.setVelocity(Math.cos(angle)*this.type.speed*1.9,Math.sin(angle)*this.type.speed*1.9);if(this.sprite)this.sprite.setRotation(0.30);}return;
    }
    if(this.state==='strike'&&this.stateTimer<=0){this.state='recover';this.stateTimer=this.type.recovery;this.attackImpact=false;this.body.setVelocity(0,0);if(this.sprite)this.sprite.setRotation(-0.12);return;}
    if(this.state==='recover'&&this.stateTimer<=0){this.state='chase';this.attackImpact=false;if(this.sprite){this.sprite.setRotation(0);}}
  }
  animateWalk(delta){if(!this.sprite)return;this.walkClock+=delta*0.012;this.sprite.y=this.baseSpriteY-Math.abs(Math.sin(this.walkClock))*3;this.sprite.setRotation(Math.sin(this.walkClock)*0.035);}
  takeDamage(amount){
    this.hp=Math.max(this.hp-amount,0);this.barFill.scaleX=this.hp/this.type.hp;
    if(this.sprite){
      const target=this.sprite;target.setTint(0xffffff);
      this.scene.time.delayedCall(90,()=>{if(target.active)target.clearTint();});
    }else if(this.shape){
      const target=this.shape;target.setFillStyle(0xffffff);
      this.scene.time.delayedCall(90,()=>{if(target.active)target.setFillStyle(this.type.color);});
    }
    return this.hp===0;
  }
}