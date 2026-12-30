// The floor of the city, painted once at one canvas pixel per scene pixel: pavements,
// streets, alleys, parks, the river bed, both banks and the decks of the bridges.
const cityFloor=(()=>{
  const {rect,oval}=townArt,round=Math.round;
  const {width,half,junctions,roads,cells,terraces,alleys,bridges,banks,north,south}=streets;
  // The pavement meets the skyline at TOP. Trees fill the strip below the last street.
  const TOP=211,height=2990;
  let seed=428;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const sheet=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));return c};
  // A repeating piece of paving. Every other course is shifted by half a stone.
  function paving(g,{w,h,across,down,joint,tones,shine,mark}){
    const tile=sheet(w*across,h*down,q=>{
      rect(q,0,0,w*across,h*down,joint);
      for(let j=0;j<down;j++)for(let i=0;i<across;i++){
        const x=i*w+(j%2)*w/2,y=j*h,c=tones[rnd(tones.length)],worn=!rnd(8),a=rnd(w-6);
        for(const at of x+w>w*across?[x,x-w*across]:[x]){
          rect(q,at,y,w-1,h-1,c);rect(q,at+1,y,w-2,1,shine);
          if(worn)rect(q,at+2+a,y+h/2,3,1,mark)
        }
      }
    });
    return g.createPattern(tile,'repeat')
  }
  const styles={
    street:{w:18,h:8,across:12,down:20,joint:'#b67582',tones:['#eda78f','#edab92','#e8a08f','#eca691','#f1ae91','#e2a293'],shine:'#ffdbb65c',mark:'#b56d7575'},
    river:{w:24,h:12,across:10,down:14,joint:'#a98399',tones:['#d9b3b2','#d3adb0','#deb9b4','#cda8ae','#d8b1b6'],shine:'#fff0dc70',mark:'#a57f9580'},
    plaza:{w:20,h:20,across:10,down:8,joint:'#8f84a6',tones:['#b9afca','#c4bad3','#afa5c3','#bdb2cc'],shine:'#ffffff55',mark:'#8b81a480'},
    alley:{w:22,h:11,across:8,down:12,joint:'#6f5876',tones:['#a08aa4','#a891aa','#9a849f','#ac96ac'],shine:'#e9d6e640',mark:'#6d567480'}
  };
  function shape(g,points,fill){
    g.fillStyle=fill;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()
  }
  // Grass with a stone edge.
  function lawn(g,points){
    const middle=[0,1].map(k=>points.reduce((sum,p)=>sum+p[k],0)/points.length);
    const inset=d=>points.map(([x,y])=>{const a=middle[0]-x,b=middle[1]-y,n=Math.hypot(a,b);return [x+a/n*d*1.4,y+b/n*d*1.4]});
    shape(g,points,'#764b62');shape(g,inset(1.5),'#ffdeab');shape(g,inset(4),'#5d7a4a');shape(g,inset(5.5),'#88a95d');
    g.save();g.beginPath();inset(6).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
    for(let i=0;i<w*h/34;i++)rect(g,l+rnd(w),t+rnd(h),1+rnd(3),1,['#a5c26b','#6f9150','#b9d07a','#789a55'][rnd(4)]);
    for(let i=0;i<w*h/900;i++){const x=l+rnd(w),y=t+rnd(h),c=['#ff8fb0','#ffe27a','#fff3e0','#ff9d6b'][rnd(4)];rect(g,x,y,2,2,c);rect(g,x-1,y+2,1,2,'#5d7a4a')}
    g.restore()
  }
  function garden(g,x,y,w,h){
    rect(g,x-1,y-1,w+2,h+3,'#764b62');
    rect(g,x,y,w,h,'#ffdeab');rect(g,x+2,y+2,w-4,h-4,'#52634c');
    rect(g,x+3,y+5,w-6,h-8,'#88a95d')
  }

  // --- Water: one strip of ripples, bent along both banks column by column ---
  function river(g){
    const long=768,tall=240;
    const ripples=sheet(long,tall,q=>{
      const deep=q.createLinearGradient(0,0,0,tall);
      deep.addColorStop(0,'#2f3470');deep.addColorStop(.09,'#3d4f8f');deep.addColorStop(.35,'#4a6ea8');deep.addColorStop(.75,'#47639f');deep.addColorStop(1,'#3a4a86');
      q.fillStyle=deep;q.fillRect(0,0,long,tall);
      for(let i=0;i<1500;i++){
        const x=rnd(long),y=8+rnd(tall-12),w=4+rnd(22),h=1+(rnd(5)?0:1),c=['#fabcbb38','#657eca66','#58b4d74d','#ad84dc44','#2b397a66'][rnd(5)];
        rect(q,x,y,w,h,c);if(x+w>long)rect(q,x-long,y,w,h,c)
      }
    });
    g.imageSmoothingEnabled=false;
    for(let x=0;x<width;x+=2){const n=round(north(x)),s=round(south(x));g.drawImage(ripples,x%long,0,2,tall,x,n,2,s-n)}
    g.imageSmoothingEnabled=true
  }
  // The wall under the north bank faces the viewer. On the south side only its top shows.
  function embankment(g){
    for(let x=0;x<width;x+=2){
      const n=round(north(x)),s=round(south(x));
      rect(g,x,n+3,2,15,'#8b5869');rect(g,x,n+9,2,1,'#5d3a55');rect(g,x,n+3,2,2,'#5d3a55');
      if(x%24<2)rect(g,x,n+4,1,6,'#5d3a55');if((x+12)%24<2)rect(g,x,n+10,1,6,'#5d3a55');
      if(x%14<4)rect(g,x,n+12,2,2,'#a3707c');
      rect(g,x,n+16,2,3,'#3e2e51');rect(g,x,n+19,2,1,x%10<6?'#a9d4e6b0':'#6f9ccc80');
      rect(g,x,n-3,2,5,'#ffcd91');rect(g,x,n-3,2,1,'#fff0c4');rect(g,x,n+2,2,1,'#b97a72');
      rect(g,x,s-4,2,2,x%12<7?'#9fc9e080':'#5f86bc70');
      rect(g,x,s-2,2,5,'#ffcd91');rect(g,x,s-2,2,1,'#5d3a55');rect(g,x,s+3,2,1,'#b97a72')
    }
  }
  const spans=(x,room=0)=>bridges.some(b=>x>b.l-room&&x<b.r+room);
  function railings(g){
    for(const [bank,foot] of [[north,-2],[south,1]]){
      for(let x=0;x<width;x+=2)if(!spans(x,4)){const y=round(bank(x))+foot;for(const a of [16,8]){rect(g,x,y-a,2,2,'#543250');rect(g,x,y-a,2,1,'#8a5a72')}}
      for(let x=4;x<width;x+=18)if(!spans(x,6)){const y=round(bank(x))+foot;rect(g,x,y-18,3,20,'#49324a');rect(g,x-1,y-19,5,2,'#ffbd7b')}
    }
  }
  function decks(g){
    for(const b of bridges){
      const t=round(north(b.x))-4,e=round(south(b.x))+5,w=b.r-b.l;
      // Shadow on the water, piers with foam around them, then the deck itself.
      rect(g,b.r,t+22,16,e-t-26,'#1a1b4a70');rect(g,b.r+16,t+30,5,e-t-38,'#1a1b4a38');
      for(let y=t+62;y<e-24;y+=64)for(const s of [-1,1]){
        const x=s<0?b.l-15:b.r-1;
        rect(g,x-3,y+16,22,3,'#cfe9f280');rect(g,x-1,y-1,18,18,'#33254a');rect(g,x,y,16,12,'#c9b6c6');rect(g,x,y,16,3,'#f0e2ea');rect(g,x,y+12,16,4,'#8a7490')
      }
      rect(g,b.l-4,t,w+8,e-t,'#33254a');rect(g,b.l-2,t,w+4,e-t,'#cdb7c6');
      for(let y=t+8;y<e;y+=16){rect(g,b.l-2,y,w+4,1,'#a48aa4');rect(g,b.l-2,y+1,w+4,1,'#e8d8e2')}
    }
  }
  // Barriers along the edges of the decks, seen from above.
  function barriers(g){
    for(const b of bridges){
      const t=round(north(b.x))-6,e=round(south(b.x))+6,c=b.x<width/2?['#f3f1f8','#a9a4c0','#55496f']:['#7fc4b4','#3f8a86','#22495a'];
      for(const x of [b.l-3,b.r-2]){
        rect(g,x-1,t,7,e-t,c[2]);rect(g,x,t,5,e-t,c[1]);rect(g,x,t,2,e-t,c[0]);
        for(let y=t+4;y<e-3;y+=13){rect(g,x-1,y,7,4,c[2]);rect(g,x,y,5,2,c[0])}
      }
      // Joints where the deck meets the land.
      for(const y of [t+4,e-6]){rect(g,b.x-half+1,y,half*2-2,3,'#42385b');for(let x=b.x-half+2;x<b.x+half-4;x+=5)rect(g,x,y+1,3,1,'#c9b7c9')}
    }
  }

  // --- Streets. Every pass covers the whole network, so kerbs and lane edges join up at the
  // junctions instead of cutting across them ---
  function pave(g){
    const curves=junctions.flatMap(j=>[[-1,-1,'w','n'],[1,-1,'e','n'],[-1,1,'w','s'],[1,1,'e','s']]
      .filter(([,,a,b])=>j.legs[a]&&j.legs[b])
      .flatMap(([sx,sy])=>[[3,13],[6,7],[13,3]].map(([w,h])=>({
        x:sx>0?j.x+half:j.x-half-w,y:sy>0?j.y+half:j.y-half-h,w,h}))));
    const fill=(grow,color,list=roads)=>{
      for(const r of list){
        // Streets run off the edge of the city instead of ending in a kerb.
        const left=r.x<=6?0:Math.max(6,r.x-grow),right=r.x+r.w>=width-6?width:Math.min(width-6,r.x+r.w+grow);
        rect(g,left,r.y-grow,right-left,r.h+2*grow,color)
      }
    };
    const all=[...roads,...curves];
    fill(8,'#956279',all);fill(6,'#f4c1a8',all);
    for(const r of roads){
      for(let x=r.x+12;x<r.x+r.w;x+=19)for(const y of [r.y-6,r.y+r.h])rect(g,x,y,1,6,'#a86f80');
      for(let y=r.y+12;y<r.y+r.h;y+=19)for(const x of [r.x-6,r.x+r.w])if(x>6&&x<width-6)rect(g,x,y,6,1,'#a86f80')
    }
    for(const r of roads)rect(g,r.x,r.y-6,r.w,2,'#ffe1b2');
    fill(1,'#42385b',all);fill(0,'#655374',all);fill(-5,'#ffc9aa');fill(-6,'#655374');
    for(const r of roads)for(let i=0;i<r.w*r.h/42;i++){
      const x=r.x+rnd(r.w-5),y=r.y+rnd(r.h);
      rect(g,x,y,1+rnd(4),1,rnd(2)?'#42295231':'#ffd2ab29')
    }
    // Clear the lane edges inside each junction, then paint its markings.
    for(const j of junctions){
      for(const [leg,[ux,uy]] of Object.entries({n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]})){
        if(!j.legs[leg])continue;
        const x=j.x+ux*63,y=j.y+uy*63;
        if(ux){
          rect(g,x-13,y-46,26,92,'#665474');
          for(let a=-42;a<42;a+=10){rect(g,x-11,y+a,22,5,'#f8d5b5');rect(g,x-11,y+a+5,22,1,'#c29398')}
          // Stop line across the lane that enters the junction.
          rect(g,j.x+ux*78-1,ux<0?j.y+3:j.y-43,3,40,'#ffe1c0');
          for(const side of [-1,1])for(let i=0;i<5;i++)rect(g,x-11+i*5,y+side*56-2,4,3,'#ffd463')
        }else{
          rect(g,x-46,y-13,92,26,'#665474');
          for(let a=-42;a<42;a+=10){rect(g,x+a,y-11,5,21,'#f8d5b5');rect(g,x+a,y+10,5,1,'#c29398')}
          rect(g,uy>0?j.x+3:j.x-43,j.y+uy*78-1,40,3,'#ffe1c0');
          for(const side of [-1,1])for(let i=0;i<5;i++)rect(g,x+side*56-2,y-11+i*5,3,4,'#ffd463')
        }
      }
    }
    // Broken centre lines stop short of the crossings, and drains sit at the kerbs between them.
    const clear=(x,y,d=88)=>!junctions.some(j=>Math.abs(x-j.x)<d&&Math.abs(y-j.y)<d);
    for(const r of roads){
      if(r.w>r.h){
        const y=r.y+half;
        for(let x=r.x+8;x<r.x+r.w-17;x+=31)if(clear(x,y)&&clear(x+17,y)){rect(g,x,y-1,17,2,'#f4b780');rect(g,x,y+1,17,1,'#ae7782')}
        for(let x=r.x+130;x<r.x+r.w-60;x+=236)if(clear(x,y,120)){
          rect(g,x-7,r.y+2,14,6,'#302946');for(let i=0;i<6;i++)rect(g,x-6+i*2,r.y+3,1,4,'#91778b')
        }
      }else{
        const x=r.x+half;
        for(let y=r.y+8;y<r.y+r.h-17;y+=31)if(clear(x,y)&&clear(x,y+17))rect(g,x-1,y,2,17,'#f4b780')
      }
      // A manhole here and there.
      for(let i=0;i<Math.max(r.w,r.h)/420;i++){
        const x=r.w>r.h?r.x+40+rnd(r.w-80):r.x+half+(i%2?22:-22),y=r.w>r.h?r.y+half+(i%2?21:-21):r.y+40+rnd(r.h-80);
        if(clear(x,y,105)){oval(g,x,y,7,5,'#3d3355');oval(g,x,y,6,4,'#7a6788');rect(g,x-4,y-1,8,1,'#54466a');rect(g,x-3,y+1,6,1,'#54466a')}
      }
    }
  }
  function lots(g){
    for(const {l,r,y,depth} of terraces){const t=Math.max(TOP,y-depth-1);rect(g,l-1,t,r-l+2,y+3-t,'#4a3450');rect(g,l,y+2,r-l,2,'#8a5f74');rect(g,l,y+4,r-l,1,'#ffe0b050')}
    for(const [x,y] of cells){
      const t=Math.max(TOP,y-150);
      rect(g,x-109,t,218,y-86-t,'#6f4a5e');rect(g,x-107,t+1,214,y-86-t,'#789a55');
      for(let i=0;i<(y-90-t)*4;i++)rect(g,x-106+rnd(210),t+2+rnd(y-92-t),1+rnd(3),1,['#a5c26b','#6f9150','#8fb163'][rnd(3)]);
      garden(g,x-108,y-88,216,88);
      // Doorstep and paving in front of each entrance.
      rect(g,x-24,y-2,48,9,'#814963');rect(g,x-23,y-3,46,7,'#efae83');
      for(let j=0;j<3;j++)rect(g,x-23,y-2+j*3,46,1,'#ffe0a7');
      for(let j=0;j<5;j++)for(let a=0;a<7;a++)rect(g,x-24+7*a,y+7+7*j,6,6,(a+j)%2?'#ffd69c90':'#ffe2b464');
      for(let i=0;i<25;i++){
        const r=rnd(210)-105;
        if(Math.abs(r)>30)rect(g,x+r,y+5+rnd(30),2+rnd(2),2,['#e9737a','#f88753','#fff391','#c5746e'][rnd(4)])
      }
    }
  }
  // The square in front of the tower, with the team's emblem laid in stone.
  function plaza(g,fill){
    const x=1480,y=1452;
    rect(g,1336,1250,288,232,'#7d7196');rect(g,1338,1252,284,228,fill);
    for(const a of [1342,1614])rect(g,a,1256,4,220,'#7d7196');rect(g,1342,1470,276,4,'#7d7196');
    oval(g,x,y,46,17,'#5b5480');oval(g,x,y,44,15.5,'#e9e4f4');oval(g,x,y,39,13,'#3f5aa0');
    shape(g,[[x-26,y+10],[x-3,y-14],[x+9,y-14],[x+13,y+11],[x+4,y+11],[x+3,y+5],[x-9,y+5],[x-15,y+10]],'#dfeaff');
    shape(g,[[x-4,y+1],[x+3,y-7],[x+4,y+1]],'#3f5aa0')
  }
  function parks(g){
    // Lawns between the tower and the slanted banks.
    for(const s of [-1,1])lawn(g,[[1480+s*346,1270],[1480+s*158,1270],[1480+s*158,1458]]);
    // The square above the lake.
    lawn(g,[[1566,2134],[1654,2134],[1654,2226],[1566,2226]]);lawn(g,[[1686,2134],[1774,2134],[1774,2226],[1686,2226]]);
    // The wood along the southern edge.
    lawn(g,[[-12,2746],[width+12,2746],[width+12,height+20],[-12,height+20]])
  }
  function paint(g){
    const [street,quay,square,lane]=['street','river','plaza','alley'].map(name=>paving(g,styles[name]));
    rect(g,0,TOP,width,height-TOP,street);
    for(let i=0;i<1300;i++)rect(g,rnd(width),TOP+rnd(height-TOP),10+rnd(46),6+rnd(20),i%2?'#ffd9b010':'#8a4a6a12');
    shape(g,[[-60,1246],[width+60,1246],...[...banks.north].reverse()],quay);
    shape(g,[...banks.south,[width+60,1606],[-60,1606]],quay);
    rect(g,0,1245,width,2,'#a98399');rect(g,0,1605,width,2,'#a98399');
    for(const [x,y,u,v] of alleys){
      const across=y===v,l=across?x:x-23,t=across?y-21:y,w=across?u-x:46,h=across?43:v-y+2;
      rect(g,l-1,t-1,w+2,h+2,'#6f5876');rect(g,l,t,w,h,lane);
      // A gutter runs down the middle.
      if(across){rect(g,l,y-1,w,3,'#75607c');rect(g,l,y+2,w,1,'#c9b3c6');for(let a=l+30;a<l+w-12;a+=74){rect(g,a,y-3,9,7,'#4a3b5a');for(let i=0;i<4;i++)rect(g,a+1+i*2,y-2,1,5,'#8f7a94')}}
      else{rect(g,x-1,t,3,h,'#75607c');rect(g,x+2,t,1,h,'#c9b3c6')}
    }
    plaza(g,square);parks(g);lots(g);
    river(g);embankment(g);railings(g);decks(g);pave(g);barriers(g);
    // The top edge, where the pavement meets the skyline.
    for(const a of [14,6])rect(g,0,217-a,width,2,'#543250');
    for(let x=2;x<width;x+=18){rect(g,x,199,3,19,'#49324a');rect(g,x-1,199,5,2,'#ffbd7b')}
    rect(g,0,216,width,3,'#ffcd91');
    // Fallen petals and leaves.
    for(let i=0;i<900;i++){
      const x=rnd(width),y=TOP+8+rnd(height-TOP-260);
      if(!streets.onRoad({x,y})&&streets.free({x,y}))rect(g,x,y,2+rnd(2),2,['#e9737a','#f88753','#fff391','#c5746e','#8fae5f'][rnd(5)])
    }
  }
  let floor;
  const get=()=>floor??=sheet(width,height,paint);
  // Only what the camera sees is copied, which keeps large canvases cheap to draw.
  function draw(g,view,box=view){
    const l=Math.max(0,Math.floor(box.x)-1),t=Math.max(0,Math.floor(box.y)-1);
    const w=Math.min(width,Math.ceil(box.x+box.w)+1)-l,h=Math.min(height,Math.ceil(box.y+box.h)+1)-t;
    if(w>0&&h>0)g.drawImage(get(),l,t,w,h,l,t,w,h)
  }
  return {TOP,height,get,draw}
})();
