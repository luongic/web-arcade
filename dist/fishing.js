// Fishing at the riverside: hold to cast, strike on the bite, then keep the fish inside
// the green bar. The rules run in fixed steps of 1/60 s, apart from any drawing.
const fishing=(()=>{
  const TRACK=568,FISH=20,LEVELS=10,BAR=128,TURNS=5;
  // Sudden dashes up or down: how often per second, how far, and how slowly at most.
  const DASH={often:.9,far:230,slow:30};
  // level: how hard it fights. swim: its habit. deep: shortest cast that reaches it.
  // when: only bites by day or by night. common: how often it turns up.
  const fish=[
    {id:'tilapia',name:['Cá rô phi','Tilapia'],level:15,swim:'mixed',size:[14,36],common:10,deep:0,shape:'round',tint:['#7f93a8','#5d6f8a','#e3e7de','#a7566c']},
    {id:'goby',name:['Cá bống','Goby'],level:24,swim:'sink',size:[8,22],common:9,deep:0,shape:'long',tint:['#c19158','#8a5f3f','#f6dfac','#e0ad62']},
    {id:'carp',name:['Cá chép','Carp'],level:30,swim:'mixed',size:[25,75],common:8,deep:.2,shape:'round',tint:['#e59a3c','#b7652f','#ffe3a0','#ea6440']},
    {id:'catfish',name:['Cá trê','Walking catfish'],level:42,swim:'smooth',size:[22,60],common:9,deep:.1,when:'night',shape:'whisker',tint:['#6b5a70','#463a55','#cdb6b6','#8d6f82']},
    {id:'gourami',name:['Cá tai tượng','Giant gourami'],level:45,swim:'float',size:[25,65],common:7,deep:.35,when:'day',shape:'round',tint:['#cf8fa0','#985a7c','#ffdcd0','#f0a860']},
    {id:'prawn',name:['Tôm càng xanh','Giant river prawn'],level:50,swim:'dart',size:[12,32],common:7,deep:.3,when:'night',shape:'prawn',tint:['#5aa9b8','#356f97','#bfeadb','#3e6fd0']},
    {id:'snakehead',name:['Cá lóc','Snakehead'],level:58,swim:'mixed',size:[30,85],common:6,deep:.4,shape:'long',tint:['#6f7d4c','#3f4c3c','#dcd9a5','#55663f']},
    {id:'pangasius',name:['Cá tra','Striped catfish'],level:66,swim:'smooth',size:[45,125],common:5,deep:.55,shape:'whisker',tint:['#7fa0b9','#51719a','#f0f3ee','#5a80a5']},
    {id:'redtail',name:['Cá lăng','Red-tailed catfish'],level:74,swim:'dart',size:[40,115],common:4,deep:.65,shape:'whisker',tint:['#7c7182','#554b68','#f3e6d3','#ef4b45']},
    {id:'barb',name:['Cá hô','Giant barb'],level:84,swim:'mixed',size:[110,260],common:1.6,deep:.85,shape:'round',tint:['#e6bd4d','#a97a35','#fff3b5','#c5533f']}
  ];
  const junk=[
    {id:'sandal',junk:true,name:['Dép tổ ong','Honeycomb sandal'],shape:'sandal',tint:['#f0b83f','#b97b32','#ffe89a','#6b4530']},
    {id:'can',junk:true,name:['Lon nước cũ','Old drink can'],shape:'can',tint:['#e24d58','#9d2f50','#ff9d92','#d9dce8']}
  ];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function restore(text){
    const log={};
    try{
      const data=JSON.parse(text)||{};
      for(const {id} of fish){
        const [n,best,star]=Array.isArray(data[id])?data[id]:[];
        if(Number.isInteger(n)&&n>0&&best>0)log[id]=[n,Math.round(best),clamp(Math.round(star)||0,0,3)]
      }
    }catch{}
    return log
  }
  // Everyone starts with a few casts; opening a project from its building earns another.
  const stock=text=>/^\d{1,6}$/.test(text??'')?Number(text):TURNS;
  function create(saved='',on=()=>{},random=Math.random,turns=TURNS){
    const between=(a,b)=>a+random()*(b-a);
    const s={turns,phase:'idle',time:0,power:0,hold:false,note:'',result:null,log:restore(saved),night:0,
      get busy(){return s.phase!=='idle'},
      get total(){return Object.values(s.log).reduce((sum,[n])=>sum+n,0)},
      get species(){return Object.keys(s.log).length},
      get level(){return Math.min(LEVELS,Math.floor(s.total/3))},
      press,release,drop,cancel,advance,choose,hook
    };
    let spare=0;
    function to(phase,note=''){s.phase=phase;s.time=0;s.note=note;on(phase,note)}
    function press(){
      if(s.phase==='idle'){
        if(s.turns<1)return;
        s.hold=true;s.power=0;to('charge')}
      else if(s.phase==='bite'){s.hold=true;strike()}
      else if(s.phase==='wait')to('idle');
      else if(s.phase==='reel')s.hold=true;
      // Ignore the taps left over from the fight, so the catch can be admired.
      else if(s.phase==='caught'&&s.time>.6)to('idle')
    }
    function release(){
      s.hold=false;
      if(s.phase==='charge'){s.turns--;to('cast')}
    }
    // Lose the grip without casting, for example when the window loses focus.
    function drop(){s.hold=false;if(s.phase==='charge')to('idle')}
    function cancel(){s.hold=false;if(s.busy)to('idle')}
    function choose(){
      if(random()<.1)return junk[Math.floor(random()*junk.length)];
      const pool=fish.filter(f=>s.power>=f.deep&&(!f.when||(f.when==='night')===s.night>.5));
      // A longer cast also makes the easy fish of the shallows less likely.
      const weight=f=>f.common*(1-.7*Math.max(0,s.power-f.deep));
      let pick=random()*pool.reduce((sum,f)=>sum+weight(f),0);
      return pool.find(f=>(pick-=weight(f))<0)??pool[0]
    }
    function strike(){
      const f=choose();
      if(f.junk){s.result={fish:f};to('caught')}else hook(f)
    }
    function hook(f){
      const bar=BAR+8*s.level;
      Object.assign(s,{fish:f,bar,barAt:TRACK-bar,barSpeed:0,at:TRACK-60,speed:0,drift:0,dash:0,
        goal:(100-f.level)/100*(TRACK-FISH),progress:.3,inside:true,perfect:true});
      to('reel')
    }
    // Each fish picks a new depth now and then; harder ones do so more often and faster.
    function swim(){
      const {level,swim:habit}=s.fish,floor=TRACK-FISH,smooth=habit==='smooth';
      if(random()<level*(smooth?20:1)/4000&&(!smooth||s.goal<0)){
        const below=floor-s.at,above=s.at,reach=Math.min(99,level+between(10,45))/100;
        s.goal=clamp(s.at+between(-above,below)*reach,0,floor)
      }
      // On top of its habit, every fish bolts at random, so its path cannot be learnt.
      if(random()<DASH.often/60){
        const far=between(.4,1)*DASH.far;
        let way=random()<.5?-1:1;
        if(s.at+way*far<0||s.at+way*far>floor)way=-way;
        s.goal=clamp(s.at+way*far,0,floor);s.dash=30
      }else if(s.dash>0)s.dash--;
      if(habit==='float')s.drift=Math.max(s.drift-.01,-1.5);
      if(habit==='sink')s.drift=Math.min(s.drift+.01,1.5);
      if(s.goal>=0&&Math.abs(s.at-s.goal)>3)s.speed+=((s.goal-s.at)/(between(10,30)+(s.dash>0?Math.min(DASH.slow,100-level):100-level))-s.speed)/5;
      else if(!smooth&&random()<level/2000)s.goal=s.at+(random()<.5?-between(50,100):between(50,100));
      else s.goal=-1;
      if(habit==='dart'&&random()<level/1000)s.goal=s.at+(random()<.5?-1:1)*between(50,100+level*2);
      if(s.goal>=0)s.goal=clamp(s.goal,0,floor);
      s.at=clamp(s.at+s.speed+s.drift,0,floor)
    }
    function fight(){
      swim();
      const middle=s.at+FISH/2;
      s.inside=middle>=s.barAt&&middle<=s.barAt+s.bar;
      // The bar rises while held, falls when let go, and bounces off the bottom.
      s.barSpeed+=(s.hold?-.25:.25)*(s.inside?.6:1);
      s.barAt+=s.barSpeed;
      const lowest=TRACK-s.bar;
      if(s.barAt>lowest){s.barAt=lowest;s.barSpeed=Math.abs(s.barSpeed)<.6?0:-s.barSpeed*2/3}
      if(s.barAt<0){s.barAt=0;s.barSpeed=0}
      // A short grace period lets the first-time player find the button.
      if(s.time<.8)return;
      s.progress=clamp(s.progress+(s.inside?.002:-.0024),0,1);
      if(!s.inside)s.perfect=false;
      if(s.progress>=1)land();
      else if(s.progress<=0){s.hold=false;to('idle','lost')}
    }
    function land(){
      const f=s.fish,share=clamp(s.power*.55+between(0,.5),0,1),[min,max]=f.size;
      const cm=Math.round(min+(max-min)*share),before=s.log[f.id];
      let star=share>.66?2:share>.33?1:0;
      if(s.perfect)star++;
      s.result={fish:f,cm,star,perfect:s.perfect,first:!before,record:!!before&&cm>before[1]};
      s.log[f.id]=[(before?.[0]??0)+1,Math.max(cm,before?.[1]??0),Math.max(star,before?.[2]??0)];
      s.hold=false;to('caught')
    }
    function tick(){
      s.time+=1/60;
      if(s.phase==='charge'){const wave=s.time%2;s.power=wave<1?wave:2-wave}
      else if(s.phase==='cast'){if(s.time>=.55){s.delay=between(1.4,5.5)-s.power;to('wait')}}
      else if(s.phase==='wait'){if(s.time>=s.delay)to('bite')}
      else if(s.phase==='bite'){if(s.time>=1){s.delay=between(1.4,4.5);to('wait','missed')}}
      else if(s.phase==='reel')fight()
    }
    function advance(dt,night=s.night){
      s.night=night;spare+=Math.min(dt,.1);
      while(spare>=1/60){spare-=1/60;tick()}
    }
    return s
  }

  // Pixel sprites. o outline, b body, d dark, l light, f fin or accent, w white, e eye, k barbel.
  const shapes={
    round:`......ooooo.........
....oofffffoo.......
..oobbbbbbbbbo...oo.
.obbbbdbbdbbbbo.ofo.
obebbbbdbbdbbbboffo.
obbbbdbbdbbdbbbbffo.
ollbbbbdbbdbbbboffo.
.olllbbbbbbbbbo.ofo.
..oolllllllloo...oo.
....oofffoo.........
......ooo...........`,
    long:`......ooooooooo.......
...oooffffffffooo..oo.
.oobbbbbbbbbbbbbbooffo
obebbdbbdbbdbbdbbbbffo
obbbbbdbbdbbdbbdbbbffo
ollllbbbbbbbbbbbbooffo
.oolllllllllllooo..oo.
...oooffooooffoo......
.....oo....oo.........`,
    whisker:`.......oooo...........
......offfo...........
...oooobbbboooooo..oo.
.oobbbbbbbbbbbbbbooffo
obebbbbbbbbbbdbbbbbffo
obbbbdbbbdbbbbbbbbbffo
kollllllllbbbbbbbooffo
k.kooolllllllloooo.oo.
.k..k.offoooffo.......
k...k..oo...oo........`,
    prawn:`k..k..................
.k..k.................
..k..kooooooo.........
kkkkoobbdbbdboo.......
...obebbdbbdbbdo......
..oobbbbdbbdbbdbo.....
.offo.lollollobbdo....
offo..o..o..o.obdbo...
ofo..o..o..o...obfffo.
.o..............offffo
.................oooo.`,
    sandal:`....oooooooooooooo....
..oobdbbdbbdbbdbbboo..
.obbdbbooooooobdbbbbo.
obdbbboffffffobbbdbbo.
obbdbbooooooobbdbbbbo.
.olllbdbbdbbdbbbbdblo.
..oooooooooooooooooo..`,
    can:`..ooooooo..
.offfffffo.
.obbbbbbdo.
.obllbbbdo.
.obllbbbdo.
.obbbwbbdo.
.obbwwwbdo.
.obbbwbbdo.
.offfffffo.
..ooooooo..`
  };
  const sprites=new Map();
  function sprite(f){
    if(sprites.has(f.id))return sprites.get(f.id);
    const rows=shapes[f.shape].split('\n'),tile=document.createElement('canvas'),g=tile.getContext('2d');
    tile.width=Math.max(...rows.map(r=>r.length));tile.height=rows.length;
    const [b,d,l,fin]=f.tint,ink={o:'#25162f',b,d,l,f:fin,w:'#ffffff',e:'#25162f',k:d};
    rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(ink[c]){g.fillStyle=ink[c];g.fillRect(x,y,1,1)}}));
    sprites.set(f.id,tile);return tile
  }
  // Show a fish in a page canvas.
  function show(canvas,f){
    const tile=sprite(f);canvas.width=tile.width;canvas.height=tile.height;canvas.getContext('2d').drawImage(tile,0,0)
  }
  const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const {north,south,bridges}=streets;
  // Where the water begins on the player's side of the river. side is 1 on the north bank,
  // with the water below on the screen, and -1 on the south bank, with the water above.
  const edge=(x,side)=>side>0?north(x)+19:south(x)-4;
  // Dark shapes under the water, so that good spots can be found while walking.
  function river(g,view,t){
    if(view.y+view.h<1300||view.y>1740)return;
    for(let i=0;i<14;i++){
      const way=i%2?1:-1,span=streets.width+80,x=((i*211+way*t*(9+i%4*4))%span+span)%span-40;
      if(x<view.x-20||x>view.x+view.w+20||bridges.some(b=>x>b.l-26&&x<b.r+26))continue;
      const y=north(x)+40+(south(x)-north(x)-62)*(i*47%100/100)+Math.sin(t*.8+i)*4;
      g.fillStyle='#1d1c4a70';
      g.beginPath();g.ellipse(x,y,9+i%3*3,3+i%3,0,0,Math.PI*2);g.fill();
      const tail=x-way*(11+i%3*3),wag=Math.sin(t*7+i)*2;
      g.beginPath();g.moveTo(tail+way*4,y);g.lineTo(tail-way*4,y-4+wag);g.lineTo(tail-way*4,y+4+wag);g.fill()
    }
  }
  // A signboard with a fish on it. Its foot is at 0, 0.
  function sign(g){
    box(g,-2,-22,4,24,'#3e2440');box(g,-1,-22,2,23,'#a4664f');
    box(g,-19,-42,38,22,'#3e2440');box(g,-18,-41,36,20,'#c98a55');box(g,-18,-41,36,2,'#f3c07f');box(g,-16,-37,32,14,'#ffe9bd');
    g.drawImage(sprite(fish[2]),-10,-36)
  }
  function line(g,x,y,u,v,sag,size,color){
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/size));
    for(let i=0;i<=n;i++){const k=i/n;box(g,x+(u-x)*k,y+(v-y)*k+Math.sin(k*Math.PI)*sag,size,size,color)}
  }
  function splash(g,x,y,t,size){
    for(let i=0;i<8;i++){
      const k=(t*1.9+i/8)%1,a=i*2.4;
      box(g,x+Math.cos(a)*size*k,y-Math.sin(k*Math.PI)*size*.8+Math.sin(a)*3,2,2,i%2?'#e6fbff':'#8fd6e3')
    }
  }
  // Rod, line, float, prompts and the fight, drawn over the finished city. Whatever the player has
  // to read keeps its size on the screen while they zoom.
  function draw(g,view,s,p,t){
    if(!s.busy)return;
    const {phase}=s,x=Math.round(p.x),y=Math.round(p.y),side=streets.shore(p)||1,water=edge(p.x+30,side);
    if(phase==='caught'){
      const f=s.result.fish,tile=sprite(f),rise=Math.min(1,s.time*4),w=tile.width*1.5,h=tile.height*1.5;
      townArt.steady(g,view,x,y-47*rise,()=>{
        const up=-15*rise;g.imageSmoothingEnabled=false;
        if(!f.junk)for(let i=0;i<8;i++){
          const a=i*Math.PI/4+t*.8,d=24+Math.sin(t*4+i)*3;box(g,Math.cos(a)*d-1,up+Math.sin(a)*d*.7-1,3,3,i%2?'#fff4b0':'#ffc94f')
        }
        g.drawImage(tile,Math.round(-w/2),Math.round(up-h/2),w,h)
      });
      return
    }
    const pull=phase==='reel'?Math.sin(t*22)*1.5:phase==='bite'?3:0;
    // The rod is held back while the power builds up, then points at the water.
    const raised=phase==='charge',tipX=x+(raised===side>0?20:24),tipY=y-(raised===side>0?47:23)+pull;
    line(g,x+8,y-14,tipX,tipY,phase==='reel'?-4:0,3,'#3a2135');line(g,x+8,y-15,tipX,tipY-1,phase==='reel'?-4:0,1,'#e5a55f');
    if(raised){
      townArt.steady(g,view,x,y-50,()=>{
        box(g,-25,-10,50,10,'#25162f');box(g,-23,-8,46,6,'#5b4883');
        box(g,-23,-8,46*s.power,6,s.power>.95?'#fff27a':s.power>.6?'#8ce06a':s.power>.3?'#ffc94f':'#ff7b54')
      });
      return
    }
    let fx=x+30,fy=water+side*(24+s.power*100);
    if(phase==='cast'){
      const k=Math.min(1,s.time/.55);fx=tipX+(fx-tipX)*k;fy=tipY+(fy-tipY)*k-Math.sin(k*Math.PI)*34
    }else if(phase==='reel'){
      fy+=(water+side*20-fy)*s.progress*.8;fx+=Math.sin(t*5)*5
    }else if(phase==='wait'){
      fy+=Math.sin(t*2.6)*1.5;
      const r=(t*.6)%1;g.strokeStyle='rgba(230,251,255,'+(.6*(1-r))+')';g.lineWidth=1;g.beginPath();g.ellipse(fx+1,fy+3,4+r*13,2+r*5,0,0,Math.PI*2);g.stroke()
    }
    line(g,tipX,tipY,fx,fy-3,phase==='wait'?9:0,1,'#fff6e0');
    if(phase==='bite'||phase==='reel')splash(g,fx,fy,t,phase==='bite'?12:15);
    if(phase!=='reel'){
      const sunk=phase==='bite'?3:0;
      box(g,fx-3,fy-5+sunk,7,9-sunk,'#25162f');box(g,fx-2,fy-4+sunk,5,4,'#f0485a');if(!sunk)box(g,fx-2,fy,5,3,'#fff6e0')
    }
    if(phase==='bite')townArt.steady(g,view,x,y-47,()=>{
      const b=-29-Math.round(Math.abs(Math.sin(s.time*12))*4);
      box(g,-6,b,12,29,'#25162f');box(g,-4,b+2,8,15,'#ffd83f');box(g,-4,b+20,8,7,'#ffd83f');box(g,-4,b+2,3,13,'#fff7b4')
    });
    if(phase==='reel')meter(g,view,s,x,y,t)
  }
  // Stands on the player's left, or on the right where the edge of the view is too close.
  function meter(g,view,s,x,y,t){
    const flip=x-40-39*view.normal/view.zoom<view.x-1;
    townArt.steady(g,view,flip?x+41:x-40,y+27,size=>gauge(g,s,flip?5:-34,-155,size*view.sy,t))
  }
  function gauge(g,s,left,top,pixel,t){
    const height=150,k=height/TRACK;
    // Moving parts land on whole screen pixels rather than whole city pixels.
    const fine=(a,b,w,h,c)=>{const q=v=>Math.round(v*pixel)/pixel;g.fillStyle=c;g.fillRect(a,q(b),w,q(h))};
    const shake=s.inside?0:Math.round(Math.sin(t*40));
    g.translate(shake,0);
    box(g,left-5,top-5,39,height+10,'#25162f');box(g,left-3,top-3,35,height+6,'#c98a55');box(g,left-3,top-3,35,2,'#f3c07f');
    box(g,left-1,top-1,20,height+2,'#25162f');
    for(let i=0;i<10;i++)box(g,left,top+i*15,18,15,['#74c6e2','#69badb','#5eaed4','#54a1cc','#4a94c4','#4187ba','#397aaf','#326da3','#2c6097','#27548a'][i]);
    fine(left+1,top+s.barAt*k,16,s.bar*k,s.inside?'#2f8f3d':'#4a7a4d');
    fine(left+2,top+s.barAt*k+1,14,s.bar*k-2,s.inside?'#8df05b':'#9dbf8e');
    fine(left+3,top+s.barAt*k+2,3,s.bar*k-4,s.inside?'#d3ff9c':'#c5d6b5');
    const fy=top+(s.at+FISH/2)*k;
    fine(left+2,fy-4,11,8,'#25162f');fine(left+12,fy-5,5,10,'#25162f');fine(left+1,fy-2,2,4,'#25162f');
    fine(left+3,fy-3,9,6,'#ff9d4d');fine(left+13,fy-4,3,8,'#ff7440');fine(left+4,fy+1,8,2,'#ffe3a0');fine(left+4,fy-2,2,2,'#25162f');
    box(g,left+21,top-1,9,height+2,'#25162f');
    const full=(height-2)*s.progress;
    fine(left+23,top+height-1-full,5,full,'hsl('+Math.round(s.progress*115)+' 85% 56%)')
  }
  return {TRACK,FISH,TURNS,stock,fish,junk,shapes,create,show,river,sign,draw}
})();
