// henley and maihuonggw, strolling through the city hand in hand. Now and then they stop
// for a little scene. city-life.js moves them and picks the scenes; this file draws them.
const couple=(()=>{
  const names=['henley','maihuonggw'],url='https://henleyy.github.io/ourendlesslove/';
  const ink='#241931',SIZE=.84,APART=9.5;
  const c={hood:'#cfcbd4',fold:'#a29cae',light:'#e9e6ec',tee:'#ffffff',trousers:'#a86c46',crease:'#7d4a30',shoe:'#efb765',
    cap:'#37343f',brim:'#201e28',hair:'#2a1d22',glint:'#574048',skin:'#f0ae78',blush:'#e8806a',
    blouse:'#fdf0bd',pleat:'#e0cb8c',skirt:'#443f4a',pleats:'#2c2832',sneaker:'#a9adb8',long:'#5d3a30',shine:'#87594a',bag:'#6d3d2c',chain:'#f3d9b0'};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
  const between=(s,a,b)=>s>=a&&s<b;

  // --- Scenes. Written with henley on the left; the drawing mirrors them when needed ---
  // Position along keyframes [second, x], with the direction and speed of travel.
  function track(s,keys){
    const i=keys.findIndex(([at])=>at>s);
    if(i<0)return {x:keys.at(-1)[1],way:0};
    if(!i)return {x:keys[0][1],way:0};
    const [a,from]=keys[i-1],[b,to]=keys[i];
    return {x:from+(to-from)*ease((s-a)/(b-a)),way:Math.sign(to-from)}
  }
  function actor(s,keys,rest='down'){
    const {x,way}=track(s,keys);
    return {x,y:0,dir:way?(way>0?'right':'left'):rest,phase:way?Math.sin(x*.33):0,hop:0,inner:'down',outer:'down',joy:false,cap:true}
  }
  const bounce=(s,speed=9,height=3)=>Math.abs(Math.sin(s*speed))*height;
  const FLASHES=[2.9,4.9,7.1];
  const scenes={
    // He tickles her, she runs, he gives chase and catches her.
    chase:{length:8.4,play(s){
      const him=actor(s,[[0,-9.5],[1.3,-9.5],[2.3,24],[2.8,24],[4.5,-23],[6.4,-23],[7.8,-9.5]]);
      const her=actor(s,[[0,9.5],[.8,9.5],[1.7,43],[2.5,43],[4.1,-39],[6.4,-39],[7.8,9.5]]);
      her.joy=s>.2;him.joy=s>1.3;
      if(s<.8){him.dir='right';him.inner='poke';him.phase=0;her.dir='down';her.hop=bounce(s,12,3);her.inner=her.outer='cheek'}
      else if(s<1.3)him.dir='right';
      if(between(s,1.7,2.5)){her.dir='left';her.outer='up';her.hop=bounce(s,10,3)}
      // She slips past behind him.
      if(between(s,2.5,4.1))her.y=-6*Math.sin(Math.PI*(s-2.5)/1.6);
      if(between(s,6.4,7.8))her.y=-6*Math.sin(Math.PI*(s-6.4)/1.4);
      if(between(s,4.1,4.5)){her.dir='right';her.inner='cheek'}
      if(between(s,4.5,6.4)){him.dir='left';him.inner=him.outer='reach';her.dir='down';her.inner=her.outer=s<5.5?'up':'cheek';her.hop=bounce(s,8,2.5);him.hop=bounce(s+.2,8,1.5)}
      const caught=between(s,4.5,6.6);
      return {him,her,hold:s>7.9,hearts:caught?[-31,s-4.5]:null,laugh:between(s,.2,1.7)?her:caught?her:null}
    }},
    // He steps back with the camera; she strikes three poses, then they look at the picture.
    // `lift` raises the name tag so that it does not cover the picture.
    photo:{length:12,lift:s=>between(s,8.6,11.8)?25:10,play(s){
      const him=actor(s,[[0,-9.5],[1.2,-37],[8,-37],[9,-9.5]],'right');
      const her=actor(s,[[0,9.5],[1,17],[8,17],[9,9.5]]);
      if(between(s,1.2,8)){him.inner=him.outer='camera';him.duck=between(s,3.6,5.4)?3:0}
      if(between(s,1.5,3.4)){her.outer='peace';her.joy=s>2.3;her.inner='down'}
      if(between(s,3.4,5.4)){her.inner=her.outer='heart';her.joy=true;her.hop=s<4.4?bounce(s-3.4,6,3):0}
      if(between(s,5.4,6.4)){her.dir=['down','right','up','left'][Math.floor((s-5.4)*8)%4];her.inner=her.outer='out';her.flare=true}
      if(between(s,6.4,8)){her.inner=her.outer='cheek';her.joy=true}
      if(s>9){him.dir=her.dir='down';him.joy=her.joy=s>10;her.hop=s>10&&s<11.2?bounce(s,8,2.5):0;him.inner='show'}
      const flash=FLASHES.map(f=>s-f).find(d=>d>=0&&d<.35);
      return {him,her,hold:s>11.7,flash,print:between(s,9,11.7)?(s-9)/2.7:null,hearts:between(s,10,11.7)?[0,s-10]:null}
    }},
    // His cap goes on her head for a while.
    cap:{length:7.6,play(s){
      const him=actor(s,[[0,-9.5]]),her=actor(s,[[0,9.5]]);
      const there=clamp((s-.6)/.7,0,1),back=clamp((s-5.4)/.7,0,1),k=back>0?1-back:there;
      him.cap=k===0;her.cap=k===1;
      if(s<.6){him.inner='up'}
      if(between(s,.6,1.5)||between(s,5.2,6.1)){him.dir='right';him.inner='reach';her.dir=s<3?'left':'down'}
      if(between(s,1.5,5.2)){
        her.joy=true;him.joy=s>2.2;her.inner=her.outer=s<3.2?'up':'cheek';her.hop=between(s,2,3.2)?bounce(s,9,3):0;
        if(between(s,3.4,5)){her.dir=['down','right','down','left'][Math.floor((s-3.4)*2.5)%4];if(her.dir!=='down')her.inner=her.outer='down'}
        him.outer=s>3?'cheek':'down'
      }
      if(s>6.1){him.joy=her.joy=true;him.inner='up'}
      return {him,her,hold:s>7.2,flying:k>0&&k<1?k:null,hearts:s>6.1?[0,s-6.1]:null,laugh:between(s,2.2,4.6)?him:null}
    }},
    // She spins under his raised hand, one way and then the other.
    twirl:{length:6.6,play(s){
      const him=actor(s,[[0,-9.5]]),her=actor(s,[[0,9.5]]),order=['down','right','up','left'];
      const first=between(s,.6,2.8),second=between(s,3.3,5.3);
      if(between(s,.3,5.6)){him.inner=her.inner='up';him.joy=true}
      if(first||second){
        const n=Math.floor((s-(first?.6:3.3))*7);
        her.dir=order[(first?n:400-n)%4];her.flare=true;her.outer='out';her.hop=1
      }else her.joy=s>2.8;
      him.hop=bounce(s,4,1.5);
      if(s>5.6){her.joy=him.joy=true;her.hop=bounce(s,8,2)}
      return {him,her,hold:s>5.7,notes:between(s,.5,5.6)?s:null,hearts:s>5.3?[0,s-5.3]:null}
    }},
    hug:{length:5.6,play(s){
      const him=actor(s,[[0,-9.5],[.7,-5.5],[4.5,-5.5],[5.2,-9.5]],'right'),her=actor(s,[[0,9.5],[.7,5.5],[4.5,5.5],[5.2,9.5]],'left');
      him.dir='right';her.dir='left';
      if(between(s,.5,4.5)){him.inner=him.outer=her.inner=her.outer='reach';him.joy=her.joy=true;her.hop=1.5+Math.sin(s*2.4);him.phase=her.phase=0}
      if(s>5.2)him.dir=her.dir='down';
      return {him,her,hold:s>5.2,hearts:s>.8?[0,s-.8]:null}
    }}
  };

  // --- Drawing ---
  // `out` is the side away from the partner: -1 or 1 on screen.
  function person(g,x,y,o,t,out,her){
    const {rect,oval}=townArt,{dir,phase}=o,side=dir==='left'||dir==='right',back=dir==='up',flip=dir==='left'?-1:1;
    const foot=Math.round(phase*3),away=out*flip,duck=o.duck??0;
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(SIZE*flip,SIZE);
    const r=(a,b,w,h,color)=>rect(g,a,b,w,h,color);
    oval(g,0,0,11,3,'#27173869');
    const sleeve=her?c.blouse:c.hood,cuff=her?c.pleat:c.fold,length=her?4:8;
    const face=top=>{
      if(back)return;
      r(side?0:-6,top,side?8:12,7,c.skin);r(-4,top+3,10,5,c.skin);
      const eye=top+(her?1:2),blink=(t+(her?1.7:0))%4.3<.13;
      for(const e of side?[5]:[-4,3]){
        // Eyes smile shut when they laugh.
        if(o.joy){r(e-1,eye+2,1,1,ink);r(e,eye+1,2,1,ink);r(e+2,eye+2,1,1,ink)}else r(e,eye,2,blink?1:3,ink);
        r(e-1,top+5,3,1,c.blush)
      }
      const m=side?6:-1;
      if(o.joy){r(m-(side?0:1),top+5,side?2:5,1,'#fff');r(m-(side?0:1),top+6,side?2:5,2,'#a8322f')}
      else if(her&&!side){r(m,top+5,3,2,'#a8322f');r(m,top+5,3,1,'#fff')}
      else if(!side)r(m,top+5,3,1,'#9c4a38')
    };
    // One arm. `s` is its side of the body; raised arms are drawn over the head.
    function arm(s,pose){
      const hand=(a,b,w=3,h=3)=>r(a,b,w,h,c.skin);
      if(pose==='none')return;
      if(pose==='down'){
        const a=side?-3-foot:s<0?-11:6;
        r(a,-21,5,12,ink);r(a+1,-20,3,length,sleeve);r(a+1,-20+length-1,3,1,cuff);r(a+1,-20+length,3,10-length,c.skin);return
      }
      if(side&&['reach','poke','camera'].includes(pose)){
        const b=pose==='camera'?-24:-19,w=pose==='camera'?9:12;
        r(1,b-1,w+1,5,ink);r(2,b,w-3,3,sleeve);r(w-2,b,1,3,cuff);hand(w-1,b);return
      }
      const a=s<0?-12:7;
      if(pose==='out'){r(s<0?-17:5,-20,12,5,ink);r(s<0?-13:6,-19,7,3,sleeve);hand(s<0?-16:13,-19);return}
      if(pose==='cheek'){r(s<0?-11:5,-23,6,9,ink);r(s<0?-10:7,-18,3,4,sleeve);hand(s<0?-9:6,-22,3,4);return}
      if(pose==='show'){r(s<0?-9:3,-20,8,5,ink);r(s<0?-5:4,-19,4,3,sleeve);hand(s<0?-8:8,-19);return}
      r(a,-33,5,17,ink);r(a+1,-24,3,7,sleeve);r(a+1,-25,3,1,cuff);hand(a+1,-32,3,7);
      if(pose==='peace'){r(a-1,-38,7,6,ink);r(a,-37,2,5,c.skin);r(a+3,-37,2,5,c.skin)}
      if(pose==='heart'){r(s<0?-11:0,-39,11,7,ink);r(s<0?-10:1,-38,9,3,c.skin);r(s<0?-10:7,-35,3,4,c.skin)}
    }
    const poses=[[away<0?-1:1,o.outer],[away<0?1:-1,o.inner]];
    const low=()=>{for(const [s,p] of poses)if(p==='down')arm(s,p)};
    const high=()=>{for(const [s,p] of poses)if(p!=='down')arm(s,p)};
    if(her){
      for(const s of [-1,1]){const lift=Math.max(0,s*foot)+o.hop,a=side?-3+foot*s:s*3-3;r(a,-4-lift,6,4,ink);r(a+1,-3-lift,side?6:4,2,s<0?c.sneaker:'#d5d8df')}
      const step=Math.round(Math.abs(phase)*1.5);g.translate(0,-step-Math.round(o.hop));
      if(!back){r(-9,-29,18,18,ink);r(-8,-28,16,16,c.long)}
      // Long skirt: it sways with each step and flares out in a spin.
      const sway=Math.round(phase),wide=o.flare?4:0;
      r(-7,-13,14,6,ink);r(-8+sway-wide,-9,16+wide*2,7+step,ink);r(-6,-13,12,6,c.skirt);r(-7+sway-wide,-8,14+wide*2,5+step,c.skirt);
      for(const a of o.flare?[-8,-4,0,4,8]:[-4,0,4])r(a+sway,o.flare?-8:-11,1,o.flare?5:8,c.pleats);
      r(-7,-21,14,10,ink);r(-8,-14,16,4,ink);r(-6,-20,12,8,c.blouse);r(-7,-13,14,2,c.blouse);
      for(const a of [-4,-1,2,5])r(a,-18,1,6,c.pleat);r(-7,-11,14,1,c.pleat);if(!back)r(-3,-20,6,1,c.skin);
      low();
      const a=side?-3-foot:away<0?-11:6,b=a+(side?-1:away<0?-2:0);
      r(a+1,-10,1,5,c.bag);r(b-1,-6,9,8,ink);r(b,-5,7,6,c.bag);r(b,-5,7,1,'#95604a');for(let i=0;i<4;i++)r(b+6,-8+i*2,1,1,c.chain);
      r(-9,-28,18,11,ink);r(-7,-31,14,16,ink);r(-8,-28,16,10,c.long);r(-6,-30,12,4,c.long);
      face(-25);
      const fly=o.flare?2:0;
      if(back){r(-9-fly,-22,18+fly*2,13,ink);r(-8-fly,-22,16+fly*2,12,c.long);for(const s of [-5,0,4])r(s,-26,1,15,c.shine)}
      else if(side){r(-8-fly,-24,7+fly,13,c.long);r(-6,-24,1,12,c.shine);r(-1,-27,6,3,c.long)}
      else{r(-8-fly,-25,3+fly,13,c.long);r(6,-25,2+fly,13,c.long);r(-6,-27,5,3,c.long);r(1,-27,5,2,c.long);r(-7,-24,1,10,c.shine)}
      r(-5,-29,7,2,c.shine);
      if(o.cap)cap(r,side,back,3)
    }else{
      for(const s of [-1,1]){
        const lift=Math.max(0,s*foot)+o.hop,a=side?-4+foot*s:s*4-4;
        r(a,-13,8,13-lift,ink);r(a+1,-12,6,10-lift,c.trousers);r(a+(s<0?1:5),-12,2,10-lift,c.crease);r(a+1,-3-lift,side?8:6,2,c.shoe)
      }
      g.translate(0,duck-Math.round(Math.abs(phase)*1.5+o.hop)-1);
      r(-8,-22,16,13,ink);r(-7,-21,14,11,c.hood);r(-7,-21,2,10,c.light);r(4,-20,3,9,c.fold);r(-7,-10,14,1,c.tee);
      if(!back&&!side){r(-2,-21,4,6,c.tee);r(-1,-15,2,2,c.tee);r(0,-13,1,3,c.fold);r(-5,-14,3,1,c.fold)}
      if(side)r(3,-21,3,7,c.tee);
      r(-6,-22,12,2,c.fold);if(back){r(-5,-21,10,5,c.fold);r(-4,-21,8,3,c.hood)}
      low();
      r(-9,-30,18,11,ink);r(-7,-33,14,16,ink);r(-8,-29,16,9,c.hair);
      if(!o.cap){r(-9,-34,18,6,ink);r(-7,-36,13,3,ink);r(-8,-33,16,5,c.hair);r(-6,-35,11,3,c.hair);r(-4,-34,6,1,c.glint);r(6,-36,2,2,ink)}
      face(-27);if(!back)r(side?-1:-6,-27,side?5:12,1,c.hair);if(!back&&!side){r(-1,-26,3,1,c.hair);r(-6,-26,1,2,c.hair)}
      if(!o.cap&&!back){r(side?0:-6,-28,side?7:12,2,c.hair);r(side?4:-3,-26,2,1,c.hair)}
      if(o.cap)cap(r,side,back,0)
    }
    high();
    if(o.outer==='camera'){r(9,-29,10,8,ink);r(10,-28,7,6,'#5b5f74');r(10,-28,7,1,'#a5abc2');r(17,-27,2,4,'#8fd8ff');r(11,-30,3,2,ink);r(15,-29,1,1,'#ff5d5d')}
    g.restore()
  }
  // The black cap with a small white mark.
  function cap(r,side,back,drop){
    const y=drop;
    r(-9,y-34,18,7,ink);r(-7,y-37,14,4,ink);r(-8,y-33,16,5,c.cap);r(-6,y-36,12,4,c.cap);r(-5,y-35,6,1,'#5a5665');
    if(side){r(4,y-30,10,3,ink);r(4,y-30,9,2,c.brim)}
    else if(!back){r(-9,y-29,18,2,ink);r(-8,y-30,16,2,c.brim);r(1,y-34,4,1,'#fff');r(2,y-35,1,1,'#fff');r(4,y-35,1,1,'#fff')}
    else r(-3,y-30,6,2,c.brim)
  }
  const pixels=(g,x,y,rows,color)=>rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')townArt.rect(g,x+i,y+j,1,1,color)}));
  const heart=(g,x,y,color='#ff5d8f')=>pixels(g,Math.round(x)-2,Math.round(y),['01010','11111','11111','01110','00100'],color);
  const note=(g,x,y,color)=>pixels(g,Math.round(x),Math.round(y),['0111','0101','0100','1100','1100'],color);
  function fade(g,alpha,paint){const a=g.globalAlpha;g.globalAlpha=a*clamp(alpha,0,1);paint();g.globalAlpha=a}

  // Hands joined between them, swinging as they walk.
  function hands(g,x,y,s){
    const {rect}=townArt,left=s<0?c.hood:c.skin,right=s<0?c.skin:c.hood;
    rect(g,x-6,y-4,4,5,ink);rect(g,x+2,y-4,4,5,ink);rect(g,x-4,y-2,8,5,ink);
    rect(g,x-6,y-3,3,3,left);rect(g,x+3,y-3,3,3,right);rect(g,x-3,y-1,6,3,c.skin);rect(g,x,y-1,1,2,'#c47f52')
  }
  function perform(g,n,t){
    const {rect,light}=townArt,s=n.act.t,show=scenes[n.act.name].play(s),m=n.turn>0?-1:1;
    const mirror={left:'right',right:'left'},x0=n.x,y0=n.y+n.detour;
    const cast=[[show.him,false,-m],[show.her,true,m]].map(([o,her,out])=>({o:{...o,dir:m<0?mirror[o.dir]??o.dir:o.dir,cap:her?o.cap&&n.act.name==='cap':o.cap},x:x0+o.x*m,y:y0+o.y,her,out}));
    if(show.hold)for(const a of cast)a.o.inner='none';
    for(const a of [...cast].sort((a,b)=>a.y-b.y||b.her-a.her))person(g,a.x,a.y,a.o,t,a.out,a.her);
    if(show.hold)hands(g,Math.round(x0),Math.round(y0-9),-m);
    const [him]=cast;
    if(show.flying!=null){
      const k=ease(show.flying),x=x0+m*APART*(2*k-1),y=y0-Math.sin(Math.PI*k)*13+2*k;
      g.save();g.translate(Math.round(x),Math.round(y));g.scale(SIZE*m,SIZE);cap((a,b,w,h,color)=>rect(g,a,b,w,h,color),false,false,0);g.restore()
    }
    if(show.flash!=null){
      const f=1-show.flash/.35,x=him.x+m*16,y=him.y-21;
      fade(g,f,()=>{light(g,x,y,40,'#ffffffe0');rect(g,x-9,y,19,1,'#fff');rect(g,x,y-9,1,19,'#fff');rect(g,x-3,y-3,7,7,'#fff')})
    }
    if(show.print!=null){
      // The picture develops while they look at it.
      const k=show.print,x=Math.round(x0),y=Math.round(y0-37-ease(k*4)*10);
      fade(g,Math.min(1,(1-k)*8),()=>{
        rect(g,x-9,y-11,18,21,ink);rect(g,x-8,y-10,16,19,'#fffdf5');rect(g,x-6,y-8,12,12,'#4c4660');
        fade(g,k*2.5,()=>{
          rect(g,x-6,y-8,12,12,'#8fd0f5');rect(g,x-6,y+1,12,3,'#8cc45e');rect(g,x-3,y-6,7,8,c.long);rect(g,x-2,y-4,5,4,c.skin);
          rect(g,x-1,y-3,1,1,ink);rect(g,x+1,y-3,1,1,ink);rect(g,x-1,y-1,3,1,'#d5485a');rect(g,x-3,y+1,7,3,c.blouse)
        });
        heart(g,x,y+4)
      })
    }
    if(show.laugh){
      const o=show.laugh,x=x0+o.x*m,y=y0+o.y-34;
      for(const w of [-1,1])for(let i=0;i<2;i++)if((s*5+i)%2<1.2)rect(g,x+w*(11+i*3),y+4+i*5,3,1,'#fff6c9')
    }
    if(show.notes!=null)for(let i=0;i<3;i++){const k=(show.notes*.55+i/3)%1;fade(g,(1-k)*1.6,()=>note(g,x0+[-24,20,28][i]+Math.sin(k*6+i)*3,y0-18-k*24,['#ffe27a','#8fe8ff','#ffa6cf'][i]))}
    if(show.hearts){
      const [x,age]=show.hearts;
      for(let i=0;i<4;i++){const k=age*.6-i*.28;if(k>0&&k<1.2)fade(g,(1.2-k)*2,()=>heart(g,x0+x*m+[-7,8,-2,5][i]+Math.sin(k*5+i)*3,y0-34-k*17,i%2?'#ff8fb4':'#ff5d8f'))}
    }
  }
  // `turn` runs from -1 (henley on the left) to 1 (henley on the right).
  function draw(g,n,t){
    if(n.act){perform(g,n,t);return}
    const phase=n.still?0:Math.sin(n.step*.33),y=n.y+n.detour,turn=n.turn;
    const depth=Math.sqrt(Math.max(0,1-turn*turn))*5,hold=Math.abs(turn)>.7;
    const look=step=>({dir:n.dir,phase:step,hop:0,inner:'none',outer:'down',joy:n.still&&n.pause>0});
    person(g,n.x-turn*APART,y-depth,look(-phase),t,turn<0?1:-1,true);
    person(g,n.x+turn*APART,y+depth,{...look(phase),cap:true},t,turn<0?-1:1,false);
    if(hold)hands(g,Math.round(n.x+Math.sin(n.step*.165)*1.4),Math.round(y-9+Math.abs(phase)),turn<0?-1:1);
    const beat=t%4.6;
    if(beat<1.7)fade(g,(1.7-beat)*1.6,()=>heart(g,n.x+Math.sin(beat*4)*2,y-35-beat*9))
  }
  // Where each of them stands, also in the middle of a scene.
  function places(n){
    if(!n.act)return [n.x-APART,n.x+APART];
    const show=scenes[n.act.name].play(n.act.t),m=n.turn>0?-1:1;
    return [n.x+show.him.x*m,n.x+show.her.x*m]
  }
  // The space between them counts too: a moving target is hard to press on a phone.
  function hit(n,p){
    const [a,b]=places(n);
    return p.y>n.y-38&&p.y<n.y+7&&p.x>Math.min(a,b)-12&&p.x<Math.max(a,b)+12
  }
  return {names,url,scenes,draw,hit,places}
})();
