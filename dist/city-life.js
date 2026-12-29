// Scene-space simulation, independent of rendering and player collision boxes.
const cityLife=(()=>{
  const {width,half,doors,junctions,avenues,crossings,clamp,distance}=streets;
  // Atlas bounds, side-view height, cruising speed, headlight (x, y) fractions
  // and the length of road taken when the vehicle drives up or down the screen.
  const sprites=[
    [48,90,315,330,41,137,.78,.42,28], [451,90,344,330,42,143,.77,.42,30],
    [877,95,333,325,41,126,.75,.43,28], [8,496,377,249,43,118,.93,.61,44],
    [409,518,405,228,38,122,.945,.55,42], [837,519,406,227,38,128,.94,.55,42],
    [7,877,450,294,60,99,.94,.64,66], [475,884,375,287,52,109,.95,.61,50],
    [882,853,319,326,41,62,.88,.56,28]
  ];
  const LANE=24,STOP=78,CURB=63,GAP=12;
  const CARS=10,WALKERS=10;
  const sides={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
  const axis=d=>Math.abs(d[0])>0;

  // --- Road network: one-way lanes joined by movements through each junction ---
  const lanes=[],movements=[],zebras=[],entries=[];
  function path(points){
    let len=0;const marks=[0];
    for(let i=1;i<points.length;i++)marks.push(len+=distance(points[i-1],points[i]));
    return {points,marks,len}
  }
  function at(line,s){
    const {points,marks}=line;let i=1;
    while(i<points.length-1&&marks[i]<s)i++;
    const a=points[i-1],b=points[i],d=marks[i]-marks[i-1],f=(s-marks[i-1])/d;
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,dx:(b.x-a.x)/d,dy:(b.y-a.y)/d}
  }
  // Traffic keeps to the right of its heading.
  const port=(j,[ux,uy],inbound,away=STOP)=>{
    const h=inbound?[-ux,-uy]:[ux,uy];
    return {x:j.x+ux*away-h[1]*LANE,y:j.y+uy*away+h[0]*LANE}
  };
  function addLane(from,to,across,junction,leg){
    const lane={...path([from,to]),across,junction,leg,options:[]};
    lanes.push(lane);return lane
  }
  const inbound=new Map(),outbound=new Map(),key=(j,leg)=>junctions.indexOf(j)+leg;
  const opposite={n:'s',s:'n',e:'w',w:'e'};
  for(const j of junctions)for(const leg of Object.keys(sides)){
    if(!j.legs[leg])continue;
    const u=sides[leg];
    zebras.push({id:key(j,leg),x:j.x+u[0]*CURB,y:j.y+u[1]*CURB,across:axis(u),walkers:0,wait:0});
    const other=junctions.find(o=>o.i===j.i+u[0]&&o.k===j.k+u[1]);
    if(other){
      const lane=addLane(port(j,u,false),port(other,sides[opposite[leg]],true),axis(u),other,opposite[leg]);
      outbound.set(key(j,leg),lane);inbound.set(key(other,opposite[leg]),lane)
    }else{
      const away=u[0]<0?j.x+72:width+72-j.x;
      outbound.set(key(j,leg),addLane(port(j,u,false),port(j,u,false,away),true,null,leg));
      const lane=addLane(port(j,u,true,away),port(j,u,true),true,j,leg);
      inbound.set(key(j,leg),lane);entries.push(lane)
    }
  }
  const zebra=new Map(zebras.map(z=>[z.id,z]));
  for(const j of junctions)for(const a of Object.keys(sides))for(const b of Object.keys(sides)){
    if(a===b||!j.legs[a]||!j.legs[b])continue;
    const from=inbound.get(key(j,a)),to=outbound.get(key(j,b)),straight=opposite[a]===b;
    const start=port(j,sides[a],true),end=port(j,sides[b],false),points=[start];
    if(!straight){
      const p=port(j,sides[a],true,half),q=port(j,sides[b],false,half);
      const c=axis(sides[a])?{x:q.x,y:p.y}:{x:p.x,y:q.y};
      for(let i=0;i<=12;i++){
        const f=i/12,g=1-f;
        points.push({x:g*g*p.x+2*g*f*c.x+f*f*q.x,y:g*g*p.y+2*g*f*c.y+f*f*q.y})
      }
    }
    points.push(end);
    const m={...path(points),from,to,junction:j,straight,zebras:[zebra.get(key(j,a)),zebra.get(key(j,b))],conflicts:new Set()};
    movements.push(m);from.options.push(m)
  }
  const trace=m=>Array.from({length:Math.ceil(m.len/5)+1},(_,i)=>at(m,Math.min(m.len,i*5)));
  const traces=new Map(movements.map(m=>[m,trace(m)]));
  for(const m of movements)for(const n of movements){
    if(m.junction===n.junction&&traces.get(m).some(p=>traces.get(n).some(q=>distance(p,q)<44)))m.conflicts.add(n)
  }

  // --- Pavement network: street corners, shop doors and zebra crossings ---
  const nodes=[];
  function node(x,y,door=false){
    let n=nodes.find(n=>n.x===x&&n.y===y);
    if(!n)nodes.push(n={x,y,door,links:[]});
    return n
  }
  function link(a,b,z=null){
    if(!z&&!streets.clear(a,b))return;
    if(!z&&a.y===b.y){
      const door=doors.find(d=>d.y+5===a.y&&d.x>Math.min(a.x,b.x)&&d.x<Math.max(a.x,b.x));
      if(door){const mid=node(door.x,a.y,true);link(a,mid);link(mid,b);return}
    }
    a.links.push({to:b,zebra:z});b.links.push({to:a,zebra:z})
  }
  for(const j of junctions){
    const corner=(sx,sy)=>node(j.x+sx*CURB,j.y+sy*CURB);
    const z=leg=>zebra.get(key(j,leg))??null;
    link(corner(-1,-1),corner(1,-1),z('n'));link(corner(-1,1),corner(1,1),z('s'));
    link(corner(-1,-1),corner(-1,1),z('w'));link(corner(1,-1),corner(1,1),z('e'));
    const right=junctions.find(o=>o.i===j.i+1&&o.k===j.k),below=junctions.find(o=>o.i===j.i&&o.k===j.k+1);
    for(const s of [-1,1]){
      if(right)link(corner(1,s),node(right.x-CURB,j.y+s*CURB));
      if(below)link(corner(s,1),node(j.x+s*CURB,below.y-CURB));
      if(j.i===0)link(node(34,j.y+s*CURB),corner(-1,s));
      if(!right)link(corner(1,s),node(width-34,j.y+s*CURB))
    }
  }
  for(const x of [34,width-34])crossings.forEach((y,k)=>{
    const leg=x===34?'w':'e',j=junctions.find(j=>j.k===k&&j.i===(x===34?0:avenues.length-1));
    if(!j.legs[leg])link(node(x,y-CURB),node(x,y+CURB));
    if(k)link(node(x,crossings[k-1]+CURB),node(x,y-CURB))
  });

  function create(seed=2026){
    const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const pick=list=>list[Math.floor(random()*list.length)];
    const active=new Map(junctions.map(j=>[j,new Set()]));
    for(const z of zebras){z.walkers=0;z.wait=0}
    const size=v=>v.path.from?Math.max(v.w,v.long):v.path.across?v.w:v.long;
    const rear=v=>v.s-size(v)/2;
    function choose(v){
      const options=v.path.options;
      v.next=options.length?pick([...options,...options.filter(m=>m.straight)]):null;
      v.grant=null;v.wait=0
    }
    function place(v){
      const p=at(v.path,v.s);v.x=p.x;v.y=p.y;
      v.dir=Math.abs(p.dx)>=Math.abs(p.dy)?(p.dx>0?'right':'left'):(p.dy>0?'down':'up')
    }
    const cars=[];
    // Spread the first vehicles over the longest free lanes.
    for(let i=0;i<CARS;i++){
      const type=i%9,[,,sw,sh,h,speed,,,long]=sprites[type];
      const v={type,h,w:Math.round(sw/sh*h),long,speed,v:speed*.6,braking:false,s:0,wait:0};
      const order=lanes.map((_,n)=>lanes[(i*7+n)%lanes.length]);
      for(const lane of order){
        v.path=lane;
        const mine=size(v),last=Math.min(lane.len,...cars.filter(c=>c.path===lane).map(rear));
        const spot=last-GAP-mine/2-6;
        if(spot<mine/2||cars.filter(c=>c.path===lane).length>1)continue;
        v.s=spot;choose(v);place(v);cars.push(v);break
      }
    }
    const paved=nodes.flatMap(a=>a.links.filter(l=>!l.zebra).map(l=>({a,l})));
    const walkers=Array.from({length:WALKERS},(_,i)=>{
      const {a,l}=paved[(i*17+5)%paved.length],f=.2+.6*random(),style=i%6;
      const ox=(i%3-1)*6,oy=((i>>1)%3-1)*6;
      return {x:a.x+(l.to.x-a.x)*f+ox,y:a.y+(l.to.y-a.y)*f+oy,ox,oy,from:a,to:l.to,zebra:null,style,
        pace:[31,40,27,36,38,33][style]*.9,step:i*22,pause:0,waited:0,still:false,dir:'right',detour:0}
    });
    // Two people hand in hand (couple.js). They start by the second shop, next to where the
    // player begins, and wander at an easy pace.
    const start=nodes.find(n=>n.door&&n.x===doors[1].x&&n.y===doors[1].y+5);
    const pair={x:start.x-70,y:start.y,ox:0,oy:0,from:start,to:start,zebra:null,together:true,turn:1,act:null,rest:5,lift:0,
      pace:21,step:0,pause:0,waited:0,still:false,dir:'right',detour:0};
    // Every scene comes up once, in a new order each time, before any is repeated.
    let program=[];
    const REACH=48;
    function roomy(n){
      return !n.zebra&&!n.crossing&&n.pause<=0&&n.from.y===n.to.y&&Math.abs(n.y-n.to.y)<1&&Math.abs(n.turn)===1&&
        avenues.every(x=>Math.abs(n.x-x)>CURB+REACH-8)&&[-REACH,REACH].every(d=>streets.free({x:n.x+d,y:n.y}))
    }
    function perform(n,dt){
      if(!n.act){
        n.rest-=dt;
        if(n.rest>0||!roomy(n))return false;
        if(!program.length)program=Object.keys(couple.scenes).map(name=>[random(),name]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
        n.act={name:program.pop(),t:0}
      }
      n.act.t+=dt;n.still=true;
      if(n.act.t>=couple.scenes[n.act.name].length){n.act=null;n.rest=7+random()*6}
      return true
    }
    function walk(n,dt,hero){
      n.still=false;
      if(n.together){n.lift+=((n.act?couple.scenes[n.act.name].lift?.(n.act.t)??10:0)-n.lift)*(1-Math.exp(-dt*6));if(perform(n,dt))return}
      if(n.together){const to=n.dir==='up'||n.dir==='right'?1:-1;n.turn=clamp(n.turn+clamp(to-n.turn,-dt*5,dt*5),-1,1)}
      if(n.pause>0){n.pause-=dt;n.dir=n.together?'down':'up';n.still=true;return}
      const tx=n.to.x+n.ox,ty=n.to.y+n.oy,dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
      if(d>.01)n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
      if(n.zebra&&!n.crossing){
        // Vehicles already admitted to the junction clear the stripes first.
        const busy=[...active.values()].some(set=>[...set].some(v=>v.grant.zebras.includes(n.zebra)));
        if(busy){n.waited+=dt;n.zebra.wait=Math.max(n.zebra.wait,n.waited);n.still=true;return}
        n.crossing=true;n.waited=0;n.zebra.walkers++
      }
      const step=Math.min(d,dt*n.pace);
      n.step+=step;
      if(step===d){
        n.x=tx;n.y=ty;
        if(n.crossing){n.zebra.walkers--;n.crossing=false}
        const here=n.to,options=here.links.filter(l=>l.to!==n.from),next=pick(options.length?options:here.links);
        n.from=here;n.to=next.to;n.zebra=next.zebra;
        if(here.door&&random()<.35)n.pause=1.2+random()*1.4
      }else{n.x+=step*dx/d;n.y+=step*dy/d}
      // A slight sidestep lets the hero wait at a door without blocking foot traffic.
      const near=!n.crossing&&Math.abs(dx)>Math.abs(dy)&&Math.abs(n.x-hero.x)<28&&Math.abs(n.y-hero.y)<15;
      n.detour+=((near?(n.y<hero.y?-8:7):0)-n.detour)*(1-Math.exp(-dt*12))
    }
    const onZebra=(z,p)=>Math.abs(p.x-z.x)<(z.across?13:half+4)&&Math.abs(p.y-z.y)<(z.across?half+4:13);
    const tail=lane=>Math.min(lane.len,...cars.filter(c=>c.path===lane).map(rear));
    // A junction admits every waiting vehicle whose route is free, oldest first.
    // Nobody enters unless they can also leave, so the box never gets blocked.
    function admit(dt,hero){
      const queue=cars.filter(v=>v.next&&!v.grant&&!v.path.from&&v.path.len-v.s-size(v)/2<48);
      for(const v of queue)v.wait+=dt;
      queue.sort((a,b)=>b.wait-a.wait);
      const held=[];
      for(const v of queue){
        if(cars.some(c=>c.path===v.path&&c.s>v.s))continue;
        const fits=m=>tail(m.to)>=Math.max(v.w,v.long)+GAP;
        // Take another turning rather than hold everyone up for a full street.
        if(!fits(v.next)){
          const other=v.wait>2&&v.path.options.filter(fits);
          if(!other||!other.length)continue;
          v.next=pick(other)
        }
        const m=v.next,set=active.get(m.junction);
        const blocked=m.zebras.some(z=>z.walkers||z.wait>2&&v.wait<9||onZebra(z,hero))||
          [...set].some(c=>m.conflicts.has(c.grant))||held.some(h=>m.conflicts.has(h));
        if(blocked){if(v.wait>3)held.push(m);continue}
        v.grant=m;set.add(v)
      }
    }
    function ahead(v,d){
      let line=v.path,s=v.s+d;
      while(s>line.len){
        const next=line.from?line.to:line===v.path?v.next:null;
        if(!next)return null;
        s-=line.len;line=next
      }
      return at(line,s)
    }
    function drive(v,dt,hero){
      const front=v.s+size(v)/2,left=v.path.len-front;
      let room=Infinity;
      for(const o of cars){
        if(o===v)continue;
        if(o.path===v.path&&o.s>v.s)room=Math.min(room,rear(o)-front-GAP);
        else if(o.path.from===v.path)room=Math.min(room,left+rear(o)-GAP)
      }
      const exit=v.path.from?v.path.to:v.grant?.to;
      if(exit&&exit!==v.path){
        const between=v.path.from?left:left+v.grant.len;
        for(const o of cars)if(o.path===exit)room=Math.min(room,between+rear(o)-GAP)
      }
      if(v.next&&!v.path.from&&!v.grant)room=Math.min(room,left);
      const nose=size(v)/2;
      for(let d=4;d<nose+76;d+=6){
        const p=ahead(v,d);
        if(!p)break;
        if(Math.abs(p.x-hero.x)<(p.dx?12:22)&&Math.abs(p.y-hero.y)<(p.dy?12:22)){room=Math.min(room,d-nose-12);break}
      }
      const turning=v.path.from?!v.path.straight:v.next&&!v.next.straight&&left<34;
      const cruising=Math.min(v.speed,turning?58:Infinity,Math.max(24,room*.6));
      const desired=Math.min(cruising,Math.sqrt(Math.max(0,2*190*room)));
      v.braking=desired<v.v-1||desired<5;
      v.v=clamp(desired,Math.max(0,v.v-260*dt),v.v+90*dt);
      const travel=Math.min(v.v*dt,Math.max(0,room));
      v.v=travel/dt;v.s+=travel;
      if(v.s>=v.path.len){
        if(v.path.from){v.s-=v.path.len;v.path=v.path.to;const grant=v.grant;choose(v);v.leaving=grant;v.grant=grant}
        else if(v.next){v.s-=v.path.len;v.path=v.next}
        else{
          // Off screen: come back along any street with room.
          v.s=v.path.len;
          const free=entries.filter(lane=>tail(lane)>v.w/2+GAP);
          if(free.length){v.path=pick(free);v.s=0;choose(v)}
        }
      }
      if(v.leaving&&rear(v)>0){active.get(v.leaving.junction).delete(v);v.leaving=v.grant=null}
      place(v)
    }
    function advance(dt,hero){
      for(let rest=dt;rest>1e-8;rest-=1/60){
        const delta=Math.min(rest,1/60);
        for(const z of zebras)z.wait=0;
        for(const n of walkers)walk(n,delta,hero);
        walk(pair,delta,hero);
        admit(delta,hero);
        for(const v of cars)drive(v,delta,hero)
      }
    }
    advance(.001,doors[0]);
    return {cars,walkers,pair,advance,active}
  }

  // Each look has its own outfit, hairstyle and accessory. Keep red for the player.
  const styles=[
    ['#42d8cc','#14818f','#282042','#ffc290'],['#ffd44f','#c77037','#49305b','#ffe2ab'],
    ['#ff93c0','#c34184','#342445','#ffbe8b'],['#78abff','#4652ac','#533241','#ed9b6d'],
    ['#fcf0d4','#dfa66e','#352349','#ffdb9f'],['#bb8cff','#734893','#65344d','#f4b382']
  ];
  const PERSON=.8;
  function pedestrian(g,n,t){
    const {rect,oval}=townArt;
    const [coat,dark,hair,skin]=styles[n.style];
    const side=n.dir==='left'||n.dir==='right',back=n.dir==='up',ink='#241931';
    const phase=n.still?0:Math.sin(n.step*.31),foot=Math.round(phase*3);
    g.save();g.translate(Math.round(n.x),Math.round(n.y+n.detour));g.scale(PERSON,PERSON);if(n.dir==='left')g.scale(-1,1);
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
    oval(g,0,0,12,3,'#27173869');
    for(const sign of [-1,1]){
      const x=side?-3+foot*sign:sign*3-3,y=Math.min(0,sign*foot);
      r(x,y-10,6,10,ink);r(x+1,y-9,4,5,'#4d4777');
      r(x+1,y-3,side?6:4,2,n.style===4?'#8f5335':'#ffedba')
    }
    g.translate(0,-Math.round(Math.abs(phase)*1.5));
    if(n.style===2||n.style===5){r(-10,-24,17,12,ink);r(-9,-23,15,9,hair)}
    r(-7,-20,14,13,ink);r(-6,-19,12,10,coat);r(-6,-11,12,3,dark);
    if(n.style===2||n.style===4){r(-8,-10,16,4,ink);r(-7,-11,14,3,coat)}
    if(n.style===3)r(-6,-15,12,2,'#fff8d3');
    if(n.style===0||n.style===1||n.style===4){
      const x=side?-10:-5;
      if(back||side){r(x,-18,10,10,ink);r(x+1,-17,8,8,'#b5663c');r(x+1,-16,8,3,'#ffba62');r(x+4,-14,2,2,'#fff9be')}
    }
    for(const x of side?[-2-foot]:[-9,5]){
      r(x,-17,5,10,ink);r(x+1,-16,3,5,dark);r(x+1,-11,3,3,skin)
    }
    r(-9,-28,18,11,ink);r(-7,-31,14,16,ink);
    r(-8,-28,16,10,hair);r(-6,-30,12,4,hair);
    if(!back){
      r(side?0:-6,-24,side?8:12,7,skin);r(-4,-21,10,5,skin);
      if(side)r(-3,-22,3,3,skin);
      const blink=(t+n.style)%4.1<.13;
      for(const x of side?[5]:[-4,3]){r(x,-23,2,blink?1:3,ink);r(x-1,-19,3,1,'#ed7b65')}
      r(0,-26,4,3,hair)
    }else r(-6,-20,12,3,hair);
    r(-5,-29,6,2,'#ffffff32');
    if(n.style===0||n.style===3){
      r(-9,-32,17,6,ink);r(-6,-34,11,3,ink);r(-8,-31,15,5,coat);r(-5,-33,9,4,coat);
      r(-9,-27,side&&!back?21:18,2,ink);r(-8,-28,side&&!back?20:16,2,dark);r(-6,-31,5,2,'#fffaeb')
    }
    if(n.style===4){
      for(let i=0;i<6;i++){const w=2+2*i;r(-w-1,i*2-36,w*2+2,4,ink);r(-w,i*2-35,w*2,2,i===5?'#d78b4b':'#ffe58e')}
      r(-11,-26,22,2,'#e89e55');r(3,-30,3,3,'#fff6c9')
    }
    if(n.style===1||n.style===5){r(-10,-33,8,8,ink);r(-9,-32,6,6,hair);r(-8,-29,6,2,coat)}
    if(n.style===2){r(-10,-28,6,4,'#ff508a');r(-8,-29,2,6,'#ffa6c9');r(-8,-27,2,2,'#fff46f')}
    g.restore()
  }
  function car(g,v,sheet,lit){
    if(v.dir==='up'||v.dir==='down'){upright(g,v,lit);return}
    const [sx,sy,sw,sh,,,fx,fy]=sprites[v.type],{w,h}=v;
    const {rect,light,oval}=townArt;
    g.save();g.translate(Math.round(v.x),Math.round(v.y+9));g.scale(v.dir==='left'?-1:1,1);
    oval(g,0,0,w*.52,3.6,'#1a0e2b88');
    const x=w*(fx-.5),y=(fy-1)*h;
    if(lit>.02){
      g.save();g.globalAlpha*=lit;
      const beam=g.createLinearGradient(x,y,x+58,y);
      beam.addColorStop(0,'#fff8afaa');beam.addColorStop(1,'#ffdea000');
      g.fillStyle=beam;g.beginPath();g.moveTo(x,y-2);g.lineTo(x+58,y-7);g.lineTo(x+58,7);g.lineTo(x,y+3);g.fill();
      oval(g,x+22,0,25,3.6,'#ffdf8729');g.restore()
    }
    g.drawImage(sheet,sx,sy,sw,sh,-Math.round(w/2),-h,w,h);
    if(lit>.02||v.braking){
      const alpha=g.globalAlpha;
      g.globalAlpha=alpha*Math.max(lit,v.braking ? .85 : 0);
      light(g,-w*.44,-h*.3,v.braking?12:7,'#ff3c21e0');rect(g,-w*.44-1,-h*.3-1,2,3,'#ff674b');
      g.globalAlpha=alpha*lit;light(g,x,y,14,'#fff397dd');rect(g,x-1,y-2,3,4,'#fffde5')
    }
    g.restore()
  }
  // Seen from the front (driving down) or from behind (driving up).
  function upright(g,v,lit){
    const front=v.dir==='down',art=vehicleArt.get(v.type,front);
    const {light,oval}=townArt,foot=v.long*.36;
    g.save();g.translate(Math.round(v.x),Math.round(v.y+foot));
    oval(g,0,-1,art.w*.54,5,'#1a0e2b88');
    const alpha=g.globalAlpha;
    if(lit>.02){
      const y=front?-4:-art.h*.6,end=front?50:-art.h-26;
      g.globalAlpha=alpha*lit;
      const beam=g.createLinearGradient(0,y,0,end);
      beam.addColorStop(0,'#fff3a48c');beam.addColorStop(1,'#ffdea000');
      g.fillStyle=beam;g.beginPath();g.moveTo(-art.w*.36,y);g.lineTo(-art.w*.7,end);g.lineTo(art.w*.7,end);g.lineTo(art.w*.36,y);g.fill();
      g.globalAlpha=alpha
    }
    g.drawImage(art.image,-art.w/2,-art.h,art.w,art.h);
    if(front?lit>.02:lit>.02||v.braking){
      g.globalAlpha=alpha*(front?lit:Math.max(lit*.7,v.braking ? .9 : 0));
      for(const [x,y] of art.lamps)light(g,x,y,front?11:v.braking?9:6,front?'#fff397dd':'#ff3c21d0')
    }
    g.restore()
  }
  function draw(g,view,state,t,lit,sheet,hero,drawHero){
    const visible=o=>o.y>view.y-40&&o.y<view.y+view.h+80&&o.x>view.x-88&&o.x<view.x+view.w+88;
    const ground=o=>o.path?o.y+(o.dir==='up'||o.dir==='down'?o.long*.36:9):o.y;
    const crowd=[...state.cars,...state.walkers,state.pair].filter(visible);
    crowd.push(hero);
    crowd.sort((a,b)=>ground(a)-ground(b));
    g.save();g.beginPath();g.rect(6,210,width-12,streets.bounds.b-180);g.clip();
    for(const n of crowd){
      if(n===hero){g.globalAlpha=1;drawHero();continue}
      // Fade whatever overlaps the player, so the player is always easy to find.
      if(n.path){
        const upright=n.dir==='up'||n.dir==='down',base=ground(n);
        const over=base>hero.y&&base-(upright?n.long*1.1:n.h)<hero.y&&Math.abs(n.x-hero.x)<(upright?20:n.w/2)+8;
        n.fade=(n.fade??1)+((over?.5:1)-(n.fade??1))*.2;g.globalAlpha=n.fade;
        car(g,n,sheet,lit)
      }else{
        const d=Math.hypot((n.x-hero.x)*1.45,n.y-hero.y);
        const least=n.together?.6:.19;
        g.globalAlpha=least+(1-least)*clamp((d-10)/20,0,1);
        if(n.together)couple.draw(g,n,t);else pedestrian(g,n,t)
      }
    }
    g.restore()
  }
  return {create,draw,sprites,lanes,movements,zebras,nodes,GAP,PERSON,CARS,WALKERS}
})();
