// The four heroes outside the Avengers tower. Pressing one starts a short act.
// Positions use the tower's lot: x from its middle, y down from its top edge.
// `kit` holds the drawing helpers of venues.js.
const heroes=kit=>{
  const {rect,oval,light,line,person,hash,clamp,ease,ink}=kit;
  const FLOOR=163,DECK={x:89,y:-182},SKY=-660;
  const spots={cap:[-46,FLOOR],thor:[44,FLOOR],hulk:[74,FLOOR]};
  const LENGTH={cap:2.5,thor:3.6,hulk:4.6,iron:9};
  const cheers={
    hulk:['Hulk gầm vang, mặt đất nứt toác!','Hulk roars and the ground cracks!'],
    thor:['Thor giơ búa, sấm chớp kéo về!','Thor lifts the hammer and calls the lightning!'],
    cap:['Cap quăng khiên, khiên bay một vòng rồi quay lại!','Cap throws the shield and it comes right back!'],
    iron:['Iron Man vút lên trời rồi đáp xuống sân bay của tháp!','Iron Man shoots up, then lands on the tower deck!']
  };
  const acts={};
  let now=0;
  // A cold glow that fades out in its own colour, unlike the warm lamp light of the city.
  function cold(g,x,y,r,alpha){
    const shine=g.createRadialGradient(x,y,0,x,y,r);
    shine.addColorStop(0,`rgba(214,240,255,${alpha})`);shine.addColorStop(.45,`rgba(130,200,255,${alpha*.4})`);shine.addColorStop(1,'rgba(110,180,255,0)');
    g.fillStyle=shine;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  const mix=(a,b,k)=>a+(b-a)*k;
  // Seconds into an act, or -1 while the hero is at rest.
  const since=(id,t)=>{const a=acts[id];return a&&t>=a.start&&t<a.end?t-a.start:-1};

  // --- Iron Man: circles the tower until he is called ---
  const turn=.8;
  function orbit(t){
    const a=t*turn,front=Math.sin(a)>0;
    return {x:Math.cos(a)*138-6,y:-196+Math.sin(a)*34+Math.sin(t*3)*2,way:front?-1:1,seen:front||Math.abs(Math.cos(a))>.68,back:!front}
  }
  // Up at 1.5 s, down on the deck at 3.6 s, then back to his round for the last 1.2 s.
  function iron(t){
    const s=since('iron',t),round=orbit(t);
    if(s<0)return {...round,mode:'orbit'};
    const {from,start,end}=acts.iron,left=end-t;
    if(s<.35)return {x:from.x,y:from.y+ease(s/.35)*5,seen:true,mode:'hover'};
    if(s<1.5){const k=(s-.35)/1.15;return {x:from.x,y:mix(from.y+5,SKY,k*k*k),seen:true,mode:'up'}}
    if(s<2)return {x:DECK.x,y:SKY,seen:false,mode:'up'};
    if(s<3.6){const k=(s-2)/1.6;return {x:DECK.x,y:mix(SKY,DECK.y,1-(1-k)**3),seen:true,mode:'down'}}
    if(left>1.2)return {...DECK,seen:true,mode:'stand',s:s-3.6};
    const k=ease(1-left/1.2);
    return {x:mix(DECK.x,round.x,k),y:mix(DECK.y-12*Math.sin(Math.PI*k),round.y,k),way:round.way,seen:true,mode:'orbit'}
  }
  const where=(id,t)=>id==='iron'?iron(t):{x:spots[id][0],y:spots[id][1],seen:true};

  function flyer(g,x,y,way){
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(way*.8,.8);const r=(...v)=>rect(g,...v);
    r(-20,-1,9,4,'#ffb347');r(-24,0,6,2,'#fff3a8');r(-12,-4,14,9,ink);r(-11,-3,12,7,'#d5323f');r(-6,-3,4,7,'#ffc94a');
    r(0,-6,11,11,ink);r(1,-5,9,9,'#d5323f');r(4,-4,6,6,'#ffd766');r(7,-2,3,1,'#bff4ff');
    g.restore();light(g,x-way*16,y,11,'#ffb34790')
  }
  function suit(g,x,y,arm,power){
    if(power){
      const f=6+power*16;
      for(const s of [-3,2]){rect(g,x+s-1,y-1,4,f,'#ff9d3c');rect(g,x+s,y-1,2,f*.6,'#fff3a8')}
      light(g,x,y+5,14+power*8,'#ffb347a0')
    }
    person(g,x,y,{top:'#d5323f',bottom:'#d5323f',skin:'#ffc94a',hair:'#c22c3a',arm,extra:r=>{
      r(-6,-25,12,8,'#ffd766');r(-4,-23,3,1,'#bff4ff');r(2,-23,3,1,'#bff4ff');r(-2,-19,4,1,'#8c5a2a');
      r(-2,-16,4,4,'#bff4ff');r(-1,-15,2,2,'#fff')
    }})
  }
  function drawIron(g,t,back=false){
    const p=iron(t);if(!p.seen&&!back||!!p.back!==back)return;
    if(p.mode==='orbit'){flyer(g,p.x,p.y,p.way);return}
    if(p.mode==='up')for(let i=1;i<9;i++){const q=iron(t-i*.05);if(q.mode==='up')oval(g,p.x+Math.sin(i*2.3)*3,q.y+12,2+i*.7,2+i*.6,`rgba(255,246,232,${.55-i*.055})`)}
    const power=p.mode==='up'?1:p.mode==='down'?.35+.3*clamp((p.y-DECK.y)/-120,0,1):p.mode==='hover'?.4:0;
    const landed=p.mode==='stand'?p.s:-1;
    if(landed>=0&&landed<.6)for(const s of [-1,1])for(let i=0;i<4;i++)oval(g,p.x+s*(6+landed*26+i*3),p.y-i*landed*5,3,2,`rgba(255,246,232,${.7*(1-landed/.6)})`);
    // He sinks a little on touchdown, then waves.
    suit(g,p.x,p.y+(landed>=0&&landed<.35?2:0),landed>.7&&landed<2.3?(Math.floor(landed*5)%2?1:0):0,power)
  }

  // --- Hulk: a roar, then three stomps that split the pavement ---
  const STOMPS=[1.35,1.95,2.55];
  const cracks=Array.from({length:9},(_,i)=>{
    const angle=i/9*Math.PI*2+hash(i+3)*.5,points=[[0,0]];
    for(let n=1;n<8;n++){const a=angle+(hash(i*9+n)-.5)*.9,[x,y]=points[n-1],d=5+hash(i*5+n)*4;points.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.42])}
    return points
  });
  function drawHulk(g,t){
    const s=since('hulk',t),[x,y]=spots.hulk;
    if(s<0){person(g,x,y+Math.sin(t*2)*.6,{...green,size:1});return}
    const hits=STOMPS.filter(h=>s>=h).length,fade=clamp((LENGTH.hulk-s)/.9,0,1);
    if(hits){
      const last=s-STOMPS[hits-1],reach=(hits-1+ease(last/.18))*7/3;
      g.globalAlpha=fade;
      for(const points of cracks)for(let n=1;n<8&&n<=reach+1;n++){
        const [a,b]=points[n-1],[c,d]=points[n],k=clamp(reach+1-n,0,1),wide=n<3?3:2;
        line(g,x+a,y+b+2,x+mix(a,c,k),y+mix(b,d,k)+2,wide+1,'#c98a72');line(g,x+a,y+b+1,x+mix(a,c,k),y+mix(b,d,k)+1,wide,'#3a1c33')
      }
      if(last<.7)for(let i=0;i<10;i++){
        const v=(hash(i+hits*20)-.5)*110,up=70+hash(i+hits*31)*60,size=2+Math.round(hash(i)*2);
        rect(g,x+v*last,y-up*last+190*last*last,size,size,i%2?'#b77762':'#7b4a55')
      }
      if(last<.5){g.globalAlpha=fade*(1-last/.5);for(const side of [-1,1])for(let i=0;i<4;i++)oval(g,x+side*(10+last*60+i*4),y+1-i*2,5-i*.6,3,'#f3d9c0')}
      g.globalAlpha=1
    }
    const grow=1+.4*ease(s/.4)*clamp((LENGTH.hulk-s)/.5,0,1);
    const next=STOMPS.find(h=>s<h),jump=next&&next-s<.42?Math.sin(Math.PI*(1-(next-s)/.42))*17:0;
    const roar=s>.25&&s<1.1||s>2.75&&s<3.7,shake=roar?Math.round(Math.sin(s*50)):0;
    person(g,x+shake,y-jump,{...green,size:grow,arm:roar||jump>3?2:0,extra:r=>{
      r(-5,-26,5,2,ink);r(2,-26,4,2,ink);
      if(roar){r(-4,-21,8,5,ink);r(-3,-21,6,1,'#fff');r(-2,-18,4,2,'#d5324f')}
    }});
    if(roar){
      const k=s<2?(s-.25)/.85:(s-2.75)/.95;
      for(let i=0;i<3;i++){const q=(k*2+i/3)%1;for(const side of [-1,1])for(let n=-2;n<3;n++)rect(g,x+side*(18+q*24)-side*Math.abs(n)*2,y-32+n*(4+q*3),2,3,`rgba(255,250,214,${.9*(1-q)})`)}
      g.save();g.font='800 15px Nunito,sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=5;
      g.strokeStyle=ink;g.fillStyle='#c9ff8a';const left=x-20+shake,up=y-55;g.strokeText('GRAAAO!',left,up);g.fillText('GRAAAO!',left,up);g.restore()
    }
  }
  const green={top:'#63b552',bottom:'#7a4fb0',skin:'#7bcf66',hair:'#263a26'};

  // --- Thor: clouds gather, then lightning strikes the raised hammer ---
  const BOLTS=[1,1.75,2.5],CLOUD=20;
  function drawThor(g,t){
    const s=since('thor',t),[x,y]=spots.thor,raised=s>.25&&s<3.25;
    const last=BOLTS.findLast(b=>s>=b),strike=last===undefined?9:s-last,tip={x:x+8,y:y-38};
    if(raised&&last!==undefined)cold(g,tip.x,tip.y,20+Math.sin(t*9)*2,.6);
    person(g,x,y,{top:'#4a5170',bottom:'#343a55',hair:'#f0c766',long:true,arm:raised?1:0,extra:r=>{
      kit.cape('#d5323f','#9c2435')(r);
      if(raised){r(6,-42,3,16,'#8a5a3a');r(1,-52,13,11,ink);r(2,-51,11,9,strike<.3?'#fff':'#cfd8e8');r(2,-44,11,2,'#8d99b8')}
      else{r(9,-17,2,14,'#8a5a3a');r(6,-22,9,7,ink);r(7,-21,7,5,'#cfd8e8')}
    }});
    if(s<0)return;
    if(strike<.36){
      const from=CLOUD+8,seed=last*10;let a=tip.x-6,b=from;
      g.globalAlpha=strike<.2?1:1-(strike-.2)/.16;
      for(let i=1;i<=7;i++){
        const c=i===7?tip.x:tip.x+(hash(seed+i)-.5)*26,d=mix(from,tip.y-1,i/7);
        line(g,a,b,c,d,5,'#5ab4ff');line(g,a,b,c,d,2,'#fff');
        if(i===3||i===5){const w=hash(seed+i*3)>.5?1:-1;line(g,c,d,c+w*13,d+12,2,'#bfe9ff')}
        a=c;b=d
      }
      cold(g,tip.x,tip.y,48,.75);g.globalAlpha=1
    }
    if(last!==undefined)for(let i=0;i<5;i++){const q=(t*1.6+i/5)%1,a=i*2.5+Math.floor(t*1.6+i/5);rect(g,tip.x+Math.cos(a)*q*20,tip.y+Math.sin(a)*q*15,2,2,`rgba(200,240,255,${1-q})`)}
    const thick=ease(s/.8)*clamp((LENGTH.thor-s)/.6,0,1);
    g.globalAlpha=thick;
    const puffs=[[-26,3,13,7],[-10,-4,17,10],[10,-5,18,11],[27,2,14,8],[0,4,28,7]];
    for(const [a,b,w,h] of puffs)oval(g,tip.x+a*(1.6-.6*thick),CLOUD+b,w+2,h+2,ink);
    for(const [a,b,w,h] of puffs)oval(g,tip.x+a*(1.6-.6*thick),CLOUD+b,w,h,strike<.2?'#a9b9ea':'#59557f');
    for(const [a,b,w,h] of puffs.slice(0,4))oval(g,tip.x+a*(1.6-.6*thick)-2,CLOUD+b-3,w*.6,h*.45,strike<.2?'#e8f3ff':'#7d79a8');
    g.globalAlpha=1
  }

  // --- Cap: the shield flies one wide loop and comes back to the hand ---
  const THROW=.35,CATCH=1.95;
  function shieldAt(s){
    const k=clamp((s-THROW)/(CATCH-THROW),0,1),a=k*Math.PI*2,[x,y]=spots.cap,up=Math.sin(a);
    return {x:x+6+62*(1-Math.cos(a)),y:y-11-up*(up>0?74:22)}
  }
  function shield(g,x,y,spin=1){
    const w=Math.max(3,9*spin);
    for(const [d,c] of [[0,ink],[1.5,'#e23b4a'],[3.5,'#fff'],[5,'#e23b4a'],[6.3,'#2f62c4']]){const k=(9-d)/9;oval(g,x,y,w*k,9*k,c)}
    rect(g,x-1,y-1,2,2,'#fff')
  }
  const drawCap=(g,t)=>{
    const s=since('cap',t),[x,y]=spots.cap,away=s>=THROW&&s<CATCH;
    person(g,x+(s>=0&&s<THROW?-2:0),y,{top:'#2f62c4',bottom:'#2b4a94',hair:'#2f62c4',dir:s>=0?'right':'down',arm:away&&(s<THROW+.25||s>CATCH-.35)?1:0,extra:r=>{
      if(s<0){r(-6,-16,12,2,'#fff');r(6,-20,13,13,ink);r(7,-19,11,11,'#e23b4a');r(9,-17,7,7,'#fff');r(11,-15,3,3,'#2f62c4')}
    }});
    if(s>=0&&!away)shield(g,x+(s<THROW?-6+s*30:7),y-11)
  };
  function drawShield(g,t){
    const s=since('cap',t);if(s<THROW)return;
    if(s<CATCH){
      for(let i=5;i;i--){const q=s-i*.035;if(q>THROW){const p=shieldAt(q);oval(g,p.x,p.y,7-i*.7,3,`rgba(255,255,255,${.4-i*.06})`)}}
      const p=shieldAt(s);shield(g,p.x,p.y,.45+.55*Math.abs(Math.cos(s*16)));return
    }
    if(s<CATCH+.25){const [x,y]=spots.cap,d=8+(s-CATCH)*40;for(let i=0;i<6;i++)rect(g,x+7+Math.cos(i*1.05)*d,y-11+Math.sin(i*1.05)*d,2,2,'#fff8bf')}
  }

  function draw(g,t){
    now=t;
    drawCap(g,t);drawThor(g,t);drawHulk(g,t);drawIron(g,t);drawShield(g,t)
  }
  // Before the tower is drawn: Iron Man on the far side of his round.
  const behind=(g,t)=>drawIron(g,t,true);
  // The hero under a point, or null.
  function pick(x,y){
    let best=null,near=1;
    for(const id of ['cap','thor','hulk','iron']){
      const p=where(id,now);if(!p.seen)continue;
      const flying=p.mode==='orbit',d=Math.hypot((x-p.x)/(flying?24:id==='hulk'?20:16),(y-(flying?p.y:p.y-12))/(flying?20:24));
      if(d<near){near=d;best=id}
    }
    return best
  }
  // Starts an act unless that hero is still busy. Says whether it started.
  function start(id){
    if(since(id,now)>=0)return false;
    let end=now+LENGTH[id];
    // Iron Man takes off again only when his round passes in front of the tower.
    if(id==='iron')while(Math.sin(end*turn)<.35)end+=.1;
    acts[id]={start:now,end,from:where(id,now)};return true
  }
  // How far the tower jolts under Hulk's feet.
  function jolt(t){
    const s=since('hulk',t),hit=STOMPS.findLast(h=>s>=h);
    return hit===undefined||s-hit>.3?0:Math.sin((s-hit)*60)*2*(1-(s-hit)/.3)
  }

  // --- Sounds, made on the spot ---
  function play(id){
    if(!enabled||!window.AudioContext)return;
    try{
      context??=new AudioContext();if(context.state==='suspended')context.resume();
      const zero=context.currentTime;
      const out=(at,length,level)=>{const amp=context.createGain();amp.gain.setValueAtTime(.0001,zero+at);amp.gain.linearRampToValueAtTime(level,zero+at+.02);amp.gain.exponentialRampToValueAtTime(.0001,zero+at+length);amp.connect(context.destination);return amp};
      const tone=(type,at,length,a,b,level)=>{const v=context.createOscillator();v.type=type;v.frequency.setValueAtTime(a,zero+at);v.frequency.exponentialRampToValueAtTime(b,zero+at+length);v.connect(out(at,length,level));v.start(zero+at);v.stop(zero+at+length)};
      const noise=(at,length,a,b,level)=>{
        const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*length),context.sampleRate),data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        const v=context.createBufferSource(),low=context.createBiquadFilter();v.buffer=buffer;low.type='lowpass';
        low.frequency.setValueAtTime(a,zero+at);low.frequency.exponentialRampToValueAtTime(b,zero+at+length);v.connect(low).connect(out(at,length,level));v.start(zero+at)
      };
      if(id==='hulk'){tone('sawtooth',.25,.85,130,62,.06);noise(.25,.85,900,300,.07);for(const h of STOMPS){tone('sine',h,.35,110,34,.2);noise(h,.3,700,90,.12)}tone('sawtooth',2.75,.95,120,55,.06)}
      if(id==='thor')for(const b of BOLTS){noise(b,.16,7000,1200,.1);noise(b+.08,.8,420,70,.18)}
      if(id==='cap'){tone('triangle',THROW,.8,420,900,.03);tone('triangle',THROW+.8,.8,900,420,.03);tone('square',CATCH,.18,1500,1150,.02)}
      if(id==='iron'){noise(.2,1.3,500,3800,.07);noise(2.1,1.5,2600,300,.05);tone('sine',3.6,.22,130,48,.16)}
    }catch{}
  }
  return {draw,behind,pick,start,play,jolt,cheers,iron,shieldAt,LENGTH,FLOOR}
};
