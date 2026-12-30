// Rows of narrow Saigon houses standing wall to wall. Each house is drawn from a small stock
// of designs, painted once. A design is the front of the house with its roof behind it, so
// together they cover the whole depth of the lot and never hide anyone walking past the back.
const houses=(()=>{
  const {rect,oval,light}=townArt;
  const ink='#24163a',UP=26,DOWN=8;
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  // Wall, its shaded side, its lit edge and the trim around windows.
  const paints=[
    ['#f0bf68','#c98a4c','#ffdf98','#fff1cf'],['#8bcab0','#5b9a8c','#b6e8cf','#f4fbe9'],['#ec8f7f','#bd5f5e','#ffb8a0','#ffe9d6'],
    ['#82aee0','#527ab4','#b0d3f8','#eef6ff'],['#ead9cb','#bfa1a1','#fff5e8','#a9786a'],['#cb7b58','#964e47','#e9a47b','#ffdcb8'],
    ['#b395dc','#8064ac','#d6c0f5','#f3e8ff'],['#5cafa8','#397d83','#8ad6ca','#e6fbf2'],['#f1ac86','#c57b69','#ffcfaa','#fff0dd'],
    ['#bfc975','#8b9552','#e0e7a0','#fbfbe0'],['#e18ab0','#b05c8b','#ffb6d1','#ffe9f2'],['#979dc2','#686c95','#c1c6e3','#f0f1fb']
  ];
  const shutters=['#3f8f6c','#3f6fa8','#8a4f3a','#5a4a8a','#2f7f86'];
  const awnings=[['#e8505b','#fff3dc'],['#2f9e8f','#fff3dc'],['#f2a33a','#fff3dc'],['#4f7fd8','#eef4ff'],['#d9609a','#ffeaf3'],['#6a9e46','#fbfbe0']];
  const boards=[['#c8323e','#ffe9a8'],['#1f6f8f','#eafcff'],['#2f7a4a','#fff6c9'],['#f2b632','#6a2340'],['#5a3f94','#ffe27a'],['#fff3dc','#b8303c'],['#e0609a','#fff7fb'],['#23315f','#8ff0ff']];
  const shops=['PHỞ BÒ','BÁNH MÌ','CƠM TẤM','HỦ TIẾU','TẠP HÓA','TRÀ SỮA','HOA TƯƠI','NHÀ SÁCH','MAY ĐO','TIỆM BÁNH','NHÀ THUỐC','PHOTO','KÍNH MẮT','ĐỒNG HỒ','VẢI LỤA','SINH TỐ','CHÈ BA MÀU','BÚN BÒ','XÔI GÀ','GỐM SỨ','BÁCH HÓA','ĐỒ CHƠI'];
  const cafes=['CÀ PHÊ','TRÀ ĐÁ','CAFE SÁCH','CÀ PHÊ VỢT','TIỆM TRÀ'];
  const crafts=['SỬA XE','GIẶT ỦI','CẮT TÓC','SỬA KHÓA','ĐÀN GUITAR','RỬA XE'];
  const towers=['KARAOKE','HOTEL','SPA','PHỞ','CAFE','GYM','NAILS'];
  const FLOOR=21,STREET=31;

  function paint(o,g,l){
    const {w,D,kind,open}=o;
    let seed=o.seed;
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const one=list=>list[rnd(list.length)];
    const [wall,shade,shine,trim]=paints[o.paint],leaf=one(shutters),iron=one(['#2f2347','#f3eee6','#3f7f6c','#3a5fa0']);
    const r=(x,y,a,b,c)=>rect(g,x,y,a,b,c),glow=(x,y,a,b,c)=>rect(l,x,y,a,b,c);
    const base=D,front=STREET+o.floors*FLOOR+6,top=base-front;

    // --- The roof, seen from above, fills the lot behind the front ---
    const plants=(x,y,n=1)=>{for(let i=0;i<n;i++){const a=x+i*7;r(a,y-4,5,4,'#8a4a3c');r(a,y-4,5,1,'#d98a5f');r(a-1,y-9,7,6,'#2f6b3f');r(a,y-9,3,3,'#79bd55');r(a+3,y-7,2,2,'#4f9a4a');if((x+i)%3===0)r(a+1,y-10,2,2,'#ff7fae')}};
    // The steel water tanks that stand on every roof in the city.
    const tank=(x,y)=>{
      for(const a of [3,12]){r(x+a-1,y-4,4,5,ink);r(x+a,y-4,2,4,'#6f7a96')}
      r(x+1,y-14,16,11,ink);r(x,y-12,18,7,ink);r(x+2,y-13,14,9,'#bcc8dc');r(x+1,y-11,16,5,'#bcc8dc');
      r(x+2,y-13,14,2,'#f7fbff');r(x+2,y-11,14,1,'#dfe7f3');r(x+2,y-6,14,2,'#7f8fae');for(const a of [5,9,13])r(x+a,y-13,1,9,'#94a3bf')
    };
    const upright=(x,y)=>{r(x-1,y-15,11,16,ink);r(x,y-14,9,14,'#c3cee0');r(x,y-14,3,14,'#eef4fc');r(x+7,y-14,2,14,'#8797b4');r(x,y-10,9,1,'#a3b1c9');r(x,y-5,9,1,'#a3b1c9')};
    const solar=(x,y)=>{for(const a of [0,11]){r(x+a-1,y-10,11,10,ink);r(x+a,y-9,9,8,'#2f4f8f');r(x+a,y-9,9,1,'#7fa8e6');r(x+a+3,y-9,1,8,'#5f86c8');r(x+a+6,y-9,1,8,'#5f86c8');r(x+a,y-5,9,1,'#5f86c8')}};
    const dish=(x,y)=>{r(x+3,y-4,1,5,ink);r(x-1,y-10,8,7,ink);r(x,y-9,6,5,'#eef2fa');r(x+3,y-9,3,5,'#b9c2d8');r(x+2,y-7,2,1,ink)};
    const room=(x,y,a=20)=>{
      r(x-1,y-25,a+2,26,ink);r(x,y-24,a,11,'#b8a3b4');r(x,y-24,a,2,'#e6d4de');r(x-1,y-14,a+2,2,trim);r(x,y-12,a,12,wall);r(x+a-3,y-12,3,12,shade);
      r(x+4,y-10,8,10,ink);r(x+5,y-9,6,9,'#6a4a5e');glow(x+5,y-9,6,9,'#ffd27a')
    };
    const washing=(x,y,a)=>{
      for(const b of [x,x+a])r(b,y-12,1,13,'#3a2a4a');r(x,y-12,a,1,'#efe6f2');
      for(let b=x+3;b<x+a-4;b+=6)r(b,y-11,4,5+rnd(3),one(['#ff7a7a','#7fc8f0','#fff3dc','#ffd15c','#9fdc8a','#d99be8']))
    };
    const deep=top;
    if(!open){
      if(o.roof==='tin'||o.roof==='tile'){
        const [a,b,c]=o.roof==='tin'?one([['#6d9bd8','#4f78b4','#9cc3f0'],['#c25f54','#94424a','#e58a74'],['#5fa58a','#3f7c70','#8fd0ae'],['#b2b6ca','#8a8fa8','#dde0ee']]):['#cf6b49','#9c4742','#f0946a'];
        r(0,0,w,deep+4,ink);r(1,1,w-2,deep+2,a);
        if(o.roof==='tin'){for(let x=2;x<w-2;x+=4){r(x,2,1,deep,b);r(x+1,2,1,deep,c)}for(let y=16;y<deep;y+=17)r(1,y,w-2,1,b)}
        else{
          // Rounded clay tiles, darker towards the ridge at the back.
          for(let y=3,n=0;y<deep+1;y+=5,n++)for(let x=1+n%2*2-2;x<w-1;x+=4){const at=Math.max(1,x),e=Math.min(w-1,x+4)-at;r(at,y+3,e,2,b);r(at,y,1,5,b);if(e>2){r(at+1,y,1,3,c);r(at+1,y+4,Math.max(1,e-2),1,'#7c3440')}}
          for(let y=1;y<deep*.4;y++)r(1,y,w-2,1,'#5b233560');r(1,3,w-2,2,b);r(1,2,w-2,1,'#5b2335')
        }
        r(1,1,w-2,2,c);r(1,1,w-2,1,'#fff3dc90');r(1,deep+1,w-2,2,b);
        if(deep>30&&rnd(2))tank(w-22,18);
        if(deep>40&&rnd(2)){r(6,20,13,11,ink);r(7,21,11,9,'#f3ead9');r(8,22,9,7,'#6fa9d0');r(8,22,9,2,'#d2efff');r(12,22,1,7,'#f3ead9');glow(8,22,9,7,'#ffe7a0')}
      }else{
        const [floor,line]=one([['#c9a3a0','#b18a8c'],['#b9adc2','#9f93ac'],['#cf8f78','#b57563'],['#a9b49a','#8f9b82'],['#d8c1ae','#bda592']]);
        r(0,0,w,deep+4,ink);r(1,1,w-2,deep+2,trim);r(3,3,w-6,deep,floor);
        for(let y=9;y<deep;y+=8)r(3,y,w-6,1,line);for(let x=11;x<w-5;x+=8)r(x,3,1,deep,line);
        r(3,3,w-6,3,'#5b3a5a70');r(3,3,2,deep,'#5b3a5a50');
        r(1,1,w-2,1,'#ffffffa0');
        // Two or three things people keep up there, from back to front.
        const things=[()=>tank(5+rnd(6),20),()=>washing(5,24+rnd(4),w-12),()=>solar(w-26,16),()=>upright(w-15,22),()=>{plants(6,12+rnd(3),3);plants(w-22,13,2)}];
        if(deep>44){
          if(rnd(3)){room(rnd(2)?4:w-25,29);if(rnd(2))plants(w/2+6,deep-6,2)}else{one(things)();one(things.slice(1,3))()}
          const y=deep-3;one([()=>washing(6,y,w-14),()=>{plants(5,y,3);dish(w-13,y)},()=>{r(8,y-8,12,3,'#a5654a');r(22,y-9,6,5,'#a5654a');plants(w-20,y,2)},()=>tank(w-24,y)])()
        }else if(deep>16)one([()=>tank(6+rnd(w-30),deep-1),()=>washing(5,deep,w-11),()=>plants(6,deep-1,4),()=>upright(w-18,deep-1),()=>solar(8,deep-2)])()
      }
    }else{
      // Against the sky: a silhouette of tanks, sheds and aerials instead.
      if(o.roof==='tile'){
        for(let i=0;i<16;i++){const a=w/2*(1-i/17);r(w/2-(w/2-a)-2,top-17+i,2*(w/2-a)+4,1,ink);r(w/2-(w/2-a)-1,top-17+i,2*(w/2-a)+2,1,i%4===3?'#9c4742':i%4?'#cf6b49':'#f0946a')}
        r(w/2-5,top-7,10,8,ink);r(w/2-4,top-6,8,6,trim);r(w/2-2,top-5,4,4,'#4b4a7a');glow(w/2-2,top-5,4,4,'#ffd27a')
      }else one([()=>{tank(6,top+1);dish(w-14,top+1)},()=>{room(w-25,top+1);plants(5,top+1,2)},()=>{plants(4,top+1,3);upright(w-15,top+1)},()=>{washing(5,top+1,w-24);r(w-10,top-24,1,25,ink);r(w-14,top-22,9,1,ink);r(w-12,top-18,5,1,ink)},()=>{room(3,top+1,18);tank(w-21,top+1)}])()
    }

    // --- The front ---
    r(0,top,w,front,ink);r(1,top+1,w-2,front-1,wall);
    for(let y=0;y<front;y+=2)if(y>front*.55)r(1,top+y,w-2,1,shade+'38');
    r(1,top+1,2,front-1,shine);r(w-5,top+1,4,front-1,shade);r(w-6,top+1,1,front-1,shade+'80');
    r(0,top,w,4,ink);r(1,top+1,w-2,2,trim);r(1,top+4,w-2,2,shade);
    if(o.crest){
      const a=w*.36;r(w/2-a/2-1,top-5,a+2,6,ink);r(w/2-a/2,top-4,a,6,trim);r(w/2-a/2+3,top-2,a-6,3,wall);r(w/2-3,top-7,6,3,ink);r(w/2-2,top-6,4,3,trim)
    }
    const pane=(x,y,a,b,{on=rnd(10)<6,bars=1,frame=trim}={})=>{
      r(x-2,y-2,a+4,b+4,shade);r(x-1,y-1,a+2,b+2,frame);r(x,y,a,b,'#3c477c');r(x,y,a,2,'#2b3160');
      for(let i=0;i<Math.min(b-3,6);i++)r(x+Math.max(1,a*.55-i),y+2+i,2,1,'#86abdc');
      for(let i=1;i<=bars;i++)r(x+a*i/(bars+1),y,1,b,frame);
      if(!on)return;
      const c=one(['#ffd486','#ffdf9c','#ffc878','#ffe7b0','#bfe6ff']);
      glow(x,y,a,b,c);glow(x,y,a,Math.ceil(b/3),'#fff4c8');if(!rnd(3)){glow(x,y,2,b,'#d9824f');glow(x+a-2,y,2,b,'#d9824f')}
      if(!rnd(5)){glow(x+a/2-3,y+b-6,5,6,'#6a3d4f');glow(x+a/2-2,y+b-9,3,3,'#6a3d4f')}
      for(let i=1;i<=bars;i++)glow(x+a*i/(bars+1),y,1,b,'#8a553f')
    };
    const green=(x,y,n)=>{for(let i=0;i<n;i++){const a=x+rnd(4)+i*5;r(a,y-3,5,5,'#2f6b3f');r(a+1,y-4,3,3,'#66ad4f');if(rnd(2))r(a+rnd(4),y-3+rnd(3),2,2,one(['#ff6fa5','#ff9ac0','#ffd15c']));if(!rnd(3))r(a+1,y+2,2,3+rnd(4),'#4f9a4a')}};
    const rail=(x,y,a)=>{r(x-1,y,a+2,4,ink);r(x,y,a,2,trim);r(x,y+2,a,1,shade);r(x,y-9,a,1,iron);for(let i=0;i<a;i+=3)r(x+i,y-8,1,8,iron);r(x+a-1,y-9,1,9,iron)};
    const cooler=(x,y)=>{r(x-1,y-1,12,9,ink);r(x,y,10,7,'#dfe0ea');r(x,y,10,1,'#fff');r(x+4,y+1,5,5,'#5f6580');r(x+5,y+2,3,3,'#8f96b2');r(x+3,y+8,1,5,shade)};
    for(let f=0;f<o.floors;f++){
      const y=top+6+f*FLOOR,ground=y+FLOOR;
      r(1,ground-2,w-2,1,shine);r(1,ground-1,w-2,1,shade);
      const look=o.looks[f%o.looks.length];
      if(look==='balcony'){
        const a=14,x=Math.round(w*(f%2?.36:.3));
        pane(x,y+3,a,FLOOR-5,{frame:leaf});if(w>48)pane(w-16,y+4,8,10);
        rail(4,ground-2,w-9);green(5+rnd(6),ground-9,2+rnd(3));if(!rnd(2))green(w-22,ground-9,2)
      }else if(look==='pair'){
        for(const x of [Math.round(w*.18),Math.round(w*.6)]){pane(x,y+4,9,11);for(const a of [x-6,x+11]){r(a-1,y+2,5,15,shade);r(a,y+3,3,13,leaf);r(a,y+6,3,1,'#ffffff40');r(a,y+10,3,1,'#ffffff40')}r(x-3,y+17,15,2,trim)}
        if(rnd(2))green(Math.round(w*.18)-1,y+16,2)
      }else if(look==='grille'){
        const a=w-20;pane(8,y+4,a,11,{bars:2});for(let i=3;i<a;i+=4)r(8+i,y+4,1,11,iron+'c0');r(8,y+9,a,1,iron+'c0');r(6,y+16,a+4,2,trim);if(rnd(2))green(9,y+15,3)
      }else if(look==='breeze'){
        const a=Math.round(w*.42);r(4,y+1,a+2,FLOOR-3,shade);r(5,y+2,a,FLOOR-5,trim);
        for(let j=0;j<4;j++)for(let i=0;i<a/4-1;i++){r(6+i*4,y+3+j*4,3,3,'#4a3a5c');r(7+i*4,y+4+j*4,1,1,trim);if((i+j+f)%3===0)glow(6+i*4,y+3+j*4,3,3,'#ffcf7a')}
        pane(a+11,y+4,w-a-19,11)
      }else if(look==='glass'){
        const a=w-12;r(3,y+1,a+4,FLOOR-3,shade);r(4,y+2,a+2,FLOOR-5,'#e8ecf6');
        for(let i=0;i<4;i++){const x=5+i*a/4,on=rnd(10)<6;r(x,y+3,a/4-1,FLOOR-7,'#46639c');r(x,y+3,a/4-1,3,'#33487c');r(x+2,y+6,2,FLOOR-12,'#8fc0e8');if(on){glow(x,y+3,a/4-1,FLOOR-7,one(['#ffdf9c','#ffe9bd','#c9ecff']));glow(x,y+3,a/4-1,3,'#fff6d6')}}
      }else if(look==='arch'){
        for(const x of [Math.round(w*.16),Math.round(w*.56)]){
          r(x-1,y+2,13,16,shade);r(x,y+1,11,17,trim);r(x+1,y+3,9,14,'#3c477c');r(x+1,y+3,2,2,trim);r(x+8,y+3,2,2,trim);r(x+5,y+3,1,14,trim);r(x+1,y+8,9,1,trim);
          for(let i=0;i<4;i++)r(x+7-i,y+4+i,1,1,'#86abdc');
          if(rnd(10)<6){glow(x+1,y+5,9,12,'#ffd98e');glow(x+3,y+3,5,2,'#fff0bc');glow(x+5,y+3,1,14,'#8a553f');glow(x+1,y+8,9,1,'#8a553f')}
        }
      }else{
        // An open landing with washing on the line.
        r(4,y+1,w-10,FLOOR-3,shade);r(5,y+2,w-12,FLOOR-5,'#4a3558');r(5,y+2,w-12,3,'#35243f');pane(w-20,y+6,8,12,{bars:0});
        for(let x=8;x<w-24;x+=6)r(x,y+4,4,6+rnd(3),one(['#ff7a7a','#7fc8f0','#fff3dc','#ffd15c','#9fdc8a']));r(5,y+3,w-12,1,'#d9cfe6');
        rail(5,ground-3,w-12)
      }
      if(look!=='glass'&&look!=='balcony'&&!rnd(3))cooler(w-17,y+9)
    }
    // --- At street level ---
    const y=base-STREET,sign=(text,colors,x,at,a,b)=>{
      const [board,letters]=colors,write=(q,back)=>{
        rect(q,x-1,at-1,a+2,b+2,ink);rect(q,x,at,a,b,back);rect(q,x,at,a,1,'#ffffff70');rect(q,x,at+b-1,a,1,'#00000038');
        q.save();q.font='700 8px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=letters;
        const room=a-5,wide=q.measureText(text).width;q.translate(x+a/2,at+b/2+.6);if(wide>room)q.scale(room/wide,Math.min(1,.55+.45*room/wide+.2));q.fillText(text,0,0);q.restore()
      };
      write(g,board);light(l,x+a/2,at+b/2,a*.62,board==='#fff3dc'?'#ffd98a66':board+'66');write(l,board)
    };
    const awning=(at,colors,x=2,a=w-4)=>{
      r(x-1,at-1,a+2,10,ink);
      for(let i=0;i<a/6;i++){const c=Math.min(6,a-i*6);r(x+i*6,at,c,7,colors[i%2]);r(x+i*6+1,at+7,Math.max(1,c-2),2,colors[i%2])}
      r(x,at,a,1,'#ffffff80');r(x,at+5,a,1,'#00000022');r(x,at+9,a,2,'#1a0e2b55')
    };
    r(1,y,w-2,STREET,shade);r(1,y,w-2,1,ink);
    if(kind==='shop'||kind==='cafe'){
      const inside=kind==='cafe'?'#5a3a48':'#6b4654',x=5,a=w-10,colors=one(awnings);
      r(x-2,y+10,a+4,STREET-10,ink);r(x,y+11,a,STREET-12,inside);r(x,y+11,a,4,'#3a2238');
      glow(x,y+11,a,STREET-12,kind==='cafe'?'#d98a4a':'#ffd58c');glow(x,y+15,a,4,kind==='cafe'?'#ffbf6a':'#fff0bd');
      if(kind==='shop'){
        for(let j=0;j<2;j++)for(let i=0;i<a/5-1;i++)if(rnd(6)){const c=one(['#ff8a5c','#ffd766','#9ad46a','#ff9ac0','#8fd0f0','#fff3dc']);for(const q of [r,glow])q(x+2+i*5,y+17+j*5,4,4,c)}
        for(const q of [r,glow]){q(x+1,y+26,a-14,5,'#a8643f');q(x+1,y+26,a-14,1,'#ffd9a0')}
        for(const q of [r,glow]){q(x+a-9,y+18,6,4,'#5b3427');q(x+a-9,y+21,6,4,'#ffcc93');q(x+a-10,y+25,8,6,one(['#ff6b5e','#5a8dff','#fff3dc']))}
      }else{
        for(let i=0;i<3;i++)for(const q of [r,glow]){q(x+5+i*(a-10)/2,y+13,1,4,'#2b1a3a');q(x+4+i*(a-10)/2,y+17,3,3,'#fff0b8')}
        for(const q of [r,glow]){q(x+2,y+24,a*.45,7,'#8a5238');q(x+2,y+24,a*.45,1,'#e0a070');q(x+a*.62,y+25,9,2,'#d9824f');q(x+a*.62+4,y+27,1,4,'#8a5238')}
        for(const q of [r,glow]){q(x+a*.2,y+16,6,4,'#392a4e');q(x+a*.2,y+19,6,3,'#ffcc93');q(x+a*.2-1,y+22,8,3,'#8fd0f0')}
      }
      awning(y+4,colors);sign(o.name,one(boards),4,y-9,w-8,11)
    }else if(kind==='shutter'){
      r(4,y+8,w-9,STREET-8,ink);r(5,y+9,w-11,STREET-9,'#b9b4c8');
      for(let j=y+11;j<base-1;j+=3){r(5,j,w-11,1,'#8d88a4');r(5,j+1,w-11,1,'#d9d5e4')}r(5,base-3,w-11,2,'#6d6885');r(w/2-4,base-6,8,2,'#4a4562');
      if(rnd(2)){r(8,y+17,16,8,'#e8b04a');r(9,y+18,14,6,'#fff3dc');r(11,y+20,10,1,'#8a4f3a');r(11,y+22,7,1,'#8a4f3a')}
      sign(o.name,one(boards),4,y-6,w-8,11)
    }else if(kind==='gate'){
      const c=one([['#4a78b8','#8fb6ea'],['#3b8a74','#86cdb0'],['#8a86a0','#c9c5da']]),a=w-13;
      r(4,y+5,a+4,STREET-5,ink);r(5,y+6,a+2,5,'#3a2a4c');for(let i=0;i<a;i+=4)r(6+i,y+7,2,3,trim);glow(5,y+6,a+2,5,'#ffcf7a99');
      r(5,y+12,a+2,STREET-12,'#3a2a4c');glow(5,y+12,a+2,STREET-13,'#ffb95e70');
      for(let i=0;i<a+2;i+=3){r(5+i,y+12,1,STREET-13,c[1]);r(6+i,y+12,1,STREET-13,c[0]);glow(5+i,y+12,2,STREET-13,'#2b3358')}
      r(5,y+20,a+2,1,c[1]);r(5,base-4,a+2,2,c[0]);r(4+a/2,y+12,2,STREET-13,ink);
      r(w-7,y+15,4,5,trim);r(w-6,y+16,2,3,'#c8323e')
    }else{
      const x=Math.round(w*.18);
      r(x-2,y+5,18,STREET-5,ink);r(x-1,y+6,16,STREET-7,'#7c4634');r(x,y+7,6,STREET-9,'#a5623f');r(x+8,y+7,6,STREET-9,'#a5623f');r(x+1,y+9,4,7,'#c98656');r(x+9,y+9,4,7,'#c98656');r(x+6,y+18,1,3,'#ffd15c');
      r(x-1,y+3,16,3,trim);r(x-3,base-2,20,2,'#e9d3cf');
      pane(Math.round(w*.62),y+9,12,10,{bars:2});r(Math.round(w*.62)-3,y+20,18,2,trim);green(Math.round(w*.62)-1,y+20,2);
      r(x+19,y+9,3,5,ink);r(x+20,y+10,1,3,'#fff3b0');glow(x+19,y+9,3,5,'#fff6c8');light(l,x+20,y+11,9,'#ffc45a99')
    }
    if(o.tall){
      const x=w-11,a=o.tall.length*8+3,at=Math.max(top+8,y-10-a),colors=boards[(o.seed>>3)%boards.length];
      for(const q of [g,l]){
        rect(q,x-1,at-1,11,a+2,ink);rect(q,x,at,9,a,colors[0]);rect(q,x,at,9,1,'#ffffff80');
        q.save();q.font='700 8px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=colors[1];[...o.tall].forEach((c,i)=>q.fillText(c,x+4.5,at+6+i*8));q.restore()
      }
      light(l,x+4,at+a/2,a*.6,colors[0]==='#fff3dc'?'#ffd98a44':colors[0]+'55')
    }
    // A step and a few pots by the door.
    r(2,base-1,w-4,3,'#6b4a62');r(3,base-1,w-6,1,'#e9cfc6');
    if(kind==='door'||kind==='gate'||kind==='cafe'){for(const x of kind==='cafe'?[1,w-8]:[w-10])if(rnd(4)){r(x+1,base-1,6,5,'#8a4a3c');r(x+1,base-1,6,1,'#d98a5f');r(x-1,base-9,9,9,'#2f6b3f');r(x+1,base-10,4,4,'#79bd55');r(x+4,base-7,3,3,'#4f9a4a');if(rnd(2))r(x+2,base-8,2,2,'#ff7fae')}}
  }

  // --- The stock. Each design has its own width; houses are stretched by a few per cent at most ---
  const WIDTHS=[46,49,52,55,58],looks=['balcony','pair','grille','balcony','breeze','glass','arch','landing'];
  const kinds=['shop','cafe','shop','gate','shop','shutter','door'];
  function design(n,group){
    const at=k=>hash(n*13.7+k*3.1+group.charCodeAt(0)),pick=(list,k)=>list[Math.floor(at(k)*list.length)];
    const open=group==='sky',low=group==='back',kind=low?pick(['gate','door','cafe','door','gate','shutter'],1):kinds[n%kinds.length];
    const floors=open?2+n%3:low?1+(at(2)>.72?1:0):2+(at(2)>.3?1:0)+(at(3)>.78?1:0);
    return {n,group,w:WIDTHS[n%WIDTHS.length],kind,open,floors,paint:(n*5+(low?3:open?7:0))%paints.length,seed:4000+n*977+group.charCodeAt(1)*131,
      roof:pick(low?['flat','tin','tin','tile']:['flat','flat','tin','flat','tile'],4),crest:at(5)>.62,looks:[pick(looks,6),pick(looks,7),pick(looks,8)],
      tall:!low&&floors>2&&at(9)>.55?towers[n%towers.length]:null,
      name:kind==='cafe'?pick(cafes,10):kind==='shutter'?pick(crafts,10):shops[(n*3+(open?1:0))%shops.length]}
  }
  const stock={street:25,back:15,sky:20},designs={};
  for(const [group,count] of Object.entries(stock))designs[group]=Array.from({length:count},(_,n)=>design(n,group));

  // Fill every terrace: widths that add up to the room there is, and no two alike in a row.
  const list=[];
  let last=[];
  streets.terraces.forEach((t,k)=>{
    const room=t.r-t.l,group=t.y-t.depth<211?'sky':t.depth<140?'back':'street',count=Math.max(1,Math.round(room/52));
    let best=null;
    for(let n=0;n<60;n++){
      const widths=Array.from({length:count},(_,i)=>WIDTHS[Math.floor(hash(k*31+n*7.3+i*1.9)*WIDTHS.length)]);
      const sum=widths.reduce((a,b)=>a+b),off=Math.abs(room/sum-1);
      if(!best||off<best.off-.004)best={widths,sum,off}
    }
    let x=t.l,sum=0;
    best.widths.forEach((w,i)=>{
      const pool=designs[group].filter(d=>d.w===w&&!last.includes(d)),d=pool[Math.floor(hash(k*17+i*5.3)*pool.length)]??designs[group].find(d=>d.w===w);
      sum+=w;const r=Math.round(t.l+room*sum/best.sum);
      last=[d,...last].slice(0,3);
      list.push({x,w:r-x,y:t.y,depth:t.depth,design:d});x=r
    })
  });

  // --- Cached pictures: at dusk, in the sun, at night, and only the lights ---
  const cache=new Map();
  function picture(d,depth){
    const id=d.group+d.n+'/'+depth;
    if(cache.has(id))return cache.get(id);
    const sheet=()=>{const c=document.createElement('canvas');c.width=d.w*2;c.height=(depth+UP+DOWN)*2;return c};
    const [day,glow]=[sheet(),sheet()],[g,l]=[day,glow].map(c=>{const q=c.getContext('2d');q.scale(2,2);q.translate(0,UP);return q});
    paint({...d,D:depth},g,l);
    // Halos stay on the house, so they never show as a box in the air.
    l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='destination-in';l.drawImage(day,0,0);
    const made=townArt.tones(day,glow);
    cache.set(id,made);return made
  }
  const paintAll=()=>{for(const h of list)picture(h.design,h.depth)};
  function draw(g,h,lighting){
    townArt.toned(g,picture(h.design,h.depth),h.x,h.y-h.depth-UP,h.w,h.depth+UP+DOWN,lighting)
  }
  return {list,paintAll,draw}
})();
