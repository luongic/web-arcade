// The walkable city. A river bends through the middle with the Avengers tower standing in its
// curve, two bridges cross it, and almost every street ends against another one. That leaves
// T-junctions instead of crossroads, with alleys cutting through the rows of houses.
// Coordinates are in scene pixels. A character's position is the midpoint of their feet.
const streets=(()=>{
  const width=2960,half=48,CURB=63;
  // Streets by the line along their middle: x, y, x, y. One that reaches the side of the city
  // runs off it. Keep junctions on the same street at least 290 apart, so vehicles fit between.
  const lines=[
    [0,406,width,406],[330,726,1290,726],[1670,874,width,874],[0,1194,width,1194],
    [640,406,640,726],[330,726,330,1194],[1290,406,1290,1194],[1670,406,1670,1194],[2300,406,2300,874],[2620,874,2620,1194],
    // The two bridges.
    [960,1194,960,1848],[2000,1194,2000,1848],
    [0,1848,width,1848],[0,2316,1480,2316],[1860,2168,width,2168],[0,2636,width,2636],
    [500,1848,500,2316],[900,2316,900,2636],[1480,1848,1480,2636],[2480,1848,2480,2168],[1860,2168,1860,2636],[2190,2168,2190,2636]
  ];
  // Rows of buildings: left end, right end, front line, what stands there from left to right,
  // and how deep the lots are. A name is a project id or a place from venues.js; swap two to
  // move them. `~` is a terrace of houses that fills the room left over, `|` an alley.
  const plan=[
    [8,2952,310,'~ farm ~ color ~ wheel ~ stage ~'],
    [62,562,630,'office | ~'],[718,1212,630,'~ | sessio'],
    [62,252,774,'~',96],[62,252,926,'~',110],[62,252,1098,'~',130],
    [408,1212,1098,'football | ~ | orbit ~'],[624,1212,906,'| ~ | ~',96],
    [1748,2222,778,'match | ~'],[1748,2222,586,'~ | ~',96],
    [2378,2898,778,'~ | badminton ~'],[2378,2898,586,'~ | ~',96],
    [1748,2542,1098,'styles ~ | pizzahut ~'],[2698,2898,1098,'~'],
    [62,882,1752,'~ | pool ~ landmark'],[2078,2898,1752,'bitexco ~ market | ~'],
    [62,422,2220,'city ~'],[62,422,2028,'~ | ~',96],
    [578,1402,2220,'~ | hankey ~ | solar'],[578,1402,2028,'~ | ~ | ~',96],
    [62,822,2540,'~ | ~ maru | ~'],[978,1402,2540,'circlek | ~'],
    [1558,2402,2072,'~ | daymark ~ | kotiti'],[2558,2898,2072,'~ | ~'],
    [1938,2112,2540,'~'],[1938,2112,2348,'~',96],
    [2268,2898,2540,'tdtu']
  ];
  // Places with a lot of their own: middle, front line.
  const alone={tower:[1480,1418],walk:[1480,1098],lake:[1670,2540]};
  // Extra footpaths by their middle line: round the tower, down the walking street, along the
  // water and over the little square by the lake.
  const walks=[
    [1345,1257,1345,1462],[1345,1462,1615,1462],[1615,1257,1615,1462],
    [1394,469,1394,1131],[1566,469,1566,1131],
    [34,1571,897,1571],[34,1571,34,1785],[2063,1571,2926,1571],[2926,1571,2926,1785],
    [34,663,267,663],[1543,2105,1797,2105]
  ];
  // Where a visit starts when no project is chosen: in front of the tower.
  const hub={x:1480,y:1450};
  // Project ids in the order of `projects` in arcade.js.
  const shops=['styles','color','farm','office','match','orbit','maru','city','hankey','solar','sessio','daymark'];
  const LOT=216,ALLEY=46;
  const wide={landmark:200,bitexco:210,kotiti:240,tdtu:630};
  // Lots that are deeper than a row of buildings.
  const deep={football:296,lake:296,walk:618,tdtu:290};
  // Open ground between the front of a building and the pavement.
  const yard={tdtu:76};
  // Ground nobody can walk on, measured from the middle of a place's top edge.
  const solid={
    tower:[[-100,0,100,150]],landmark:[[-84,0,84,150]],bitexco:[[-90,0,90,150]],kotiti:[[-112,0,112,150]],pizzahut:[[-104,0,104,150]],circlek:[[-104,0,104,150]],tdtu:[[-284,8,284,214]],
    badminton:[[-92,6,92,138]],football:[[-100,0,100,296]],pool:[[-90,40,90,122]],
    fountain:[[-48,50,48,110]],lake:[[-80,102,80,198]],market:[[-104,10,104,66]],wheel:[[-108,0,108,150]],stage:[[-94,0,94,74]],
    walk:[[-50,40,50,92],[-54,150,54,250],[-50,310,50,362],[-50,420,50,472]]
  };
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

  // --- The river: both banks from west to east, and the decks of the bridges ---
  const banks={
    north:[[-60,1304],[1110,1304],[1298,1492],[1662,1492],[1850,1304],[width+60,1304]],
    south:[[-60,1538],[1013,1538],[1201,1726],[1759,1726],[1947,1538],[width+60,1538]]
  };
  const along=points=>x=>{
    const i=clamp(points.findIndex(p=>p[0]>=x),1,points.length-1),[a,b]=points[i-1],[c,d]=points[i];
    return b+(d-b)*clamp((x-a)/(c-a),0,1)
  };
  const north=along(banks.north),south=along(banks.south);
  const DECK=74;
  const bridges=lines.filter(([x,y,u,v])=>x===u&&y<1304&&v>1538).map(([x,y,,v])=>({x,l:x-DECK,r:x+DECK,from:y+half,to:v-half}));

  // --- Lots, terraces and alleys, laid out from the plan ---
  const lots=new Map(),terraces=[],alleys=[];
  for(const [l,r,y,what,depth=148] of plan){
    const items=what.split(' '),size=id=>id==='|'?ALLEY:wide[id]??LOT;
    const free=r-l-items.reduce((sum,id)=>sum+(id==='~'?0:size(id)),0),share=free/items.filter(id=>id==='~').length;
    let x=l;
    for(const id of items){
      const w=id==='~'?share:size(id);
      if(id==='~')terraces.push({l:Math.round(x),r:Math.round(x+w),y,depth});
      else if(id==='|')alleys.push([x+w/2,y-depth,x+w/2,y+2]);
      else lots.set(id,[x+w/2,y]);
      x+=w
    }
    // A row that no street runs past stands behind another one, with an alley in front.
    if(!lines.some(([a,b,c,d])=>b===d&&b===y+96&&a<r&&c>l))alleys.push([l,y+23,r,y+23])
  }
  for(const [id,at] of Object.entries(alone))lots.set(id,at);
  const cells=shops.map(id=>lots.get(id));
  const doors=cells.map(([x,y])=>({x,y:y+28}));
  const venues=[...lots].filter(([id])=>!shops.includes(id)).map(([id,[x,y]])=>{
    const bottom=y+2,top=bottom-(deep[id]??150);
    return {id,x,top,bottom,half:Math.max(LOT,wide[id]??0)/2,foot:bottom-2-(yard[id]??0),gate:{x:x+(id==='kotiti'?-76:0),y:bottom+(id==='football'?12:26)},solid:solid[id].map(([l,t,e,b])=>({l:x+l,r:x+e,t:top+t,b:top+b}))}
  });

  // --- Junctions: where a street across meets one that runs up and down ---
  const level=lines.filter(([,a,,b])=>a===b),upright=lines.filter(([a,,b])=>a===b);
  const junctions=level.flatMap(([l,y,r])=>upright.filter(([x,t,,b])=>x>=l&&x<=r&&y>=t&&y<=b).map(([x,t,,b])=>({
    x,y,legs:{n:y>t,e:x<r,s:y<b,w:x>l},next:{}
  })));
  // The next junction along each leg, or null where the street runs off the side of the city.
  for(const j of junctions)for(const [leg,far] of Object.entries({n:o=>j.y-o.y,e:o=>o.x-j.x,s:o=>o.y-j.y,w:o=>j.x-o.x})){
    if(!j.legs[leg])continue;
    const same=junctions.filter(o=>far(o)>0&&('ns'.includes(leg)?o.x===j.x:o.y===j.y)).sort((a,b)=>far(a)-far(b));
    j.next[leg]=same[0]??null
  }
  const roads=lines.map(([x,y,u,v])=>{
    const l=x===0?6:x-half,r=u===width?width-6:u+half;
    return {x:l,y:y-half,w:r-l,h:v-y+half*2}
  });
  const onRoad=p=>roads.some(r=>p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h);

  // --- Where people can stand ---
  const bounds={l:19,r:width-19,t:311,b:2730};
  // The water, cut into strips narrow enough to follow the slanted parts of the banks.
  const water=[];
  {
    const cuts=[-60,width+60];
    for(const b of bridges)cuts.push(b.l+4,b.r-4);
    for(const line of Object.values(banks))for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i];
      if(b!==d)for(let x=a;x<=c;x+=(c-a)/10)cuts.push(Math.round(x))
    }
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i];
      if(r===l||bridges.some(b=>l>=b.l&&r<=b.r))continue;
      water.push({l,r,t:Math.min(north(l),north(r))-17,b:Math.max(south(l),south(r))+9})
    }
  }
  // Houses and shops that stand wall to wall make a single block.
  const walls=[];
  for(const b of [
    ...cells.map(([x,y])=>({l:x-LOT/2,r:x+LOT/2,t:y-148,b:y+2})),
    ...terraces.map(({l,r,y,depth})=>({l,r,t:y-depth,b:y+2}))
  ].sort((a,b)=>a.b-b.b||a.t-b.t||a.l-b.l)){
    const a=walls.at(-1);
    if(a&&a.t===b.t&&a.b===b.b&&b.l-a.r<2)a.r=b.r;else walls.push(b)
  }
  const blocks=[...walls,...venues.flatMap(v=>v.solid),...water];
  function inside(p,b){return p.x>=b.l&&p.x<=b.r&&p.y>=b.t&&p.y<=b.b}
  function free(p){return inside(p,bounds)&&!blocks.some(b=>inside(p,b))}
  // The nearest place to stand. Neighbouring blocks can hide each other's edges, so look
  // along the way out of the one that was hit until open ground turns up.
  function ground(p){
    const q={x:clamp(p.x,bounds.l,bounds.r),y:clamp(p.y,bounds.t,bounds.b)};
    if(free(q))return q;
    let best=null;
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const at={...q};
      for(let n=0;n<12;n++){
        const b=blocks.find(b=>inside(at,b));
        if(!b)break;
        if(dx)at.x=dx<0?b.l-2:b.r+2;else at.y=dy<0?b.t-2:b.b+2
      }
      if(free(at)&&(!best||distance(at,q)<distance(best,q)))best=at
    }
    return best??doors.reduce((a,b)=>distance(a,q)<distance(b,q)?a:b)
  }
  function entrance(p){
    return doors.findIndex(d=>Math.abs(p.x-d.x)<=55 && p.y>=d.y-27 && p.y<=d.y+22);
  }
  // The place someone is visiting: on its lot or on the pavement in front.
  const venueAt=p=>venues.findIndex(v=>Math.abs(p.x-v.x)<=v.half&&p.y>=v.top&&p.y<=v.gate.y+18);
  // Someone at a railing, where the player can fish: 1 with the river below them on the
  // screen, -1 with the river above, 0 anywhere else.
  function shore(p){
    if(bridges.some(b=>p.x>b.l-4&&p.x<b.r+4))return 0;
    return p.y<=north(p.x)&&p.y>=north(p.x)-40?1:p.y>=south(p.x)&&p.y<=south(p.x)+32?-1:0
  }
  // The river between its banks, away from the bridges.
  const wet=p=>p.y>north(p.x)&&p.y<south(p.x)&&!bridges.some(b=>p.x>=b.l&&p.x<=b.r);
  // Whether the straight way from a to b is open. A segment crosses a block where the
  // stretches it spends within the block's width and within its height overlap.
  function clear(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,l=Math.min(a.x,b.x),r=Math.max(a.x,b.x),t=Math.min(a.y,b.y),d=Math.max(a.y,b.y);
    for(const box of blocks){
      if(box.r<l||box.l>r||box.b<t||box.t>d)continue;
      if(!dx||!dy)return false;
      const u=(box.l-a.x)/dx,v=(box.r-a.x)/dx,m=(box.t-a.y)/dy,n=(box.b-a.y)/dy;
      if(Math.max(0,Math.min(u,v),Math.min(m,n))<=Math.min(1,Math.max(u,v),Math.max(m,n)))return false
    }
    return true
  }
  const corners=blocks.flatMap(box=>[box.l-11,box.r+11].flatMap(x=>[box.t-12,box.b+15].map(y=>({x,y})))).filter(free);
  // How far each corner is from every other one in plain sight. Worked out on the first trip.
  let network;
  function survey(){
    network=corners.map(()=>new Float64Array(corners.length).fill(Infinity));
    corners.forEach((a,i)=>{for(let j=i+1;j<corners.length;j++)if(clear(a,corners[j]))network[i][j]=network[j][i]=distance(a,corners[j])});
    return network
  }
  function route(from,to){
    const end=ground(to);
    if(clear(from,end))return [end];
    // Shortest visible path with a little clearance around each corner. `last` is the end.
    const known=network??survey(),last=corners.length;
    const cost=corners.map(c=>clear(from,c)?distance(from,c):Infinity),rest=corners.map(c=>clear(c,end)?distance(c,end):Infinity);
    const prev=new Int16Array(last+1).fill(-1),done=new Uint8Array(last+1);
    cost.push(Infinity);
    for(;;){
      let i=-1,least=Infinity;
      for(let k=0;k<=last;k++)if(!done[k]&&cost[k]<least){least=cost[k];i=k}
      if(i<0)return [];
      if(i===last)break;
      done[i]=1;
      const row=known[i];
      for(let j=0;j<last;j++)if(least+row[j]<cost[j]){cost[j]=least+row[j];prev[j]=i}
      if(least+rest[i]<cost[last]){cost[last]=least+rest[i];prev[last]=i}
    }
    const result=[end];
    for(let j=prev[last];j>=0;j=prev[j])result.unshift({...corners[j]});
    return result
  }
  function walk(p,dx,dy){
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
    const pos={...p};
    for(let i=0;i<steps;i++){
      if(free({x:pos.x+dx/steps,y:pos.y}))pos.x+=dx/steps;
      if(free({x:pos.x,y:pos.y+dy/steps}))pos.y+=dy/steps
    }
    return pos
  }
  return {width,half,CURB,hub,lines,plan,shops,cells,venues,terraces,alleys,walks,junctions,roads,onRoad,bridges,banks,north,south,bounds,blocks,doors,distance,clamp,free,ground,entrance,venueAt,shore,wet,clear,route,walk}
})();
