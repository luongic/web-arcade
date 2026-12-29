// Sài Gòn at dusk on its true pixel grid: one painted pixel is one canvas pixel.
// skyline.webp stacks five layers of 418 x 235: city, clouds, plants, the same windows
// with their lights off, and the river. Everything that moves is drawn from these.
const skyline=(()=>{
  const W=418,H=235,HORIZON=150;
  const dusk='4047fa4047fa3f46fa3f47fa4047fa4148fb4148fb4248fc4249fd4349ff444aff474aff474aff484bff484cff494dff4a4eff4b4eff4d4fff4d50ff4e51ff4f51ff5052ff5254ff5355ff5755ff5756ff5957ff5a57ff5c58ff5d59ff5e59ff605aff635bff635cff665cff675dff6a5dff6a5eff6f5eff7160ff735fff7460ff7661ff7761ff7b61ff7b62ff7e62ff7f62ff8263ff8463ff8763ff8764ff8b65ff8b65ff8f65ff9166ff9466ff9566ff9767ff9867ff9c68fd9c68fea067fca069fca368fba56afca869fba96bfbac6af9ad6cf9b06af8b16bf7b46bf6b56cf6b86cf4b96cf4bc6cf3bd6df3bf6df1c06df1c46cf0c36defc76dedc96deccd6debcd6ee9d16de9d26ee5d56de4d56de2d96ddfdb6ddede6cdcdf6cdbe26cd9e46cd6e66cd6e66dd3e96cd1ec6dceee6ccdef6ccbf26bc8f26dc6f56dc5f66dc2f76cc0f96cbef96ebcfc6eb8fe6eb6ff6db4ff6fb0ff6eadff70a9ff71a6ff70a4ff719dff719bff7296ff7294ff738fff738dff7389ff7486ff7583ff7480ff747bff757aff7478ff7576ff7574ff7574ff7574ff7672ff7872ff806bff9260ff935dff8c61ff7f66ff8e63ff8668ff856bff856cff7d85f66daaf46cb0f06cb1';
  const windows=[[366,133,2,1],[297,150,4,1],[94,151,1,2],[71,152,2,2],[137,152,2,2],[295,152,6,4],[65,153,2,1],[98,153,12,3],[239,153,1,3],[270,153,7,3],[279,153,1,2],[94,154,2,1],[131,154,2,1],[183,154,4,3],[223,154,1,2],[152,155,5,2],[158,155,2,1],[163,155,2,1],[232,155,2,1],[285,155,1,2],[77,156,2,1],[87,157,4,6],[192,157,1,2],[340,157,4,2],[192,158,4,4],[213,158,3,1],[166,159,2,1],[317,159,5,3],[179,160,2,1],[226,160,2,1],[339,160,5,1],[205,161,2,1],[210,161,2,1],[238,161,1,2],[350,161,7,1],[340,162,4,2],[231,163,4,1],[176,167,1,2],[207,167,1,2],[86,169,1,2],[176,171,1,2],[197,171,5,1],[130,172,1,2],[197,173,5,2],[140,176,2,7],[190,176,4,4],[230,176,3,2],[218,185,4,2],[187,186,8,6],[241,186,4,3],[292,191,4,2],[77,192,3,2],[210,192,4,4],[216,192,3,4],[227,194,2,1],[66,195,1,2],[67,197,2,1],[296,197,7,2],[108,199,3,2],[289,199,2,2],[108,200,10,11],[61,201,1,2],[264,201,6,5],[61,205,1,4],[300,205,7,4],[154,206,3,1],[220,209,6,2]];
  const layers=['front','clouds','plants','dim','water'];
  const none={day:0,night:0,dawn:0};
  const round=Math.round,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const px=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(round(x),round(y),w,h)};
  const noise=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
  let art,ready,scratch;
  const sheets={};
  function load(){
    if(!ready){
      art=new Image();art.src='art/skyline.webp';
      ready=art.decode().catch(err=>{ready=null;throw err})
    }
    return ready
  }

  // Dusk is the painting itself. Day and night are recoloured once and blended over it.
  function gradient(y,mode){
    const f=y*4/716,n=y*6;
    if(mode==='night'){const glow=f**2.6;return [14+61*glow,19+41*glow,58+109*glow]}
    if(mode==='day')return [59+127*f,157+79*f,229+22*f];
    return [0,2,4].map(i=>parseInt(dusk.slice(n+i,n+i+2),16))
  }
  // Ordered dithering turns the smooth gradient into clean pixel bands.
  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function base(mode){
    const c=canvas(W,HORIZON),g=c.getContext('2d'),step=5;
    for(let band=0;band<HORIZON;band++)for(let i=0;i<4;i++){
      const y=clamp(Math.floor((band+(bayer[(band%4)*4+i]/16-.5)*step)/step)*step+2,0,HORIZON-1);
      const [r,a,b]=gradient(y,mode);g.fillStyle='rgb('+round(r)+','+round(a)+','+round(b)+')';
      for(let x=i;x<W;x+=4)g.fillRect(x,band,1,1)
    }
    return c
  }
  function recolour(k,data,mode,layer,y){
    const r=data[k],a=data[k+1],b=data[k+2],night=mode==='night';
    if(layer==='clouds'){
      const f=y*4/716,cloud=clamp((a-85-f*67)/78,.25,1),[R,G,B]=gradient(y,mode);
      const add=night?[36,16,43]:[112,59,16];
      data[k]=R+cloud*add[0];data[k+1]=G+cloud*add[1];data[k+2]=B+cloud*add[2];return
    }
    if(night){
      const lights=layer==='plants'?0:clamp((r+a-351)/84,0,1),mix=(p,q)=>p+(q-p)*lights;
      data[k]=mix(r*.35,r*1.1);data[k+1]=mix(a*.56,a*1.17);data[k+2]=mix(b*.73+9,b*1.2)
    }else{data[k]=r*.61+a*.29+16;data[k+1]=a*.67+b*.55+15;data[k+2]=b*.75+a*.32+42}
  }
  function sheet(mode){
    if(sheets[mode])return sheets[mode];
    const set={sky:base(mode)};
    layers.forEach((layer,n)=>{
      const c=canvas(W,H),g=c.getContext('2d');g.drawImage(art,0,-n*H);
      if(mode!=='dusk')try{
        const pixels=g.getImageData(0,0,W,H),data=pixels.data;
        for(let k=0;k<data.length;k+=4)if(data[k+3])recolour(k,data,mode,layer,Math.floor(k/4/W));
        g.putImageData(pixels,0,0)
      }catch{
        // Some browsers disallow canvas sampling for file:// URLs.
        g.globalCompositeOperation='source-atop';g.fillStyle=mode==='night'?'#121c5caa':'#7cc4ea66';g.fillRect(0,0,W,H)
      }
      set[layer]=c
    });
    return sheets[mode]=set
  }

  function disc(g,cx,cy,r,color){
    for(let y=-r;y<=r;y++){const d=round(Math.sqrt((r+.35)**2-y*y));px(g,cx-d,cy+y,2*d,1,color)}
  }
  const blend=(a,b,k)=>{
    const part=(c,i)=>parseInt(c.slice(i,i+2),16);
    return 'rgb('+[1,3,5].map(i=>round(part(a,i)+(part(b,i)-part(a,i))*k)).join()+')'
  };
  // --- A whole day, over and over, for the Arcade ---
  // Each stop is a number of seconds and the hour reached by then. The day opens at dusk
  // and lingers there; the quiet middle of the day and of the night pass faster.
  const DAY=[[0,17.55],[12,17.8],[24,19.1],[48,28.7],[64,31.3],[90,40],[100,41.55]];
  const LENGTH=DAY.at(-1)[0];
  function hourAt(seconds){
    const s=seconds%LENGTH,i=DAY.findIndex(([at])=>at>s),[a,from]=DAY[i-1],[b,to]=DAY[i];
    return (from+(to-from)*(s-a)/(b-a))%24
  }
  // Sun and moon rise on the left and set on the right, behind the city. Without an hour
  // they keep the place they have in the painting.
  function arc(hour,rise,set,x0,x1,low,high,bend){
    const f=((hour-rise+24)%24)/(set-rise);
    return f>1?null:{x:round(x0+(x1-x0)*f),y:round(low-(low-high)*Math.sin(Math.PI*f)**bend)}
  }
  const sunAt=hour=>hour===undefined?{x:317,y:107}:arc(hour,5.2,18.6,70,336,162,30,.68);
  const moonAt=hour=>hour===undefined?{x:317,y:101}:arc(hour,18.7,29.6,66,372,158,30,.6);
  function sun(g,t,light){
    const s=sunAt(light.hour),m=moonAt(light.hour),bright=clamp(light.day,0,1);
    g.save();
    if(s&&light.night<1){
      const {x,y}=s,alpha=light.hour===undefined?1-light.night:1;
      // Glow in stepped rings that breathe slowly.
      const breathe=round(Math.sin(t*.8)*1.6);
      for(const [r,a] of [[30,.1],[24,.13],[19,.18]]){g.globalAlpha=alpha*a;disc(g,x,y,r+breathe,blend('#ff9a6b','#fffbe0',bright))}
      g.globalAlpha=alpha;
      disc(g,x,y,12,blend('#ffe27c','#fffde0',bright));disc(g,x-1,y-2,9,blend('#ffef9c','#ffffff',bright))
    }
    if(m&&light.night>.72){
      const {x,y}=m,alpha=(light.night-.72)/.28;
      g.globalAlpha=alpha*.13;disc(g,x,y,20,'#98c4ff');disc(g,x,y,15,'#b9d8ff');g.globalAlpha=alpha;
      for(let j=-9;j<=9;j++){
        const edge=round(Math.sqrt(86-j*j)),cut=6-round(Math.sqrt(Math.max(0,74-(j+3)**2)));
        px(g,x-edge,y+j,Math.max(0,edge+Math.min(edge,cut)),1,'#fff6cf')
      }
    }
    g.restore()
  }
  function stars(g,t,light){
    g.save();
    for(let i=0;i<150;i++){
      const x=round(noise(i+1)*W),y=round(noise(i+71)**1.4*120);
      // At dusk only the highest ones show; the rest come out with the night.
      const power=Math.max(light.night,i<80?(1-light.day)*.85*(1-y/62):0);
      const twinkle=.45+.55*Math.sin(t*(1.1+noise(i)*2)+i*2.3);
      if(power*twinkle<.08)continue;
      g.globalAlpha=clamp(power*twinkle,0,1);
      px(g,x,y,1,1,i%3?'#e6ecff':'#fff0bf');
      if(i%13===0&&twinkle>.8){px(g,x-1,y,3,1,'#fffdf0');px(g,x,y-1,1,3,'#fffdf0')}
    }
    // A shooting star now and then.
    const cycle=t%17,n=Math.floor(t/17);
    if(cycle<.9&&light.day<.3){
      const x=90+noise(n+3)*230+cycle*62,y=10+noise(n+9)*32+cycle*24;
      for(let i=0;i<13;i++){g.globalAlpha=(1-i/13)*(1-cycle/.9);px(g,x-i*1.5,y-i*.58,i<2?2:1,1,'#fffbe0')}
    }
    g.restore()
  }
  // Clouds wrap round: the bank on the right edge continues into the one on the left.
  function clouds(g,source,t){
    const high=round(t*2.1)%W,low=round(t*1)%W;
    for(const x of [high,high-W])g.drawImage(source,0,0,W,108,x,0,W,108);
    for(const x of [low,low-W])g.drawImage(source,0,108,W,32,x,108,W,32)
  }
  function birds(g,t,show){
    g.globalAlpha=show;
    for(let f=0;f<2;f++){
      const span=W+90,x0=W+30-((t*(7+f*2.5)+f*210)%span),y0=52+f*27+Math.sin(t*.5+f)*4;
      for(let i=0;i<(f?4:6);i++){
        const x=x0+i*8+(i%2)*3,y=y0+Math.abs(i-2)*3,flap=Math.sin(t*9+i*1.7+f)>0;
        px(g,x-1,y,3,1,'#3a1d5c');px(g,x-3,y+(flap?-1:1),2,1,'#3a1d5c');px(g,x+2,y+(flap?-1:1),2,1,'#3a1d5c')
      }
    }
    g.globalAlpha=1
  }
  function plane(g,t){
    const x=(t*9)%(W+260)-60,y=27-x*.02;
    if(x>W+30)return;
    g.save();
    for(let i=0;i<30;i++){g.globalAlpha=.3*(1-i/30);px(g,x-6-i*2,y+1,2,1,'#fff0ea')}
    g.globalAlpha=1;
    px(g,x-4,y,9,2,'#efe6fa');px(g,x-5,y-2,2,3,'#c9b9ea');px(g,x-1,y+2,3,1,'#a897cf');px(g,x+4,y,1,1,'#6e86c9');
    if(t%1.1<.16)px(g,x,y+2,2,1,'#ff4a5c');if((t+.5)%1.1<.12)px(g,x-5,y-2,1,1,'#ffffff');
    g.restore()
  }
  // Each row of the river slides by itself; the result is cut to the river's own shape.
  function river(g,source,t,light){
    scratch??=canvas(W,60);
    const shine=(light.night>.5?moonAt(light.hour):sunAt(light.hour))?.x??-99;
    const top=155,q=scratch.getContext('2d');
    q.globalCompositeOperation='source-over';q.clearRect(0,0,W,60);
    for(let y=0;y<54;y++){
      const reach=1+y*.05,shift=round(Math.sin(t*1.5+y*.85)*reach+Math.sin(t*.6+y*.31)*.8);
      q.drawImage(source,0,top+y,W,1,shift,y,W,1)
    }
    for(let i=0;i<46;i++){
      const phase=t*(.5+noise(i)*.6)+noise(i+40)*9,life=phase%1,n=i+Math.floor(phase)*47;
      const x=214+noise(n)*158,y=3+noise(n+5)*48,near=Math.abs(x-shine)<12;
      q.globalAlpha=Math.sin(life*Math.PI)*(near?.95:.65);
      px(q,x,y,2+round(noise(n+2)*(y>20?5:2)),1,blend(near?'#fff3a6':'#ffc7a0','#ffffff',clamp(light.day,0,1)))
    }
    q.globalAlpha=1;
    // A lantern-lit sampan heads downstream, with a slower barge the other way.
    const s=(t*3.2)%150,bx=236+s,by=16+s*.09;
    px(q,bx-6,by+3,13,1,'#3b1c4d');px(q,bx-5,by+4,11,1,'#2a1440');px(q,bx-3,by,7,3,'#7a3f55');px(q,bx-2,by,5,1,'#b8654f');
    px(q,bx+5,by+1,1,2,'#3b1c4d');px(q,bx+5,by,1,1,t%2<1.85?'#fff3a0':'#ffb04a');
    q.globalAlpha=.55;for(let i=0;i<4;i++)px(q,bx+3+Math.sin(t*3+i)*1.4,by+5+i,3-i%2,1,'#ffd36b');
    for(let i=1;i<7;i++)px(q,bx-7-i*3,by+4+(i%2),2,1,'#ffe0c0');
    q.globalAlpha=1;
    const c=(t*1.5+60)%170,cx=386-c,cy=24-c*.075;
    px(q,cx-8,cy+2,17,2,'#43265f');px(q,cx+4,cy-1,4,3,'#5b3a78');px(q,cx+5,cy,1,1,'#ffe27c');px(q,cx-7,cy+1,9,1,'#a5506a');
    q.globalCompositeOperation='destination-in';q.drawImage(source,0,-top);
    g.drawImage(scratch,0,top)
  }
  // Windows switch on and off, a few at a time.
  function lights(g,source,t,show){
    windows.forEach(([x,y,w,h],i)=>{
      const period=9+noise(i)*16,phase=(t+noise(i+30)*period)%period;
      const off=phase<period*.24&&i%2===0||i%11===0&&Math.sin(t*23+i)>.55&&phase<1.4;
      if(off)g.drawImage(source,x,y,w,h,x,y,w,h)
    });
    // Aviation lights on the two tall towers.
    g.globalAlpha=show;
    if(t%2<1){px(g,85,69,1,1,'#ff3d52');px(g,85,70,1,1,'#ff8a7a')}
    if((t+1)%2<1)px(g,377,110,1,1,'#ff3d52')
  }
  function road(g,t,show){
    g.globalAlpha=show;
    // Traffic along the embankment, following its gentle slope.
    for(let i=0;i<17;i++){
      const out=i%2,f=((t*(.02+noise(i)*.013)+noise(i+8))%1),x=out?268+f*100:368-f*100;
      if(x>366)continue;
      px(g,x,169+(x-266)*.087+(out?1:0),2,1,out?'#ff5a4d':'#fff6b8')
    }
    for(let i=0;i<4;i++){const f=(t*.05+i/4)%1;px(g,238+f*28,165,1,1,i%2?'#ff6a55':'#fff6b8')}
    g.globalAlpha=1
  }
  function neon(g,t,show){
    const signs=[[108,192,16,'#7ffcf0'],[149,199,10,'#ff7af0'],[395,157,16,'#7ffcf0']];
    signs.forEach(([x,y,w,color],i)=>{
      const buzz=Math.sin(t*31+i*4)>.2&&(t+i*3.1)%7<.7;
      g.save();
      if(buzz){g.globalAlpha=.6*show;px(g,x,y,w,3,'#3b2a63')}
      else{g.globalAlpha=(.13+.07*Math.sin(t*2+i))*show;px(g,x-3,y-2,w+6,7,color);g.globalAlpha*=.8;px(g,x-1,y+5,w+2,5,color)}
      g.restore()
    })
  }
  // Leaves bend from their roots: rows further from the root travel further.
  const plots=[
    [0,150,56,85,235,3,1.1,0],[32,146,30,31,146,-2.2,1.5,2],[42,184,46,30,214,2,1.7,4],
    [56,212,64,23,235,2,1.3,1],[372,134,20,41,134,-2.4,1.4,3],[372,175,46,30,207,1.7,1.6,5],[372,205,24,30,205,-2.4,1.2,6]
  ];
  function plants(g,source,t){
    const gust=.65+.35*Math.sin(t*.37)+.25*Math.sin(t*.93+2);
    for(const [x,y,w,h,root,reach,speed,phase] of plots)for(let j=0;j<h;j++){
      const far=Math.abs(y+j-root)/h,shift=round(Math.sin(t*speed+phase-far*1.5)*Math.abs(reach)*far*gust);
      g.drawImage(source,x,y+j,w,1,x+shift,y+j,w,1)
    }
  }
  function cat(g,t){
    // The tail hangs over the wall and curls lazily; sometimes it flicks.
    const flick=t%9<1.1?2.4:1,ink='#1c0d24',rim='#6b2a3a';
    let x=360,y=212,angle=.5;
    const joints=[];
    for(let i=0;i<19;i++){
      joints.push([x,y]);
      angle+=.075+i*.0075+Math.sin(t*1.5*flick-i*.24)*.05*flick;
      x+=Math.cos(angle);y+=Math.sin(angle)
    }
    for(const [a,b] of joints)px(g,a+1,b-1,3,3,rim);
    for(const [a,b] of joints)px(g,a,b,3,3,ink);
    // An ear twitches.
    if(t%6.3<.14||(t+.3)%6.3<.12){px(g,355,187,3,2,'#ff9a5c');px(g,356,188,3,3,ink)}
  }
  function petals(g,t){
    for(let i=0;i<22;i++){
      const life=(t*(.035+noise(i)*.03)+noise(i+12))%1;
      const x=412-life*(170+noise(i+2)*230)+Math.sin(t*1.3+i)*5,y=168+life*70-Math.sin(life*7+i)*13;
      px(g,x,y,(t*3+i)%2<1?2:1,(t*3+i)%2<1?1:2,i%3?'#ff6fb8':'#ffb3da')
    }
  }

  // Paint one frame. The city view leaves out the rooftop in the foreground.
  function paint(g,t,light=none,rooftop=true){
    const modes=[['dusk',1],['day',light.day],['night',light.night]].filter(([mode,a])=>a>.001&&(mode!=='dusk'||Math.max(light.day,light.night)<.999));
    const each=(draw,show=1)=>{for(const [mode,a] of modes){g.globalAlpha=a*show;draw(sheet(mode))}g.globalAlpha=1};
    each(s=>g.drawImage(s.sky,0,0));
    stars(g,t,light);sun(g,t,light);
    if(light.dawn>.01){
      for(let y=66;y<HORIZON;y+=4){g.globalAlpha=light.dawn*.34*(y-62)/88;px(g,0,y,W,4,y<104?'#7de7fc':'#ffecb9')}
      g.globalAlpha=1
    }
    plane(g,t);
    each(s=>clouds(g,s.clouds,t+20));
    if(light.night<.7)birds(g,t,clamp((.7-light.night)/.4,0,1));
    each(s=>g.drawImage(s.front,0,0));
    each(s=>river(g,s.water,t,light));
    const lit=clamp((.65-light.day)/.4,0,1);
    if(lit){each(s=>lights(g,s.dim,t,lit),lit);road(g,t,lit);neon(g,t,lit)}
    if(rooftop){each(s=>plants(g,s.plants,t));cat(g,t);petals(g,t)}
  }

  // --- Arcade backdrop: whole screen pixels only, so every edge stays sharp ---
  function backdrop(){
    const scene=document.querySelector('.scene'),stage=document.querySelector('#backdrop'),g=stage.getContext('2d',{alpha:false});
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const body=document.body,frame=1000/24;
    let left=0,top=0,last=0,played=0,waiting=0,started=false;
    function fit(){
      const w=scene.clientWidth,h=scene.clientHeight,ratio=window.devicePixelRatio||1;
      if(!w||!h)return;
      const size=Math.max(1,Math.ceil(Math.max(w*ratio/W,h*ratio/H)-.02));
      const cols=Math.min(W,Math.ceil(w*ratio/size)),rows=Math.min(H,Math.ceil(h*ratio/size));
      // Upright screens look towards the sun, the river and the cat.
      left=round((W-cols)*(w<h?.84:.5));top=H-rows;
      if(stage.width!==cols||stage.height!==rows){stage.width=cols;stage.height=rows}
      stage.style.width=cols*size/ratio+'px';stage.style.height=rows*size/ratio+'px';
      if(started)draw(last||performance.now())
    }
    function draw(now){
      g.setTransform(1,0,0,1,-left,-top);
      // Without motion the scene stays at dusk, as painted.
      let light=none;
      if(!reduced.matches&&typeof cityLight!=='undefined'){const hour=api.hourAt(played);light={...cityLight.lighting(hour),hour}}
      paint(g,reduced.matches?4:now/1000,light)
    }
    const resting=()=>document.hidden||reduced.matches||body.classList.contains('exploring')||!!document.querySelector('dialog[open]');
    function tick(now){
      waiting=0;
      if(resting())return;
      // The day waits while the scene is hidden, so it never jumps ahead.
      if(now-last>=frame-2){played+=Math.min(.1,(now-last)/1000);last=now;draw(now)}
      waiting=requestAnimationFrame(tick)
    }
    function wake(){if(started&&!waiting&&!resting())waiting=requestAnimationFrame(tick)}
    load().then(()=>{started=true;fit();stage.classList.add('ready');wake()}).catch(()=>{});
    new ResizeObserver(fit).observe(scene);
    window.addEventListener('resize',fit);
    document.addEventListener('visibilitychange',wake);
    reduced.addEventListener('change',()=>{fit();wake()});
    new MutationObserver(wake).observe(body,{attributes:true,attributeFilter:['class']});
    for(const box of document.querySelectorAll('dialog'))box.addEventListener('close',wake)
  }
  const api={W,H,DAY,load,paint,backdrop,hourAt,sunAt,moonAt};
  return api
})();
if(typeof document!=='undefined')skyline.backdrop();
