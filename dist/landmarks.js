// The tall and the well-known buildings of the city, painted once each. Shapes follow photographs: Landmark 81 is a
// bundle of square tubes of different heights, Bitexco a lotus bud with a helipad on its side,
// and the Avengers tower has a glass spine, a sweeping arch and a landing deck. The university is
// three joined blocks seen from above its gate, and KOTITI a low stone block with a steel canopy.
// A picture starts at the middle of the foot of its tower: x to the right, y down.
const landmarks=(()=>{
  const {rect,oval,light,poly}=townArt;
  const ink='#1d1435';
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  // How far each picture reaches: left, right and up from the foot.
  const size={tower:[112,136,566],landmark:[78,78,536],bitexco:[86,100,432],tdtu:[284,284,208],kotiti:[122,114,148],pizzahut:[106,106,134],circlek:[104,104,140]};
  const DOWN=6;

  // --- Avengers tower. Corners are fractions of its width and height, read off the model ---
  const WIDE=560,TALL=500,LEFT=-100;
  const at=(u,v)=>[LEFT+u*WIDE,-v*TALL],shape=list=>list.map(([u,v])=>at(u,v));
  const deck={x:LEFT+.338*WIDE,y:-.664*TALL};
  function tower(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    // Walls in front hide the lights behind them.
    const dark=paint=>{l.globalCompositeOperation='destination-out';paint(l);l.globalCompositeOperation='source-over'};
    const wall=(points,fill)=>{poly(g,shape(points),fill);dark(q=>poly(q,shape(points),'#000'))};
    const thick=(points,size,...colors)=>{
      // A band along a line: dark edge first, then the lighter face.
      const run=shape(points),band=(q,s,c)=>{for(let i=1;i<run.length;i++){const [a,b]=run[i-1],[x,y]=run[i],n=Math.ceil(Math.hypot(x-a,y-b));for(let j=0;j<=n;j++)rect(q,a+(x-a)*j/n-s/2,b+(y-b)*j/n-s/2,s,s,c)}};
      colors.forEach((c,k)=>band(g,size-k*2,c));dark(q=>band(q,size,'#000'))
    };
    // Teal glass: a rounded spine on the left, a floor line every ten pixels, a blue band every sixth.
    const pane=(x,y)=>{
      const floor=((y%10)+10)%10,n=Math.floor(-y/10),d=x-LEFT;
      if(n%7===3&&floor<4)return floor===3?'#2f6fc4':d<5?'#a9d4ff':'#5fa6f2';
      if(floor===0)return '#2b7fa6';
      if(d<2)return '#d2f6fb';if(d<7)return '#9ae6f0';
      const cell=Math.floor((x+n*3)/9),k=hash(cell*7+n*13);
      if((x+n*3)%9===0&&d>12)return '#3f9dc0';
      return k>.8?'#a5ecf3':k>.5?'#74cfe2':k>.2?'#57b9d6':'#46a3c8'
    };
    const spill=(points,odds,colors)=>{
      // Lit offices behind the glass, floor by floor.
      const run=shape(points);
      poly(l,run,(x,y)=>{
        const n=Math.floor(-y/10),floor=((y%10)+10)%10,cell=Math.floor((x+n*5)/13),k=hash(cell*3+n*17);
        if(floor===0)return null;
        return k<odds?colors[Math.floor(k*97)%colors.length]:'#2c6f9a'
      })
    };
    const body=[[0,0],[0,1],[.026,1.004],[.045,.866],[.059,.83],[.087,.803],[.249,.808],[.262,.66],[.24,.6],[.03,0]];
    poly(g,shape([[-.006,0],[-.006,1.004],[.03,1.012],[.05,.866],[.064,.834],[.09,.81],[.27,.812],[.262,.655],[.246,.6],[.03,0]]),ink);
    poly(g,shape(body),pane);spill(body,.62,['#c8fbff','#9ff0ff','#ffe9b0','#e8fdff']);
    // Aerials on the very top.
    for(const [u,h] of [[.012,48],[.024,30]]){const [x,y]=at(u,1);r(x-1,y-h,3,h,ink);r(x,y-h,1,h,'#c4cadc')}
    r(at(.012,1)[0]-2,-TALL-52,5,6,ink);r(at(.012,1)[0]-1,-TALL-51,3,4,'#e8404c');glow(at(.012,1)[0]-1,-TALL-51,3,4,'#ff6a6a');

    // The fin sweeps down from the top and runs out as the roof of the penthouse.
    wall([[.02,1.012],[.07,.99],[.094,.85],[.127,.82],[.13,.798],[.084,.797],[.054,.826],[.04,.866]],ink);
    wall([[.027,1.004],[.064,.985],[.088,.848],[.122,.814],[.124,.804],[.088,.803],[.06,.831],[.046,.867]],(x,y)=>((y%17)+17)%17===0?'#7f88a6':x%9===0?'#a2aac2':'#b7bed2');
    thick([[.026,1.004],[.044,.867],[.058,.831],[.087,.804],[.12,.8]],7,ink,'#f2f5fd');
    wall([[.11,.822],[.255,.815],[.272,.802],[.272,.784],[.25,.793],[.1,.79]],ink);
    wall([[.115,.816],[.253,.81],[.267,.8],[.265,.79],[.25,.8],[.105,.797]],'#eef1fa');
    // Glass strip, dark cladding, a pale beam and the windows of the penthouse.
    wall([[.105,.796],[.249,.799],[.252,.78],[.11,.772]],'#6fd0e2');for(let x=at(.12,0)[0];x<at(.25,0)[0];x+=8)r(x,at(0,.797)[1],1,11,'#3f9dc0');
    poly(l,shape([[.105,.796],[.249,.799],[.252,.78],[.11,.772]]),'#ffe9b0');
    wall([[.11,.774],[.252,.782],[.256,.736],[.12,.728]],(x,y)=>((y%7)+7)%7===0?'#363c56':(x+100)%19===0?'#363c56':'#565e7a');
    wall([[.12,.72],[.236,.722],[.244,.674],[.11,.672]],'#6b738f');
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=at(.137+i*.024,0)[0],y=at(0,.714-j*.02)[1];r(x-1,y-1,12,10,'#454c67');r(x,y,10,8,'#2b3052');r(x+1,y+1,2,5,'#5f78a8');glow(x,y,10,8,i%2^j?'#ffdf9c':'#bfefff')}
    // The overhang above the deck, clad in dark ribs.
    wall([[.246,.81],[.268,.803],[.316,.756],[.309,.7],[.25,.7]],ink);
    wall([[.25,.8],[.267,.796],[.31,.754],[.304,.735],[.252,.742]],(x,y)=>(x-y)%6===0?'#4b526d':'#79819d');
    wall([[.252,.741],[.303,.734],[.302,.704],[.262,.7]],'#3a405c');
    wall([[.225,.7],[.262,.722],[.27,.7],[.25,.672],[.232,.674]],'#8c94ae');
    for(let i=0;i<5;i++){r(at(.262+i*.008,0)[0],at(0,.712)[1],3,2,'#ffe07a');glow(at(.262+i*.008,0)[0],at(0,.712)[1],3,2,'#fff3b0')}
    thick([[.098,.727],[.17,.731],[.255,.733],[.3,.728]],7,ink,'#dfe4f1');

    // Windows of the lower block stand in a dark grid under the arch.
    wall([[.031,0],[.031,.388],[.045,.436],[.073,.491],[.107,.554],[.13,.585],[.165,.58],[.21,0]],(x,y)=>{
      const i=(x-LEFT-18)%12,j=((y%13)+13)%13;
      return i<2||j<2?'#5b6280':i===2||j===2?'#141731':((x+y)%9<2&&j<8)?'#3f4d7d':'#242a4c'
    });
    poly(l,shape([[.031,.07],[.031,.388],[.045,.436],[.073,.491],[.107,.554],[.13,.585],[.165,.58],[.2,.07]]),(x,y)=>{
      const i=(x-LEFT-18)%12,j=((y%13)+13)%13,k=hash(Math.floor((x-LEFT-18)/12)*5+Math.floor(y/13)*11);
      return i<2||j<2?null:k>.52?(k>.97?'#ff7a6a':k>.8?'#fff0bd':'#ffd27a'):null
    });
    // Glass strip between the two piers, edged in sky blue.
    const strip=[[.15,.62],[.25,.632],[.262,.62],[.226,.59],[.322,.02],[.25,.02],[.166,.59]];
    poly(g,shape(strip),(x,y)=>{const f=((y%12)+12)%12;return f<1?'#1f6f94':f<2?'#c9f7fb':(x*3+y)%23<5?'#8fe3ee':(x+y)%11<4?'#4aaccb':'#3b94ba'});
    poly(l,shape(strip),(x,y)=>{const f=((y%12)+12)%12,k=hash(Math.floor(y/12)*3+Math.floor(x/16));return f<2?'#2c6f9a':k>.35?'#a9f4ff':'#ffe3a0'});
    wall([[.206,.592],[.224,.592],[.324,.02],[.306,.02]],(x,y)=>((y%36)+36)%36<2?'#2f62b0':'#5fa6f2');
    poly(l,shape([[.206,.592],[.224,.592],[.324,.02],[.306,.02]]),'#7ec0ff');
    // Outer pier, then the broad one that leans across the front.
    wall([[.22,.6],[.246,.606],[.345,.012],[.345,0],[.302,0],[.32,.03]],ink);
    wall([[.228,.6],[.242,.602],[.339,.012],[.339,.004],[.31,.004],[.327,.03]],(x,y)=>((y%22)+22)%22===0?'#8890ab':'#b6bdd2');
    wall([[.122,.565],[.146,.594],[.17,.604],[.174,.58],[.264,.02],[.264,0],[.198,0]],ink);
    wall([[.13,.562],[.147,.585],[.166,.597],[.168,.575],[.257,.02],[.255,.004],[.205,.004]],(x,y)=>{
      const v=-y/TALL,edge=LEFT+(.13+(.562-v)*.134)*WIDE,d=x-edge;
      return ((y%24)+24)%24===0?'#9aa2bc':d<3?'#ffffff':d<16?'#e6eaf5':d<21?'#cdd3e4':'#aab1c9'
    });
    // The arch rises along the grid and carries the ledge.
    thick([[.031,.002],[.031,.388],[.045,.436],[.073,.491],[.107,.554],[.149,.602],[.204,.644],[.272,.662]],10,ink,'#aab2ca','#eef1fa');
    wall([[-.014,.665],[.06,.673],[.2,.68],[.276,.672],[.276,.65],[.2,.644],[.06,.632],[-.014,.644]],ink);
    wall([[-.01,.66],[.06,.668],[.2,.675],[.272,.667],[.272,.66],[.2,.664],[.06,.655],[-.01,.65]],'#f3f6fd');
    wall([[-.01,.65],[.06,.655],[.2,.664],[.272,.66],[.27,.654],[.2,.65],[.06,.638],[-.01,.647]],'#5fa6f2');
    poly(l,shape([[-.01,.65],[.06,.655],[.2,.664],[.272,.66],[.27,.654],[.2,.65],[.06,.638],[-.01,.647]]),'#8fd0ff');
    // The landing deck with its ring.
    const [x,y]=[deck.x,deck.y+4];
    dark(q=>{oval(q,x,y,45,9,'#000');poly(q,[[x-42,y+2],[x+42,y+2],[x+34,y+12],[x+6,y+20],[x-20,y+26],[x-40,y+20]],'#000')});
    poly(g,[[x-42,y+2],[x+42,y+2],[x+34,y+12],[x+6,y+20],[x-20,y+26],[x-40,y+20]],ink);
    poly(g,[[x-39,y+3],[x+39,y+3],[x+31,y+10],[x+5,y+17],[x-20,y+23],[x-37,y+18]],(a,b)=>(a+b)%8===0?'#5a617d':'#8a92ad');
    oval(g,x,y,45,9,ink);oval(g,x,y-1,43,7.6,'#8a92ad');oval(g,x,y-2,41,6.6,'#d7dcea');oval(g,x,y-2,27,4.2,'#aab1c9');oval(g,x,y-2,24,3.4,'#e9ecf6');
    r(x-6,y-3,12,1,'#5fa6f2');r(x-6,y-4,2,3,'#5fa6f2');r(x+4,y-4,2,3,'#5fa6f2');
    for(let i=0;i<11;i++){const a=i/10*Math.PI,q=[x+Math.cos(a)*41,y+1+Math.sin(a)*5];r(q[0]-1,q[1],3,2,'#ffd25a');glow(q[0]-1,q[1],3,2,'#fff0a8');light(l,q[0],q[1],7,'#ffc84a88')}
    g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();g.ellipse(x+1,y-9,45,9,0,-1.7,1.5);g.stroke();
    for(const a of [-1.1,-.4,.4,1.1]){const q=[x+1+Math.cos(a)*45,y-9+Math.sin(a)*9];r(q[0],q[1],1,8,ink)}

    // The emblem: a pale ring round a navy disc, with the letter breaking out of it.
    const [cx,cy]=at(.079,.722);
    for(const [q,ring,disc,letter,edge] of [[g,'#f4f7ff','#22407c','#6bb0ff','#d5e9ff'],[l,'#eafcff','#1f56b4','#c4f0ff','#ffffff']]){
      oval(q,cx,cy,30,29,ink);oval(q,cx,cy,28,27,ring);oval(q,cx,cy,23,22,ink);oval(q,cx,cy,22,21,disc);
      const p=list=>list.map(([a,b])=>[cx+a,cy+b]);
      poly(q,p([[-9,-33],[10,-33],[13,14],[1,14],[0,7],[-14,7],[-23,30],[-37,30]]),ink);
      poly(q,p([[-7,-31],[8,-31],[11,12],[3,12],[2,-18],[-24,28],[-34,28]]),letter);
      poly(q,p([[-7,-31],[-4,-31],[-31,28],[-34,28]]),edge);
      poly(q,p([[-12,-1],[14,-6],[14,3],[-15,4]]),ink);poly(q,p([[-13,1],[13,-4],[13,1],[-14,3]]),letter);
      poly(q,p([[13,-9],[21,-2],[13,5]]),ink);poly(q,p([[14,-6],[19,-2],[14,2]]),letter)
    }

    // Lobby: a tall glass door under a red canopy, steps and planters.
    const [dx]=at(.092,0);
    dark(q=>rect(q,dx-8,-58,62,58,'#000'));r(dx-3,-52,52,52,ink);r(dx-1,-50,48,50,'#aab2ca');r(dx+2,-47,42,47,'#22305c');
    for(const [a,b] of [[4,18],[24,18]]){r(dx+a,-44,b,44,'#5f86b8');r(dx+a,-44,b,14,'#8fc3e6');r(dx+a+2,-42,3,30,'#d4f1ff');glow(dx+a,-44,b,44,'#ffe2a0');glow(dx+a,-44,b,14,'#fff6d2')}
    r(dx+22,-44,2,44,ink);r(dx+20,-22,1,7,'#fff3c0');r(dx+25,-22,1,7,'#fff3c0');
    r(dx-8,-58,62,10,ink);r(dx-6,-56,58,6,'#e8404c');r(dx-6,-56,58,2,'#ff8a86');r(dx-6,-50,58,1,'#9c2435');
    r(LEFT-6,-4,206,6,ink);r(LEFT-4,-3,202,3,'#d3d9e8');r(LEFT-4,-3,202,1,'#fff');
    r(dx-10,0,66,5,ink);r(dx-8,0,62,2,'#f3f6fd');r(dx-8,2,62,2,'#aab2ca')
  }

  // --- Landmark 81: tubes from the back to the front, each with its own top ---
  // Left, right, top, and how far down its bright strips reach up at night.
  const HIGH=492,tubes=[[-30,-13,.80,0],[-14,18,.848,0],[17,33,.62,0],[-46,-29,.585,.52],[32,46,.36,.34],[-16,16,.56,.5],[-46,-30,.31,.3],[-31,-14,.335,.32],[-15,16,.375,.365],[15,33,.23,.22]];
  function eighty(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c),foot=-34;
    // The crown: an open lattice with a needle.
    const [cl,cr,ct,cb]=[-14,2,-HIGH,-HIGH*.848];
    r(cl+6,ct-28,4,30,ink);r(cl+7,ct-28,2,30,'#e9eef9');r(cl-1,ct-1,cr-cl+2,cb-ct+2,ink);
    for(let y=ct;y<cb;y+=6){
      r(cl,y,cr-cl,4,'#50689c');r(cl+3,y,cr-cl-6,3,'#7f9ccc');r(cl,y,cr-cl,1,'#dfe9fa');
      glow(cl,y,cr-cl,1,'#ffffff');glow(cl+2,y+1,cr-cl-4,3,'#cfe6ff')
    }
    r(cl,ct,2,cb-ct,'#e4ecfa');r(cr-2,ct,2,cb-ct,'#aebfe0');glow(cl,ct,1,cb-ct,'#fff');glow(cr-1,ct,1,cb-ct,'#fff');
    tubes.forEach(([a,b,top,strip],n)=>{
      const t=-HIGH*top,w=b-a,tone=[['#7ea6d8','#6990c6'],['#86b0e0','#7099cf'],['#6f98cc','#5b82ba']][n%3];
      r(a-1,t-1,w+2,foot-t+1,ink);r(a,t,w,foot-t,tone[0]);
      for(let x=a+3;x<b-3;x+=4)r(x,t,1,foot-t,tone[1]);
      for(let y=t+5;y<foot;y+=7)r(a,y,w,1,'#4d73ab');
      // Reflected sky, drifting down across the glass.
      for(let y=Math.ceil(t)+6;y<foot-4;y++){const x=a+(((y*.55+n*9)%46)+46)%46-8;if(x>=a&&x<b-5)r(x,y,5,1,'#b7d6f4')}
      r(a,t,2,foot-t,'#cfe3f8');r(b-3,t,3,foot-t,'#456a9f');r(a,t,w,3,'#e6effb');r(a,t+3,w,1,'#456a9f');
      // At night: dots on the upper floors, bright strips lower down.
      const edge=strip?-HIGH*strip:foot;
      for(let y=t+5;y<edge-3;y+=6)for(let x=a+2;x<b-1;x+=4)glow(x,y,1,1,(x+y)%5?'#dfeaff':'#ffe7b8');
      if(strip)for(let x=a+2;x<b-2;x+=4){const up=edge+hash(x+n*7)*18;for(let y=up;y<foot-2;y++){const k=(y-up)/(foot-up);glow(x,y,2,1,k<.25?'#e8f1ff':k<.65?'#fff3d6':'#ffd98f')}}
      if(!strip)for(let i=0;i<w/4;i++){const y=t+20+hash(i+n)*(foot-t-60);glow(a+3+i*4,y,3,3,'#ffd98f')}
    });
    // The podium with its shops and name.
    r(-66,foot-2,132,38,ink);r(-64,foot,128,34,'#5c82b4');r(-64,foot,128,3,'#e6effb');r(-64,foot+3,128,9,'#2d3f73');
    g.save();l.save();
    for(const q of [g,l]){q.font='700 8px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=q===g?'#fff3d6':'#ffffff';q.fillText('LANDMARK 81',0,foot+8)}
    g.restore();l.restore();light(l,0,foot+8,46,'#8fc8ff55');
    for(let i=0;i<8;i++){const x=-62+i*16;if(i===3||i===4)continue;r(x,foot+14,13,18,ink);r(x+1,foot+15,11,17,'#83b6dd');r(x+1,foot+15,11,5,'#c9e8f8');glow(x+1,foot+15,11,17,i%3?'#ffdf9c':'#ffc98a');glow(x+1,foot+15,11,5,'#fff3c9');r(x+3,foot+25,3,7,['#ff7a7a','#ffd15c','#9fdc8a'][i%3]);r(x+7,foot+26,3,6,'#fff3dc')}
    r(-16,foot+12,32,24,ink);r(-14,foot+14,28,22,'#ffd772');r(-1,foot+14,2,22,'#8c6a3a');glow(-14,foot+14,28,22,'#fff0a8');glow(-1,foot+14,2,22,'#8c6a3a');r(-20,foot+10,40,5,ink);r(-19,foot+11,38,2,'#f3f6fd');
    r(-68,0,136,4,ink);r(-66,0,132,2,'#d3d9e8')
  }

  // --- Bitexco: a curved shell that narrows to a blade, with its second half and the helipad ---
  const BUD=404,curve=points=>v=>{
    const i=Math.max(1,points.findIndex(p=>p[0]>=v)),j=i<1||points[i]===undefined?points.length-1:i,[a,x]=points[j-1],[b,y]=points[j];
    return x+(y-x)*Math.min(1,Math.max(0,(v-a)/(b-a)))
  };
  const outer=curve([[0,-39],[.06,-45],[.16,-49],[.32,-51],[.48,-48],[.64,-44],[.8,-39],[.92,-36],[1,-34]]);
  const seam=curve([[0,24],[.14,24],[.3,24],[.45,21],[.6,14],[.69,8],[.72,11],[.8,6],[.92,-7],[1,-15]]);
  const inner=curve([[0,44],[.1,48],[.25,50],[.45,50],[.6,51],[.68,53]]);
  function bitexco(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    const ribs=(x,y,mid,w)=>{const d=(x-mid)/w;return (((y+Math.round(5*d*d))%6)+6)%6};
    // The darker half behind, up to the helipad.
    for(let y=-Math.round(BUD*.68);y<0;y++){
      const v=-y/BUD,a=Math.round(seam(v)),b=Math.round(inner(v));
      r(a,y,b-a+2,1,ink);
      for(let x=a;x<b;x++){
        const f=ribs(x,y,10,46),k=hash(Math.floor((x+99)/6)*3+Math.floor(y/6)*19);
        r(x,y,1,1,f===0?'#22384f':f===1?'#6f8ba2':x>b-4?'#2f4a63':x%6===0?'#35516b':k>.86?'#e0a45a':k>.6?'#4d6c86':'#41607a');
        if(f>1&&k>.4)glow(x,y,1,1,k>.8?'#ffe9b0':'#ffbe62')
      }
    }
    // The shell in front of it.
    for(let y=-BUD;y<0;y++){
      const v=-y/BUD,a=Math.round(outer(v)),b=Math.round(seam(v)),low=v<.12-.05*Math.max(0,(b-10-a)/80);
      r(a-2,y,b-a+3,1,ink);
      for(let x=a;x<b;x++){
        const f=ribs(x,y,-14,40),d=(x-a)/(b-a),k=hash(Math.floor((x+99)/7)*5+Math.floor(y/6)*23);
        const sky=Math.abs(d-.32-.12*Math.sin(v*7))<.09;
        const c=low?(f<2?'#4b3a48':k>.45?'#e6a65c':'#6d5a66'):f===0?'#3c607a':f===1?'#cfe5ee':d<.05?'#d9eef5':d<.14?'#a3cad9':d>.93?'#5a8198':sky?'#b4dbe6':x%7===0?'#6b98ae':k>.88?'#c3e6ee':k>.45?'#86b4c6':'#7aa9bd';
        r(x,y,1,1,c);
        if(low){if(f>1)glow(x,y,1,1,k>.4?'#ffd27a':'#ff9f4a')}
        else if(f>1&&k>.52&&v<.9)glow(x,y,1,1,k>.9?'#eafcff':k>.75?'#ffe3a0':'#7fc4e6');
        else if(f===1&&v>.72)glow(x,y,1,1,v>.9?'#d9ff9a':'#8ff0c0')
      }
    }
    // The blade at the top: a pale slanted face, cut at an angle.
    const face=[[-15,-BUD-2],[-7,-BUD*.92],[6,-BUD*.8],[17,-BUD*.7],[9,-BUD*.69],[-3,-BUD*.8],[-14,-BUD*.92],[-20,-BUD*.985]];
    poly(g,face.map(([x,y])=>[x+(x>-5?1:0),y]),(x,y)=>((x-y)%7+7)%7===0?'#8fb0be':'#d8e9ee');poly(l,face,(x,y)=>((x-y)%7+7)%7===0?'#fff':'#a8e6d8');
    poly(g,[[-36,-BUD-1],[-34,-BUD-9],[-14,-BUD-3],[-15,-BUD+1]],ink);poly(g,[[-34,-BUD-1],[-33,-BUD-7],[-16,-BUD-3],[-17,-BUD+1]],'#eef6fa');
    r(-26,-BUD-20,2,14,ink);r(-25,-BUD-20,1,14,'#dfe8f7');glow(-26,-BUD-21,3,3,'#ff6a6a');
    // The helipad.
    const [hx,hy]=[50,-Math.round(BUD*.69)];
    poly(g,[[hx-38,hy+3],[hx+36,hy+3],[hx+20,hy+12],[hx-8,hy+15],[hx-34,hy+12]],ink);poly(g,[[hx-34,hy+4],[hx+30,hy+4],[hx+17,hy+10],[hx-8,hy+12],[hx-31,hy+10]],'#6d8596');
    oval(g,hx,hy,41,8,ink);oval(g,hx,hy-1,39,6.6,'#f3f8fb');oval(g,hx,hy-1,36,5.6,'#9fb6c4');oval(g,hx,hy-1,18,3.2,'#f3f8fb');oval(g,hx,hy-1,16,2.4,'#9fb6c4');
    r(hx-4,hy-3,2,4,'#fff');r(hx+3,hy-3,2,4,'#fff');r(hx-3,hy-2,6,1,'#fff');
    for(let i=0;i<9;i++){const a=i/8*Math.PI,x=hx+Math.cos(a)*38,y=hy+Math.sin(a)*6;glow(x-1,y,2,2,i%2?'#fff':'#7dffb0');light(l,x,y,6,'#8fffc088')}
    r(hx+31,hy-20,2,20,ink);r(hx+33,hy-20,11,8,ink);r(hx+34,hy-19,9,6,'#e8303c');r(hx+37,hy-17,2,2,'#ffd84a');
    // The lobby curves round the foot and hides the lights behind it.
    l.clearRect(-50,-34,104,40);
    r(-46,-24,96,26,ink);r(-44,-22,92,22,'#4b3a48');r(-44,-22,92,2,'#e6d3c0');
    for(let i=0;i<9;i++){if(i===4)continue;const x=-42+i*10;r(x,-18,8,17,'#8fb6c4');r(x,-18,8,5,'#d8eef4');glow(x,-18,8,17,i%2?'#ffd58c':'#ffb86a');glow(x,-18,8,5,'#fff0bd')}
    r(-6,-20,16,22,ink);r(-4,-18,12,20,'#ffd772');r(1,-18,2,20,'#8c6a3a');glow(-4,-18,12,20,'#fff0a8');glow(1,-18,2,20,'#8c6a3a');
    r(-48,-33,100,12,ink);r(-46,-31,96,8,'#24405a');r(-46,-31,96,1,'#6f9ab8');
    for(const q of [g,l]){q.save();q.font='700 8px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=q===g?'#ffe9c0':'#ffffff';q.fillText('BITEXCO',2,-26.5);q.restore()}
    r(-50,0,104,4,ink);r(-48,0,100,2,'#e4d8d4')
  }

  // --- Ton Duc Thang University: block C in the middle with its glass tower behind, and blocks
  // A and B on both sides, which come forward from the links that join all three ---
  const mix=(a,b,t)=>a+(b-a)*t,wrap=(v,n)=>((v%n)+n)%n;
  function campus(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    // Both halves come from the same numbers: s is -1 on the left and 1 on the right.
    const side=(s,points)=>points.map(([x,y])=>[x*s,y]);
    // A block starts as a dark shape, which also hides the lights behind it.
    const block=points=>{poly(g,points,ink);l.globalCompositeOperation='destination-out';poly(l,points,'#000');l.globalCompositeOperation='source-over'};
    const both=(s,points,fill,lit)=>{
      const p=side(s,points),f=c=>typeof c==='function'?(x,y)=>c(s<0?-x-1:x,y):c;
      poly(g,p,f(fill));if(lit)poly(l,p,f(lit))
    };
    for(const s of [-1,1]){
      // The link behind: open corridors with white balustrades on every floor.
      block(side(s,[[48,-137],[124,-137],[124,-30],[48,-30]]));
      const row=y=>wrap(y+30,17),lamp=(x,y)=>hash(Math.floor(x/12)*3+Math.floor((y+30)/17)*7+s*5);
      both(s,[[50,-128],[122,-128],[122,-32],[50,-32]],(x,y)=>x%24<3?'#c3cade':row(y)<1?'#8d96b3':row(y)>10?(row(y)===11?'#ffffff':'#dfe4f0'):row(y)<3?'#39415f':x%12<5?'#5c6787':'#717d9f',
        (x,y)=>x%24<3||row(y)>10||row(y)<1?null:lamp(x,y)>.4?'#ffe0a0':'#5d6ba0');
      both(s,[[48,-135],[124,-135],[124,-129],[48,-129]],'#b9a898');both(s,[[48,-135],[124,-135],[124,-133],[48,-133]],'#e4d6c6');
      // The wing. Its long side faces the court and grows towards the viewer.
      block(side(s,[[110,-136],[157,-146],[281,-113],[281,-9],[202,4],[110,-32]]));
      const top=x=>mix(-130,-98,(x-112)/88),foot=x=>mix(-34,1,(x-112)/88),at=(x,y)=>(y-top(x))/(foot(x)-top(x))*6;
      both(s,[[112,-130],[200,-98],[200,1],[112,-34]],(x,y)=>{
        const v=at(x,y),f=v-Math.floor(v),bay=Math.floor((x-112)**1.06)%15;
        if(v<.16)return '#4f86d8';
        if(bay<2)return '#f4f6fb';
        return f<.1?'#98a1bb':f<.56?(f<.2?'#3b4362':bay>8?'#5a6688':'#6f7c9e'):f<.66?'#ffffff':'#dde2ee'
      },(x,y)=>{
        const v=at(x,y),f=v-Math.floor(v),bay=Math.floor((x-112)**1.06)%15,n=Math.floor((x-112)**1.06/15);
        return v<.16||bay<2||f<.1||f>.56?null:hash(n*5+Math.floor(v)*11+s)>.38?'#ffe3a6':'#55649c'
      });
      // The end of the wing: blue frame, white bands, and a strip of dark green glass.
      const high=x=>mix(-98,-106,(x-200)/79),low=x=>mix(1,-11,(x-200)/79),to=(x,y)=>(y-high(x))/(low(x)-high(x))*6;
      both(s,[[200,-98],[279,-106],[279,-11],[200,1]],(x,y)=>{
        const v=to(x,y),f=v-Math.floor(v),d=x-200;
        if(d<4||d>75||v<.3)return d<1||d>77?'#3a68b4':'#5f97e2';
        if(d<20)return f<.1?'#8fc0b4':d%8===4?'#2a5a58':(d+y)%9<2?'#4f9488':'#326e69';
        if(d<23||d>72)return '#eef1f8';
        if(f<.42)return f<.08?'#8893b0':(d-23)%12<2?'#eef1f8':(d-23)%12<5?'#86a9cc':'#4d6690';
        return f<.5?'#ffffff':f>.9?'#9fb4d8':'#dfe5f2'
      },(x,y)=>{
        const v=to(x,y),f=v-Math.floor(v),d=x-200,k=hash(Math.floor((d-23)/12)*7+Math.floor(v)*13+s*3);
        if(d<4||d>72||v<.3)return null;
        if(d<20)return f<.1||d%8===4?null:hash(Math.floor(v)+s)>.3?'#8ff0d8':'#3f8a86';
        return d<23||f>.42||f<.08||(d-23)%12<2?null:k>.4?'#fff0bf':'#5a6aa8'
      });
      // The roof: white with a blue edge, a ridge and rows of solar panels.
      both(s,[[110,-134],[157,-144],[281,-111],[281,-105],[200,-95],[110,-129]],'#4f86d8');
      both(s,[[114,-134],[157,-142],[276,-111],[200,-101]],(x,y)=>{
        const u=(x-114)/162,v=(y+142)/41,k=(x*.27-y);
        return u>.2&&u<.78&&Math.abs(v-.12-u*.72)<.15?(wrap(k,7)<1||x%13===0?'#a9b9d6':'#50638f'):(x+y*3)%37===0?'#cfd6e6':'#eef1f8'
      });
      both(s,[[157,-144],[281,-111],[281,-109],[157,-142]],'#ffffff')
    }
    // The tower of block C: teal glass between grey piers, under a white barrel roof.
    block([[-57,-192],[57,-192],[57,-72],[-57,-72]]);
    for(let x=-54;x<54;x++){const h=Math.round(Math.sqrt(1-(x/56)**2)*15);r(x,-190-h-2,1,h+4,ink);r(x,-190-h,1,h,x%12===0?'#c5cde0':h<8?'#dbe1ee':'#f7f9fd')}
    r(-56,-191,112,5,'#aab3ca');r(-56,-191,112,1,'#fff');
    for(const s of [-1,1]){
      const x=s<0?-55:33;r(x,-186,22,112,'#8f9bb9');r(s<0?x:x+20,-186,2,112,s<0?'#c9d1e4':'#66718f');
      for(let y=-181;y<-80;y+=13){r(x+3,y,16,8,'#3f5578');r(x+3,y,16,2,'#7f9fc4');r(x+10,y,2,8,'#8f9bb9');if(hash(y*3+s)>.35)glow(x+3,y,16,8,'#ffe6ac')}
    }
    for(let y=-186;y<-74;y++)for(let x=-33;x<33;x++){
      const f=wrap(y+186,10),c=wrap(x+33,11),k=hash(Math.floor((x+33)/11)*7+Math.floor((y+186)/10)*5),shine=wrap(x*2+y,61)<9;
      r(x,y,1,1,f<1||c<1?'#bfe6e2':c===5?'#3e8684':shine?'#8fd6cc':k>.75?'#69b9b0':k>.35?'#479a95':'#37827f');
      if(f>0&&c>0)glow(x,y,1,1,k>.62?'#ffedb8':k>.25?'#7fe6d8':'#2f7c80')
    }
    // Block C itself: its roof, then a curved front that bulges towards the viewer.
    block([[-60,-122],[60,-122],[91,-92],[91,2],[-91,2],[-91,-92]]);
    poly(g,[[-58,-120],[58,-120],[88,-91],[88,-84],[-88,-84],[-88,-91]],(x,y)=>Math.abs(x)<30&&y>-114&&y<-93?(wrap(x,10)<1||wrap(y,7)<1?'#a9b9d6':'#50638f'):y<-117?'#ffffff':(x*3+y)%41===0?'#d3d9e6':'#eceff6');
    const bow=x=>Math.round(6*(1-(x/88)**2));
    for(let x=-90;x<90;x++){
      const b=bow(x),edge=x<-88||x>87;
      r(x,-90+b,1,92,edge?ink:'#9ba6c2');if(edge)continue;
      r(x,-90+b,1,2,'#ffffff');r(x,-88+b,1,15,'#dfe4ef');r(x,-73+b,1,1,'#6d7896');
      // The band of green glass.
      const glass=Math.abs(x)<74;
      for(let y=-70;y<-34;y++){
        const f=wrap(y+70,9),c=wrap(x+74,8),k=hash(Math.floor((x+74)/8)*11+Math.floor((y+70)/9)*3);
        r(x,y+b,1,1,!glass?(f<4?'#4d6690':'#aeb8d0'):f<1||c<1?'#d3efe6':wrap(x+y*2,47)<8?'#86d3ba':k>.6?'#4fa18c':k>.3?'#3d8a7b':'#2f746a');
        if(glass&&f>0&&c>0)glow(x,y+b,1,1,k>.45?'#fff0b8':'#7fe0c4');else if(!glass&&f<4)glow(x,y+b,1,1,'#ffe0a0')
      }
      r(x,-34+b,1,5,'#c3cbde');r(x,-34+b,1,1,'#ffffff');r(x,-29+b,1,1,'#5f6a88');
      // The open hall on the ground floor.
      r(x,-28+b,1,24,wrap(x,26)<2?'#4a3f58':'#2f2a48');glow(x,-26+b,1,20,wrap(x,26)<2?'#a8743c':'#ffcf7c');
      r(x,-5+b,1,2,'#f0f2f8');r(x,-3+b,1,2,'#b4bdd2');r(x,-1+b,1,2,'#dfe4ef')
    }
    for(const x of [-84,-58,-32,26,52,78]){const b=bow(x+3);r(x-1,-29+b,9,26,ink);r(x,-29+b,7,25,'#aab4cd');r(x,-29+b,2,25,'#e6eaf4');l.clearRect(x-1,-29+b,9,26)}
    r(-13,-20,26,19,'#8c6a3a');r(-11,-18,10,17,'#9fd6e0');r(1,-18,10,17,'#9fd6e0');glow(-11,-18,10,17,'#fff3c4');glow(1,-18,10,17,'#fff3c4');
    // The name along the top, with the red and blue mark in front of it.
    const name='ĐẠI HỌC TÔN ĐỨC THẮNG';
    for(const [q,c] of [[g,'#d3222f'],[l,'#ff9a8c']]){
      q.save();q.font='800 9px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(name,9,-74.5);q.restore();
      rect(q,-69,-80,8,2,c);rect(q,-66,-80,2,9,c);rect(q,-63,-77,6,2,q===g?'#2a5fc0':'#8fb8ff');rect(q,-61,-77,2,6,q===g?'#2a5fc0':'#8fb8ff')
    }
  }

  // --- KOTITI: a low block of pale stone, bands of dark glass, a steel canopy and grey crescents ---
  // The letters are built from bars, so that they stay sharp. u is the size of one of them.
  function kotiti(q,x,y,u,blue,ring){
    const r=(a,b,w,h,c=blue)=>rect(q,x+a*u,y+b*u,w*u,h*u,c);
    r(0,0,2,8);r(2,3,1,2);r(3,2,1,2);r(4,0,2,2);r(3,4,1,2);r(4,6,2,2);
    q.strokeStyle=ring;q.lineWidth=2*u;q.beginPath();q.arc(x+11*u,y+4*u,3.7*u,0,Math.PI*2);q.stroke();
    for(const a of [16,26]){r(a,0,6,2);r(a+2,0,2,8)}
    r(23,0,2,8);r(33,0,2,8)
  }
  function institute(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    const stone=(x,y)=>wrap(y,11)===0?'#b9b4b6':hash(x*3.1+y*7.7)>.8?'#cbc6c6':hash(x*5.3+y*2.9)>.85?'#e9e5e2':'#dad5d3';
    const box=(a,b,w,h,fill)=>poly(g,[[a,b],[a+w,b],[a+w,b+h],[a,b+h]],fill);
    r(12,-145,72,30,ink);box(14,-143,68,28,stone);r(14,-143,68,2,'#f6f3f0');
    r(-110,-126,220,128,ink);box(-108,-124,216,124,stone);r(-108,-124,216,3,'#f6f3f0');r(106,-121,2,121,'#a9a3a8');
    // Three floors of windows between dark bands.
    const pane=(x,y,w,h,n)=>{
      r(x-1,y-1,w+2,h+2,ink);
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=wrap(i+j+n*13,34);r(x+i,y+j,1,1,k<4?'#b6dcef':j<h*.45?'#6fa3c6':k<15?'#4f83a8':'#41708f')}
      for(let i=Math.round(w/4);i<w-3;i+=Math.max(6,Math.round(w/4)))r(x+i,y,1,h,ink);
      r(x,y+Math.round(h*.55),w,1,ink);
      if(hash(n*3.3)>.25){glow(x,y,w,h,hash(n*7.1)>.6?'#e6f4ff':'#ffe9b4');for(let i=Math.round(w/4);i<w-3;i+=Math.max(6,Math.round(w/4)))glow(x+i,y,1,h,'#6a5a48');glow(x,y+Math.round(h*.55),w,1,'#6a5a48')}
      else glow(x,y,w,h,'#4a6296')
    };
    for(const y of [-76,-41]){r(-108,y,126,7,'#67626d');r(-108,y,126,1,'#8b8690')}
    [[-103,44],[-52,46],[2,16]].forEach(([x,w],i)=>{pane(x,-106,w,28,i);pane(x,-68,w,26,i+3);if(i)pane(x,-33,w,i>1?25:30,i+6)});
    // The crescents, cut into the stone.
    for(const p of [[[19,-106],[33,-102],[45,-89],[49,-73],[41,-83],[31,-92],[19,-95]],[[34,-106],[50,-96],[60,-78],[61,-62],[56,-47],[46,-36],[33,-29],[45,-42],[50,-57],[51,-72],[46,-88]],[[61,-44],[54,-30],[40,-19],[19,-13],[19,-22],[35,-24],[49,-33]]])poly(g,p,(x,y)=>wrap(y,11)===0?'#56515d':'#6b6671');
    // Slits on the right.
    for(const [i,[x,y,w,h]] of [[45,-106,5,21],[45,-71,5,20],[45,-36,5,20],[92,-96,9,6],[65,-83,13,6],[65,-50,13,6],[65,-16,13,6],[69,-134,8,6]].entries()){
      r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,'#4f83a8');r(x,y,w,2,'#a9d3e8');if(i%3)glow(x,y,w,h,'#ffe9b4')
    }
    // The entrance: pillars, a lit hall with the reception desk, and steps.
    r(-99,-36,46,36,ink);r(-97,-34,42,34,'#4a3f4c');r(-97,-34,42,3,'#2d2636');r(-82,-29,24,19,'#d9c8b0');for(const x of [-76,-69])r(x,-29,2,19,'#2d2636');
    glow(-97,-31,42,31,'#ffca78');glow(-82,-29,24,19,'#fff2cf');
    r(-80,-15,15,8,ink);r(-79,-14,13,6,'#fdfdff');r(-77,-12,9,2,'#2f4f9e');glow(-79,-14,13,6,'#ffffff');
    for(let i=0;i<3;i++){r(-97+i,-7+i*3,42,3,['#b9b3ba','#cfc9cd','#e6e1e2'][i]);r(-97+i,-7+i*3,42,1,'#f8f5f3')}l.clearRect(-97,-7,44,12);
    for(const x of [-108,-56]){r(x-1,-40,11,42,ink);box(x,-40,9,40,stone);r(x,-9,9,9,'#67626d');l.clearRect(x-1,-40,11,42)}
    // The glass canopy hangs from five steel rods.
    poly(g,[[-120,-50],[-44,-50],[-38,-40],[-120,-45]],ink);poly(g,[[-118,-49],[-46,-49],[-42,-43],[-118,-46]],(x,y)=>wrap(x,12)<2?'#2a2638':'#5e7f9a');r(-120,-51,77,2,'#3a3548');
    for(let i=0;i<5;i++){const x=-114+i*16;for(let k=0;k<=17;k++)r(x+k*.95,-52-k,2,1,k<16?'#55505f':ink);r(x+15,-71,3,3,ink)}
    for(let i=0;i<5;i++){r(-108+i*13,-43,3,1,'#fff3c4');light(l,-107+i*13,-40,9,'#ffd98a90')}
    // The sign on the roof line.
    kotiti(g,-102,-119,1,'#26358f','#2f9be0');kotiti(l,-102,-119,1,'#8fa8ff','#8fe0ff');light(l,-85,-115,26,'#7fa8ff50');
    // Clipped bushes, and the big letters in front of the glass.
    r(-52,-7,60,10,ink);r(-51,-6,58,8,'#4a4450');r(-51,-6,58,1,'#8b8690');l.clearRect(-52,-26,62,30);
    for(const [q,c] of [[g,'#e7c98a'],[l,'#ffe6a8']]){q.save();q.font='700 4.6px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText('Testing & Research Institute',-22,-1.6);q.restore()}
    kotiti(g,-48,-21.5,1.5,ink,ink);kotiti(g,-49,-22,1.5,'#2b3fae','#2fa3e6');kotiti(l,-49,-22,1.5,'#93acff','#8fe4ff');
    for(let i=0;i<9;i++){
      const x=18+i*11.5,w=6.5;l.clearRect(x-7,-10,14,14);
      oval(g,x,-3,w,6.5,ink);oval(g,x,-3.5,w-1,5.5,'#3f7a3c');oval(g,x-1,-5,w-2.5,3.5,'#66a64a');r(x-3,-7,3,1,'#a5d06a');r(x+1,-5,2,1,'#a5d06a')
    }
    r(-112,2,224,2,ink);r(-110,1,220,2,'#d8d2d2')
  }

  // Text on a sign, by day and lit at night.
  function words(g,l,text,x,y,font,day,night=day){
    for(const [q,c] of [[g,day],[l,night]]){q.save();q.font=font+' Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(text,x,y);q.restore()}
  }
  // --- Pizza Hut: the red roof with its raised cap, and a dining room behind large windows ---
  function pizza(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    // Walls of pale brick on a dark base.
    r(-90,-66,180,67,ink);
    for(let y=-64;y<0;y+=4)for(let x=-88,n=0;x<96;x+=8,n++){const a=x+((y/4)%2?-4:0),b=Math.max(-88,a),w=Math.min(88,a+8)-b;if(w<=0)break;r(b,y,w,4,'#c99a76');r(b,y,w-1,3,['#f3dcb8','#ecd0a8','#f7e5c6'][Math.floor(hash(n*3+y)*3)])}
    r(-88,-8,176,8,'#8f2430');r(-88,-8,176,1,'#d3525a');
    // Windows: lamps over the tables, guests and their pizzas.
    for(const [n,x] of [-82,-52,24,54].entries()){
      r(x-1,-47,29,36,ink);r(x,-46,27,34,'#fff3dc');r(x+2,-44,23,30,'#7a3b3a');r(x+2,-44,23,9,'#a04c42');
      glow(x+2,-44,23,30,'#ffc977');glow(x+2,-44,23,9,'#ffe7ae');
      r(x+13,-44,1,5,ink);r(x+10,-39,7,3,'#e8303c');r(x+11,-36,5,1,'#fff3c0');
      for(const [q,k] of [[g,1],[l,1]]){
        for(const s of [0,1]){const a=x+4+s*14;rect(q,a,-28,5,5,['#392a4e','#8a4b2f','#5b3427'][(n+s)%3]);rect(q,a+1,-26,3,4,'#ffcc93');rect(q,a-1,-22,7,8,['#4f86d8','#ffd04a','#5fd0c0','#ff9ac0'][(n*2+s)%4])}
        rect(q,x+3,-17,21,3,'#fff6e4');rect(q,x+9,-19,9,2,'#f2b13c');rect(q,x+11,-20,2,1,'#e0442f');rect(q,x+15,-20,2,1,'#e0442f')
      }
      r(x+2,-44,3,11,'#ffffff50');r(x-2,-12,31,3,'#fff3dc');r(x-2,-10,31,1,'#c99a76')
    }
    // The door between two lanterns.
    r(-19,-50,38,51,ink);r(-17,-48,34,48,'#e8303c');r(-17,-48,34,2,'#ff7f7a');
    for(const x of [-14,1]){r(x,-44,13,42,ink);r(x+1,-43,11,40,'#9fd0dc');r(x+1,-43,11,10,'#d9f1f4');glow(x+1,-43,11,40,'#ffdd94');glow(x+1,-43,11,10,'#fff3cc')}
    r(-3,-24,2,8,'#ffe59a');r(1,-24,2,8,'#ffe59a');r(-22,-1,44,4,ink);r(-20,-1,40,2,'#e6d6c8');
    for(const x of [-23,20]){r(x,-42,4,8,ink);r(x+1,-41,2,6,'#ffe59a');glow(x+1,-41,2,6,'#fff6cc');light(l,x+2,-38,14,'#ffcf7a90')}
    // Striped awning under the eaves.
    r(-92,-62,184,13,ink);for(let i=0;i<20;i++){const c=i%2?'#fff6e4':'#e8303c';r(-90+i*9,-60,9,8,c);r(-89+i*9,-52,7,2,c)}r(-90,-60,180,2,'#ffffff50');
    // The roof: wide eaves, steep red slopes, and the cap with its slanted windows.
    poly(g,[[-34,-130],[34,-130],[48,-106],[74,-98],[103,-66],[103,-59],[-103,-59],[-103,-66],[-74,-98],[-48,-106]],ink);
    const shade=(x,y)=>wrap(y,7)===0?'#a81c2a':wrap(x+(Math.floor(y/7)%2?6:0),12)===0?'#b9222f':x<-52-(y+98)*.4?'#f0525a':'#dd2c39';
    poly(g,[[-46,-103],[46,-103],[73,-96],[100,-66],[-100,-66],[-73,-96]],shade);
    r(-101,-66,202,5,'#8f1a28');r(-101,-66,202,1,'#ff8a86');
    poly(g,[[-32,-127],[32,-127],[45,-105],[-45,-105]],(x,y)=>y<-124?'#ff7f7a':y>-108?'#a81c2a':'#dd2c39');
    for(const [a,b] of [[-27,-11],[-8,8],[11,27]]){const p=[[a,-121],[b,-121],[b+Math.sign(a+b)*4,-110],[a+Math.sign(a+b)*4,-110]];poly(g,p,'#fff0c4');poly(l,p,'#ffe59a')}
    // Its name across the roof.
    words(g,l,'Pizza Hut',1.5,-79.5,'italic 900 25px',ink,'#5a1020');words(g,l,'Pizza Hut',0,-81,'italic 900 25px','#ffffff');
    light(l,-26,-82,40,'#ff8a7a50');light(l,26,-82,40,'#ff8a7a50');
    // Chimney of the oven.
    r(58,-118,13,24,ink);r(60,-116,9,20,'#b5705a');r(60,-110,9,1,'#8a4b45');r(60,-104,9,1,'#8a4b45');r(56,-121,17,5,ink);r(57,-120,15,3,'#d8b79c')
  }

  // --- Circle K: a bright shop that never closes, with its round mark over the red band ---
  function mark(q,x,y,size,back,front){
    // A red tile, a white ring and the letter inside.
    rect(q,x-size,y-size,size*2,size*2,back);
    q.strokeStyle=front;q.lineWidth=size*.17;q.beginPath();q.arc(x,y,size*.74,0,Math.PI*2);q.stroke();
    const p=list=>list.map(([a,b])=>[x+a*size,y+b*size]);
    q.fillStyle=front;for(const s of [p([[-.36,-.46],[-.12,-.46],[-.12,.46],[-.36,.46]]),p([[-.16,.02],[.2,-.46],[.48,-.46],[.1,.02],[.48,.46],[.2,.46]])]){q.beginPath();s.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));q.closePath();q.fill()}
  }
  function circle(g,l){
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c),glow=(x,y,w,h,c)=>rect(l,x,y,w,h,c);
    // Upper floor: grey panels, windows, and machines on the roof.
    for(const x of [-70,-44]){r(x,-136,21,14,ink);r(x+1,-135,19,12,'#cfd6e4');oval(g,x+10,-129,5,5,'#6f7c9c');oval(g,x+10,-129,2,2,ink)}
    r(-98,-124,196,125,ink);
    for(let y=-122;y<-66;y++)for(let x=-96;x<96;x++)r(x,y,1,1,wrap(y+122,14)===0||wrap(x+96,24)===0?'#a3abc2':hash(x*3.3+y*7.1)>.85?'#dfe4ee':'#d2d8e6');
    r(-98,-125,196,5,ink);r(-96,-124,192,3,'#f4f6fb');
    for(const [n,x] of [-86,-60,38,64].entries()){r(x-1,-111,23,31,ink);r(x,-110,21,29,'#5d87ad');r(x,-110,21,10,'#a5cfe6');r(x+10,-110,1,29,ink);for(let i=0;i<5;i++)r(x+2+i,-90-i*3,3,2,'#c4e2f2');glow(x,-110,21,29,n%3?'#ffe3a4':'#5a73a8');glow(x+10,-110,1,29,'#5a4a50')}
    // The round mark stands out from the wall.
    r(-27,-120,54,54,ink);for(const q of [g,l])mark(q,0,-93,25,'#e1251b','#ffffff');light(l,0,-93,48,'#ff6a5a60');
    // The red band with an orange stripe.
    r(-102,-69,204,23,ink);r(-100,-67,200,15,'#e1251b');r(-100,-67,200,2,'#ff7a66');r(-100,-52,200,4,'#ff8a1f');
    glow(-100,-67,200,15,'#f0352a');glow(-100,-52,200,4,'#ffa63d');
    words(g,l,'CIRCLE K',0,-59,'900 13px','#ffffff');words(g,l,'24/7',-76,-59,'900 10px','#ffe27a');words(g,l,'24/7',76,-59,'900 10px','#ffe27a');
    // The shop behind the glass: fridges, shelves and a counter with a steaming bun case.
    r(-96,-46,192,46,'#e9edf5');
    const goods=['#ff5d5d','#ffc93c','#4f9be8','#62c07a','#ff9d4d','#c98bff','#ffffff'];
    for(const [n,x,w] of [[0,-92,34],[1,-55,34],[2,21,34],[3,58,34]]){
      r(x-1,-44,w+2,42,ink);r(x,-43,w,40,n%3?'#f7f3e6':'#cfeaf6');glow(x,-43,w,40,n%3?'#fff4d0':'#dff6ff');
      for(const q of [g,l]){
        if(n===2){
          rect(q,x,-18,w,15,'#e1251b');rect(q,x,-18,w,2,'#ffb15a');rect(q,x+20,-29,11,11,'#8fa0b8');rect(q,x+21,-28,9,9,'#fff0b8');for(const a of [22,26])for(const b of [-26,-22])rect(q,x+a,b,3,2,'#f4d9ae');
          rect(q,x+7,-32,7,6,'#392a4e');rect(q,x+8,-29,5,5,'#ffcc93');rect(q,x+6,-24,9,6,'#e1251b');rect(q,x+2,-41,28,5,'#3a3350');for(let i=0;i<4;i++)rect(q,x+4+i*7,-40,4,3,goods[i])
        }else for(let j=0;j<4;j++){rect(q,x,-35+j*9,w,2,'#8fa0b8');for(let i=0;i<Math.floor(w/4);i++){const k=hash(i*3+j*7+n*19);if(k>.1)rect(q,x+1+i*4,-35+j*9-(k>.5?6:5),3,k>.5?6:5,goods[Math.floor(k*97)%7])}}
      }
      r(x,-43,w,1,'#ffffff');for(let i=0;i<9;i++)r(x+w-10-i,-42+i*3,3,3,'#ffffff38');r(x+Math.round(w/2),-43,1,40,'#5f6a88')
    }
    // Sliding doors with the red stripe people know from every branch.
    r(-18,-46,36,47,ink);for(const x of [-16,1]){r(x,-44,15,43,'#a9dcea');r(x,-44,15,12,'#dff5fa');r(x,-25,15,4,'#e1251b');r(x,-21,15,2,'#ff8a1f');glow(x,-44,15,43,'#f2fbff');glow(x,-25,15,4,'#ff5a4a');glow(x,-21,15,2,'#ffa63d')}
    r(-4,-30,2,10,'#fff');r(2,-30,2,10,'#fff');r(-22,-1,44,4,ink);r(-20,-1,40,2,'#c9cede');r(-98,-3,76,4,'#7a849e');r(22,-3,76,4,'#7a849e');
    light(l,0,-4,40,'#dff4ff60')
  }

  const painters={tower,landmark:eighty,bitexco,tdtu:campus,kotiti:institute,pizzahut:pizza,circlek:circle},made={};
  function picture(id){
    if(made[id])return made[id];
    const [left,right,up]=size[id];
    const sheet=()=>{const c=document.createElement('canvas');c.width=(left+right)*2;c.height=(up+DOWN)*2;return c};
    const [day,glow]=[sheet(),sheet()],[g,l]=[day,glow].map(c=>{const q=c.getContext('2d');q.scale(2,2);q.translate(left,up);return q});
    painters[id](g,l);
    return made[id]=townArt.tones(day,glow)
  }
  const paintAll=()=>Object.keys(painters).forEach(picture);
  // x and y are the middle of the foot of the tower.
  function draw(g,id,x,y,lighting){
    const [left,right,up]=size[id];
    townArt.toned(g,picture(id),x-left,y-up,left+right,up+DOWN,lighting)
  }
  // Whether a point, measured from the foot, lies on the tower itself. Checked on a small copy.
  const masks={};
  function hit(id,x,y){
    const [left,right,up]=size[id],w=(left+right)>>1,h=(up+DOWN)>>1,a=Math.floor((x+left)/2),b=Math.floor((y+up)/2);
    if(a<0||b<0||a>=w||b>=h)return false;
    if(!masks[id]){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(picture(id).day,0,0,w,h);masks[id]=g.getImageData(0,0,w,h).data
    }
    return masks[id][(b*w+a)*4+3]>90
  }
  return {size,picture,paintAll,draw,hit}
})();
