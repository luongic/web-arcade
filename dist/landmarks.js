// The three towers of the city, painted once each. Shapes follow photographs: Landmark 81 is a
// bundle of square tubes of different heights, Bitexco a lotus bud with a helipad on its side,
// and the Avengers tower has a glass spine, a sweeping arch and a landing deck.
// A picture starts at the middle of the foot of its tower: x to the right, y down.
const landmarks=(()=>{
  const {rect,oval,light,poly}=townArt;
  const ink='#1d1435';
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  // How far each picture reaches: left, right and up from the foot.
  const size={tower:[112,136,566],landmark:[78,78,536],bitexco:[86,100,432]};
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

  const painters={tower,landmark:eighty,bitexco},made={};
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
