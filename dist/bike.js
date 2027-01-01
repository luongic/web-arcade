// The player's own scooter, a black Air Blade with gold lettering. It waits next to the place where
// a visit starts. explore.js decides when the player gets on and off.
const bike=(()=>{
  const {rect,oval,light,poly}=townArt;
  const ink='#0d0a16',black='#24232f',deep='#171621',edge='#5d5d72',shine='#9a9bb0',gold='#e0ad45',steel='#b9bccb';
  // Pictures are painted in small units, UNIT scene pixels each, from the middle of the foot.
  const UNIT=.52,W=112,H=84;
  const art={};
  function sheet(paint){
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d');g.translate(W/2,H-3);paint(g,(x,y,w,h,color)=>rect(g,x,y,w,h,color));return c
  }
  // A panel with a dark outline.
  function panel(g,points,fill){
    for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])poly(g,points.map(([a,b])=>[a+x,b+y]),ink);
    poly(g,points,fill)
  }
  function wheel(g,x,y,disc){
    oval(g,x,y,13,13,ink);oval(g,x,y,12,12,'#2c2a36');oval(g,x,y,9,9,ink);
    if(disc){oval(g,x,y,6,6,'#8b8d9d');oval(g,x,y,4.5,4.5,'#4b4a5a')}
    g.strokeStyle='#73748a';g.lineWidth=2;
    for(let i=0;i<5;i++){const a=i*Math.PI*.4+.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*8.5,y+Math.sin(a)*8.5);g.stroke()}
    g.strokeStyle='#8b8ca2';g.lineWidth=1;g.beginPath();g.arc(x,y,8.5,0,Math.PI*2);g.stroke();
    oval(g,x,y,2.5,2.5,steel);g.strokeStyle='#55536a';g.beginPath();g.arc(x,y,11.5,3.6,5.4);g.stroke()
  }
  function side(g,r){
    wheel(g,-31,-13,false);wheel(g,34,-13,true);
    // Fork and front mudguard.
    poly(g,[[25,-34],[30,-34],[36,-12],[32,-12]],ink);poly(g,[[27,-33],[29,-33],[35,-13],[33,-13]],'#8b8d9d');
    panel(g,[[21,-25],[30,-30],[40,-28],[48,-20],[46,-18],[38,-24],[29,-24],[22,-19]],(x,y)=>y<-26?edge:black);
    // Engine under the seat, then the body from the tail to the footboard.
    panel(g,[[-27,-24],[2,-24],[8,-11],[-16,-9],[-30,-14]],(x,y)=>(x-y)%5===0?'#55546a':'#33313f');
    panel(g,[[-49,-43],[-40,-46],[-12,-42],[4,-35],[14,-26],[18,-12],[2,-11],[-8,-20],[-24,-26],[-40,-34]],(x,y)=>{
      const d=y+35+(x+49)*-.28;return d<-8?edge:d<-6?'#3d3c4c':Math.abs(d-4)<1?'#4a495b':d>10?deep:black});
    // Seat.
    panel(g,[[-45,-46],[-38,-50],[-22,-49],[-13,-46],[0,-46],[8,-40],[6,-36],[-12,-41],[-34,-44]],(x,y)=>y<-47||x>-13&&y<-44?'#6a6879':'#3a3846');
    r(-52,-45,8,2,ink);r(-51,-45,6,1,steel);r(-51,-42,5,4,ink);r(-50,-41,4,3,'#ff4b4b');
    // Exhaust with its shield.
    panel(g,[[-52,-22],[-45,-27],[-20,-19],[-8,-13],[-9,-9],[-22,-12],[-44,-15],[-51,-17]],(x,y)=>x<-47?'#8b8d9d':y<-20+(x+44)*.3?'#777889':'#3b3a49');
    // Front shield in three layers, like the folded panels of the real one.
    panel(g,[[13,-40],[18,-55],[28,-58],[38,-47],[43,-38],[34,-31],[27,-20],[22,-9],[9,-9],[13,-22]],black);
    poly(g,[[24,-50],[33,-45],[30,-34],[21,-16],[16,-12],[19,-30]],'#3b3b4c');poly(g,[[24,-50],[26,-49],[21,-30],[17,-13],[15,-13],[19,-30]],shine);
    poly(g,[[34,-33],[27,-20],[22,-9],[19,-9],[25,-24]],deep);
    // Headlight and indicator.
    panel(g,[[33,-45],[38,-46],[44,-38],[36,-37]],'#e9f3ff');r(36,-43,3,2,'#ffffff');r(31,-41,2,5,'#ffb347');
    // Dark visor, handlebar and mirror.
    panel(g,[[18,-56],[24,-66],[29,-66],[35,-52],[28,-57]],(x,y)=>x-y*.4>52?'#5a6c9c':'#2b3350');
    r(9,-61,15,4,ink);r(10,-60,7,2,'#4a495b');r(17,-60,6,2,steel);r(7,-60,3,3,ink);
    for(let i=0;i<9;i++)r(17-i*.5,-62-i,2,1,ink);panel(g,[[6,-78],[13,-79],[16,-75],[13,-71],[7,-72]],(x,y)=>y<-76?'#a7c3dc':'#4b5b74');
    // Gold lettering.
    for(const [x,y,w] of [[-38,-40,2],[-35,-40,1],[-33,-39,2],[-30,-39,2],[-27,-38,1],[-25,-38,2],[-22,-37,2]])r(x,y,w,2,gold);
    r(27,-53,2,4,gold);r(29,-54,2,2,gold);r(31,-52,2,4,gold);r(33,-50,2,2,gold);
    for(const x of [20,22,24,26,28])r(x,-37,1,2,steel)
  }
  // Mirrors, handlebar and grips look the same from both ends.
  function bar(g,r){
    for(const s of [-1,1]){
      for(let i=0;i<12;i++)r(s*(13+i*.5)-1,-62-i,2,1,ink);
      panel(g,[[s*15,-78],[s*25,-78],[s*26,-73],[s*17,-71]].sort((a,b)=>0),'#54647e');r(s*20-3,-77,6,1,'#a7c3dc');
      r(s>0?9:-25,-61,16,5,ink);r(s>0?18:-24,-60,6,3,'#4a495b')
    }
    r(-10,-61,20,4,steel)
  }
  function front(g,r){
    r(-6,-27,12,27,ink);r(-5,-26,10,25,'#2c2a36');for(let y=-23;y<-3;y+=4){r(-4,y,3,1,ink);r(1,y+1,3,1,ink)}
    for(const x of [-9,7]){r(x,-32,3,22,ink);r(x+1,-31,1,20,steel)}
    bar(g,r);
    panel(g,[[-10,-30],[10,-30],[7,-19],[-7,-19]],(x,y)=>y<-27?edge:black);
    panel(g,[[-12,-58],[12,-58],[19,-44],[18,-31],[13,-15],[8,-27],[0,-31],[-8,-27],[-13,-15],[-18,-31],[-19,-44]],(x,y)=>Math.abs(Math.abs(x)-9-(y+58)*.1)<1?edge:Math.abs(x)>13?'#3b3b4c':black);
    panel(g,[[-7,-67],[7,-67],[11,-55],[0,-50],[-11,-55]],(x,y)=>x+y*.5<-36?'#5a6c9c':'#2b3350');
    for(const s of [-1,1]){panel(g,[[s*3,-41],[s*15,-47],[s*16,-42],[s*6,-36]],'#e9f3ff');r(s>0?15:-17,-40,2,6,'#ffb347')}
    r(-3,-47,2,3,gold);r(0,-48,2,4,gold);r(-3,-34,6,1,steel)
  }
  function rear(g,r){
    r(-7,-28,14,28,ink);r(-6,-27,12,26,'#2c2a36');for(let y=-24;y<-3;y+=4){r(-5,y,4,1,ink);r(1,y+1,4,1,ink)}
    bar(g,r);
    panel(g,[[9,-24],[17,-26],[18,-9],[11,-8]],(x,y)=>y<-22?'#8b8d9d':x<12?'#777889':'#3b3a49');
    panel(g,[[-15,-45],[15,-45],[16,-33],[9,-24],[-9,-24],[-16,-33]],(x,y)=>Math.abs(x)>11?'#3b3b4c':black);
    panel(g,[[-10,-52],[10,-52],[14,-45],[11,-42],[-11,-42],[-14,-45]],(x,y)=>y<-49?'#6a6879':'#3a3846');
    panel(g,[[-9,-39],[9,-39],[5,-33],[-5,-33]],'#ff4b4b');r(-6,-38,12,1,'#ffb0a0');for(const x of [-14,11])r(x,-38,3,3,'#ffb347');
    r(-6,-28,12,9,ink);r(-5,-27,10,7,'#fff7e3');r(-3,-25,6,1,'#4a495b');r(-3,-23,6,1,'#4a495b');
    for(const x of [-13,11])r(x,-42,2,1,gold)
  }
  const views={side,front,rear};
  function picture(g,view){
    const c=art[view]??=sheet(views[view]);
    g.drawImage(c,-W/2*UNIT,-(H-3)*UNIT,W*UNIT,H*UNIT)
  }
  const facing=dir=>dir==='up'?'rear':dir==='down'?'front':'side';
  const skin='#ffcc93',ruby='#a62148',coral='#ec3b49',denim='#4e4794',outline='#25162f';
  // A limb of square pixels from one joint to the next.
  function limb(g,points,size,color){
    for(const [s,c] of [[size+2,outline],[size,color]])for(let k=1;k<points.length;k++){
      const [x,y]=points[k-1],[u,v]=points[k],n=Math.ceil(Math.hypot(u-x,v-y));
      for(let i=0;i<=n;i++)rect(g,x+(u-x)*i/n-s/2,y+(v-y)*i/n-s/2,s,s,c)
    }
  }
  // at: where the wheels touch the ground. o: dir, rider, time, moving and lit.
  function draw(g,at,{dir,rider=false,time=0,moving=false,lit=0}){
    const view=facing(dir),shake=moving?Math.round(Math.sin(time*34))*.5:0;
    g.save();g.translate(Math.round(at.x),Math.round(at.y));
    oval(g,0,0,view==='side'?27:12,4.5,'#1d102c80');
    if(dir==='left')g.scale(-1,1);
    if(moving&&view!=='front')for(let i=0;i<3;i++){
      const k=(time*2.4+i/3)%1;oval(g,view==='side'?-28-k*13:8+k*3,-10-k*6+(view==='side'?0:10),1.5+k*3,1.5+k*2.5,`rgba(235,232,245,${.34*(1-k)})`)
    }
    g.translate(0,shake);
    // The character from the waist up, as on foot.
    const sit=(x,y,seat,look)=>{g.save();g.beginPath();g.rect(-40,-90,80,90+seat);g.clip();townArt.character(g,{x,y},time,look,false,0);g.restore()};
    const hands=()=>{for(const s of [-1,1]){limb(g,[[s*8,-33],[s*11,-29],[s*10,-30]],3,ruby);rect(g,s*10-2,-32,4,3,skin)}};
    if(!rider){if(view==='side'){rect(g,-6,-6,2,6,ink);rect(g,-8,-1,6,1,ink)}picture(g,view)}
    else if(view==='side'){
      sit(-5,-18,-22,'right');picture(g,view);
      limb(g,[[-4,-24],[6,-21],[7,-10]],4,denim);rect(g,4,-9,9,4,outline);rect(g,5,-8,7,2,'#fff2ce');
      limb(g,[[-4,-35],[1,-30],[7,-31]],3,ruby);rect(g,-6,-37,4,4,coral);rect(g,6,-33,4,4,skin)
    }else if(view==='front'){
      sit(0,-17,-20,'down');
      for(const s of [-1,1]){limb(g,[[s*8,-22],[s*10,-12]],4,denim);rect(g,s*10-3,-9,6,3,'#fff2ce')}
      picture(g,view);hands()
    }else{
      picture(g,view);hands();
      for(const s of [-1,1]){limb(g,[[s*6,-24],[s*10,-18],[s*9,-9]],4,denim);rect(g,s*9-3,-8,6,3,'#35244b')}
      sit(0,-18,-23,'up')
    }
    // Lights after dark while somebody rides.
    if(rider&&lit>.02){
      g.globalAlpha*=lit;
      if(view==='side'){
        const beam=g.createLinearGradient(22,0,82,0);beam.addColorStop(0,'#fff3c0a0');beam.addColorStop(1,'#fff3c000');
        g.fillStyle=beam;g.beginPath();g.moveTo(22,-22);g.lineTo(82,-16);g.lineTo(82,4);g.lineTo(22,-19);g.fill();
        light(g,22,-21,9,'#fff6d0c0');light(g,-25,-20,8,'#ff4b4ba0')
      }else if(view==='front'){light(g,0,-20,16,'#fff6d0c0');light(g,0,6,26,'#fff3c060')}
      else light(g,0,-19,12,'#ff4b4bb0')
    }
    g.restore()
  }
  // Where the scooter waits for someone who starts at p: an arm's length to the right,
  // or to the left on phones, where the small map covers the right.
  function beside(p,left=false){
    const s=left?-1:1;
    for(const [x,y] of [[s*(left?44:50),12],[s*-50,12],[s*50,2],[s*-50,2]]){
      const at={x:p.x+x,y:p.y+y};
      if(streets.free(at)&&streets.clear(p,at)&&!streets.onRoad(at))return at
    }
    return streets.ground({x:p.x+30,y:p.y})
  }
  const hit=(at,p)=>Math.abs(p.x-at.x)<=(facing(at.dir)==='side'?29:15)&&p.y>=at.y-42&&p.y<=at.y+5;
  return {draw,beside,hit}
})();
