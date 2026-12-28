// The walkable city: two avenues cross four streets, with two parks between the shops.
// Coordinates are in scene pixels. A character's position is the midpoint of their feet.
const streets=(()=>{
  const width=1084,half=48;
  const columns=[170,542,914],rows=[310,630,950,1270];
  const avenues=[356,728],crossings=rows.map(y=>y+96);
  const bounds={l:19,r:width-19,t:311,b:1440};
  // Shops by [column, row]. The two free cells hold parks.
  const cells=[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[0,3],[1,3],[2,3]];
  const parks=[
    {cell:[1,1],lake:false,x:542,top:482,bottom:632,water:{x:542,y:562,rx:42,ry:24}},
    {cell:[2,2],lake:true,x:914,top:802,bottom:1098,water:{x:914,y:952,rx:74,ry:42}}
  ];
  // Which parts of each street exist: west of, between and east of the avenues.
  // Missing parts turn a crossroads into a T-junction or a corner.
  const sections=[[1,1,1],[1,1,1],[1,1,0],[0,1,1]];
  const junctions=crossings.flatMap((y,k)=>avenues.map((x,i)=>({
    x,y,i,k,legs:{n:k>0,e:!!sections[k][i+1],s:k<rows.length-1,w:!!sections[k][i]}
  })));
  const roads=[
    ...sections.map((part,k)=>{
      const l=part[0]?6:avenues[0]-half,r=part[2]?width-6:avenues[1]+half;
      return {x:l,y:crossings[k]-half,w:r-l,h:half*2}
    }),
    ...avenues.map(x=>({x:x-half,y:crossings[0]-half,w:half*2,h:crossings.at(-1)-crossings[0]+half*2}))
  ];
  const doors=cells.map(([c,r])=>({x:columns[c],y:rows[r]+28}));
  const blocks=[
    ...cells.map(([c,r])=>({l:columns[c]-108,r:columns[c]+108,t:rows[r]-148,b:rows[r]+2})),
    ...parks.map(({water:w})=>({l:w.x-w.rx-6,r:w.x+w.rx+6,t:w.y-w.ry-6,b:w.y+w.ry+6}))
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
  return {width,half,rows,columns,cells,parks,avenues,crossings,junctions,roads,bounds,blocks,doors,distance,clamp,free,ground,entrance,riverside,clear,route,walk}
})();
