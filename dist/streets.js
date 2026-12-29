// The walkable city: four avenues cross four streets, with five lots in every row.
// Coordinates are in scene pixels. A character's position is the midpoint of their feet.
const streets=(()=>{
  // What stands where, seen from above. Shops use their project id, everything else is a
  // place from venues.js. Swap two names to move them. The skyline starts right behind the
  // first row, so tall things such as the tower and the wheel look best there.
  const plan=[
    ['tower','styles','color','farm','wheel'],
    ['badminton','office','sessio','match','football'],
    ['orbit','maru','lake','pool','market'],
    ['city','hankey','solar','daymark','stage']
  ];
  // Project ids in the order of `projects` in arcade.js.
  const shops=['styles','color','farm','office','match','orbit','maru','city','hankey','solar','sessio','daymark'];
  // Tall places also cover the stretch of street below them, so keep them off the last row.
  const tall=new Set(['lake','football']);
  // Ground nobody can walk on, measured from the middle of a place's top edge.
  const solid={
    tower:[[-108,0,108,150]],badminton:[[-92,6,92,138]],football:[[-100,0,100,296]],pool:[[-90,40,90,122]],
    fountain:[[-48,50,48,110]],lake:[[-80,102,80,198]],market:[[-104,10,104,66]],wheel:[[-108,0,108,150]],stage:[[-94,0,94,74]]
  };
  const step=372,half=48;
  const columns=plan[0].map((_,c)=>170+c*step),rows=plan.map((_,r)=>310+r*320);
  const width=columns.at(-1)+170;
  const avenues=columns.slice(1).map(x=>x-step/2),crossings=rows.map(y=>y+96);
  const bounds={l:19,r:width-19,t:311,b:1440};
  const find=id=>{const r=plan.findIndex(row=>row.includes(id));return [plan[r].indexOf(id),r]};
  const cells=shops.map(find);
  const venues=plan.flatMap((row,r)=>row.flatMap((id,c)=>{
    if(shops.includes(id))return [];
    const x=columns[c],top=rows[r]-148,bottom=top+(tall.has(id)?296:150);
    return [{id,cell:[c,r],x,top,bottom,gate:{x,y:bottom+(tall.has(id)?12:26)},
      solid:solid[id].map(([l,t,e,b])=>({l:x+l,r:x+e,t:top+t,b:top+b}))}]
  }));
  // Which parts of each street exist. Missing parts turn a crossroads into a T-junction
  // or a corner: the last street has no western end, and tall places close their own.
  const sections=plan.map((row,r)=>row.map((id,c)=>!tall.has(id)&&!(r===rows.length-1&&c===0)));
  const junctions=crossings.flatMap((y,k)=>avenues.map((x,i)=>({
    x,y,i,k,legs:{n:k>0,e:sections[k][i+1],s:k<rows.length-1,w:sections[k][i]}
  })));
  const roads=[
    // Each unbroken stretch of street, from one avenue or city edge to another.
    ...sections.flatMap((part,k)=>{
      const runs=[];
      part.forEach((open,c)=>{
        if(!open)return;
        const l=c?avenues[c-1]-half:6,r=c<avenues.length?avenues[c]+half:width-6;
        if(c&&part[c-1])runs.at(-1).w=r-runs.at(-1).x;else runs.push({x:l,y:crossings[k]-half,w:r-l,h:half*2})
      });
      return runs
    }),
    ...avenues.map(x=>({x:x-half,y:crossings[0]-half,w:half*2,h:crossings.at(-1)-crossings[0]+half*2}))
  ];
  const doors=cells.map(([c,r])=>({x:columns[c],y:rows[r]+28}));
  const blocks=[
    ...cells.map(([c,r])=>({l:columns[c]-108,r:columns[c]+108,t:rows[r]-148,b:rows[r]+2})),
    ...venues.flatMap(v=>v.solid)
  ];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  function inside(p,b){return p.x>=b.l&&p.x<=b.r&&p.y>=b.t&&p.y<=b.b}
  function free(p){return inside(p,bounds)&&!blocks.some(b=>inside(p,b))}
  function ground(p){
    const q={x:clamp(p.x,bounds.l,bounds.r),y:clamp(p.y,bounds.t,bounds.b)};
    const b=blocks.find(b=>inside(q,b));
    if(!b)return q;
    const edges=[{x:b.l-2,y:q.y},{x:b.r+2,y:q.y},{x:q.x,y:b.t-2},{x:q.x,y:b.b+2}];
    return edges.filter(free).sort((a,b)=>distance(a,q)-distance(b,q))[0]
  }
  function entrance(p){
    return doors.findIndex(d=>Math.abs(p.x-d.x)<=55 && p.y>=d.y-27 && p.y<=d.y+22);
  }
  // The place someone is visiting: on its lot or on the pavement in front.
  const venueAt=p=>venues.findIndex(v=>Math.abs(p.x-v.x)<=108&&p.y>=v.top&&p.y<=v.gate.y+18);
  // The pavement along the railing, where the player can fish.
  const riverside=p=>p.y>=bounds.b-20;
  // Intersect each segment with the building lots using the two axis intervals.
  function clear(a,b){
    return !blocks.some(box=>{
      let near=0,far=1;
      for(const [key,min,max] of [['x',box.l,box.r],['y',box.t,box.b]]){
        const d=b[key]-a[key];
        if(!d){if(a[key]<min||a[key]>max)return false;continue}
        const u=(min-a[key])/d,v=(max-a[key])/d;
        near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v));
        if(near>far)return false;
      }
      return true
    })
  }
  const corners=blocks.flatMap(box=>[box.l-11,box.r+11].flatMap(x=>[box.t-12,box.b+15].map(y=>({x,y})))).filter(free);
  const network=corners.map(a=>corners.map(b=>clear(a,b)?distance(a,b):Infinity));
  function route(from,to){
    const end=ground(to);
    if(clear(from,end))return [end];
    // Shortest visible path with a little clearance around each corner.
    const nodes=[...corners,from,end],first=nodes.length-2,last=nodes.length-1;
    const cost=nodes.map(()=>Infinity),prev=[],seen=new Set();
    cost[first]=0;
    while(seen.size<nodes.length){
      let i=-1;
      for(let n=0;n<nodes.length;n++)if(!seen.has(n)&&(i<0||cost[n]<cost[i]))i=n;
      if(i<0||!isFinite(cost[i]))return [];
      if(i===last)break;
      seen.add(i);
      for(let j=0;j<nodes.length;j++){
        if(seen.has(j))continue;
        const step=network[i]?.[j]??(clear(nodes[i],nodes[j])?distance(nodes[i],nodes[j]):Infinity);
        if(cost[i]+step<cost[j]){cost[j]=cost[i]+step;prev[j]=i}
      }
    }
    const result=[];
    for(let j=last;j!==first;j=prev[j])result.unshift({...nodes[j]});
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
  return {width,half,rows,columns,plan,shops,cells,venues,avenues,crossings,junctions,roads,bounds,blocks,doors,distance,clamp,free,ground,entrance,venueAt,riverside,clear,route,walk}
})();
