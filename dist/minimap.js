// The maps of the city. The small one in the corner is a plain plan with the player's position,
// heading and way ahead. The large one in the map window is a picture of the city itself.
// The coordinates are made up: they place this city around the quay in the middle of Saigon and
// follow the character only. The device is never asked where it is.
const minimap=(()=>{
  const {width,half,lines,bridges,banks,cells,venues:places,terraces,alleys}=streets;
  // The part of the city that both maps show.
  const area={x:0,y:150,w:width,h:2600};

  // --- Position and heading ---
  const HOME={x:1480,y:1450,lat:10.7735,lng:106.706},DEGREES=2.7e-6;
  const gps=p=>({lat:HOME.lat-(p.y-HOME.y)*DEGREES,lng:HOME.lng+(p.x-HOME.x)*DEGREES});
  const winds=[['Bắc','North'],['Đông Bắc','Northeast'],['Đông','East'],['Đông Nam','Southeast'],['Nam','South'],['Tây Nam','Southwest'],['Tây','West'],['Tây Bắc','Northwest']];
  // Degrees clockwise from north for a step across the screen, and the name of that direction.
  const bearing=(dx,dy)=>(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
  const wind=angle=>winds[Math.round(angle/45)%8];
  // Part of the way to a new heading, turning the shorter way round.
  const turn=(from,to,share)=>(from+((to-from+540)%360-180)*share+360)%360;

  // --- The plan and the picture, painted once for each size ---
  const sheet=(w,options)=>{
    const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*area.h/area.w);
    const g=c.getContext('2d',options),s=w/area.w;
    g.setTransform(s,0,0,s,-area.x*s,-area.y*s);return [c,g,s]
  };
  const green=['wheel','badminton','football','fountain','lake'];
  function plan(w){
    const [c,g]=sheet(w);
    const box=(l,t,r,b,color)=>{g.fillStyle=color;g.fillRect(l,t,r-l,b-t)};
    const shape=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
    const strokes=(list,size,color)=>{g.strokeStyle=color;g.lineWidth=size;g.beginPath();for(const [x,y,u,v] of list){g.moveTo(x,y);g.lineTo(u,v)}g.stroke()};
    g.lineCap='square';
    box(area.x,area.y,area.x+area.w,area.y+area.h,'#574a80');
    // Paths, then what stands or grows between them.
    strokes(alleys,42,'#7a6ca6');
    for(const {l,r,y,depth} of terraces)box(l,y-depth,r,y,'#382c5f');
    for(const [x,y] of cells)box(x-108,y-148,x+108,y,'#382c5f');
    for(const v of places)box(v.x-v.half,v.top,v.x+v.half,v.bottom,green.includes(v.id)?'#4d9468':v.id==='pool'?'#49b4dd':landmarks.size[v.id]||v.id==='walk'?'#9d8fc6':'#8a5a80');
    for(const s of [-1,1])shape([[1480+s*346,1262],[1480+s*158,1262],[1480+s*158,1458]],'#4d9468');
    box(1566,2134,1774,2226,'#4d9468');box(0,2742,width,area.y+area.h,'#3d7a58');
    // The river, with a lighter edge.
    shape([...banks.north,...[...banks.south].reverse()],'#9fd8f0');
    shape([...banks.north.map(([x,y])=>[x,y+16]),...[...banks.south].reverse().map(([x,y])=>[x,y-16])],'#3385c0');
    // Streets last, so that the bridges lie over the water.
    strokes(lines,half*2+30,'#32264f');strokes(lines,half*2,'#d8cbee');
    for(const b of bridges)strokes([[b.l,b.from+60,b.l,b.to-60],[b.r,b.from+60,b.r,b.to-60]],26,b.x<width/2?'#ffffff':'#6fc7b2');
    towers(g);return c
  }
  // The landmarks at their true size, from their own pictures.
  function towers(g){
    for(const v of [...places].sort((a,b)=>a.bottom-b.bottom)){
      const size=landmarks.size[v.id];if(!size)continue;
      const {day}=landmarks.picture(v.id),[left,right,up]=size;
      g.imageSmoothingQuality='high';g.drawImage(day,v.x-left,v.foot-up,left+right,day.height/2)
    }
  }
  function picture(w){
    const [c,g,s]=sheet(w,{alpha:false}),lighting={day:0,night:0,lit:0,dawn:0};
    const view={...area,zoom:s,sx:s,sy:s,grain:cityLight.grain(w)};
    g.imageSmoothingQuality='high';
    townArt.backdrop(g,view,7,lighting);
    cityScene.draw(g,view,{time:7,lighting,near:-1,hero:{x:-999,y:-999}},[],true);
    return c
  }
  const made={};
  function base(kind,w,paint){
    if(made[kind]?.width!==w)made[kind]=paint(w);
    return made[kind]
  }

  // --- What changes: pins, the way ahead and the player ---
  // Sizes are in CSS pixels; `k` is how many canvas pixels one of them takes.
  function fit(canvas,ratio){
    const w=Math.round(canvas.clientWidth*ratio);
    if(w&&canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*area.h/area.w)}
    return w>0
  }
  const onMap=(canvas,p)=>{const s=canvas.width/area.w;return [(p.x-area.x)*s,(p.y-area.y)*s]};
  // A point of the city under a press on a map.
  const under=(canvas,x,y)=>({x:area.x+x/canvas.clientWidth*area.w,y:area.y+y/canvas.clientHeight*area.h});
  function way(g,canvas,from,path,k){
    if(!path.length)return;
    g.lineJoin='round';g.lineCap='round';
    for(const [size,color] of [[4.6,'#2a153b'],[2.4,'#ffda36']]){
      g.lineWidth=size*k;g.strokeStyle=color;g.beginPath();g.moveTo(...onMap(canvas,from));
      for(const p of path)g.lineTo(...onMap(canvas,p));
      g.stroke()
    }
    const [x,y]=onMap(canvas,path.at(-1));
    for(const [r,color] of [[5,'#2a153b'],[3.8,'#ffda36'],[1.8,'#e8404c']]){g.fillStyle=color;g.beginPath();g.arc(x,y,r*k,0,Math.PI*2);g.fill()}
  }
  // The player: a beam in the direction they are heading, a ring that pulses, and an arrow.
  function marker(g,[x,y],heading,k,time){
    g.save();g.translate(x,y);
    if(time!==null){
      const beat=time*.7%1;
      g.strokeStyle=`rgba(255,255,255,${.75*(1-beat)})`;g.lineWidth=1.4*k;g.beginPath();g.arc(0,0,(5+beat*10)*k,0,Math.PI*2);g.stroke()
    }
    g.rotate(heading*Math.PI/180);
    const beam=g.createRadialGradient(0,0,0,0,0,30*k);
    beam.addColorStop(0,'#fff3a8e0');beam.addColorStop(1,'#fff3a800');
    g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.arc(0,0,30*k,-Math.PI/2-.5,-Math.PI/2+.5);g.closePath();g.fill();
    const arrow=(grow,color)=>{const a=(5.4+grow)*k,b=(7.2+grow*1.5)*k;g.fillStyle=color;g.beginPath();g.moveTo(0,-b);g.lineTo(a,b*.78);g.lineTo(0,b*.36);g.lineTo(-a,b*.78);g.closePath();g.fill()};
    arrow(2.2,'#25162f');arrow(1,'#fff');arrow(0,'#f0404e');
    g.restore()
  }
  // The small map. pins: {x, y, seen, goal} for each project, or with a color of their own.
  function draw(canvas,{p,heading,path,pins,time,ratio}){
    if(!fit(canvas,ratio))return;
    const g=canvas.getContext('2d'),k=canvas.width/canvas.clientWidth;
    g.drawImage(base('plan',canvas.width,plan),0,0);
    for(const pin of pins){
      const [x,y]=onMap(canvas,pin),r=(pin.goal?3.4:2.4)*k;
      g.fillStyle='#25162f';g.fillRect(x-r-k,y-r-k,2*(r+k),2*(r+k));
      g.fillStyle=pin.goal?'#fff':pin.color??(pin.seen?'#7dffc4':'#ffc93c');g.fillRect(x-r,y-r,2*r,2*r)
    }
    way(g,canvas,p,path,k);marker(g,onMap(canvas,p),heading,k,time)
  }
  // The large map. pins also have a name and `shop` for a project. chosen is the one to highlight.
  // Names need room: on a small screen they stay in the list next to the map.
  // Returns where each name ended up, in canvas pixels, for pick below.
  function chart(canvas,{p,heading,path,pins,chosen,ratio}){
    if(!fit(canvas,ratio))return [];
    const g=canvas.getContext('2d'),k=canvas.width/canvas.clientWidth,roomy=canvas.clientWidth>=430;
    g.drawImage(base(townArt.festive?'tet':'picture',canvas.width,picture),0,0);
    way(g,canvas,p,path,k);
    g.textAlign='center';g.textBaseline='middle';g.font=`700 ${11*k}px Nunito,sans-serif`;
    // A name that would cover another one, or the player, steps up or down.
    const [u,v]=onMap(canvas,p),taken=[{l:u-9*k,t:v-11*k,r:u+9*k,b:v+9*k}];
    const apart=(a,b)=>a.r+2*k<b.l||b.r+2*k<a.l||a.b+2*k<b.t||b.b+2*k<a.t;
    const tags=pins.map(pin=>{
      const [x,y]=onMap(canvas,pin),text=(pin.seen?'✓ ':'')+pin.name,w=g.measureText(text).width+10*k,h=16*k;
      const l=Math.max(2*k,Math.min(canvas.width-w-2*k,x-w/2)),row=n=>{const t=y-h/2+n*(h+3*k);return {l,t,r:l+w,b:t+h}};
      const box=roomy&&[0,-1,1,-2,2].map(row).find(a=>taken.every(b=>apart(a,b)))||row(0);
      taken.push(box);return {...box,x,y,text,shown:roomy}
    });
    const order=pins.map((pin,i)=>({pin,i})).sort((a,b)=>(a.i===chosen)-(b.i===chosen));
    for(const {pin,i} of order){
      const {x,y,l,t,r:right,b:low,text}=tags[i],w=right-l,h=low-t,on=i===chosen;
      if(!roomy&&!on){
        const r=(pin.shop?3.6:2.6)*k;
        g.fillStyle='#25162f';g.fillRect(x-r-k,y-r-k,2*(r+k),2*(r+k));g.fillStyle=!pin.shop?'#fff3dc':pin.seen?'#7dffc4':'#ffc93c';g.fillRect(x-r,y-r,2*r,2*r);continue
      }
      g.fillStyle='#201337';g.fillRect(l-k,t-k,w+2*k,h+2*k);
      g.fillStyle=on?'#ffdc59':pin.shop?'#4a3676':'#2f5f52';g.fillRect(l+k,t+k,w-2*k,h-2*k);
      g.fillStyle=on?'#fff2b8':pin.shop?'#8b74b8':'#6fa084';g.fillRect(l+k,t+k,w-2*k,k);
      g.fillStyle=on?'#29163e':pin.seen?'#a9ffd9':'#fff7db';g.fillText(text,l+w/2,t+h/2+k)
    }
    marker(g,[u,v],heading,k*1.25,null);
    return tags
  }
  // The pin whose name or place is under a press on the large map, or -1.
  function pick(canvas,tags,x,y){
    const k=canvas.width/canvas.clientWidth,u=x*k,v=y*k,named=tags.findIndex(a=>a.shown&&u>=a.l&&u<=a.r&&v>=a.t&&v<=a.b);
    if(named>=0)return named;
    let best=-1,least=17*k;
    tags.forEach((a,i)=>{const d=Math.hypot(a.x-u,a.y-v);if(d<least){least=d;best=i}});
    return best
  }
  return {area,gps,bearing,wind,turn,draw,chart,under,pick}
})();
