// Tema do título: orquestra + rave. Tudo sintetizado.
window.render=async(solo)=>{
const BPM=172,q=60/BPM/4,BAR=q*16,SEC={A:8,B:8,C:16,D:4},bars=36,sr=44100;
const ac=new OfflineAudioContext(2,Math.ceil(sr*(bars*BAR+3)),sr);
const N={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
const midi=n=>{const m=/^([A-G]#?)(\d)$/.exec(n);return N[m[1]]+m[2]*12+12};const f=m=>440*2**((m-69)/12);
const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
const clip=ac.createWaveShaper();clip.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*1.5)/Math.tanh(1.5));
const comp=ac.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.16;
const master=G(.7,comp);{const at=(b,v,l=.02)=>{const t=b*BAR+.05;master.gain.setTargetAtTime(v,t,l)};at(0,.72);at(8,.62);at(15.76,.0,.006);at(16,1,.002);at(32,.95)}const hs=ac.createBiquadFilter(),ls=ac.createBiquadFilter(),md=ac.createBiquadFilter();hs.type='highshelf';hs.frequency.value=2200;hs.gain.value=9;ls.type='lowshelf';ls.frequency.value=130;ls.gain.value=-5;md.type='peaking';md.frequency.value=900;md.Q.value=.7;md.gain.value=3;comp.connect(ls).connect(md).connect(hs).connect(clip).connect(ac.destination);
const imp=ac.createBuffer(2,sr*2.6,sr);for(let c=0;c<2;c++){const d=imp.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2.8}
const rev=ac.createConvolver();rev.buffer=imp;const revLow=ac.createBiquadFilter();revLow.type='highpass';revLow.frequency.value=220;const wet=G(.32,master);rev.connect(revLow).connect(wet);
const duck=G(1,master),orch=G(.9,duck);orch.connect(rev);const dry=G(1,master);
const nb=ac.createBuffer(1,sr*2,sr);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const pan=(p,to)=>{const n=ac.createStereoPanner();n.pan.value=p;n.connect(to);return n};
function voice(type,fr,t,l,det,to){const o=ac.createOscillator();o.type=type;o.frequency.value=fr;o.detune.value=det;o.connect(to);o.start(t);o.stop(t+l);return o}
function env(g,t,l,v,a,r){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,l-r));g.gain.linearRampToValueAtTime(0,t+l)}
function brass(m,t,l,v,p=0){if(solo&&solo!=="brass")return;v*=1.95;const flt=ac.createBiquadFilter(),g=ac.createGain();flt.type='lowpass';flt.Q.value=1.2;const k=f(m);flt.frequency.setValueAtTime(k*1.2,t);flt.frequency.linearRampToValueAtTime(Math.min(7000,k*7),t+.07);flt.frequency.linearRampToValueAtTime(k*3.6,t+l);env(g,t,l,v,.028,.07);flt.connect(g).connect(pan(p,orch));for(const d of[-9,0,8]){const o=voice('sawtooth',k,t,l,d,flt);if(l>.5){o.detune.setValueAtTime(d,t+.25);for(let i=0;i<l*11;i++)o.detune.linearRampToValueAtTime(d+(i%2?9:-9),t+.3+i*.09)}}}
function strings(ms,t,l,v,trem){if(solo&&solo!=="strings")return;v*=1.7;for(const[m,i]of ms.map((m,i)=>[m,i])){const flt=ac.createBiquadFilter(),g=ac.createGain();flt.type='lowpass';flt.frequency.value=2400;env(g,t,l,v,trem?.02:.18,trem?.03:.22);flt.connect(g).connect(pan((i-1)*.45,orch));for(const d of[-13,-4,6,14])voice('sawtooth',f(m),t,l,d,flt)}}
function choir(ms,t,l,v){if(solo&&solo!=="choir")return;v*=1.9;for(const m of ms){const g=ac.createGain();env(g,t,l,v,.35,.4);g.connect(orch);for(const[fr,Q,a]of[[720,6,1],[1150,8,.6],[2750,9,.22]]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=fr;b.Q.value=Q;const h=G(a,g);b.connect(h);for(const d of[-11,2,12])voice('sawtooth',f(m),t,l,d,b)}}}
function low(m,t,l,v){if(solo&&solo!=="low")return;v*=0.34;const g=ac.createGain(),b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=520;env(g,t,l,v,.012,.05);b.connect(g).connect(orch);voice('sawtooth',f(m),t,l,-6,b);voice('sawtooth',f(m),t,l,6,b);voice('sine',f(m),t,l,0,b)}
function drum(t,a,b,l,v,to=dry,d=.05){if(solo&&solo!=='drum')return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(to);o.start(t);o.stop(t+l)}
function noise(t,l,v,type,fr,to=dry,Q=.8){if(solo&&solo!=='noise')return;v*=1.6;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=type;b.frequency.value=fr;b.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(b).connect(g).connect(to);s.start(t,Math.random()*1.2);s.stop(t+l)}
const kick=(t,v=1)=>{drum(t,210,48,.26,v*.95);noise(t,.012,v*.3,'highpass',2500);duck.gain.setValueAtTime(1-.62*v,t);duck.gain.linearRampToValueAtTime(1,t+q*3.2)};
const heart=(t,v=.8)=>{drum(t,95,40,.3,v,dry,.09);drum(t+.17,78,36,.34,v*.72,dry,.1)};
const timp=(m,t,v)=>{drum(t,f(m)*1.5,f(m),.9,v,orch,.05);noise(t,.05,v*.2,'lowpass',900,orch)};
const snare=(t,v)=>{noise(t,.15,v*.5,'highpass',1300);noise(t,.09,v*.35,'bandpass',420);drum(t,260,170,.09,v*.35)};
const hat=(t,l,v)=>noise(t,l,v,'highpass',8200);const crash=(t,v=.35)=>{noise(t,2.2,v,'highpass',4200,orch);noise(t,.3,v,'bandpass',900,orch)};
// ácido
const ab=G(1,duck),dist=ac.createWaveShaper();dist.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*5)*.55);const aout=G(.34,ab);dist.connect(aout);aout.connect(G(.25,rev));
function acid(m,t,l,cut,acc,v){if(solo&&solo!=='acid')return;v*=1.35;const b=ac.createBiquadFilter(),g=ac.createGain();b.type='lowpass';b.Q.value=acc?17:12;const top=Math.min(9000,cut*(acc?5.5:3));b.frequency.setValueAtTime(top,t);b.frequency.exponentialRampToValueAtTime(cut,t+l*.9);g.gain.setValueAtTime(.55,t);g.gain.setValueAtTime(.55,t+l*.7);g.gain.linearRampToValueAtTime(0,t+l);aout.gain.setValueAtTime(v*.5,t);b.connect(g).connect(dist);voice('sawtooth',f(m),t,l,0,b)}
const pw=duty=>{const r=new Float32Array(32),i=new Float32Array(32);for(let n=1;n<32;n++)i[n]=2/(n*Math.PI)*Math.sin(n*Math.PI*duty);return ac.createPeriodicWave(r,i)};const P25=pw(.25),P12=pw(.125);
function chip(m,t,l,v,w,p,to=duck){if(solo&&solo!=="chip")return;v*=2.9;const o=ac.createOscillator(),g=ac.createGain();o.setPeriodicWave(w);o.frequency.value=f(m);env(g,t,l,v,.003,l*.4);const pn=pan(p,to);o.connect(g).connect(pn);g.connect(G(.18,rev));o.start(t);o.stop(t+l)}
function bell(m,t,v){if(solo&&solo!=="bell")return;v*=1.6;for(const[r,a,l]of[[1,1,1.6],[3.01,.35,.7],[5.4,.16,.35]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f(m)*r;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0006,t+l);o.connect(g).connect(orch);o.start(t);o.stop(t+l)}}
const TH=`D4 - - A4 - - G4 A4|F4 - - - - - D4 F4|C5 - - A4 - - F4 A4|G4 - - - - E4 F4 G4|A#4 - - D5 - - C5 A#4|A4 - - - F4 - D4 -|D5 - - C5 A#4 - A4 G4|A4 - - - C#5 - E5 -`.split('|').map(x=>x.split(' '));
const CH=['D3 F3 A3','A#2 D3 F3','F3 A3 C4','C3 E3 G3','G2 A#2 D3','D3 F3 A3','A#2 D3 F3','A2 C#3 E3'].map(x=>x.split(' ').map(midi));
const theme=(b,t,fn)=>TH[b].forEach((n,i)=>{if(n==='-')return;let e=1;while(TH[b][i+e]==='-')e++;fn(midi(n),t+i*q*2,e*q*2)});
const root=b=>{let r=CH[b][0];while(r>40)r-=12;return r};const PAT=[0,0,12,0,3,0,12,10,0,0,15,12,0,7,10,12];
for(let bar=0;bar<bars;bar++){const t=bar*BAR+.05,s=bar<8?'A':bar<16?'B':bar<32?'C':'D',k=s==='A'?bar:s==='B'?bar-8:s==='C'?bar-16:bar-32,c=CH[k%8],r=root(k%8),last=(k%8)===7;
if(s==='A'){heart(t,.85);if(k>3)heart(t+BAR/2,.7);choir(c.map(m=>m+12),t,BAR*1.12,.05+.008*k);strings([r+12,...c],t,BAR*1.05,.016+.003*k);low(r,t,BAR,.2);
 if(k<4)for(const[i,m]of[[0,81],[6,77],[10,76]])bell(m+(k%2?-2:0),t+i*q,.045);else theme(k-4,t,(m,a,l)=>brass(m,a,l*.97,.055,-.2));
 for(let i=0;i<16;i++)if(k>3)acid(r+12+PAT[i]%13,t+i*q,q*.85,110+(k-4)*45+i*2,0,.16+.03*(k-4));
 if(k===7){for(let i=0;i<16;i++)snare(t+i*q,.08+i*.028);timp(r+12,t+BAR*.75,.6);noise(t,BAR,.0011,'highpass',3000)}}
if(s==='B'){if(!k)crash(t,.4);heart(t,.8);heart(t+BAR/2,.65);timp(r+12,t,.75);timp(r+12,t+q*6,.4);timp(r+(last?14:12),t+q*8,.6);if(k%2)timp(r+19,t+q*14,.45);
 theme(k,t,(m,a,l)=>{brass(m,a,l*.97,.115,-.1);brass(m-12,a,l*.97,.075,.25);const h=c.map(x=>x+12).filter(x=>x<m).pop();if(h)brass(h,a,l*.95,.05,.5)});
 choir(c.map(m=>m+12),t,BAR*1.06,.075);for(let i=0;i<8;i++)strings([c[0]+12,c[(i%2)+1]+12],t+i*q*2,q*1.3,.032+(i%2?0:.014),1);low(r,t,BAR*.98,.24);
 for(const i of[0,3,4,6,8,11,12,14,15])snare(t+i*q,i%4?.1:.22);for(let i=0;i<16;i++)acid(r+12+PAT[i]%13,t+i*q,q*.85,260+k*55+i*4,i%4===2,.36+k*.035);
 if(last)for(let i=0;i<16;i++)snare(t+i*q,.15+i*.035)}
if(s==='C'){const hi=k>7;if(k===0||k===8)crash(t,.5);const cut=420*2**((k%8)/8*2.6)+(hi?250:0);
 const brk=k===7;for(let i=0;i<16;i++){const a=t+i*q;if(!(brk&&i>7)){if(i%4===0)kick(a);if((i===3||i===11)&&k%2)kick(a,.55);if(i%4===2)hat(a,.09,.2)}hat(a,.022,i%2?.07:.11);if(i===4||i===12)snare(a,.75);if((k%4===3)&&(i===7||i===10||i===15))snare(a,.42);if(brk&&i>7)snare(a,.3+i*.03);
  acid(r+12+PAT[(i+(k%4===3?5:0))%16],a,q*.88,cut*(1+.35*Math.sin(i*.8+k)),i%3===2,.62);
  if(i%2===1||i%4===2)drum(a,f(r+12)*1.02,f(r+12),q*1.6,.34,duck,.01);
  const ar=[0,1,2,1,2,0,1,2][i%8];chip(c[ar]+(i%16>7?36:24),a,q*.8,hi?.05:.036,P12,i%2?.55:-.55);if(hi)chip(c[(ar+1)%3]+36,a+q*.5,q*.45,.022,P12,i%2?-.7:.7)}
 theme(k%8,t,(m,a,l)=>{brass(m,a,l*.97,.1,-.1);brass(m+(hi?12:-12),a,l*.95,hi?.05:.06,.3);chip(m+12,a,l*.95,.05,P25,0);chip(m+12,a+q*3,l*.6,.018,P25,.6)});
 choir(c.map(m=>m+12),t,BAR*1.05,hi?.085:.06);if(hi)strings(c.map(m=>m+24),t,BAR*1.02,.02);low(r,t,BAR*.98,.12)}
if(s==='D'){if(!k){crash(t,.45);timp(38,t,.9)}if(k<3){heart(t,.95);heart(t+BAR/2,.8);theme(k,t,(m,a)=>bell(m+24,a,.09))}
 if(k===3){heart(t,1);for(let i=8;i<16;i++)noise(t+i*q,q*1.1,.02+(i-8)*.022,'bandpass',500+(i-8)*700,orch,1.5)}low(26,t,BAR,.12)}
}
const buf=await ac.startRendering();return buf};
