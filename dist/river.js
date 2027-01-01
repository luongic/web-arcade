// Life on the river: ripples, boats, water hyacinth, reflections, and what rises above the
// two bridges. The still water and the decks are part of the ground (ground.js).
const riverLife=(()=>{
  const {rect,oval,light,poly}=townArt;
  const {width,bridges,north,south}=streets;
  const ink='#1f1638';
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  const across=(x,share)=>north(x)+(south(x)-north(x))*share;

  // --- Boats. lane is the share of the way from the north bank to the south one ---
  const PIER=1480,REST=7;
  const boats=[
    {kind:'bus',lane:.33,speed:34,start:900,way:1,calls:true},{kind:'sampan',lane:.5,speed:9,start:1700,way:-1},
    {kind:'dinner',lane:.74,speed:12,start:600,way:1},{kind:'barge',lane:.56,speed:14,start:2500,way:-1},
    {kind:'sampan',lane:.84,speed:7,start:2350,way:1},{kind:'bus',lane:.66,speed:30,start:2700,way:-1},
    {kind:'sampan',lane:.36,speed:8,start:300,way:-1}
  ];
  // They bring flowers to the city for Tết.
  const flowers=[{kind:'blossom',lane:.42,speed:10,start:1350,way:1},{kind:'blossom',lane:.6,speed:8,start:2150,way:-1},{kind:'blossom',lane:.78,speed:9,start:150,way:1},{kind:'blossom',lane:.3,speed:7,start:2800,way:-1}];
  const fleet=()=>townArt.festive?[...boats,...flowers]:boats;
  const LONG=width+260;
  // Where a boat is at a given second. The ferry stops at the pier in front of the tower.
  function sail(b,t){
    let d=b.start+130;
    if(b.calls){
      const stop=PIER+130,lap=LONG/b.speed+REST;let s=(t+d/b.speed)%lap;
      d=s<stop/b.speed?s*b.speed:s<stop/b.speed+REST?stop:(s-REST)*b.speed
    }else d=(d+t*b.speed)%LONG;
    const x=b.way>0?d-130:width+130-d;
    return {x,y:across(Math.min(width+59,Math.max(-59,x)),b.lane),way:b.way,moving:!(b.calls&&Math.abs(d-PIER-130)<.01)}
  }
  const art={
    bus:{w:96,h:34,paint(g,l){
      const r=(...v)=>rect(g,...v),glow=(...v)=>rect(l,...v);
      poly(g,[[-46,-12],[46,-13],[38,1],[-41,1]],ink);poly(g,[[-44,-11],[43,-12],[36,-1],[-40,-1]],'#ffc52e');poly(g,[[-42,-5],[39,-5],[36,-1],[-40,-1]],'#2f62b0');r(-42,-7,82,1,'#fff3c0');
      r(-34,-26,60,15,ink);r(-33,-25,58,14,'#fff6df');r(-33,-25,58,3,'#ffd95c');poly(g,[[25,-25],[36,-12],[25,-12]],ink);poly(g,[[25,-23],[33,-13],[25,-13]],'#a9dcf2');
      for(let i=0;i<6;i++){r(-31+i*9,-21,7,7,'#5f9fcc');r(-31+i*9,-21,7,2,'#c9ecfa');glow(-31+i*9,-21,7,7,'#ffe7a6');if(i%2)for(const q of [r,glow])q(-29+i*9,-18,3,4,'#6a4560')}
      r(-36,-29,64,4,ink);r(-35,-28,62,2,'#ffffff');r(-20,-33,2,5,ink);r(-24,-33,9,3,'#e8404c');glow(36,-15,3,3,'#fff6c8');light(l,38,-14,12,'#fff2b0aa')
    }},
    sampan:{w:52,h:36,paint(g,l){
      const r=(...v)=>rect(g,...v);
      poly(g,[[-24,-9],[-15,-5],[14,-5],[25,-11],[17,1],[-15,1]],ink);poly(g,[[-21,-7],[-14,-4],[14,-4],[22,-8],[16,0],[-14,0]],'#8a5238');r(-15,-4,30,1,'#d98f5a');r(-10,-7,14,3,'#5b3a2e');
      // A rower with a conical hat, and fruit in baskets.
      r(9,-19,7,14,ink);r(10,-18,5,8,'#7a5fb0');r(10,-10,5,5,'#3a2b58');for(let i=0;i<5;i++)r(12-1-i*1.5,-26+i,3+i*3,1,i===4?'#c98a4b':'#ffe08a');r(10,-21,5,3,'#ffcc93');
      g.strokeStyle='#d9a066';g.lineWidth=1.5;g.beginPath();g.moveTo(14,-14);g.lineTo(27,2);g.stroke();
      for(const [x,c] of [[-9,'#ff8a5c'],[-3,'#ffd15c'],[3,'#9fdc8a']]){r(x-1,-9,6,5,'#5b3a2e');r(x,-9,4,3,c)}
      r(-20,-19,1,13,ink);r(-20,-20,6,1,ink);r(-16,-19,5,6,'#ff7a4d');rect(l,-16,-19,5,6,'#ffd98a');light(l,-14,-16,17,'#ffb84aaa')
    }},
    blossom:{w:92,h:50,paint(g,l){
      const r=(...v)=>rect(g,...v);
      poly(g,[[-44,-12],[-32,-8],[30,-8],[44,-14],[33,1],[-33,1]],ink);poly(g,[[-41,-10],[-31,-6],[30,-6],[41,-12],[31,0],[-31,0]],'#a4533c');r(-31,-5,62,1,'#f0a56a');
      // Apricot, peach and kumquat trees in pots, side by side.
      for(let i=0;i<6;i++)tet.tree(g,['mai','quat','dao'][i%3],-29+i*9.5,-6,.72,i);
      r(31,-24,8,16,ink);r(32,-23,6,9,'#d8453e');r(32,-14,6,5,'#3a2b58');r(33,-28,6,4,'#ffcc93');for(let i=0;i<5;i++)r(35-i*1.6,-34+i,3+i*3.2,1,i===4?'#c98a4b':'#ffe08a');
      r(-41,-32,1,22,ink);r(-40,-32,11,8,'#e0242f');r(-36,-30,3,4,'#ffe14a');
      for(const x of [-36,40]){r(x-2,-20,6,7,ink);r(x-1,-19,4,5,'#e8303c');rect(l,x-1,-19,4,5,'#ffb070');light(l,x+1,-16,15,'#ff8a4aaa')}
    }},
    barge:{w:132,h:30,paint(g,l){
      const r=(...v)=>rect(g,...v);
      poly(g,[[-64,-12],[62,-12],[54,1],[-58,1]],ink);poly(g,[[-62,-11],[59,-11],[52,-1],[-56,-1]],'#8a3f3c');r(-60,-11,119,2,'#c9695a');r(-55,-4,106,3,'#4a2438');
      // Sand in the hold, and the wheelhouse astern.
      poly(g,[[-34,-11],[-16,-21],[2,-17],[18,-23],[42,-11]],ink);poly(g,[[-31,-11],[-16,-19],[2,-15],[18,-21],[39,-11]],'#e2b06c');poly(g,[[-20,-13],[-15,-18],[-4,-14]],'#ffd89a');poly(g,[[10,-14],[18,-20],[27,-14]],'#ffd89a');
      r(-58,-27,18,16,ink);r(-57,-26,16,15,'#eee2d4');r(-55,-22,5,6,'#5f9fcc');r(-48,-22,5,6,'#5f9fcc');rect(l,-55,-22,5,6,'#ffe7a6');rect(l,-48,-22,5,6,'#ffe7a6');r(-60,-29,22,3,'#3f7a6c');rect(l,56,-15,3,3,'#ff6a5c')
    }},
    dinner:{w:124,h:52,paint(g,l){
      const r=(...v)=>rect(g,...v),glow=(...v)=>rect(l,...v);
      poly(g,[[-60,-14],[58,-15],[48,1],[-52,1]],ink);poly(g,[[-57,-13],[55,-14],[46,-1],[-50,-1]],'#fff3dc');poly(g,[[-54,-6],[49,-6],[46,-1],[-50,-1]],'#c8323e');
      for(const [y,a,w] of [[-28,-48,90],[-42,-40,72]]){
        r(a-1,y-1,w+2,15,ink);r(a,y,w,13,'#5a3a52');for(let i=0;i<w/8-1;i++){r(a+2+i*8,y+3,6,8,'#e8b26a');glow(a+2+i*8,y+3,6,8,i%3?'#ffd98a':'#ffc070');if(i%2)for(const q of [r,glow])q(a+3+i*8,y+6,4,5,['#6a3d5c','#3f5a8a','#7a4a3c'][i%3])}
        r(a-4,y-4,w+8,4,ink);r(a-3,y-3,w+6,2,'#2f8f7c')
      }
      const colors=['#ff6fa5','#ffd15c','#7df0e0','#9fdc8a','#ff9d5c'];
      for(let i=0;i<14;i++){const x=-42+i*6,y=-48+Math.abs(i-6.5)*.7;r(x,y,2,2,colors[i%5]);glow(x,y,2,2,colors[i%5]);light(l,x+1,y+1,6,colors[i%5]+'88')}
      r(34,-46,2,8,ink);poly(g,[[36,-46],[46,-43],[36,-40]],'#e8303c')
    }}
  };
  const pictures={};
  function picture(kind){
    if(pictures[kind])return pictures[kind];
    const {w,h,paint}=art[kind],sheet=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=(h+8)*2;return c};
    const day=sheet(),glow=sheet(),[g,l]=[day,glow].map(c=>{const q=c.getContext('2d');q.scale(2,2);q.translate(w/2,h);return q});
    paint(g,l);return pictures[kind]={day,glow,w,h}
  }
  function float(g,p,image,{w,h},bob){
    g.save();g.translate(Math.round(p.x),Math.round(p.y+bob));if(p.way<0)g.scale(-1,1);g.drawImage(image,-w/2,-h,w,h+8);g.restore()
  }
  const seen=(view,x,y,reach)=>x>view.x-reach&&x<view.x+view.w+reach&&y>view.y-60&&y<view.y+view.h+60;
  const top=1290,bottom=1740;
  const near=view=>view.y<bottom&&view.y+view.h>top;
  const dry=x=>bridges.some(b=>x>b.l-18&&x<b.r+18);

  function water(g,view,t,lighting){
    if(!near(view))return;
    for(let c=Math.floor(view.x/46)-1;c<(view.x+view.w)/46;c++)for(let k=0;k<8;k++){
      const x=c*46+hash(c*7.3+k*3.1)*46+Math.sin(t*.9+c+k)*6;
      if(x<0||x>width||dry(x))continue;
      const n=north(x),y=n+27+(k+hash(c*3.7+k))/8*(south(x)-n-38),w=4+9*Math.abs(Math.cos(t*1.1+c*2+k));
      rect(g,x,y,w,1,k%3?'#ffc9a87a':'#c9ecff70');if(k%4===0)rect(g,x+3,y+2,w*.6,1,'#c9ecff40')
    }
    // Clumps of water hyacinth drift downstream.
    for(let i=0;i<9;i++){
      const x=(i*347+t*(3+i%3))%(width+120)-60,y=across(Math.min(width,Math.max(0,x)),.24+(i*37%60)/100)+Math.sin(t+i);
      if(!seen(view,x,y,30))continue;
      for(let k=0;k<4+i%3;k++){const a=x+k*6-9+(k%2)*2,b=y+(k*5%4)-2;oval(g,a,b+2,5,2,'#1e2a5a60');rect(g,a-3,b-3,6,4,'#2f7a45');rect(g,a-2,b-4,3,3,'#7cc25a');if((k+i)%3===0)rect(g,a,b-6,2,3,'#c79bff')}
    }
    fleet().forEach((b,i)=>{
      const p=sail(b,t);if(!seen(view,p.x,p.y,80))return;
      const image=picture(b.kind),bob=Math.sin(t*1.7+i*2)*.8,half=image.w/2;
      oval(g,p.x,p.y+2,half*.94,3.5,'#1a1b4a66');
      // The wake spreads behind, foam lies along the hull.
      if(p.moving)for(let k=0;k<7;k++){const d=half+k*11+((t*18)%11),a=.5-k*.065;for(const s of [-1,1])rect(g,p.x-p.way*d,p.y+s*k*1.6,7,1,`rgba(214,240,250,${a})`)}
      float(g,p,image.day,image,bob);
      for(let k=0;k<6;k++)rect(g,p.x-half*.8+k*half*.3+Math.sin(t*3+k)*2,p.y+1,5,1,'#d6f0fa99')
    });
    if(townArt.festive)tet.afloat(g,view,t,0);
    // The decks lie above everything on the water.
    for(const b of bridges)cityFloor.draw(g,view,{x:Math.max(view.x,b.l-6),y:Math.max(view.y,top),w:Math.min(view.x+view.w,b.r+6)-Math.max(view.x,b.l-6),h:Math.min(view.y+view.h,bottom)-Math.max(view.y,top)})
  }
  // What still shines after nightfall. Drawn over the dusk that covers the ground.
  function lights(g,view,t,{lit}){
    if(lit<.01||!near(view))return;
    g.save();g.beginPath();
    [0,...bridges.flatMap(b=>[b.l-5,b.r+5]),width].forEach((x,i,all)=>{if(i%2===0)g.rect(x,top,all[i+1]-x,bottom-top)});g.clip();
    g.globalAlpha=lit;
    // Lamps on the quay leave trembling streaks, the tower a wider shimmer.
    for(const x of cityScene.quay){
      const n=north(x)+20;if(!seen(view,x,n,20))continue;
      for(let k=0;k<9;k++)rect(g,x-3+Math.sin(t*2.3+k*1.3+x)*2.4,n+k*6,6-k*.35,2,`rgba(255,206,120,${.62-k*.065})`)
    }
    for(let i=0;i<70;i++){
      const x=1384+hash(i)*186,y=1514+hash(i+90)**1.3*150,a=(.5+.5*Math.sin(t*(1.2+hash(i+7))+i*2))*(1-(y-1514)/170);
      if(seen(view,x,y,20))rect(g,x+Math.sin(t+i)*2,y,3+hash(i+5)*8,1,(i%3?'rgba(150,232,255,':'rgba(255,224,150,')+(.7*a)+')')
    }
    if(townArt.festive)tet.afloat(g,view,t,lit);
    fleet().forEach((b,i)=>{
      const p=sail(b,t);if(!seen(view,p.x,p.y,80))return;
      const image=picture(b.kind),bob=Math.sin(t*1.7+i*2)*.8;
      float(g,p,image.glow,image,bob);
      for(let k=0;k<6;k++)rect(g,p.x-image.w*.3+k*image.w*.12+Math.sin(t*2.6+k)*2,p.y+5+k%3*4,4,1,`rgba(255,214,130,${.5-k%3*.13})`)
    });
    g.restore()
  }

  // --- Above the decks ---
  // A white pylon leans over the western bridge, with cables fanning out to both sides.
  const MAST=212;
  const rises={
    pylon:{w:190,h:MAST+14,paint(g,l){
      const bar=(s,grow,color)=>{for(let y=0;y<=168;y++){const f=y/168,x=82*(1-f)**1.35+5*f,w=11-5*f;rect(g,s*x-w/2-grow,-y-grow,w+2*grow,1+2*grow,color)}};
      for(const s of [-1,1]){rect(g,s*82-13,-9,26,12,ink);rect(g,s*82-11,-7,22,8,'#c4bdd4');rect(g,s*82-11,-7,22,2,'#f5f2fb');bar(s,1.5,ink)}
      rect(g,-7,-MAST-1,14,54,ink);rect(g,-46,-74,92,10,ink);rect(g,-44,-72,88,6,'#c4bdd4');rect(g,-44,-72,88,2,'#fbf9ff');
      for(const s of [-1,1])bar(s,0,'#f1eef8');
      for(let y=0;y<=168;y++){const f=y/168,x=82*(1-f)**1.35+5*f,w=11-5*f;for(const s of [-1,1])rect(g,s*x+w/2-3,-y,3,1,'#b3abc8')}
      rect(g,-5,-MAST,10,52,'#f1eef8');rect(g,2,-MAST,3,52,'#b3abc8');rect(g,-2,-MAST-9,3,9,ink);rect(g,-1,-MAST-9,1,8,'#e9e4f4');
      rect(l,-2,-MAST-11,3,3,'#ff6a6a');light(l,-1,-MAST-9,10,'#ff5a5a88');
      for(let y=0;y<=168;y+=2){const f=y/168,x=82*(1-f)**1.35+5*f;for(const s of [-1,1])rect(l,s*x-2,-y,3,2,`rgba(200,232,255,${.85-.45*f})`)}
      rect(l,-4,-MAST,6,50,'#e4f4ff');rect(l,-44,-72,88,2,'#cfe9ff')
    }},
    // Three riveted portals of an old iron bridge.
    portal:{w:190,h:112,paint(g,l){
      const arch=y=>x=>-y-30*(1-(x/82)**2),hi=arch(66),lo=arch(50),c=['#6db3a6','#3f8a86','#a5dccb'];
      for(const s of [-1,1]){const x=s*82;rect(g,x-9,-8,18,11,ink);rect(g,x-7,-6,14,7,'#c4b2b8');rect(g,x-6,-70,12,64,ink);rect(g,x-4,-68,8,62,c[0]);rect(g,x-4,-68,2,62,c[2]);rect(g,x+2,-68,2,62,c[1]);for(let y=-62;y<-8;y+=9)rect(g,x-1,y,2,2,'#24505c')}
      for(const [line,size,color] of [[hi,8,ink],[lo,8,ink],[hi,4,c[0]],[lo,4,c[0]],[hi,1.4,c[2]],[lo,1.4,c[2]]])for(let x=-84;x<=84;x++)rect(g,x-1,line(x)-size/2,2,size,color);
      for(let x=-80,i=0;x<80;x+=16,i++){const [a,b]=i%2?[lo(x),hi(x+16)]:[hi(x),lo(x+16)];for(let k=0;k<=16;k++){rect(g,x+k-1,a+(b-a)*k/16-1,3,3,ink);rect(g,x+k,a+(b-a)*k/16,1,1,c[2])}}
      for(const x of [-52,0,52]){rect(g,x-1,lo(x)+3,2,5,ink);rect(g,x-4,lo(x)+7,8,7,ink);rect(g,x-3,lo(x)+8,6,5,'#ffe2a0');rect(l,x-3,lo(x)+8,6,5,'#fff6c8');light(l,x,lo(x)+11,30,'#ffc45aaa')}
      for(let x=-78;x<80;x+=8){rect(l,x,hi(x)-3,2,2,'#ffe7a6')}
    }}
  };
  const raised={};
  function rise(kind){
    if(raised[kind])return raised[kind];
    const {w,h,paint}=rises[kind],sheet=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=(h+6)*2;return c};
    const day=sheet(),glow=sheet(),[g,l]=[day,glow].map(c=>{const q=c.getContext('2d');q.scale(2,2);q.translate(w/2,h);return q});
    paint(g,l);return raised[kind]=townArt.tones(day,glow)
  }
  const TOWER=1421;
  // What stands on the bridges, each with its foot, for the painter in scenery.js.
  const spans=bridges.flatMap((b,i)=>i===0?[{kind:'pylon',x:b.x,y:TOWER}]:[1322,1421,1520].map(y=>({kind:'portal',x:b.x,y})));
  function cables(g,x,y,t,{lit}){
    const alpha=g.globalAlpha,hue=200+60*Math.sin(t*.3);
    for(const [color,a,size] of [['#efeaf8',.8*(1-lit*.6),1],[`hsl(${hue} 95% 78%)`,.75*lit,1.2]]){
      if(a<.01)continue;
      g.globalAlpha=alpha*a;g.strokeStyle=color;g.lineWidth=size;g.beginPath();
      for(let k=0;k<9;k++)for(const s of [-1,1])for(const foot of [-26-k*17,40+k*38]){g.moveTo(x+s*2,y-MAST+6+k*6);g.lineTo(x+s*73,y+foot)}
      g.stroke()
    }
    g.globalAlpha=alpha
  }
  function above(g,item,t,lighting){
    const {w,h}=rises[item.kind];
    if(item.kind==='pylon')cables(g,item.x,item.y,t,lighting);
    townArt.toned(g,rise(item.kind),item.x-w/2,item.y-h,w,h+6,lighting)
  }
  return {boats,flowers,across,sail,water,lights,spans,rises,above}
})();
