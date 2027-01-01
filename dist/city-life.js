// Scene-space simulation, independent of rendering and player collision boxes.
const cityLife=(()=>{
  const {width,half,CURB,doors,junctions,clamp,distance}=streets;
  // Atlas bounds, side-view height, cruising speed, headlight (x, y) fractions
  // and the length of road taken when the vehicle drives up or down the screen.
  const sprites=[
    [48,90,315,330,41,137,.78,.42,28], [451,90,344,330,42,143,.77,.42,30],
    [877,95,333,325,41,126,.75,.43,28], [8,496,377,249,43,118,.93,.61,44],
    [409,518,405,228,38,122,.945,.55,42], [837,519,406,227,38,128,.94,.55,42],
    [7,877,450,294,60,99,.94,.64,66], [475,884,375,287,52,109,.95,.61,50],
    [882,853,319,326,41,62,.88,.56,28]
  ];
  const LANE=24,STOP=78,GAP=12;
  const CARS=20,WALKERS=30;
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
    const other=j.next[leg];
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

  // --- Pavement network: along every street, over the zebras and through the alleys ---
  // First come straight strips across or down, then a node wherever two of them meet.
  const EDGE=34,strips=[];
  const strip=(x,y,u,v,z=null)=>strips.push({x:Math.min(x,u),y:Math.min(y,v),u:Math.max(x,u),v:Math.max(y,v),z});
  for(const j of junctions){
    const [l,r,t,b]=[j.x-CURB,j.x+CURB,j.y-CURB,j.y+CURB],z=leg=>zebra.get(key(j,leg))??null;
    strip(l,t,r,t,z('n'));strip(l,b,r,b,z('s'));strip(l,t,l,b,z('w'));strip(r,t,r,b,z('e'));
    for(const y of [t,b]){
      if(j.legs.e)strip(r,y,j.next.e?j.next.e.x-CURB:width-EDGE,y);
      if(j.legs.w&&!j.next.w)strip(EDGE,y,l,y)
    }
    if(j.legs.s)for(const x of [l,r])strip(x,b,x,j.next.s.y-CURB)
  }
  // Along both sides of the city, from one street that runs off it to the next.
  for(const [x,leg] of [[EDGE,'w'],[width-EDGE,'e']]){
    const ends=junctions.filter(j=>j.legs[leg]&&!j.next[leg]).map(j=>j.y).sort((a,b)=>a-b);
    for(let i=1;i<ends.length;i++){
      const from={x,y:ends[i-1]+CURB},to={x,y:ends[i]-CURB};
      if(streets.clear(from,to))strip(x,from.y,x,to.y)
    }
  }
  for(const w of streets.walks)strip(...w);
  // An alley reaches as far as the first path that crosses it at either end.
  const NEAR=30,paved=[...strips],pieces=streets.alleys.map(([x,y,u,v])=>({x,y,u,v}));
  for(const a of pieces){
    const flat=a.y===a.v,cross=[...paved,...pieces.filter(p=>p!==a&&(p.y===p.v)!==flat)].filter(p=>!p.z&&(flat
      ?p.x===p.u&&p.y-NEAR<=a.y&&p.v+NEAR>=a.y:p.y===p.v&&p.x-NEAR<=a.x&&p.u+NEAR>=a.x)).map(p=>flat?p.x:p.y);
    const [from,to]=flat?[a.x,a.u]:[a.y,a.v];
    const low=Math.max(...cross.filter(n=>n<=from+NEAR)),high=Math.min(...cross.filter(n=>n>=to-NEAR));
    if(flat)strip(low,a.y,high,a.y);else strip(a.x,low,a.x,high)
  }
  const nodes=[],known=new Map();
  function node(x,y){
    const id=x+','+y;
    if(!known.has(id)){const n={x,y,door:false,links:[]};known.set(id,n);nodes.push(n)}
    return known.get(id)
  }
  function link(a,b,z){a.links.push({to:b,zebra:z});b.links.push({to:a,zebra:z})}
  for(const a of strips){
    if(a.z){link(node(a.x,a.y),node(a.u,a.v),a.z);continue}
    const flat=a.y===a.v,stops=new Set(flat?[a.x,a.u]:[a.y,a.v]);
    for(const b of strips)if((b.y===b.v)!==flat&&!b.z){
      if(flat&&b.x>=a.x&&b.x<=a.u&&a.y>=b.y&&a.y<=b.v)stops.add(b.x);
      if(!flat&&b.y>=a.y&&b.y<=a.v&&a.x>=b.x&&a.x<=b.u)stops.add(b.y)
    }
    if(flat)for(const d of doors)if(d.y+5===a.y&&d.x>a.x&&d.x<a.u){node(d.x,a.y).door=true;stops.add(d.x)}
    const line=[...stops].sort((m,n)=>m-n).map(n=>flat?node(n,a.y):node(a.x,n));
    for(let i=1;i<line.length;i++)link(line[i-1],line[i],null)
  }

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
    // Two people hand in hand (couple.js). They start by the tower, next to where the player
    // begins, and wander at an easy pace.
    const start=nodes.reduce((a,b)=>distance(a,streets.hub)<distance(b,streets.hub)?a:b);
    const pair={x:start.x,y:start.y,ox:0,oy:0,from:start,to:start,zebra:null,together:true,turn:1,act:null,rest:5,
      pace:21,step:0,pause:0,waited:0,still:false,dir:'right',detour:0};
    // Every scene comes up once, in a new order each time, before any is repeated.
    let program=[];
    const REACH=48;
    function roomy(n){
      return !n.zebra&&!n.crossing&&n.pause<=0&&n.from.y===n.to.y&&Math.abs(n.y-n.to.y)<1&&Math.abs(n.turn)===1&&
        [-REACH,-REACH/2,0,REACH/2,REACH].every(d=>streets.free({x:n.x+d,y:n.y})&&!streets.onRoad({x:n.x+d*1.2,y:n.y}))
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
      if(n.together){if(perform(n,dt))return}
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
  // What they wear for Tết: silk in spring colours.
  const silks=[['#2fa98f','#1c6f66'],['#ffcf3f','#d9852c'],['#ff8fb6','#c8487f'],['#4f86e0','#35479c'],['#fff1cf','#e0a94e'],['#b57bf0','#6f4296']];
  const PERSON=.8;
  function pedestrian(g,n,t){
    const {rect,oval}=townArt;
    const festive=townArt.festive,[coat,dark,hair,skin]=festive?[...silks[n.style],...styles[n.style].slice(2)]:styles[n.style];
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
    if(festive){r(-8,-11,16,9,ink);r(-7,-12,14,9,coat);r(-7,-4,14,1,'#ffe08a');r(-1,-9,1,6,dark);for(const [x,y] of [[-5,-17],[2,-14],[-4,-9],[4,-7]])r(x,y,2,2,'#ffe08a')}
    if(n.style===3&&!festive)r(-6,-15,12,2,'#fff8d3');
    if(!festive&&(n.style===0||n.style===1||n.style===4)){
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
    if(festive&&n.style!==4){r(-10,-32,20,5,ink);r(-9,-31,18,3,n.style%3?'#ffd45a':dark);r(-7,-31,8,1,'#fff6d0')}
    else if(n.style===0||n.style===3){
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
  // Everyone in view, sorted by the ground line they stand on, for the painter in scenery.js.
  function actors(view,state,t,lit,sheet,hero){
    const visible=o=>o.y>view.y-40&&o.y<view.y+view.h+80&&o.x>view.x-88&&o.x<view.x+view.w+88;
    const ground=o=>o.path?o.y+(o.dir==='up'||o.dir==='down'?o.long*.36:9):o.y;
    return [...state.cars,...state.walkers,state.pair].filter(visible).map(n=>({y:ground(n),draw(g){
      g.save();
      // Fade whatever overlaps the player, so the player is always easy to find.
      if(n.path){
        const upright=n.dir==='up'||n.dir==='down';
        const over=this.y>hero.y&&this.y-(upright?n.long*1.1:n.h)<hero.y&&Math.abs(n.x-hero.x)<(upright?20:n.w/2)+8;
        n.fade=(n.fade??1)+((over?.5:1)-(n.fade??1))*.2;g.globalAlpha=n.fade;
        car(g,n,sheet,lit)
      }else{
        const d=Math.hypot((n.x-hero.x)*1.45,n.y-hero.y);
        const least=n.together?.6:.19;
        g.globalAlpha=least+(1-least)*clamp((d-10)/20,0,1);
        if(n.together)couple.draw(g,n,t);else pedestrian(g,n,t)
      }
      g.restore()
    }})).sort((a,b)=>a.y-b.y)
  }
  return {create,actors,sprites,lanes,movements,zebras,nodes,GAP,PERSON,CARS,WALKERS}
})();
