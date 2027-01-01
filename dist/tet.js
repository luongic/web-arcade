// The city dressed for Tết Nguyên đán, the Vietnamese New Year: blossom trees, lanterns over the
// streets, a flower street with the goats of the year Đinh Mùi, a flower market, lion dancers and
// fireworks. Nothing here shows unless townArt.festive is on, which explore.js decides, so the
// everyday city stays as it is. To dress the city for another year, change DATE, NAME and goat().
const tet=(()=>{
  const {rect,oval,light,poly,tones,toned}=townArt;
  const {line,lot,stripes,hash}=venues.kit,{person}=venues;
  const {width,half,lines,doors,terraces,bridges,north,south,onRoad,clamp}=streets;
  const ink='#2a1230',RED='#e0242f',DARK='#a3142a',GOLD='#ffd45a',PALE='#fff3b8',LEAF='#3f8f4a';
  // The first day of the year in Vietnam, as a day count since 1970, and its name.
  const DATE=Date.UTC(2027,1,6)/864e5,NAME=['Đinh Mùi 2027','the Year of the Goat 2027'];
  const daysLeft=ms=>DATE-Math.floor((ms+7*36e5)/864e5);
  function greeting(ms,lang){
    const n=daysLeft(ms);
    if(n>0)return lang?n+(n===1?' day':' days')+' until Tết, '+NAME[1]+'!':'Còn '+n+' ngày nữa là Tết '+NAME[0]+'!';
    return lang?'Happy New Year! Welcome to '+NAME[1]+'.':'Chúc mừng năm mới! Xuân '+NAME[0]+' an khang thịnh vượng.'
  }

  // --- Pictures: painted once around their foot, with the lights that glow after dark apart ---
  const made=new Map();
  function picture(name,[l,r,up,down=4],paint){
    if(made.has(name))return made.get(name);
    const sheet=()=>{const c=document.createElement('canvas');c.width=(l+r)*2;c.height=(up+down)*2;return c};
    const day=sheet(),glow=sheet(),[g,q]=[day,glow].map(c=>{const g=c.getContext('2d');g.scale(2,2);g.translate(l,up);return g});
    paint(g,q);
    // Fairy lights keep the colours alive at night.
    q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-over';q.globalAlpha=.5;q.drawImage(day,0,0);
    const set={...tones(day,glow),l,up,w:l+r,h:up+down};
    made.set(name,set);return set
  }
  const show=(g,name,box,x,y,lighting,paint)=>{const s=picture(name,box,paint);toned(g,s,Math.round(x)-s.l,Math.round(y)-s.up,s.w,s.h,lighting)};
  // Soft lights are kept as pictures too, since there are hundreds of them.
  const glows={};
  function shine(g,x,y,r,color){
    if(!glows[color]){const c=glows[color]=document.createElement('canvas');c.width=c.height=64;light(c.getContext('2d'),32,32,32,color)}
    g.drawImage(glows[color],x-r,y-r,2*r,2*r)
  }
  const write=(g,text,x,y,size,color,weight=900)=>{g.save();g.font=weight+' '+size+'px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y);g.restore()};

  // --- Small parts ---
  const colors={mai:['#b9731a','#ffc62b','#fff0a0'],dao:['#b04a78','#ff94b4','#ffe2ea'],quat:['#235c34','#3f9148','#7cc25a']};
  // A five-petalled flower.
  function flower(g,x,y,kind,big=0){
    const [low,mid,high]=colors[kind];
    if(big){for(const [a,b] of [[0,-3],[3,-1],[2,3],[-2,3],[-3,-1]]){rect(g,x+a-2,y+b-2,5,5,low)}for(const [a,b] of [[0,-3],[3,-1],[2,3],[-2,3],[-3,-1]])rect(g,x+a-1,y+b-1,3,3,mid);rect(g,x-1,y-1,3,3,high);rect(g,x,y,1,1,'#d8453e');return}
    rect(g,x-1,y,3,1,mid);rect(g,x,y-1,1,3,mid);rect(g,x,y,1,1,high)
  }
  // A little tree in a glazed pot: mai (apricot), dao (peach) or quat (kumquat).
  function tree(g,kind,x,y,k=1,n=0){
    g.save();g.translate(x,y);g.scale(k,k);
    const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c),[low,mid,high]=colors[kind],pot=[['#e8f0fa','#4f7fd0'],['#d8453e',GOLD],['#2f8f7c','#a5dccb']][n%3];
    r(-7,-10,14,11,ink);r(-6,-9,12,9,pot[0]);r(-6,-9,12,2,pot[1]);r(-4,-5,8,1,pot[1]);r(-1,-6,2,3,pot[1]);
    r(-2,-20,4,11,ink);r(-1,-20,2,11,'#7c4a36');
    if(kind==='quat'){
      // A cone of leaves hung with fruit.
      for(let i=0;i<13;i++){const w=3+i*.72;r(-w-1,-41+i*2,2*w+2,3,ink)}
      for(let i=0;i<12;i++){const w=3+i*.72;r(-w,-40+i*2,2*w,2,low);r(-w+1,-40+i*2,w,1,mid)}
      for(let i=0;i<22;i++){const v=hash(i+n*7),w=2+v*8.5,a=(hash(i*3+n)*2-1)*w;r(a-1,-38+v*22,3,3,'#b9561a');r(a-1,-38+v*22,2,2,i%3?'#ff9a2e':'#ffc15a')}
    }else{
      for(const [a,b] of [[-9,-31],[9,-33],[-4,-39],[6,-26]])line(g,0,-18,a,b,2,'#6b3d38');
      const spots=Array.from({length:30},(_,i)=>{const a=hash(i+n*5)*6.283,d=Math.sqrt(hash(i*2.7+n));return [Math.cos(a)*d*12,-31+Math.sin(a)*d*10]});
      for(const [a,b] of spots)r(a-3,b-3,6,6,ink);
      for(const [a,b] of spots)r(a-2,b-2,4,4,low);
      for(const [i,[a,b]] of spots.entries()){r(a-1,b-2,3,3,mid);if(i%2)r(a,b-2,1,1,high)}
      for(let i=0;i<6;i++){const [a,b]=spots[i*4];r(a+2,b+1,2,2,kind==='mai'?'#8fc25a':'#79b060')}
    }
    // Red envelopes and a ribbon.
    for(const [a,b] of [[-6,-24],[5,-22]]){r(a,b,3,5,ink);r(a,b,2,4,RED);r(a,b+1,2,1,GOLD)}
    g.restore()
  }
  // A round silk lantern with its tassel, hanging from x, y.
  function lantern(g,q,x,y,s=1,color=RED){
    const w=Math.round(9*s),h=Math.round(8*s),l=x-Math.floor(w/2);
    rect(g,x,y,1,2,ink);rect(g,l-1,y+2,w+2,h,ink);rect(g,l+1,y+1,w-2,h+2,ink);
    rect(g,l,y+3,w,h-2,color);rect(g,l+1,y+2,w-2,h,color);rect(g,l+1,y+3,2,h-3,'#ffffff55');rect(g,l+w-2,y+3,1,h-2,'#00000030');
    rect(g,x-1,y+1,3,1,GOLD);rect(g,x-1,y+h+2,3,1,GOLD);rect(g,x,y+h+3,1,Math.round(4*s),color===RED?GOLD:RED);
    if(q){rect(q,l+1,y+2,w-2,h,color===RED?'#ff6a45':'#ffe48a');rect(q,l+2,y+4,w-4,h-4,'#ffd98a');light(q,x+.5,y+2+h/2,15*s,'#ff6a35aa')}
  }
  // A rope hanging between two points, with something at each step along it.
  function rope(g,a,b,y,sag,count,each){
    const at=k=>y+sag*(1-(2*k-1)**2);
    for(let x=a;x<=b;x++)rect(g,x,at((x-a)/(b-a)),1,1,'#4a2440');
    for(let i=1;i<count;i++){const k=i/count;each(Math.round(a+(b-a)*k),Math.round(at(k)),i)}
  }
  function pole(g,x,h){
    rect(g,x-4,-4,9,5,ink);rect(g,x-3,-4,7,3,'#8a6a94');rect(g,x-2,-h,5,h-3,ink);
    for(let y=-h+1;y<-4;y+=6){rect(g,x-1,y,3,6,RED);rect(g,x-1,y,3,2,GOLD)}
    rect(g,x-3,-h-4,7,5,ink);rect(g,x-2,-h-3,5,3,GOLD)
  }
  function star(g,x,y,r){
    g.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*.62832,d=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}
    g.closePath();g.fillStyle='#ffe14a';g.fill()
  }
  function flag(g,x,y,w=15,h=10){rect(g,x-1,y-1,w+2,h+2,ink);rect(g,x,y,w,h,RED);rect(g,x,y,w,1,'#ff6a5a');star(g,x+w/2,y+h/2+.3,3.9)}

  // The animal of the year, from the side with its face to us. It wears a scarf and a saddle cloth.
  function goat(g,x,y,k,way=1,coat=['#fff6e2','#f0d9b8','#ffffff']){
    g.save();g.translate(x,y);g.scale(k*way,k);
    const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
    oval(g,1,0,21,4,'#27173860');
    for(const [a,c] of [[-9,coat[1]],[6,coat[1]],[-14,coat[0]],[1,coat[0]]]){r(a-1,-12,7,13,ink);r(a,-12,5,10,c);r(a,-3,5,3,'#6b3d38')}
    r(-20,-27,6,8,ink);r(-19,-26,5,6,coat[2]);
    r(-17,-26,28,17,ink);r(-16,-28,26,20,ink);r(-16,-25,26,15,coat[0]);r(-15,-27,24,3,coat[2]);r(-15,-12,24,2,coat[1]);
    for(const a of [-14,-8,3])r(a,-15,4,2,coat[1]);
    // Saddle cloth.
    r(-10,-28,13,15,ink);r(-9,-28,11,14,RED);r(-9,-16,11,2,GOLD);r(-9,-28,11,1,'#ff7a6a');flower(g,-4,-22,'mai',1);
    // Horns sweep back over the head.
    const curl=[[5,-46,5,6],[1,-48,6,5],[-3,-46,5,8],[-1,-40,4,3]],horns=[...curl,...curl.map(([a,b,w,h])=>[25-a-w,b,w,h])];
    for(const [a,b,w,h] of horns)r(a-1,b-1,w+2,h+2,ink);
    for(const [a,b,w,h] of horns)r(a,b,w,h,'#e9a63a');
    for(const [a,b] of [[2,-48],[-3,-45],[6,-44],[20,-48],[25,-45],[16,-44]])r(a,b,3,1,'#ffe9a0');
    // Ears, head, muzzle and beard.
    r(-4,-38,8,6,ink);r(-3,-37,7,4,coat[1]);r(-2,-36,4,2,'#ff9fb0');r(21,-38,7,6,ink);r(21,-37,6,4,coat[1]);r(22,-36,3,2,'#ff9fb0');
    r(2,-41,21,19,ink);r(4,-42,17,21,ink);r(3,-39,19,15,coat[0]);r(5,-41,15,18,coat[0]);r(7,-41,10,3,coat[2]);
    r(9,-20,8,7,ink);r(10,-22,6,8,coat[2]);r(12,-15,2,2,coat[2]);
    r(7,-30,12,8,coat[2]);r(10,-29,6,2,'#d8707c');r(12,-27,2,2,ink);r(10,-25,2,1,ink);r(14,-25,2,1,ink);
    for(const a of [6,17]){r(a,-35,3,5,ink);r(a,-35,1,2,'#fff')}r(4,-29,3,2,'#ffb0a8');r(19,-29,3,2,'#ffb0a8');
    // Scarf.
    r(0,-23,10,6,ink);r(1,-22,9,4,RED);r(16,-23,7,6,ink);r(16,-22,6,4,RED);r(1,-22,5,1,GOLD);r(2,-18,5,9,ink);r(3,-18,3,7,RED);r(3,-12,3,1,GOLD);
    g.restore()
  }

  // --- Everything that stands in the streets: a box (left, right, up, down) and a painter each ---
  const art={
    mai:[[15,15,44],g=>tree(g,'mai',0,0,1,1)],dao:[[15,15,44],g=>tree(g,'dao',0,0,1,2)],quat:[[15,15,44],g=>tree(g,'quat',0,0,1,0)],
    // Marigolds, asters and cockscomb in a long tray.
    bed:[[24,24,16],g=>{
      rect(g,-22,-7,44,8,ink);rect(g,-21,-6,42,6,'#b5603f');rect(g,-21,-6,42,1,'#f0a56a');
      for(let i=0;i<9;i++){const c=[['#e8891c','#ffc62b'],['#c8323e','#ff6a5a'],['#e8a51c','#fff0a0']][Math.floor(i/3)];rect(g,-22+i*5,-12-i%2,6,7,ink);rect(g,-21+i*5,-11-i%2,4,5,LEAF);rect(g,-21+i*5,-12-i%2,4,4,c[0]);rect(g,-20+i*5,-12-i%2,2,2,c[1])}
    }],
    // A calligrapher at a low table, with red papers on a line behind.
    scholar:[[34,34,52],(g,q)=>{
      oval(g,0,0,31,4,'#27173850');rect(g,-30,-7,60,8,ink);rect(g,-29,-6,58,6,'#c8323e');for(let i=0;i<9;i++)rect(g,-28+i*7,-5,2,4,GOLD);
      for(const x of [-29,28]){rect(g,x-1,-46,3,41,ink);rect(g,x,-45,1,40,'#b98a5c')}rect(g,-29,-46,58,2,ink);
      ['PHÚC','LỘC','THỌ'].forEach((w,i)=>{const x=-25+i*18;rect(g,x,-44,14,23,ink);rect(g,x+1,-43,12,21,RED);rect(g,x+1,-43,12,1,GOLD);rect(g,x+1,-23,12,1,GOLD);write(g,w,x+7,-32,w.length>3?4.6:5.6,PALE)});
      person(g,-9,-4,{top:'#2b3358',bottom:'#fff',hair:'#e9e4ee',size:.7,extra:r=>{r(-9,-32,18,4,ink);r(-8,-31,16,2,'#3a3b70');r(-3,-20,6,5,'#f4f1f8')}});
      rect(g,-19,-11,24,9,ink);rect(g,-18,-10,22,3,'#b5683c');rect(g,-15,-11,13,3,RED);rect(g,-12,-10,6,1,GOLD);rect(g,0,-12,3,3,ink);
      person(g,17,0,{top:'#ffcf3f',bottom:'#fff',dir:'left',long:true,hair:'#3a2440',size:.72});lantern(g,q,-29,-46);lantern(g,q,28,-46)
    }],
    // Watermelons with a red paper for luck.
    melons:[[30,30,46],(g,q)=>{
      oval(g,0,0,28,4,'#27173850');
      for(const x of [-26,25]){rect(g,x-1,-34,3,35,ink);rect(g,x,-33,1,33,'#b98a5c')}stripes(g,-28,-42,57,RED,'#fff3dc');
      person(g,14,-8,{top:'#3f9148',bottom:'#4d4777',hair:'#392a4e',size:.7,extra:r=>{for(let i=0;i<5;i++){const w=3+3*i;r(-w-1,i*2-37,2*w+2,3,ink);r(-w,i*2-36,2*w,2,'#ffe58e')}}});
      for(const [x,y] of [[-16,-15],[-7,-15],[-11,-21],[-21,-7],[-11,-7],[-1,-7],[9,-7],[19,-7]]){oval(g,x,y+2,6,5.5,ink);oval(g,x,y+2,5,4.5,'#2f7f3f');for(const a of [-3,0,3])rect(g,x+a,y-2,1,8,'#7cc25a');rect(g,x-2,y,4,4,RED);rect(g,x-1,y+1,2,2,GOLD)}
      lantern(g,q,-27,-31)
    }],
    // Square rice cakes boiling in a big pot over a wood fire, and a stack that is ready.
    cakes:[[32,32,40],(g,q)=>{
      oval(g,0,1,30,4,'#27173850');
      rect(g,-15,-6,26,7,ink);for(let i=0;i<5;i++)rect(g,-14+i*5,-4+i%2,4,3,'#8a4b2f');for(let i=0;i<6;i++){rect(g,-13+i*4,-8-i%2*2,3,5,'#ff8a2e');rect(g,-12+i*4,-6-i%2,1,3,'#ffe48a');rect(q,-13+i*4,-8-i%2*2,3,5,'#ffb04a')}light(q,-2,-6,34,'#ff8a35bb');
      rect(g,-17,-27,30,20,ink);rect(g,-15,-25,26,17,'#8f9bb5');rect(g,-15,-25,7,17,'#c9d2e4');rect(g,7,-25,4,17,'#68738f');rect(g,-19,-29,34,4,ink);rect(g,-18,-28,32,2,'#d9e0ee');rect(g,-4,-32,6,4,ink);
      for(const [x,y] of [[17,-7],[25,-7],[21,-14]]){rect(g,x-4,y-1,9,9,ink);rect(g,x-3,y,7,7,'#3f8f4a');rect(g,x-3,y,7,2,'#79bd55');rect(g,x,y,1,7,'#ff9fb8');rect(g,x-3,y+3,7,1,'#ff9fb8')}
      person(g,-25,0,{top:'#ff8fb6',bottom:'#fff',dir:'right',long:true,hair:'#e9e4ee',size:.68,arm:1})
    }],
    // The New Year pole: tall bamboo with its leaves left on, a carp and things that ring.
    neu:[[30,30,142],(g,q)=>{
      oval(g,0,0,12,4,'#27173850');rect(g,-9,-6,19,7,ink);rect(g,-8,-5,17,5,DARK);rect(g,-8,-5,17,1,GOLD);
      const at=y=>y>-104?0:Math.round(((-y-104)/30)**2*20);
      for(let y=-132;y<-5;y++){const x=at(y);rect(g,x-2,y,y>-90?5:4,1,ink)}for(let y=-131;y<-5;y++){const x=at(y);rect(g,x-1,y,y>-90?3:2,1,(-y)%13===0?'#4f7a35':'#9cc25a')}
      for(const [x,y] of [[2,-118],[8,-126],[17,-132],[-3,-110],[20,-128]])for(let i=0;i<5;i++){rect(g,x-7+i*3,y+i%3*2-3,5,2,i%2?'#3f8f4a':'#79bd55')}
      rect(g,-16,-103,33,2,ink);rect(g,-15,-103,31,1,'#c98a4b');
      lantern(g,q,-14,-102,1.1);lantern(g,q,14,-102,1.1,'#ffc62b');
      // The carp that carries the kitchen gods to heaven.
      rect(g,0,-101,1,6,ink);rect(g,-5,-95,11,8,ink);rect(g,-4,-94,9,6,'#ff7a2e');rect(g,-4,-94,9,2,'#ffb05a');rect(g,-3,-93,2,2,ink);rect(g,-2,-88,5,5,ink);rect(g,-1,-88,3,4,'#ffc62b');
      for(const [x,y,c] of [[-12,-74,RED],[-12,-56,'#ffc62b'],[-12,-38,'#3f9148']]){rect(g,x-1,y-1,12,13,ink);rect(g,x,y,10,11,c);rect(g,x+2,y+2,6,7,'#ffffff40')}
      light(q,0,-96,34,'#ff8a4a55')
    }],
    // The goats of the year on a round bed of flowers.
    goats:[[62,62,84,20],(g,q)=>{
      oval(g,0,0,59,18,ink);oval(g,0,-1,57,16.5,'#b5603f');oval(g,0,-3,55,15,'#3f7a3c');
      for(let i=0;i<210;i++){const a=hash(i)*6.283,d=Math.sqrt(hash(i+300)),x=Math.cos(a)*d*53,y=-3+Math.sin(a)*d*13.5,c=d>.8?['#ffc62b','#fff0a0']:d>.55?['#e8404c','#ff8a7a']:['#ff9a2e','#ffd45a'];rect(g,x-1,y-1,3,3,c[0]);rect(g,x,y-1,1,1,c[1])}
      goat(g,-29,-4,1.25,1);goat(g,31,-3,1.1,-1,['#ffe3ea','#f2b9c8','#fff6f8']);goat(g,-3,10,.72,1,['#fff3c8','#f0cf8a','#fffbe6']);
      light(q,0,-30,62,'#ffd98a66')
    }],
    gate:[[112,112,126,6],(g,q)=>{
      const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
      for(const s of [-1,1]){
        const x=s*92;r(x-13,-8,26,10,ink);r(x-12,-7,24,8,'#c9b3c6');r(x-10,-92,20,86,ink);r(x-9,-91,18,84,DARK);r(x-7,-88,14,78,RED);r(x-7,-88,14,1,GOLD);r(x-7,-11,14,1,GOLD);
        (s<0?['AN','KHANG']:['THỊNH','VƯỢNG']).forEach((w,i)=>[...w].forEach((c,k,all)=>write(g,c,x,-79+(i?38:k*9+(38-all.length*9)/2)+(i?k*7.6:0),8.5,PALE)));
        tree(g,s<0?'mai':'dao',s*72,1,1.05,1);tree(g,'quat',s*104,2,.9,0)
      }
      // The board between two tiled roofs.
      r(-106,-94,212,31,ink);r(-104,-92,208,27,DARK);r(-102,-90,204,23,RED);r(-102,-90,204,1,GOLD);r(-102,-68,204,1,GOLD);
      write(g,'CHÚC MỪNG NĂM MỚI',0,-78,17,PALE);rect(q,-102,-90,204,23,'#ff3b3b');write(q,'CHÚC MỪNG NĂM MỚI',0,-78,17,'#fff7c8');light(q,-50,-78,60,'#ff6a4a77');light(q,50,-78,60,'#ff6a4a77');
      for(let i=0;i<9;i++){const w=112-i*2.2+(i<2?3:0);r(-w,-95-i,2*w,1,i%3?'#3f7a6c':'#2b5750')}for(let x=-108;x<108;x+=6)r(x,-103,2,8,'#6fb3a0');r(-95,-106,190,4,ink);r(-94,-105,188,2,GOLD);
      for(const s of [-1,1]){r(s*109-3,-101,6,6,ink);r(s*109-2,-103,4,6,GOLD)}
      r(-46,-124,92,20,ink);r(-44,-122,88,17,GOLD);r(-43,-121,86,15,RED);write(g,'XUÂN ĐINH MÙI',0,-113,10.5,PALE);rect(q,-43,-121,86,15,'#ff4a3b');write(q,'XUÂN ĐINH MÙI',0,-113,10.5,'#fff7c8');
      for(const x of [-60,-36,-12,12,36,60])lantern(g,q,x,-63,1.15);
      for(let x=-98;x<100;x+=7){rect(q,x,-66,2,2,'#fff0a0');rect(q,x,-94,2,2,'#fff0a0')}
      flower(g,-98,-98,'mai',1);flower(g,98,-98,'dao',1)
    }]
  };
  const stands=[];
  // y is the foot; l, r and up say how far the picture reaches, as in scenery.js.
  const add=(y,x,l,r,up,draw,more={})=>{const item={y,x,l,r,up,draw,order:1,fade:1,...more};stands.push(item);return item};
  const put=(name,x,y,more={})=>{const [[l,r,up],paint]=art[name];return add(y,x,l,r,up,(g,s)=>{show(g,name,art[name][0],x,y,s.lighting,paint);more.live?.(g,s)},{tet:name,...more})};
  // Whether there is room between the things that already stand there.
  const taken=[...cityScene.list.filter(i=>!i.shop&&!i.tower&&i.up<120&&i.l<60),...stands];
  const roomy=(x,y,w)=>!taken.some(i=>Math.abs(i.y-y)<17&&Math.abs(i.x-x)<w+Math.min(i.l,i.prop<3?9:i.l))&&!stands.some(i=>!i.frame&&Math.abs(i.y-y)<17&&Math.abs(i.x-x)<w+i.l);

  // --- Streets: lanterns across the ones that run up and down, garlands along the others ---
  const SPAN=half+6;
  function span(g,q,n){
    for(const s of [-1,1])pole(g,s*SPAN,64);
    rope(g,-SPAN,SPAN,-64,11,6,(x,y,i)=>{if(i!==3)lantern(g,q,x,y,1.1,(i+n)%2?RED:'#ffc62b')});
    // A lamp shaped like a flower in the middle.
    const k=n%2?'dao':'mai',[low,mid,high]=colors[k],y=-47;
    for(const grow of [2,0])for(let i=0;i<5;i++){const a=-1.571+i*1.2566;oval(g,Math.cos(a)*6.5,y+Math.sin(a)*6.5,5+grow*.7,5+grow*.7,grow?ink:mid);if(!grow){oval(g,Math.cos(a)*6.5,y+Math.sin(a)*6.5,2.5,2.5,high);oval(q,Math.cos(a)*6.5,y+Math.sin(a)*6.5,4.5,4.5,high)}}
    oval(g,0,y,3.5,3.5,low);oval(g,0,y,2.5,2.5,'#fff7c8');light(q,0,y,26,k==='mai'?'#ffd45a99':'#ff8fb699')
  }
  let strings=0;
  for(const [x,t,u,b] of lines)if(x===u)for(let y=t+150;y<b-96;y+=112){
    const bridge=bridges.some(e=>e.x===x);
    if(streets.junctions.some(j=>j.x===x&&Math.abs(j.y-y)<104)||bridge&&y>1250&&y<1600)continue;
    const n=strings++%2;
    add(y,x,SPAN+8,SPAN+8,70,(g,s)=>show(g,'span'+n,[SPAN+12,SPAN+12,74],x,y,s.lighting,(g,q)=>span(g,q,n)),{frame:true,thin:SPAN+6,tet:'span'})
  }
  // From one lamp to the next along the same kerb.
  const posts=cityScene.list.filter(i=>i.lamp).sort((a,b)=>a.y-b.y||a.x-b.x);
  posts.forEach((a,i)=>{
    const b=posts[i+1],w=b?b.x-a.x:0;
    if(!b||a.y!==b.y||w<90||w>250||!cityScene.level.some(([,y])=>y===a.y+half+3))return;
    const x=(a.x+b.x)/2,y=a.y,m=Math.round(w/2);
    add(y,x,m,m,56,(g,s)=>show(g,'rope'+m,[m+8,m+8,60],x,y,s.lighting,(g,q)=>rope(g,-m,m,-52,13,Math.round(m/12),(x,y,i)=>{
      if(i%2)lantern(g,q,x,y,.9,i%4===1?RED:'#ffc62b');else flower(g,x,y+2,i%4?'dao':'mai',1)
    })),{frame:true,order:2,tet:'rope'})
  });
  // A pennant and a small lantern on every lamp.
  const pennant=(g,x,y,h,lighting)=>show(g,'pennant',[14,14,58],x,y-h*.5+24,lighting,(g,q)=>{
    rect(g,2,-36,10,1,ink);rect(g,3,-35,9,22,ink);rect(g,4,-34,7,18,RED);rect(g,4,-34,7,1,GOLD);flower(g,7,-27,'mai',1);rect(g,5,-20,5,1,GOLD);rect(g,4,-16,2,2,RED);rect(g,9,-16,2,2,RED);
    rect(g,-9,-36,8,1,ink);lantern(g,q,-8,-36,.8)
  });

  // --- Houses: a flag, red couplets by the door, and now and then a pair of lanterns ---
  const facades=picture=>terraces.forEach(t=>picture(t,houses.list.filter(h=>h.y===t.y&&h.x>=t.l-1&&h.x<t.r)));
  facades((t,row)=>add(t.y+1,(t.l+t.r)/2,(t.r-t.l)/2,(t.r-t.l)/2,80,(g,s)=>{
    row.forEach((h,i)=>{
      const k=Math.floor(hash(h.x*.37+t.y)*6);
      show(g,'front'+k,[6,24,80],h.x+h.w-16,t.y,s.lighting,(g,q)=>{
        if(k!==3){rect(g,0,-74,2,26,ink);rect(g,0,-73,1,24,'#e9c9a0');flag(g,2,-73)}
        if(k%2===0){lantern(g,q,-2,-27,.8);lantern(g,q,12,-27,.8)}
      });
      if(k%3!==2)show(g,'scroll',[4,4,24],h.x+4,t.y,s.lighting,g=>{rect(g,-3,-21,6,17,ink);rect(g,-2,-20,4,15,RED);for(let i=0;i<4;i++)rect(g,-1,-18+i*3,2,2,GOLD)})
    })
  },{order:3,tet:'fronts',open:true}));

  // --- Stalls and pots along the pavements ---
  const kinds=['scholar','cakes','melons'];let n=0;
  const steam=(x,y)=>(g,s)=>{for(let i=0;i<4;i++){const k=(s.time*.35+i/4)%1;oval(g,x-2+Math.sin(k*6+i)*4,y-31-k*24,3+k*4,2+k*3,`rgba(255,255,255,${.5*(1-k)})`)}};
  const fronted=terraces.filter(t=>cityScene.level.some(([l,y,r])=>y===t.y+96&&l<t.r&&r>t.l));
  for(const t of fronted){
    if(t.r-t.l<130)continue;
    for(let k=0;k<12;k++){
      const x=Math.round(t.l+38+hash(t.l+k*3.3+t.y)*(t.r-t.l-76)),y=t.y+24;
      if(!cityScene.open(x,y,72)||!roomy(x,y,32))continue;
      const name=kinds[n++%3];put(name,x,y,name==='cakes'?{live:steam(x,y)}:{});break
    }
  }
  for(const t of fronted)for(let x=t.l+14;x<t.r-10;x+=33){
    const at=Math.round(x+hash(x+t.y)*10),y=t.y+11;
    if(hash(x*1.3+t.y)>.2&&cityScene.open(at,y+10,40)&&roomy(at,y,13))put(['mai','quat','dao','mai','quat'][Math.floor(hash(x*.7+t.y)*5)],at,y)
  }
  // Trays of flowers by the kerb.
  for(const [l,y,r] of cityScene.level)for(let x=Math.max(l,0)+50;x<Math.min(r,width)-30;x+=52){
    const foot=y-half-5;
    if(cityScene.open(x,foot)&&roomy(x,foot,22))put('bed',x,foot)
  }
  // A pair of trees at every door and gate, just outside the way in.
  for(const [i,d] of doors.entries())for(const s of [-1,1])if(roomy(d.x+s*44,d.y-14,8))put(['mai','dao','quat'][(i+(s>0?1:0))%3],d.x+s*44,d.y-14);
  for(const [i,v] of streets.venues.entries())if(!['walk','tower','market'].includes(v.id))for(const s of [-1,1]){
    const x=v.gate.x+s*(v.id==='lake'?30:landmarks.size[v.id]?66:40),y=v.bottom+5;if(!(v.id==='circlek'&&s>0)&&roomy(x,y,8))put(['quat','mai','dao'][(i+(s>0?1:0))%3],x,y)
  }
  // Along the water, and on the squares.
  for(let x=118;x<width-60;x+=96)for(const [y,name] of [[north(x)-6,'mai'],[south(x)+20,'dao']])if(!bridges.some(b=>x>b.l-40&&x<b.r+40)&&!(x>1280&&x<1680)&&roomy(x,Math.round(y),13))put(name,x,Math.round(y));
  const spot=id=>streets.venues.find(v=>v.id===id),tower=spot('tower'),walk=spot('walk'),lake=spot('lake'),school=spot('tdtu');
  if(tower){
    put('neu',tower.x+124,1446);put('goats',tower.x-98,1438);
    for(const [a,y,k] of [[-128,1400,'dao'],[128,1404,'mai'],[-62,1476,'bed'],[84,1476,'bed']])put(k,tower.x+a,y)
  }
  if(walk){
    put('gate',walk.x,walk.top+6,{frame:true,thin:104});put('goats',walk.x,walk.top+214);
    for(const s of [-1,1])for(let d=36;d<walk.bottom-walk.top-20;d+=37)if(Math.abs(d-62)>10)put(['mai','bed','dao','bed','quat','bed'][(d-36)/37%6],walk.x+s*78,walk.top+d+2,{})
  }
  if(lake)put('neu',lake.x+62,lake.top+62);
  if(school)put('neu',school.x-212,school.bottom-4);
  // Banners down the front of two towers.
  for(const [id,a,up] of [['landmark',0,150],['bitexco',-8,132]]){
    const v=spot(id);if(!v)continue;
    add(v.foot+1,v.x+a,12,12,up,(g,s)=>show(g,'banner'+id,[14,14,up],v.x+a,v.foot,s.lighting,(g,q)=>{
      const h=up-44;rect(g,-11,-up+2,22,h,ink);rect(g,-10,-up+3,20,h-2,DARK);rect(g,-9,-up+4,18,h-4,RED);rect(g,-9,-up+4,18,1,GOLD);rect(g,-9,-up+h-1,18,1,GOLD);rect(q,-9,-up+4,18,h-4,'#ff4038');
      for(const c of [g,q]){flower(c,0,-up+13,'mai',1);['T','Ế','T'].forEach((w,i)=>write(c,w,0,-up+30+i*14,14,PALE));write(c,'2027',0,-up+74,7.5,PALE)}
      light(q,0,-up+h/2,44,'#ff6a4a66')
    }),{order:2,tower:id,tet:'banner'})
  }

  // --- Places that change for the holiday ---
  const places=venues.list;
  // Two dancers share a lion: one carries the head, the other the tail.
  function lion(g,x,y,way,t,color,trim,rear=0){
    const hop=Math.abs(Math.sin(t*3.2)),lift=Math.round(hop*3+rear*9),nod=Math.round(Math.sin(t*6.4)*2);
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(way,1);
    const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
    oval(g,-6,0,22,3.5,'#27173860');
    for(const [a,k] of [[-22,0],[-16,1],[1,1],[7,0]]){const up=Math.round(Math.max(0,Math.sin(t*6.4+k*3.14))*3)+(a>0?rear*6:0);r(a-1,-11-up,6,12,ink);r(a,-10-up,4,7,color);r(a,-4-up,4,2,PALE);r(a,-2-up,4,2,RED)}
    // The cloth body ripples.
    for(let i=0;i<30;i++){const b=-24-Math.round(Math.sin(t*6+i*.35)*1.6+i/30*lift);r(-26+i,b-1,1,16,ink);r(-26+i,b,1,13,i%6<2?trim:color);r(-26+i,b+11,1,3,i%2?PALE:trim)}
    r(-31,-27+nod,6,4,ink);r(-30,-28+nod,5,4,trim);
    g.translate(8,-16-lift+nod);
    r(-7,-17,22,23,ink);r(-5,-19,18,26,ink);r(-6,-16,20,20,color);r(-4,-18,16,4,trim);r(-2,-24,5,7,ink);r(-1,-23,3,5,GOLD);
    r(-6,-7,20,3,PALE);for(const a of [-2,7]){r(a-2,-14,7,7,ink);r(a-1,-13,5,5,'#fff');r(a+(t%3<.15?0:1),-12,2,t%3<.15?1:3,ink);r(a-2,-16,7,2,trim)}
    const jaw=Math.round((Math.sin(t*9)*.5+.5)*3);r(0,-4,13,4,trim);r(1,0,11,3+jaw,ink);r(2,1+jaw,9,2,RED);r(2,0,9,1,'#fff');for(let a=-5;a<13;a+=3)r(a,4+jaw,2,4,PALE);
    g.restore()
  }
  if(places.stage)places.stage.tet={
    name:['Sân khấu múa lân','Lion dance stage'],note:['Trống hội rộn ràng, lân đang múa mừng xuân.','Festival drums and lions dancing for spring.'],
    live(g,t,lit){
      const beat=t*5.2;
      rect(g,-46,12,92,34,DARK);rect(g,-45,13,90,32,RED);rect(g,-45,13,90,1,GOLD);rect(g,-45,44,90,1,GOLD);write(g,'MỪNG XUÂN',0,22,12,PALE);
      for(const x of [-66,-54,54,66])lantern(g,null,x,7+Math.round(Math.sin(t*1.4+x)),1);
      if(lit>.02){g.save();g.globalAlpha*=lit;for(const x of [-66,-54,54,66])shine(g,x,14,17,'#ff6a35aa');shine(g,0,28,60,'#ff8a4a66');g.restore()}
      // The big drum, its drummer, and cymbals.
      person(g,-66,58,{top:'#ffc62b',bottom:RED,arm:Math.sin(beat*2)>0?2:1,size:.68});rect(g,-76,45,20,16,ink);rect(g,-75,46,18,14,RED);rect(g,-75,46,18,4,'#fff3dc');for(let i=0;i<5;i++)rect(g,-74+i*4,51,1,1,GOLD);
      person(g,70,60,{top:'#ffc62b',bottom:RED,arm:Math.sin(beat)>0?2:0,size:.68});rect(g,64,45+(Math.sin(beat)>0?0:3),5,2,GOLD);rect(g,72,45+(Math.sin(beat)>0?0:3),5,2,GOLD);
      const rise=clamp(Math.sin(t*.7)*3-1.6,0,1);
      lion(g,-25+Math.sin(t*.8)*10,64,1,t,'#e8303c',GOLD,rise);lion(g,31-Math.sin(t*.8)*10,65,-1,t+.5,'#ffc62b','#e8303c',0);
      for(let i=0;i<11;i++){const hop=Math.max(0,Math.sin(beat+i*1.9))*3;person(g,-82+i*16.4,98+i%3*15-hop,{top:[RED,'#ffc62b','#ff8fb6','#2fa98f','#4f86e0'][i%5],bottom:'#fff',hair:['#392a4e','#8a4b2f','#2c2440'][i%3],long:i%2===1,dir:'up',arm:i%3===0?2:0})}
      for(let i=0;i<14;i++){const k=(t*.3+i/14)%1;rect(g,-84+hash(i)*168+Math.sin(k*9+i)*5,k*100,2,2,[RED,GOLD,'#ff94b4'][i%3])}
    }
  };
  if(places.market)places.market.tet={
    name:['Chợ hoa Tết','Tết flower market'],note:['Mai vàng, đào hồng, quất trĩu quả và dưa hấu đỏ.','Yellow apricot, pink peach, kumquats and watermelons.'],
    paint(g,h,rnd){
      lot(g,h,rnd,'#c98f74',['#d9a184','#b57f68']);
      for(let y=10;y<h-6;y+=10)for(let x=-104+(y%20?0:8);x<100;x+=16)rect(g,x,y,14,1,'#b57f68');
      [[RED,'#ffe48a'],['#ffc62b','#fff3dc'],[RED,'#ffe48a']].forEach(([a,b],i)=>{
        const x=-100+i*69;
        rect(g,x-2,24,64,42,ink);rect(g,x,26,60,24,'#6b2438');for(let k=0;k<4;k++){rect(g,x+4+k*14,28,10,13,ink);rect(g,x+5+k*14,29,8,11,k%2?RED:GOLD);rect(g,x+8+k*14,32,2,5,k%2?GOLD:RED)}
        rect(g,x,48,60,16,'#d99355');rect(g,x,48,60,3,'#ffd9a0');for(let k=0;k<4;k++)rect(g,x+k*15,51,1,13,'#a8643f');
        for(let k=0;k<6;k++){if(i===1){oval(g,x+6+k*10,46,5,4,ink);oval(g,x+6+k*10,46,4,3,'#3f9148');rect(g,x+5+k*10,44,1,5,'#8fd06a')}else{rect(g,x+2+k*10,41,8,7,ink);rect(g,x+3+k*10,42,6,5,['#ff9a2e','#3f8f4a','#e8404c'][k%3]);rect(g,x+3+k*10,42,6,1,'#ffffff80')}}
        stripes(g,x-2,13,64,a,b)
      });
      // Rows of trees for sale, leaving a way through.
      for(let row=0;row<2;row++)for(let k=0;k<7;k++){const x=k<3?-92+k*21:34+(k-3)*19;tree(g,row?['quat','mai','dao'][k%3]:['dao','quat','mai'][k%3],x,98+row*36,.86,k+row)}
    },
    glow(g){for(let i=0;i<3;i++)rect(g,-100+i*69,26,60,22,'#ffce6a66');for(let i=0;i<3;i++)light(g,-70+i*69,46,46,'#ff9a4a99');for(const x of [-70,62])for(const y of [84,118])light(g,x,y,40,'#ffb85a88')},
    live(g,t,lit){
      for(let i=1;i<9;i++){const x=-108+i*24,y=66+Math.sin(i/9*Math.PI*3)**2*6+Math.sin(t*1.4+i)*.7;if(i>1)line(g,x-24,66+Math.sin((i-1)/9*Math.PI*3)**2*6,x,y,1,'#4d2340');lantern(g,null,x,Math.round(y),.9,i%2?RED:'#ffc62b');if(lit>.02){g.save();g.globalAlpha*=lit;shine(g,x,y+6,15,'#ff6a35aa');g.restore()}}
      for(let i=0;i<3;i++){g.save();g.beginPath();g.rect(-108,0,216,47);g.clip();person(g,-70+i*69+Math.sin(t*.8+i*2)*9,58,{top:['#2fa98f',RED,'#ff8fb6'][i],hair:['#392a4e','#5b3427','#2c2440'][i],long:i!==1,size:.68});g.restore()}
      // Shoppers, and somebody carrying a tree home.
      person(g,-22,96+Math.round(Math.sin(t*2)),{top:'#ffcf3f',bottom:'#fff',dir:'left',long:true});person(g,14,104,{top:RED,bottom:'#fff',dir:'right',long:true,hair:'#5b3427'});person(g,28,106,{top:'#4f86e0',bottom:'#fff',dir:'left'});
      const k=(t*.05)%2,x=(k<1?k:2-k)*60-32;person(g,x,142,{top:'#2fa98f',bottom:'#3a2b58',dir:k<1?'right':'left',run:t*7});tree(g,'dao',x+(k<1?-3:3),133,.66,1)
    }
  };
  if(places.walk)places.walk.tet={
    name:['Đường hoa Xuân Đinh Mùi','Spring flower street'],note:['Linh vật dê, mai, đào và ngàn hoa khoe sắc.','The goats of the year among thousands of flowers.'],
    paint(g,h,rnd){
      rect(g,-109,-1,218,h+3,'#8a5a6a');rect(g,-108,0,216,h,'#e9c9a8');
      for(let y=0;y<h;y+=12)for(let x=-108;x<108;x+=24){const k=((x+108)/24+y/12)%4;rect(g,x,y,23,11,k===0?'#d98a6a':k===2?'#f8e3c0':['#e4bf9c','#efd2b0','#e9c9a8'][rnd(3)]);rect(g,x,y,23,1,'#ffffff50')}
      for(const s of [-1,1])for(let y=26;y<h;y+=74){rect(g,s*107-11,y-7,22,13,'#8a3040');rect(g,s*107-9,y-6,18,10,'#88a95d');rect(g,s*107-9,y-6,18,2,'#b9d07a')}
      const edge=(y,w,d)=>{rect(g,-w-4,y-4,2*w+8,d+10,ink);rect(g,-w-3,y-3,2*w+6,d+7,DARK);rect(g,-w-3,y-3,2*w+6,1,GOLD);rect(g,-w,y,2*w,d,'#3f7a3c')};
      const bloom=(x,y,c,d)=>{rect(g,x,y,3,3,c);rect(g,x+1,y,1,1,d)};
      // A lotus pool, then stripes of marigolds round the goats.
      oval(g,0,68,54,28,DARK);oval(g,0,66,52,26,GOLD);oval(g,0,66,49,24,'#2f6f9d');oval(g,0,67,45,21,'#4b9fc4');
      for(let i=0;i<12;i++){const a=i*.52,x=Math.cos(a)*34,y=66+Math.sin(a)*15;oval(g,x,y,6,3,'#3f8f58');if(i%2){rect(g,x-3,y-4,7,4,'#c8487f');rect(g,x-2,y-5,5,4,'#ff94b4');rect(g,x-1,y-5,2,2,'#ffe2ea')}}
      edge(150,54,98);for(let y=151;y<247;y+=4)for(let x=-53;x<51;x+=4){const ring=Math.floor(Math.hypot(x/54,(y-199)/49)*6);bloom(x+rnd(2),y,...[['#e8404c','#ff9a8a'],['#ffc62b','#fff3b8'],['#ff8a2e','#ffd45a']][ring%3])}
      // The number of the year, planted in yellow on red.
      edge(312,48,48);for(let y=313;y<359;y+=3)for(let x=-47;x<46;x+=3)bloom(x,y,...(rnd(5)?['#c8243a','#ff6a5a']:['#a3142a','#e8404c']));
      const digits={2:['111','001','111','100','111'],0:['111','101','101','101','111'],7:['111','001','010','010','010']};
      [...'2027'].forEach((d,i)=>digits[d].forEach((bits,y)=>[...bits].forEach((b,x)=>{if(b==='1')for(let k=0;k<4;k++)bloom(-43+i*23+x*6+k%2*3,320+y*7+(k>1?3:0),'#ffc62b','#fff7c8')})));
      // A rice field with a thatched house and conical hats.
      edge(422,48,48);for(let y=423;y<469;y+=4)for(let x=-47;x<46;x+=4){rect(g,x,y,2,4,y%8<4?'#8fc25a':'#b9d05a');rect(g,x+2,y,1,3,'#ffe48a')}
      rect(g,-14,436,30,18,ink);rect(g,-13,437,28,16,'#d9a066');rect(g,-3,442,8,11,ink);rect(g,-2,443,6,10,'#6b3d38');for(let i=0;i<12;i++)rect(g,-5-i*1.4,424+i,12+i*2.8,1,i%3?'#c98a4b':'#e9b96a');
      for(const x of [-34,32]){for(let i=0;i<6;i++){rect(g,x-i*1.7-1,441+i,i*3.4+3,1,ink);rect(g,x-i*1.7,441+i,i*3.4+1,1,'#ffe58e')}}
      for(let i=0;i<7;i++)rect(g,-72+i*22,h-26,14,14,i%2?RED:GOLD)
    },
    live(g,t,lit){
      venues.kit.glints(g,66,40,16,t);
      // Families taking pictures, and children with lucky money.
      const snap=t%5<.12;
      person(g,-26,282,{top:RED,bottom:'#fff',long:true,hair:'#3a2440',arm:1});person(g,-12,283,{top:'#ffc62b',bottom:'#fff'});person(g,2,284,{top:'#ff8fb6',bottom:'#fff',long:true,size:.56});
      person(g,-10,305,{top:'#4f86e0',bottom:'#3a2b58',dir:'up',arm:2});rect(g,-13,284+2,7,5,ink);if(snap)shine(g,-10,286,26,'#ffffffcc');
      for(const [i,c] of ['#ffc62b',RED].entries()){const run=(t*.12+i*.6)%2,x=(run<1?run:2-run)*110-55,way=run<1;person(g,x,392+i*12,{top:c,bottom:'#fff',dir:way?'right':'left',run:t*8+i,size:.56,long:i>0});rect(g,x+(way?6:-9),378+i*12,4,6,RED);rect(g,x+(way?7:-8),380+i*12,2,2,GOLD)}
      person(g,-30,500,{top:'#2fa98f',bottom:'#fff',long:true,hair:'#5b3427'});person(g,-15,501,{top:'#35479c',bottom:'#fff'});person(g,30,540,{top:'#ffcf3f',bottom:'#fff',long:true,dir:'left'});
      if(lit>.05){g.save();g.globalAlpha*=lit;for(const [y,c] of [[66,'#8fe0ffa0'],[200,'#ffb04a88'],[336,'#ff8a5a88'],[446,'#ffd98a88']])shine(g,0,y,62,c);g.restore()}
    }
  };
  if(places.lake){
    const {live}=places.lake;
    places.lake.tet={
      name:['Hồ thả hoa đăng','Floating lantern lake'],note:['Hoa đăng trôi trên mặt hồ, gửi điều ước đầu năm.','Lanterns carry wishes for the new year across the lake.'],
      live(g,t,lit){
        live(g,t,lit);
        for(let i=0;i<14;i++){const a=i*2.4+t*.05,d=.25+.62*hash(i);raft(g,Math.cos(a)*d*66,152+Math.sin(a)*d*34+Math.sin(t*1.5+i)*.7,i,lit)}
      }
    }
  }
  // A paper lotus with a candle.
  function raft(g,x,y,i,lit){
    const c=[['#c8487f','#ff94b4'],['#d9852c','#ffcf3f'],['#a3142a','#ff5d5d']][i%3];
    rect(g,x-5,y-1,11,3,'#1a1b4a50');rect(g,x-5,y-3,11,4,c[0]);rect(g,x-3,y-5,7,5,c[1]);rect(g,x-4,y-4,2,2,c[1]);rect(g,x+3,y-4,2,2,c[1]);rect(g,x,y-7,1,3,'#fff7c8');
    if(lit>.02){const a=g.globalAlpha;g.globalAlpha=a*lit;shine(g,x+.5,y-4,14,i%3?'#ffb04ad0':'#ff8fb6c0');rect(g,x-1,y-7,3,4,'#fff7c8');g.globalAlpha=a}
  }
  // The river carries more of them, drifting by the tower. With lit at 0 only the paper shows.
  function afloat(g,view,t,lit){
    for(let i=0;i<46;i++){
      const x=(hash(i)*(width+80)+t*(4+hash(i+50)*4))%(width+80)-40,y=riverLife.across(clamp(x,0,width),.2+.68*hash(i+9))+Math.sin(t*1.2+i);
      if(x<view.x-20||x>view.x+view.w+20||y<view.y-20||y>view.y+view.h+20||bridges.some(b=>x>b.l-14&&x<b.r+14))continue;
      raft(g,x,y,i,lit)
    }
  }

  // --- On the ground, in the air, and above the roofs ---
  // Petals and scraps of red paper, thickest along the walking street.
  const scraps=[];
  for(let i=0;i<5200;i++){
    const on=walk&&i%5===0,x=on?walk.x-104+hash(i)*208:hash(i*1.1)*width,y=on?walk.top+hash(i+.5)*(walk.bottom-walk.top):232+hash(i*1.7+3)*2500;
    if(y>north(x)-4&&y<south(x)+8&&!bridges.some(b=>x>b.l&&x<b.r)||onRoad({x,y})&&i%3)continue;
    scraps.push([Math.round(x),Math.round(y),2+i%2,[RED,'#ffc62b','#ff94b4','#ff6a5a',GOLD][i%5]])
  }
  function ground(g,view){
    const r=view.x+view.w,b=view.y+view.h;
    for(const [x,y,w,c] of scraps)if(x>view.x-4&&x<r&&y>view.y-4&&y<b){g.fillStyle=c;g.fillRect(x,y,w,2)}
  }
  function petals(g,view,t){
    const tall=cityFloor.height-214;
    for(let i=0;i<1500;i++){
      const fall=t*(9+i%7*2),x=((i*433+fall*.6+Math.sin(t*.9+i)*13)%width+width)%width,y=214+(i*67.3+fall)%tall;
      if(x<view.x-3||x>view.x+view.w||y<view.y-3||y>view.y+view.h)continue;
      const turn=Math.sin(t*2.4+i*1.7)>0,c=i%3?'#ffcf3f':'#ff9cba';
      rect(g,x,y,turn?3:2,turn?2:3,c);rect(g,x,y,1,1,i%3?'#fff3b8':'#ffe2ea')
    }
  }
  // Fireworks after dark: a show of some twenty seconds, then a pause. They hang in the upper
  // part of the screen wherever the player is, and zooming leaves their size alone.
  const SHOW=34,hues=[['#ffd45a','#fff7c8'],['#ff5d5d','#ffc0a0'],['#ff94d0','#ffe2f4'],['#7df0e0','#e6fffb'],['#c79bff','#f0e2ff'],['#8fe07a','#efffd8']];
  function bursts(t){
    const list=[],s=t%SHOW,round=Math.floor(t/SHOW);
    for(let i=0;i<17;i++){
      const age=s-1-i*1.25-hash(i+round*3)*.6;if(age<0||age>2.6)continue;
      list.push({age,x:.1+.8*hash(i*1.9+round*7),y:.16+.27*hash(i*2.3+round*5),r:64+hash(i*3.1+round)*52,hue:hues[Math.floor(hash(i*4.7+round)*6)],ring:hash(i+round*11)>.6})
    }
    return list
  }
  function sky(g,view,t,night){
    if(night<.05)return;
    const k=view.normal/view.zoom,w=view.w/k,h=view.h/k;
    g.save();g.translate(view.x,view.y);g.scale(k,k);g.globalCompositeOperation='lighter';
    for(const b of bursts(t)){
      const x=b.x*w,y=b.y*h,rise=.55;
      if(b.age<rise){const f=b.age/rise,at=y+(1-f)*(1-f)*h*.3;g.globalAlpha=night*.9;for(let i=0;i<5;i++)rect(g,x,at+i*5,2,4,i?'#ffb05a88':'#fff7c8');continue}
      const a=b.age-rise,f=1-Math.exp(-a*3.2),fade=clamp(1.5-a*.74,0,1);
      if(a<.25){g.globalAlpha=night*(1-a*4)*.7;shine(g,x,y,b.r*1.3,'#fff3c8cc')}
      g.globalAlpha=night*fade*.45;shine(g,x,y,b.r*1.25*f,b.hue[0]+'66');
      for(const [n,share] of b.ring?[[34,1],[18,.5]]:[[30,1],[24,.74],[16,.46]])for(let i=0;i<n;i++){
        const d=i/n*6.283+n,fx=Math.cos(d)*b.r*f*share,fy=Math.sin(d)*b.r*f*share+a*a*9,twinkle=a>1&&(i+Math.floor(t*14))%3===0;
        g.globalAlpha=night*fade*(twinkle?.3:.95);
        rect(g,x+fx-1,y+fy-1,3,3,b.hue[i%4===3?1:0]);
        g.globalAlpha*=.45;for(const q of [.94,.88,.82,.76,.7])rect(g,x+fx*q-1,y+fy*q-1,2,2,b.hue[0])
      }
    }
    g.restore()
  }
  return {DATE,NAME,daysLeft,greeting,stands,tree,goat,pennant,afloat,ground,petals,bursts,sky,strings}
})();
