// Places between the houses: sports courts, parks, the pool, the towers and more.
// Where they stand is set by `plan` in streets.js. To add one, write its id there and an
// entry here. Drawing starts at the middle of the top edge of the lot: x runs from -108
// to 108 and y from 0 to h.
const venues=(()=>{
  const {rect,oval,light,prop}=townArt;
  const ink='#241931',W=216;
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
  // Straight pixel line.
  function line(g,x,y,u,v,size,color){
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/size));
    for(let i=0;i<=n;i++)rect(g,x+(u-x)*i/n-size/2,y+(v-y)*i/n-size/2,size,size,color)
  }
  function outline(g,x,y,w,h,c,s=2){rect(g,x,y,w,s,c);rect(g,x,y+h-s,w,s,c);rect(g,x,y,s,h,c);rect(g,x+w-s,y,s,h,c)}
  // A lot: kerb, border and an even surface with a little texture. In the first row it
  // starts lower down, where the pavement meets the skyline.
  function lot(g,h,rnd,base,specks,from=0){
    const d=h-from;
    rect(g,-109,from-1,W+2,d+3,'#764b62');rect(g,-108,from,W,d,'#ffdeab');rect(g,-105,from+3,W-6,d-6,base);
    for(let i=0;i<d*2.4;i++)rect(g,-103+rnd(203),from+5+rnd(d-11),1+rnd(3),1,specks[rnd(specks.length)])
  }
  const GRASS=['#a5c26b','#6f9150','#b9d07a','#789a55'];

  // One small person. Dress and pose come from the options.
  function person(g,x,y,o){
    const {top,bottom=top,skin='#ffcc93',hair='#392a4e',dir='down',run=0,arm=0,long=false,swim=false,size=.72}=o;
    const side=dir==='left'||dir==='right',back=dir==='up',foot=Math.round(Math.sin(run)*3);
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir==='left'?-size:size,size);
    const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
    oval(g,0,0,11,3,'#27173860');
    for(const s of [-1,1]){
      const a=side?-3+foot*s:s*3-3,b=side?0:Math.min(0,s*foot);
      r(a,b-10,6,10,ink);r(a+1,b-9,4,8,skin);if(!swim){r(a+1,b-9,4,3,bottom);r(a+1,b-3,4,2,'#fff6dc')}
    }
    g.translate(0,-Math.round(Math.abs(Math.sin(run))*1.5));
    if(long){r(-9,-26,18,14,ink);r(-8,-25,16,12,hair)}
    r(-7,-20,14,13,ink);
    if(swim){r(-6,-19,12,11,skin);r(-6,-18,12,4,top);r(-6,-10,12,3,bottom)}
    else{r(-6,-19,12,9,top);r(-6,-11,12,3,bottom);r(-6,-19,3,8,'#ffffff30')}
    // Women wear an áo dài and a round headdress for Tết.
    const dressed=long&&!swim&&townArt.festive;
    if(dressed){r(-7,-11,14,8,ink);r(-6,-11,12,7,top);r(-6,-5,12,1,'#ffd45a')}
    const hand=(a,up)=>{r(a,up?-29:-18,5,11,ink);r(a+1,up?-28:-17,3,9,skin);if(!swim)r(a+1,up?-21:-17,3,3,top)};
    if(side)hand(arm?4:-2-foot,arm);else{hand(-10,arm>1);hand(5,arm)}
    r(-9,-29,18,12,ink);r(-7,-32,14,16,ink);r(-8,-29,16,10,hair);r(-6,-31,12,4,hair);
    if(back){r(-6,-21,12,3,hair)}
    else{r(side?0:-6,-25,side?8:12,7,skin);r(-4,-22,10,5,skin);for(const a of side?[5]:[-4,3])r(a,-24,2,3,ink);r(0,-27,4,3,hair)}
    if(long&&!back)r(side?-8:-8,-22,3,9,hair);
    r(-5,-30,6,2,'#ffffff30');
    if(dressed){r(-9,-33,18,4,ink);r(-8,-32,16,2,'#ffd45a')}
    o.extra?.(r);
    g.restore()
  }

  function water(g,x,y,rx,ry,rnd){
    oval(g,x,y+2,rx+5,ry+5,'#7b5a72');oval(g,x,y,rx+5,ry+4,'#f0c6b0');oval(g,x,y,rx,ry,'#2f6f9d');oval(g,x,y+2,rx-3,ry-4,'#4b9fc4');
    for(let n=0;n<rx;n++){const a=rnd(628)/100,d=rnd(80)/100;rect(g,x+Math.cos(a)*d*rx,y+Math.sin(a)*d*ry,4+rnd(7),1,rnd(2)?'#8fd6e3':'#3b86b2')}
  }
  // A garden with sandy paths leading to the water from every side.
  function park(g,h,rnd,y,rx,ry){
    lot(g,h,rnd,'#88a95d',GRASS);
    const sand='#f3cf9c',edge='#c79a78';
    rect(g,-13,-1,26,h+2,edge);rect(g,-108,y-10,W,20,edge);
    oval(g,0,y,rx+17,ry+15,edge);oval(g,0,y,rx+16,ry+14,sand);
    rect(g,-11,0,22,h,sand);rect(g,-108,y-8,W,16,sand);water(g,0,y,rx,ry,rnd)
  }
  function glints(g,y,rx,ry,t){
    for(let i=0;i<9;i++){const a=i*2.4,d=.75*((i*37%100)/100);rect(g,Math.cos(a)*d*rx+Math.sin(t+i)*3,y+Math.sin(a)*d*ry,3+2*Math.sin(t*1.7+i),1,'#e2fbffb0')}
  }

  // --- Badminton: an endless doubles rally ---
  const BEAT=1.15;
  const strike=k=>({side:k%2?1:-1,x:(k%2?1:-1)*(30+hash(k)*44),y:54+hash(k+.5)*62});
  const hits=(k,side,i)=>{const p=strike(k);return p.side===side&&(p.y<86?0:1)===i};
  function shuttler(side,i,t){
    const home={x:side*(i?38:62),y:i?108:64},k=Math.floor(t/BEAT);
    let x=home.x,y=home.y,swing=false;
    for(let n=k-1;n<=k+2;n++){
      if(!hits(n,side,i))continue;
      const p=strike(n),near=ease(1-Math.abs(t-n*BEAT)/(BEAT*.95));
      x+=(p.x-home.x)*near;y+=(p.y-home.y)*near;swing||=Math.abs(t-n*BEAT)<.17
    }
    return {x,y,swing}
  }
  // --- Football: passes, a shot, then the keeper restarts play ---
  const PASS=1.35,MOVES=8,FIELD=296;
  const shape=[[0,28],[-46,92],[46,98],[-34,150],[38,168]];
  function footballer(team,i,t){
    const [bx,by]=shape[i],flip=team?-1:1;
    if(!i)return {x:Math.sin(t*1.1+team*2)*13,y:team?FIELD-22:28};
    const phase=(t/(PASS*MOVES)),attack=(Math.floor(phase)%2?-1:1)*Math.sin(Math.PI*(phase%1))*44;
    return {x:clamp(flip*bx+Math.sin(t*.7+i*2+team)*17,-84,84),y:clamp((team?FIELD-by:by)+attack+Math.sin(t*.9+i*1.7+team*3)*13,44,FIELD-36)}
  }
  function ballAt(k,t){
    const c=Math.floor(k/MOVES),step=k%MOVES,team=c%2;
    if(step===MOVES-1)return {x:hash(c)*34-17,y:team?9:FIELD-6,goal:true};
    const p=footballer(team,step?1+Math.floor((step*1.7+hash(c+step*.3)*2)%4):0,t);
    return {x:p.x+5,y:p.y+(team?-3:3)}
  }

  const cape=(color,dark)=>r=>{r(-10,-18,3,15,ink);r(-9,-17,2,13,color);r(7,-18,3,15,ink);r(8,-17,2,13,dark)};
  // The heroes at the tower, who perform when pressed.
  const squad=heroes({rect,oval,light,line,person,hash,clamp,ease,ink,cape});
  // Granite paving around a tower.
  function square(g,h,rnd,w=W){
    rect(g,-w/2-1,-1,w+2,h+3,'#7d7196');rect(g,-w/2,0,w,h,'#a79dbd');
    for(let y=0;y<h;y+=14)for(let x=0;x<w;x+=20){rect(g,x-w/2+1,y+1,Math.min(19,w-x-2),13,['#b9afca','#c4bad3','#afa5c3','#bdb2cc'][rnd(4)]);rect(g,x-w/2+1,y+1,Math.min(19,w-x-2),1,'#ffffff50')}
  }
  const stripes=(g,x,y,w,a,b)=>{rect(g,x-2,y-2,w+4,15,ink);for(let i=0;i<w/7;i++){const c=Math.min(7,w-i*7);rect(g,x+i*7,y,c,9,i%2?b:a);rect(g,x+i*7+1,y+9,c-2,2,i%2?b:a)}rect(g,x,y,w,2,'#ffffff60')};
  // The swimmers, all women.
  const bathers=[
    {top:'#ff5d8f',hair:'#5b3427',long:true},{top:'#ffd04a',hair:'#2c2440',skin:'#e6a273',long:true},
    {top:'#35c6b4',hair:'#c9783d',long:true},{top:'#ff7a4d',hair:'#392a4e',skin:'#c98258',long:true}
  ].map(o=>({...o,swim:true}));

  const list={
    badminton:{
      name:['Sân cầu lông','Badminton court'],note:['Trận đánh đôi đang vào nhịp.','A doubles rally in full swing.'],
      paint(g,h,rnd){
        lot(g,h,rnd,'#2f7f6b',['#378b76','#2a7260']);
        rect(g,-90,32,180,102,'#1f5f55');rect(g,-88,34,176,98,'#3fae7f');
        for(let i=0;i<90;i++)rect(g,-86+rnd(170),36+rnd(94),2+rnd(4),1,'#4bbb8b');
        const c='#f6ffe9';outline(g,-88,34,176,98,c);
        rect(g,-88,42,176,1,c);rect(g,-88,123,176,1,c);for(const x of [-80,-28,27,79])rect(g,x,34,1,98,c);
        rect(g,-88,82,60,1,c);rect(g,28,82,60,1,c);
        // Umpire's chair, benches and a scoreboard along the back.
        rect(g,-7,8,14,20,ink);rect(g,-5,10,10,8,'#ffcf5a');rect(g,-5,18,2,10,'#d98b45');rect(g,3,18,2,10,'#d98b45');
        rect(g,26,8,42,17,ink);rect(g,28,10,38,13,'#26345f');rect(g,32,13,3,7,'#ffd766');rect(g,38,13,6,2,'#ffd766');rect(g,38,18,6,2,'#ffd766');rect(g,51,13,2,7,'#7df0e0');rect(g,56,13,6,2,'#7df0e0');
        prop(g,6,-50,29,22);prop(g,0,-92,40,66);prop(g,2,94,40,64);
        for(const x of [-96,96])prop(g,7,x,h-3,20)
      },
      live(g,t){
        const people=[];
        for(const side of [-1,1])for(const i of [0,1]){
          const p=shuttler(side,i,t),q=shuttler(side,i,t+.05),moving=Math.hypot(q.x-p.x,q.y-p.y)>.25;
          people.push({...p,draw(){
            person(g,p.x,p.y,{top:side<0?'#ff6b5e':'#5a8dff',bottom:'#fff3dc',hair:['#392a4e','#8a4b2f','#2c2440','#d08a3e'][i+(side>0?2:0)],long:i===1,skin:i?'#ffd2a0':'#e9ab78',dir:side<0?'right':'left',run:moving?t*13:0,arm:p.swing?1:0,
              extra:r=>{const y=p.swing?-38:-20,x=p.swing?8:9;r(x,y-1,2,9,ink);r(x-2,y-11,6,1,ink);r(x-3,y-10,8,8,ink);r(x-2,y-2,6,1,ink);r(x-2,y-10,6,8,'#ffb23f');r(x-1,y-9,4,6,'#e9f7ee');r(x,y-9,1,6,'#9fbfae');r(x-1,y-6,4,1,'#9fbfae')}})
          }})
        }
        people.push({y:134,draw(){
          for(const y of [30,134]){rect(g,-2,y-24,4,25,ink);rect(g,-1,y-23,2,23,'#e9d8ff')}
          for(let y=10;y<112;y+=3)rect(g,-1,y+2,1,1,'#ffffff');rect(g,-1,7,2,104,'#ffffffd0');rect(g,0,13,1,108,'#ffffff55')
        }});
        people.sort((a,b)=>a.y-b.y).forEach(p=>p.draw());
        const k=Math.floor(t/BEAT),f=t/BEAT-k,a=strike(k),b=strike(k+1),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,up=22+Math.sin(Math.PI*f)*32;
        oval(g,x,y,3,1.5,'#12382f80');rect(g,x-2,y-up-2,5,5,ink);rect(g,x-1,y-up-1,3,3,'#ffffff');rect(g,x+(b.x>a.x?1:-1),y-up,1,1,'#ff8a5c')
      }
    },
    football:{
      name:['Sân bóng đá','Football pitch'],note:['Đội đỏ gặp đội xanh, năm đấu năm.','Reds against blues, five a side.'],
      paint(g,h,rnd){
        lot(g,h,rnd,'#4f9450',['#5aa35a','#468848']);
        for(let i=0;i<10;i++)rect(g,-94,14+i*26.8,188,27,i%2?'#5fb356':'#54a54e');
        for(let i=0;i<260;i++)rect(g,-92+rnd(182),16+rnd(262),1+rnd(2),1,i%2?'#6cc263':'#4a9646');
        const c='#f4ffe6';outline(g,-94,14,188,268,c);rect(g,-94,147,188,2,c);
        for(let a=0;a<360;a+=5)rect(g,Math.cos(a*Math.PI/180)*30-1,148+Math.sin(a*Math.PI/180)*26,2,2,c);
        rect(g,-2,146,4,4,c);outline(g,-46,14,92,40,c);outline(g,-46,242,92,40,c);outline(g,-24,14,48,18,c);outline(g,-24,264,48,18,c);
        const goal=y=>{rect(g,-25,y,50,13,ink);rect(g,-23,y+1,46,11,'#ffffff40');for(let i=-22;i<22;i+=4)rect(g,i,y+1,1,11,'#ffffff90');for(let j=2;j<12;j+=4)rect(g,-23,y+j,46,1,'#ffffff70')};
        goal(2);goal(281);rect(g,-25,13,50,2,'#fff');rect(g,-25,281,50,2,'#fff');
        for(const [x,y] of [[-94,14],[93,14],[-94,281],[93,281]]){rect(g,x,y-9,1,10,'#fff');rect(g,x+1,y-9,5,4,'#ff6b5e')}
      },
      live(g,t){
        const people=[];
        for(const team of [0,1])for(let i=0;i<5;i++){
          const p=footballer(team,i,t),q=footballer(team,i,t+.05),dx=q.x-p.x,dy=q.y-p.y;
          people.push({...p,look:{top:i?(team?'#4f86ff':'#f0484e'):team?'#59d7a5':'#ffc94a',bottom:team?'#fff3dc':'#3a2b58',hair:['#392a4e','#8a4b2f','#2c2440','#d9a24a','#5b3427'][(i+team*2)%5],skin:['#ffcc93','#d99565','#f0b583'][(i+team)%3],
            size:.6,run:t*(i?12:5)+i,dir:i?(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):dy>0?'down':'up'):team?'up':'down'}})
        }
        people.sort((a,b)=>a.y-b.y).forEach(p=>person(g,p.x,p.y,p.look));
        const k=Math.floor(t/PASS),f=t/PASS-k,a=ballAt(k,t),b=ballAt(k+1,t),m=ease((f-.35)/.6),x=a.x+(b.x-a.x)*m,y=a.y+(b.y-a.y)*m,up=Math.sin(Math.PI*m)*(b.goal?7:11);
        oval(g,x,y+1,3,1.5,'#1c3a2280');rect(g,x-3,y-up-5,6,6,ink);rect(g,x-2,y-up-4,4,4,'#fff');rect(g,x-1+Math.round(m*9)%2,y-up-3,2,2,'#4a3d63');
        if(a.goal&&f<.8)for(let i=0;i<26;i++){const d=f*46*(.4+hash(i));rect(g,a.x+Math.cos(i*2.4)*d,clamp(a.y,18,278)+Math.sin(i*2.4)*d*.7+f*f*18,3,2,['#ffd84a','#ff6b8f','#7df0e0','#fff'][i%4])}
      }
    },
    pool:{
      name:['Hồ bơi','Swimming pool'],note:['Nước mát, nắng đẹp.','Cool water and plenty of sun.'],
      paint(g,h,rnd){
        lot(g,h,rnd,'#f2dcc0',['#ffeed6','#dfc2a4']);
        for(let x=-96;x<104;x+=14)rect(g,x,3,1,h-6,'#e0c3a6');for(let y=12;y<h-4;y+=14)rect(g,-105,y,210,1,'#e0c3a6');
        rect(g,-90,40,180,82,'#7b5a72');rect(g,-88,40,176,79,'#fff6ea');rect(g,-84,44,168,72,'#2b86c4');rect(g,-84,47,168,69,'#45b4e4');
        for(let i=0;i<120;i++)rect(g,-82+rnd(158),49+rnd(64),3+rnd(8),1,i%3?'#7fd8f4':'#35a0d4');
        for(const y of [68,92])for(let i=0;i<21;i++)rect(g,-83+i*8,y,5,2,i%2?'#fff':'#ff6b6b');
        for(const x of [70,78])rect(g,x,36,2,16,'#eef4ff');rect(g,70,42,10,1,'#c9d6ea');rect(g,70,47,10,1,'#c9d6ea');
        // Loungers under parasols.
        for(const [x,c,d] of [[-62,'#ff7a8f','#fff'],[-18,'#ffc94a','#fff'],[26,'#5fd0c0','#fff']]){
          rect(g,x+7,22,26,10,ink);rect(g,x+8,23,24,7,'#fff7ea');rect(g,x+8,23,7,7,c);
          rect(g,x-1,8,3,26,ink);rect(g,x,8,1,25,'#e9c9a0');
          for(let j=0;j<8;j++){const w=4+j*1.9;rect(g,x-w-1,2+j,2*w+2,1,ink);for(let i=0;i<6;i++)rect(g,x-w+i*w/3,2+j,w/3,1,i%2?d:c)}
        }
        prop(g,0,-94,38,74);prop(g,0,97,40,78,true);for(const x of [-92,-40,40,92])prop(g,7,x,h-3,18)
      },
      live(g,t){
        glints(g,80,78,30,t);
        // Two swimmers doing lengths, one on a rubber ring, and friends on the deck.
        [[58,0,1],[82,2.4,2]].forEach(([y,shift,i])=>{
          const run=(t*.11+shift)%2,x=(run<1?run:2-run)*132-66,way=run<1?1:-1,b=bathers[i],s=Math.sin(t*7+i);
          rect(g,x-way*18-5,y+1,11,2,'#dffaff');rect(g,x-way*12-7,y-3,14,5,'#8fe0f7');rect(g,x-5,y-8,10,10,ink);rect(g,x-4,y-7,8,8,b.hair);rect(g,way>0?x:x-4,y-5,4,4,b.skin??'#ffcc93');
          rect(g,x+way*(5+s*5)-2,y-3-Math.max(0,s)*6,5,4,ink);rect(g,x+way*(5+s*5)-1,y-2-Math.max(0,s)*6,3,2,b.skin??'#ffcc93');
          rect(g,x-6,y+2,13,1,'#e8fdff')
        });
        const x=-30+Math.sin(t*.35)*26,y=107+Math.sin(t*1.4)*1.5;
        oval(g,x,y+2,14,6,'#2b86c4');oval(g,x,y,13,6,ink);oval(g,x,y-1,12,5,'#ff9ac0');for(const d of [-9,0,9])rect(g,x+d-1,y-3,3,4,'#fff');oval(g,x,y-2,6,2,'#8a4b6b');
        rect(g,x-5,y-20,11,12,ink);rect(g,x-4,y-19,9,10,bathers[0].hair);rect(g,x-3,y-16,7,6,'#ffcc93');rect(g,x-3,y-15,7,2,ink);rect(g,x-5,y-9,11,7,ink);rect(g,x-4,y-9,9,6,'#ffcc93');rect(g,x-4,y-8,9,3,bathers[0].top);
        person(g,52,36,{...bathers[3],arm:Math.sin(t*5)>0?1:0});
        person(g,-88+((t*9)%180>90?180-(t*9)%180:(t*9)%180),139,{...bathers[1],dir:(t*9)%180>90?'left':'right',run:t*8})
      }
    },
    // The three towers rise from paved squares. The towers themselves are in landmarks.js.
    tower:{
      name:['Tháp Avengers','Avengers Tower'],note:['Đội siêu anh hùng đang trực chiến.','Earth’s heroes are on duty.'],
      // Its name hangs above the lobby: over the roof it would collide with the page header.
      sign:-70,
      paint(g,h,rnd){
        square(g,h,rnd);
        prop(g,2,-96,h-86,84);prop(g,1,98,h-92,96);for(const x of [-97,97])prop(g,7,x,h-3,22)
      },
      live(){}
    },
    landmark:{
      name:['Landmark 81','Landmark 81'],note:['Tòa nhà cao nhất Việt Nam, 461 mét.','The tallest building in Vietnam, 461 metres.'],sign:-40,
      paint(g,h,rnd){
        square(g,h,rnd,200);
        for(const s of [-1,1]){prop(g,s<0?0:2,s*84,h-62,88,s>0);prop(g,1,s*86,h-14,72,s>0);prop(g,7,s*82,h-2,20)}
      },
      live(){}
    },
    bitexco:{
      name:['Tháp Bitexco','Bitexco Tower'],note:['Búp sen giữa lòng Sài Gòn, có sân bay trực thăng.','Saigon’s lotus bud, with a helipad on its side.'],sign:-40,
      paint(g,h,rnd){
        square(g,h,rnd,210);
        for(const s of [-1,1]){prop(g,s<0?1:0,s*88,h-58,86,s>0);prop(g,2,s*88,h-12,66,s>0);prop(g,7,s*84,h-2,20)}
      },
      live(){}
    },
    // The gate of the university: a lawn with a round flower bed, and a drive on both sides.
    tdtu:{
      name:['Đại học Tôn Đức Thắng','Ton Duc Thang University'],note:['Ba tòa A, B, C nối liền nhau.','Blocks A, B and C, all joined together.'],sign:0,
      paint(g,h,rnd){
        rect(g,-316,-1,632,h+3,'#764b62');rect(g,-315,0,630,h,'#ffdeab');rect(g,-312,3,624,206,'#88a95d');
        for(let i=0;i<2600;i++)rect(g,-310+rnd(618),5+rnd(200),1+rnd(3),1,GRASS[rnd(4)]);
        for(const s of [-1,1])for(const [x,y,i,t] of [[270,96,1,84],[232,70,2,80],[190,62,0,86],[150,54,1,74],[300,150,2,66],[100,48,2,70]])prop(g,i,s*x,y,t,s>0);
        // Paving between the buildings and the street.
        rect(g,-312,209,624,h-211,'#c4bad3');for(let y=209;y<h-2;y+=12)for(let x=-312;x<312;x+=24){const w=Math.min(23,312-x);rect(g,x,y,w,Math.min(11,h-2-y),['#bdb2cc','#c4bad3','#cdc4da','#b9afca'][rnd(4)]);rect(g,x,y,w,1,'#ffffff40')}
        for(const s of [-1,1]){
          const x=s<0?-236:180;rect(g,x-2,212,60,h-212,'#f4c1a8');rect(g,x,212,56,h-212,'#6d5b7e');
          for(let a=4;a<54;a+=10)rect(g,x+a,h-17,6,13,'#f8e3d0');for(let y=218;y<h-24;y+=14)rect(g,x+27,y,2,8,'#f4b780')
        }
        // The lawn behind its hedge.
        rect(g,-166,226,332,52,'#764b62');rect(g,-165,226,330,50,'#ffdeab');rect(g,-163,228,326,46,'#7fb04e');
        for(let y=232;y<268;y+=12)rect(g,-163,y,326,6,'#8cbc58');for(let i=0;i<700;i++)rect(g,-161+rnd(320),230+rnd(40),1+rnd(3),1,['#a5cf6b','#6f9f48','#b9dd7a'][rnd(3)]);
        for(let x=-163;x<163;x+=7){rect(g,x,265,7,9,'#3f6f3c');rect(g,x+1,264,5,4,'#6ba04b');rect(g,x+1+rnd(3),264,2,1,'#a5cf6b')}
        oval(g,0,247,31,13,'#4d6a3c');oval(g,0,245,29,11.5,'#5d8f42');oval(g,0,243,24,8,'#8cbc4a');
        for(let i=0;i<46;i++){const a=rnd(628)/100,k=Math.sqrt(rnd(100)/100);rect(g,Math.cos(a)*25*k-1,244+Math.sin(a)*8.5*k,2,2,['#ffd94f','#fff3a8','#ff9d6b'][rnd(3)])}
        for(const s of [-1,1]){for(const x of [60,104,146])prop(g,7,s*x,261,19);for(const x of [262,300])prop(g,7,s*x,h-6,21)}
        // The name stone by the eastern drive.
        rect(g,250,236,58,28,ink);rect(g,251,237,56,24,'#fbfbff');rect(g,251,259,56,4,'#b4bdd2');
        g.save();g.font='900 15px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d3222f';g.fillText('TDT',273,249);g.fillStyle='#2a5fc0';g.fillText('U',294,249);g.restore()
      },
      glow(g){for(const s of [-1,1])light(g,s*208,262,46,'#ffc96a70');light(g,0,246,60,'#ffe0a04a');light(g,279,248,40,'#fff0c070')},
      live(){},
      // The flag in front of block C, and students on their way to class. scenery.js draws them
      // after the building.
      front(g,t){
        rect(g,-41,217,7,3,'#8a7ea4');rect(g,-39,161,3,57,ink);rect(g,-38,161,1,57,'#e9eef9');
        for(let i=0;i<22;i++){const y=161+Math.round(Math.sin(t*4-i*.45)*i*.09);rect(g,-36+i,y,1,15,'#e0242f');if(i>7&&i<14)rect(g,-36+i,y+(i===10?4:6),1,i===10?7:3,'#ffe14a')}
        const shirts=['#fff','#8fd0f0','#ffd04a','#ff9ac0'];
        for(let i=0;i<4;i++){
          const span=226,k=(t*(9+i)+i*131)%(span*2),back=k>span,x=(back?span*2-k:k)-113+(i%2?6:-6);
          person(g,x,219+i%2*3,{top:shirts[i],bottom:i%2?'#3b4a7a':'#4d4777',dir:back?'left':'right',run:t*8+i,long:i%2===1,hair:['#392a4e','#5b3427','#2c2440','#8a4b2f'][i],size:.68})
        }
      }
    },
    kotiti:{
      name:['Tòa nhà KOTITI','KOTITI Building'],note:['Viện kiểm nghiệm và nghiên cứu ở Tân Thuận.','A testing and research institute in Tan Thuan.'],
      paint(g,h,rnd){
        square(g,h,rnd,240);
        for(const s of [-1,1]){prop(g,s<0?1:2,s*112,40,76,s>0);prop(g,7,s*114,h-2,18)}
      },
      live(){}
    },
    pizzahut:{
      name:['Pizza Hut','Pizza Hut'],note:['Pizza nóng vừa ra lò.','Pizza, hot from the oven.'],
      paint(g,h,rnd){
        square(g,h,rnd);
        for(const s of [-1,1]){prop(g,s<0?2:1,s*92,46,78,s>0);prop(g,7,s*100,h-2,18)}
      },
      live(){},
      // Smoke from the oven, and a delivery scooter by the door.
      front(g,t){
        for(let i=0;i<4;i++){const k=(t*.3+i/4)%1;oval(g,64+Math.sin(k*5+i)*4+k*6,26-k*30,3+k*5,2.5+k*4,`rgba(255,255,255,${.5*(1-k)})`)}
        oval(g,-58,156,21,3.5,'#27173850');
        for(const x of [-72,-45]){oval(g,x,151,6,6,ink);oval(g,x,151,3,3,'#b9c2d6')}
        rect(g,-74,140,30,9,ink);rect(g,-73,141,28,6,'#e8303c');rect(g,-73,141,28,1,'#ff8a86');rect(g,-64,136,13,5,ink);rect(g,-63,136,11,3,'#4a3b5a');
        rect(g,-50,126,5,18,ink);rect(g,-49,127,3,16,'#e8303c');rect(g,-53,124,10,3,ink);rect(g,-44,131,3,3,'#fff3a8');
        rect(g,-82,118,20,20,ink);rect(g,-81,119,18,18,'#e8303c');rect(g,-81,119,18,3,'#ff8a86');
        for(let i=0;i<7;i++)rect(g,-76+i*.5,125+i,8-i,1,i<2?'#c9843c':'#ffd766');rect(g,-73,128,2,2,'#c0262f')
      }
    },
    circlek:{
      name:['Circle K','Circle K'],note:['Mở cửa suốt ngày đêm.','Open day and night.'],
      paint(g,h,rnd){
        square(g,h,rnd);
        for(const s of [-1,1]){prop(g,s<0?1:2,s*94,44,76,s>0);prop(g,7,s*102,h-2,17)}
      },
      live(){},
      // A table under an umbrella, with two friends and their drinks.
      front(g,t){
        const sip=Math.sin(t*.8)>.6?1:0;
        oval(g,64,157,27,4,'#27173850');
        for(const x of [45,76]){rect(g,x,149,9,8,ink);rect(g,x+1,150,7,2,'#ff8a1f');rect(g,x+1,152,1,4,'#ff8a1f');rect(g,x+6,152,1,4,'#ff8a1f')}
        person(g,49,153,{top:'#fff',bottom:'#3b4a7a',dir:'right',size:.66,arm:sip});person(g,81,153,{top:'#8fd0f0',bottom:'#4d4777',dir:'left',size:.66,long:true,hair:'#5b3427'});
        rect(g,64,108,3,49,ink);rect(g,65,108,1,49,'#e9eef9');rect(g,56,144,19,3,ink);rect(g,57,144,17,1,'#fff');
        rect(g,59,138,4,6,'#e1251b');rect(g,60,136,1,2,'#fff');rect(g,69,139,4,5,'#6fd9c0');rect(g,70,137,1,2,'#fff');
        for(let i=0;i<13;i++){const w=4+i*3.6;rect(g,65.5-w/2-1,104+i,w+2,1,ink);for(let k=0;k<5;k++)rect(g,65.5-w/2+k*w/5,104+i,w/5+.5,1,k%2?'#ffffff':'#e1251b')}
        rect(g,41,117,50,1,ink);rect(g,64,101,3,4,ink)
      }
    },
    walk:{
      name:['Phố đi bộ','Walking street'],note:['Đài phun nước, hoa và nhạc đường phố.','Fountains, flowers and street music.'],
      paint(g,h,rnd){
        // Bands of light and dark granite, laid like woven cloth.
        rect(g,-109,-1,W+2,h+3,'#7d7196');rect(g,-108,0,W,h,'#c4bad3');
        for(let y=0;y<h;y+=12)for(let x=-108;x<108;x+=24){const k=((x+108)/24+y/12)%4;rect(g,x,y,23,11,k===0?'#8f84a6':k===2?'#d8d0e2':['#bdb2cc','#c4bad3','#b9afca'][rnd(3)]);rect(g,x,y,23,1,'#ffffff40')}
        for(const x of [-106,102]){rect(g,x,0,4,h,'#7d7196');rect(g,x+1,0,1,h,'#e9e2f0')}
        // Stone beds for the trees, which are planted in scenery.js.
        for(const s of [-1,1])for(let y=26;y<h;y+=74){rect(g,s*107-11,y-7,22,13,'#6b5f80');rect(g,s*107-9,y-6,18,10,'#88a95d');rect(g,s*107-9,y-6,18,2,'#b9d07a')}
        // An oval pool, the lotus fountain, and two flower beds.
        const bed=(y,w,d)=>{rect(g,-w-3,y-3,2*w+6,d+8,'#6b5f80');rect(g,-w-2,y-2,2*w+4,d+4,'#e9e2f0');rect(g,-w,y,2*w,d,'#5d7a4a');for(let i=0;i<w*d/7;i++)rect(g,-w+rnd(2*w-3),y+rnd(d-3),3,3,['#ff6fa5','#ffd15c','#fff3dc','#ff8a5c','#c79bff','#79bd55'][rnd(6)])};
        bed(315,46,42);bed(425,46,42);
        oval(g,0,68,52,27,'#6b5f80');oval(g,0,66,52,27,'#e9e2f0');oval(g,0,66,47,23,'#2f6f9d');oval(g,0,67,44,20,'#4b9fc4');
        for(let i=0;i<40;i++){const a=rnd(628)/100,d=rnd(85)/100;rect(g,Math.cos(a)*d*42,66+Math.sin(a)*d*18,4+rnd(6),1,rnd(2)?'#8fd6e3':'#3b86b2')}
        oval(g,0,204,58,48,'#6b5f80');oval(g,0,201,58,48,'#e9e2f0');oval(g,0,201,52,43,'#2f6f9d');oval(g,0,203,49,40,'#4b9fc4');
        for(let i=0;i<70;i++){const a=rnd(628)/100,d=rnd(90)/100;rect(g,Math.cos(a)*d*47,203+Math.sin(a)*d*38,4+rnd(8),1,rnd(2)?'#8fd6e3':'#3b86b2')}
        for(let i=0;i<9;i++){const a=i*.7;oval(g,Math.cos(a)*38,204+Math.sin(a)*30,6,3.5,'#3f8f58');if(i%2)rect(g,Math.cos(a)*38-1,200+Math.sin(a)*30,4,4,'#ff9cc0')}
        // A stone lotus in the middle.
        for(const [w,y,c] of [[20,206,'#c98aa8'],[16,200,'#e8a9c2'],[11,193,'#ffd0de']]){oval(g,0,y+2,w+1.5,w*.42+1.5,ink);oval(g,0,y,w,w*.42,c);for(let k=-2;k<3;k++){rect(g,k*w*.36-2,y-w*.42-3+Math.abs(k),5,w*.4+3,ink);rect(g,k*w*.36-1,y-w*.42-2+Math.abs(k),3,w*.4+1,c)}}
        // The lower end, open towards the tower.
        for(let i=0;i<7;i++)rect(g,-72+i*22,h-26,14,14,i%2?'#e8505b':'#f2b632');
        for(let i=0;i<7;i++)rect(g,-70+i*22,h-24,10,10,i%2?'#f2b632':'#e8505b')
      },
      live(g,t,lit){
        glints(g,66,42,18,t);glints(g,203,46,36,t+3);
        const jets=(x,y,high,n,shift)=>{for(let i=0;i<n;i++){const k=(t*.9+i/n+shift)%1,s=i%2?1:-1,d=(3+i%4*3)*k;rect(g,x+s*d-1,y-Math.sin(k*Math.PI)*high+k*k*8,2,3,i%3?'#e6fbff':'#8fd6e3')}};
        const dance=.6+.4*Math.sin(t*.9);
        jets(0,188,34*dance+8,16,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;jets(Math.cos(a)*34,203+Math.sin(a)*27,14+10*Math.sin(t*1.3+i),6,i*.13)}
        for(const x of [-26,0,26])jets(x,66,12+6*Math.sin(t*1.4+x),7,x);
        if(lit>.05){g.save();g.globalAlpha*=lit;for(let i=0;i<8;i++){const a=i*Math.PI/4,c=['#ff7ab0a0','#7df0e0a0','#ffd84aa0','#8fb0ffa0'][(i+Math.floor(t))%4];light(g,Math.cos(a)*34,200+Math.sin(a)*27,17,c)}light(g,0,186,30,'#ffd0f088');for(const x of [-26,0,26])light(g,x,62,16,'#8fe0ffa0');g.restore()}
        // A guitarist with a few listeners, a balloon seller, children on scooters.
        person(g,-30,272,{top:'#3a2b58',bottom:'#4652ac',hair:'#d08a3e',extra:r=>{r(-9,-15,19,8,ink);r(-8,-14,8,6,'#ff7a4d');r(0,-13,14,3,'#e9c9a0')}});
        for(const [x,y,o] of [[-54,290,{top:'#ffd04a',bottom:'#4d4777',dir:'up'}],[-36,294,{top:'#ff93c0',bottom:'#7a4b8a',dir:'up',long:true,hair:'#5b3427'}],[-12,291,{top:'#8fd0f0',bottom:'#4d4777',dir:'up',hair:'#8a4b2f'}]])person(g,x,y+Math.sin(t*4+x)*.6,o);
        for(let i=0;i<3;i++){const k=(t*.35+i/3)%1;g.globalAlpha=1-k;rect(g,-24+i*7+Math.sin(k*7+i)*4,240-k*28,2,8,'#fff3a8');rect(g,-27+i*7+Math.sin(k*7+i)*4,246-k*28,4,3,'#fff3a8');g.globalAlpha=1}
        const sway=Math.sin(t*1.2)*2;
        for(const [a,b,c] of [[-9,-54,'#ff6b8f'],[0,-60,'#ffd84a'],[9,-55,'#6fd9ff'],[-4,-47,'#9fdc8a'],[6,-46,'#c79bff']]){line(g,45,378,45+a+sway,400+b+6-6,1,'#5b4a70');oval(g,45+a+sway,398+b,6,7,ink);oval(g,45+a+sway,398+b,5,6,c);rect(g,43+a+sway,394+b,2,2,'#ffffffb0')}
        person(g,40,398,{top:'#fff3dc',bottom:'#35b5a4',arm:1,hair:'#2c2440'});
        for(const [i,c] of ['#5fd0c0','#ff8f6b'].entries()){const run=(t*.13+i*.55)%2,x=(run<1?run:2-run)*120-60,way=run<1?1:-1;rect(g,x-7,504+i*16,15,2,ink);rect(g,x+way*7-1,492+i*16,2,13,ink);rect(g,x-7,506+i*16,3,3,'#fff');rect(g,x+5,506+i*16,3,3,'#fff');person(g,x,504+i*16,{top:c,bottom:'#4652ac',dir:way>0?'right':'left',size:.58,run:t*3,long:!!i})}
        person(g,-34,566,{top:'#c79bff',bottom:'#4d4777',arm:Math.sin(t*3)>0?1:0,long:true,hair:'#392a4e'});person(g,-16,567,{top:'#fff0c8',bottom:'#4652ac',arm:Math.sin(t*3+1)>0?1:0})
      }
    },
    fountain:{
      name:['Công viên đài phun nước','Fountain park'],note:['Ghế đá và tiếng nước chảy.','Benches and the sound of water.'],
      paint(g,h,rnd){
        park(g,h,rnd,80,42,24);
        oval(g,0,84,15,7,'#7b5a72');oval(g,0,82,15,7,'#e9c0b0');oval(g,0,81,12,5,'#8fd6e3');
        rect(g,-3,63,6,18,'#a87889');rect(g,-2,63,3,18,'#f0c6b0');oval(g,0,63,9,4,'#a87889');oval(g,0,62,9,4,'#f0c6b0');oval(g,0,62,6,2,'#c9f3f2');
        prop(g,1,-80,58,82);prop(g,2,80,60,82);prop(g,6,-72,h-24,25);prop(g,6,72,h-24,25);
        for(const x of [-88,-52,52,88])prop(g,7,x,h-2,22)
      },
      live(g,t){
        glints(g,80,42,24,t);
        for(let i=0;i<14;i++){const k=(t*.9+i/14)%1,s=i%2?1:-1,d=(5+i%4*4)*k;rect(g,s*d-1,60-Math.sin(k*Math.PI)*15+k*k*22,2,3,i%3?'#dffbff':'#8fd6e3')}
      }
    },
    lake:{
      name:['Công viên hồ sen','Lotus lake park'],note:['Đàn vịt đang dạo quanh hồ.','Ducks are out for a paddle.'],
      paint(g,h,rnd){
        park(g,h,rnd,150,74,42);
        for(const [x,y,s] of [[-44,14,7],[-34,22,5],[40,-18,7],[50,-10,5],[8,30,6]]){oval(g,x,150+y,s,s*.55,'#3f8f58');rect(g,x-1,147+y,4,3,'#ff9cc0');rect(g,x,147+y,2,2,'#fff0c2')}
        prop(g,1,-72,86,100);prop(g,2,72,88,96);prop(g,0,-88,h-22,84);prop(g,0,90,h-24,84,true);
        prop(g,6,-44,h-38,27);prop(g,8,-70,h-30,19);prop(g,5,48,h-26,48);for(const x of [-88,-52,52,88])prop(g,7,x,h-3,23)
      },
      live(g,t){
        glints(g,150,74,42,t);
        for(let i=0;i<3;i++){
          const a=t*.22-i*.3,x=Math.cos(a)*48,y=146+Math.sin(a)*22,s=Math.sin(a)>0?-1:1,big=i?0:2;
          rect(g,x-7-big,y+3,14+2*big,1,'#dffbff');rect(g,x-5-big,y-3-big,10+2*big,6+big,ink);rect(g,x-4-big,y-2-big,8+2*big,4+big,i?'#ffe07a':'#fff7ea');rect(g,x+s*(4+big)-2,y-8-big,5,6,ink);rect(g,x+s*(4+big)-1,y-7-big,3,4,i?'#ffe07a':'#fff7ea');rect(g,x+s*(7+big)-1,y-5-big,3,2,'#ff9a3d')
        }
      }
    },
    market:{
      name:['Chợ đêm','Night market'],note:['Bánh mì, phở và trà đá.','Bánh mì, phở and iced tea.'],
      paint(g,h,rnd){
        lot(g,h,rnd,'#b98a7c',['#c69a8a','#a87a6e']);
        for(let y=10;y<h-6;y+=10)for(let x=-104+(y%20?0:8);x<100;x+=16)rect(g,x,y,14,1,'#a67a6d');
        [['#f0605f','#fff3dc'],['#35b5a4','#fff3dc'],['#ffb53f','#fff3dc']].forEach(([a,b],i)=>{
          const x=-100+i*69;
          rect(g,x-2,24,64,42,ink);rect(g,x,26,60,24,'#5b3650');rect(g,x,26,60,3,'#7a4a66');
          for(let k=0;k<5;k++)rect(g,x+4+k*11,30+k%2,8,7,['#ffd766','#ff8a5c','#9ad46a','#ff9ac0'][(k+i)%4]);
          rect(g,x,48,60,16,'#d99355');rect(g,x,48,60,3,'#ffd9a0');for(let k=0;k<4;k++)rect(g,x+k*15,51,1,13,'#a8643f');
          for(let k=0;k<5;k++){rect(g,x+4+k*11,43,8,5,ink);rect(g,x+5+k*11,43,6,4,['#fff3dc','#ff9d5c','#8fd06a','#f0605f','#ffd766'][(k+2*i)%5])}
          stripes(g,x-2,13,64,a,b)
        });
        for(const x of [-64,0,64]){rect(g,x-15,96,30,13,ink);rect(g,x-14,97,28,8,'#4f86d8');rect(g,x-14,97,28,2,'#8fb8ff');for(const s of [-1,1]){rect(g,x+s*21-5,102,10,9,ink);rect(g,x+s*21-4,103,8,5,'#ff6b5e')}rect(g,x-6,93,6,4,'#fff');rect(g,x+3,92,4,5,'#ffd27a')}
        for(const x of [-98,98])prop(g,7,x,h-3,22)
      },
      glow(g){for(let i=0;i<3;i++)rect(g,-100+i*69,26,60,22,'#ffce6a66');for(let i=0;i<3;i++)light(g,-70+i*69,46,46,'#ffb84a90')},
      live(g,t,lit){
        // Lanterns on a string, steam, stallholders and hungry guests.
        for(let i=0;i<13;i++){const x=-102+i*17,y=74+Math.sin(i/12*Math.PI*3)**2*7+Math.sin(t*1.5+i)*.8;if(i)line(g,x-17,74+Math.sin((i-1)/12*Math.PI*3)**2*7,x,y,1,'#4d3350');rect(g,x-3,y,7,8,ink);rect(g,x-2,y+1,5,6,['#ff5d5d','#ffc94a','#ff8fbf'][i%3]);if(lit>.05){g.save();g.globalAlpha*=lit;light(g,x,y+4,15,'#ffc45ab0');g.restore()}}
        [['#fff3dc','#392a4e'],['#ffb0c8','#5b3427'],['#a8e0ff','#2c2440']].forEach(([c,hair],i)=>{const x=-70+i*69+Math.sin(t*.8+i*2)*9;g.save();g.beginPath();g.rect(-108,0,216,47);g.clip();person(g,x,58,{top:c,hair,long:i===1,size:.68});g.restore()});
        for(let i=0;i<8;i++){const k=(t*.5+i/8)%1;g.globalAlpha=.55*(1-k);rect(g,-86+i%3*69+Math.sin(k*6+i)*3,42-k*24,4,4,'#fff')}g.globalAlpha=1;
        [[-85,'#ffd04a','right',.0],[-43,'#8d7bff','left',1],[43,'#5fd0c0','right',2],[85,'#ff8f6b','left',3]].forEach(([x,top,dir,i])=>person(g,x,109+Math.round(Math.sin(t*2+i)),{top,bottom:'#4d4777',dir,hair:['#392a4e','#8a4b2f'][i%2],long:i%2===1,skin:i===2?'#d99565':undefined}));
        person(g,-14,86,{top:'#ff93c0',bottom:'#7a4b8a',dir:'up',long:true,hair:'#5b3427'});person(g,28,86,{top:'#fff0c8',bottom:'#4652ac',dir:'up'})
      }
    },
    wheel:{
      name:['Đu quay','Ferris wheel'],note:['Lên cao để ngắm cả thành phố.','See the whole city from the top.'],
      paint(g,h,rnd,from){
        lot(g,h,rnd,'#88a95d',GRASS,from);
        rect(g,-60,112,120,h-112,'#c79a78');rect(g,-58,114,116,h-114,'#f3cf9c');
        prop(g,2,-90,72,70);prop(g,1,90,72,70);
        rect(g,58,96,38,38,ink);rect(g,60,106,34,26,'#ff9ac0');rect(g,65,112,16,12,ink);rect(g,66,113,14,10,'#ffe59a');stripes(g,57,95,40,'#fff3dc','#f0605f');
        prop(g,5,-80,h-12,36);for(const x of [-96,-48,48,96])prop(g,7,x,h-3,20)
      },
      live(g,t,lit){
        const cy=60,R=58,turn=t*.16,at=i=>[Math.cos(turn+i*Math.PI/5)*R,cy+Math.sin(turn+i*Math.PI/5)*R];
        for(const s of [-1,1]){line(g,s*32,138,0,cy,6,ink);line(g,s*32,138,0,cy,3,'#e9d8ff')}
        rect(g,-40,136,80,7,ink);rect(g,-38,137,76,4,'#b79fd6');
        for(const [r,size,c] of [[R,5,ink],[R,2,'#fff3dc'],[R*.62,2,'#ffc0d8']])for(let a=0;a<360;a+=r===R*.62?4:2)rect(g,Math.cos(a*Math.PI/180)*r-size/2,cy+Math.sin(a*Math.PI/180)*r-size/2,size,size,c);
        for(let i=0;i<10;i++){const [x,y]=at(i);line(g,0,cy,x,y,1,'#ffe3f0');if(lit>.05){g.save();g.globalAlpha*=lit;light(g,x*.8,cy+(y-cy)*.8,9,['#ff7ab0c0','#7df0e0c0','#ffd84ac0'][i%3]);g.restore()}}
        oval(g,0,cy,8,8,ink);oval(g,0,cy,6,6,'#ffc94a');
        for(let i=0;i<10;i++){
          const [x,y]=at(i),c=['#f0605f','#4f86ff','#ffc94a','#35b5a4','#c37bff'][i%5];
          rect(g,x-8,y-1,16,17,ink);rect(g,x-7,y,14,4,c);rect(g,x-7,y+4,14,5,'#cdf3ff');rect(g,x-7,y+9,14,6,c);if(i%3){rect(g,x-3,y+4,5,5,i%2?'#5b3427':'#392a4e');rect(g,x-2,y+6,3,3,'#ffcc93')}
        }
        person(g,30,146,{top:'#ffd04a',bottom:'#4652ac',dir:'right',hair:'#8a4b2f'});person(g,14,147,{top:'#ff93c0',bottom:'#ff93c0',dir:'right',long:true,arm:Math.sin(t*3)>0?1:0})
      }
    },
    stage:{
      name:['Sân khấu ca nhạc','Open-air stage'],note:['Ban nhạc đang biểu diễn.','The band is playing.'],
      paint(g,h,rnd){
        lot(g,h,rnd,'#7d7196',['#8a7ea4','#6f6488']);
        rect(g,-92,0,184,74,ink);rect(g,-90,2,180,54,'#2c2150');
        rect(g,-48,10,96,38,ink);rect(g,-46,12,92,34,'#3b2a78');
        for(const x of [-90,84]){for(let y=2;y<58;y+=8){rect(g,x,y,6,8,'#b9aed4');line(g,x+1,y+1,x+5,y+7,1,'#6f6190')}}
        rect(g,-92,0,184,7,ink);rect(g,-90,1,180,4,'#b9aed4');for(let x=-88;x<88;x+=8)rect(g,x,2,1,3,'#6f6190');
        rect(g,-90,54,180,12,'#a9694f');for(let x=-90;x<90;x+=12)rect(g,x,54,1,12,'#84503f');rect(g,-90,54,180,2,'#e0a27c');rect(g,-90,66,180,7,'#4a2f55');
        for(const x of [-78,62]){rect(g,x,32,18,26,ink);rect(g,x+2,34,14,22,'#3a3350');oval(g,x+9,40,4,4,'#8a7ea4');oval(g,x+9,50,5,5,'#8a7ea4')}
        for(const x of [-98,98])prop(g,7,x,h-3,22)
      },
      live(g,t,lit){
        const beat=t*Math.PI*2*1.2;
        for(let i=0;i<15;i++){const v=5+Math.abs(Math.sin(beat*.5+i*1.3))*22;rect(g,-43+i*6,44-v,4,v,['#ff6fae','#ffd34d','#6ff0dd'][i%3])}
        for(let i=0;i<6;i++){
          const x=-75+i*30,c=['255,110,180','110,240,225','255,215,90'][(i+Math.floor(t*1.2))%3],sway=Math.sin(t*1.3+i)*24;
          g.fillStyle='rgba('+c+','+(.1+.2*lit)+')';g.beginPath();g.moveTo(x-2,8);g.lineTo(x+sway-14,72);g.lineTo(x+sway+14,72);g.lineTo(x+2,8);g.fill();rect(g,x-4,4,8,6,ink);rect(g,x-2,7,4,3,'rgb('+c+')')
        }
        // Drummer, guitarist and singer.
        person(g,32,52,{top:'#5fd0c0',hair:'#2c2440',arm:Math.sin(beat*2)>0?1:0,size:.66});rect(g,20,42,25,13,ink);rect(g,22,44,9,9,'#ffd766');rect(g,33,44,10,9,'#f0605f');rect(g,24,46,5,5,'#fff3dc');
        person(g,-38,62,{top:'#3a2b58',bottom:'#4652ac',hair:'#d08a3e',long:true,run:0,extra:r=>{r(-9,-15,19,8,ink);r(-8,-14,8,6,'#ff7a4d');r(0,-13,14,3,'#e9c9a0')}});
        person(g,-3,65+Math.round(Math.sin(beat)),{top:'#ff5d8f',bottom:'#ff5d8f',long:true,hair:'#5b3427',arm:1,extra:r=>{r(5,-27,4,5,ink);r(6,-32,3,5,'#cfd8e8')}});
        // The audience, seen from behind.
        for(let i=0;i<11;i++){
          const x=-82+i*16.4,y=98+i%3*15,hop=Math.max(0,Math.sin(beat+i*1.9))*4;
          person(g,x,y-hop,{top:['#ffd04a','#5a8dff','#ff8f6b','#5fd0c0','#c79bff'][i%5],bottom:'#4d4777',hair:['#392a4e','#8a4b2f','#2c2440','#d9a24a'][i%4],long:i%2===1,dir:'up',arm:i%3===0?2:i%3===1&&hop>2?1:0})
        }
        for(let i=0;i<5;i++){const k=(t*.35+i/5)%1;g.globalAlpha=1-k;const x=-60+i*30+Math.sin(k*7+i)*5,y=34-k*40;rect(g,x,y,2,8,'#fff3a8');rect(g,x-3,y+6,4,3,'#fff3a8');rect(g,x+2,y,3,2,'#fff3a8')}g.globalAlpha=1
      }
    }
  };

  // A place as it looks now. tet.js gives some of them another name, text and picture for Tết.
  const look=id=>townArt.festive&&list[id].tet?{...list[id],...list[id].tet}:list[id];
  // --- Cached pictures, shaded for the time of day ---
  const ABOVE=60,BELOW=24,layers=new Map();
  function layer(v){
    const key=v.id+(townArt.festive?'/tet':'');
    if(layers.has(key))return layers.get(key);
    const art=look(v.id),h=v.bottom-v.top;
    const make=paint=>{const c=document.createElement('canvas');c.width=(v.half+37)*4;c.height=(h+ABOVE+BELOW)*2;const g=c.getContext('2d');g.scale(2,2);g.translate(v.half+37,ABOVE);paint(g);return c};
    let seed=77+[...v.id].reduce((n,c)=>n*31+c.charCodeAt(0)|0,7);
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const day=make(g=>art.paint(g,h,rnd,v.top<211?54:0));
    const tone=color=>{const c=document.createElement('canvas');c.width=day.width;c.height=day.height;const g=c.getContext('2d');g.drawImage(day,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c};
    const made={day,night:tone('#0c184c'),sun:tone('#ffeeb4'),glow:art.glow?make(art.glow):null,h};
    layers.set(key,made);return made
  }
  function draw(g,view,t,lighting){
    for(const v of streets.venues){
      // Room for trees that lean over the edge of the lot.
      const SIDE=v.half+37;
      if(v.top-ABOVE>view.y+view.h||v.bottom+BELOW<view.y||v.x+SIDE<view.x||v.x-SIDE>view.x+view.w)continue;
      const {day,night,sun,glow}=layer(v),put=(image,alpha)=>{if(alpha>.002){g.globalAlpha=alpha;g.drawImage(image,v.x-SIDE,v.top-ABOVE,SIDE*2,image.height/2);g.globalAlpha=1}};
      put(day,1);put(night,lighting.night*.6);put(sun,lighting.day*.14);if(glow)put(glow,lighting.lit);
      g.save();g.translate(v.x,v.top);look(v.id).live(g,t,lighting.lit);g.restore()
    }
  }
  // A tower on its square. Iron Man passes behind this one or in front of it.
  function standing(g,v,t,lighting){
    const {foot}=v,home=v.id==='tower',jolt=home?squad.jolt(t):0;
    if(home){g.save();g.translate(v.x,v.top);squad.behind(g,t);g.restore()}
    landmarks.draw(g,v.id,v.x+jolt,foot,lighting);
    const {lit}=lighting;
    if(home)light(g,v.x-56,foot-361,40+Math.sin(t*2)*4,'rgba(120,230,255,'+(.1+.16*lit)+')');
    if(!beacons[v.id])return;
    const [x,y]=beacons[v.id];
    if(t%1.6<.8)light(g,v.x+x,foot-y,15,'#ff3c4ea0')
  }
  const beacons={tower:[-93,550],landmark:[-6,520],bitexco:[-25,424]};
  function crew(g,t){g.save();g.translate(tower.x,tower.top);squad.draw(g,t);g.restore()}
  // A small picture for the map.
  function thumbnail(canvas,v){
    const {day,h}=layer(v),SIDE=v.half+37,g=canvas.getContext('2d'),reach=landmarks.size[v.id];
    if(reach){
      const {day:high}=landmarks.picture(v.id);const k=Math.min(132/high.height,198/high.width);
      canvas.height=Math.round(high.height*k);canvas.width=Math.round(high.width*k);
      g.imageSmoothingQuality='high';g.drawImage(high,0,0,canvas.width,canvas.height);return
    }
    const from=v.id==='walk'?120:0,top=ABOVE-6,tall=Math.min(h,150)+8,w=224;
    canvas.width=132;canvas.height=Math.round(132*tall/w);
    g.drawImage(day,(SIDE-w/2)*2,(top+from)*2,w*2,tall*2,0,0,canvas.width,canvas.height);
    g.scale(132/w,132/w);g.translate(w/2,6-from);look(v.id).live(g,3.4,0)
  }
  // The hero at a point in the city, or null.
  const tower=streets.venues.find(v=>v.id==='tower');
  const pickHero=p=>tower?squad.pick(p.x-tower.x,p.y-tower.top):null;
  return {kit:{line,lot,stripes,water,glints,hash},look,squad,pickHero,list,draw,tower:standing,heroes:crew,thumbnail,person,shuttler,footballer,ballAt}
})();
