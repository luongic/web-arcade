// Drawing coordinates are independent of device pixels. The pavement is baked once.
const townArt=(()=>{
  const shopRects=[
    [10,28,404,360],[431,1,392,389],[845,0,409,389],
    [24,417,363,389],[417,459,418,347],[846,415,402,392],
    [0,879,406,366],[413,808,423,437],[841,866,413,380],
    [0,0,184,176]
  ];
  const propRects=[
    [12,0,393,406],[409,0,428,404],[840,8,411,403],
    [138,418,124,409],[408,490,405,332],[844,415,384,412],
    [13,927,380,269],[400,920,442,258],[913,895,219,298]
  ];
  const heights=[159,169,161,175,150,168,159,179,157,172];
  const buildings=streets.doors.map((p,i)=>{
    const height=heights[i], width=Math.round(height*shopRects[i][2]/shopRects[i][3]);
    return {x:p.x,y:p.y-28,height,width,id:i}
  });
  function pickBuilding(p){
    return buildings.findIndex(b=>Math.abs(p.x-b.x)<b.width/2+3 && p.y>b.y-b.height && p.y<=b.y+4)
  }
  function bitmap(src){
    const img=new Image();img.src='art/'+src+'.webp';return img
  }
  let sky=bitmap('saigon');
  let stores,props,traffic,ready;
  function load(){
    if(!ready){
      // A failed image never decodes again, so a retry needs a new one.
      if(sky.complete&&!sky.naturalWidth)sky=bitmap('saigon');
      stores=bitmap('shops');props=bitmap('props');traffic=bitmap('traffic');
      ready=Promise.all([stores,props,sky,traffic].map(im=>im.decode())).catch(err=>{ready=null;throw err});
    }
    return ready
  }
  const {rows,columns,cells,parks,avenues,crossings,junctions,roads,half,width:cityWidth,bounds}=streets;
  const quay=bounds.b+18,bakedHeight=quay+330;
  const round=Math.round;
  function rect(g,x,y,w,h,c){
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function oval(g,x,y,w,h,c){
    g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,Math.PI*2);g.fill()
  }
  function light(g,x,y,r,color){
    const gradient=g.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'#ff904400');
    g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function image(g,sheet,region,x,y,h,flip=false){
    const w=Math.round(region[2]*h/region[3]);
    if(flip){g.save();g.translate(round(x),0);g.scale(-1,1);x=0}
    g.drawImage(sheet,...region,round(x-w/2),round(y-h),w,h);
    if(flip)g.restore()
  }
  function prop(g,i,x,y,h,flip=false){
    image(g,props,propRects[i],x,y,h,flip)
  }
  function garden(g,x,y,width,height){
    rect(g,x-1,y-1,width+2,height+3,'#764b62');
    rect(g,x,y,width,height,'#ffdeab');rect(g,x+2,y+2,width-4,height-4,'#52634c');
    rect(g,x+3,y+5,width-6,height-8,'#88a95d')
  }
  // Every pass covers the whole network, so kerbs and lane edges join up at the
  // junctions instead of cutting across them.
  function paveRoads(g,rnd){
    const curves=junctions.flatMap(j=>[[-1,-1,'w','n'],[1,-1,'e','n'],[-1,1,'w','s'],[1,1,'e','s']]
      .filter(([,,a,b])=>j.legs[a]&&j.legs[b])
      .flatMap(([sx,sy])=>[[3,13],[6,7],[13,3]].map(([w,h])=>({
        x:sx>0?j.x+half:j.x-half-w,y:sy>0?j.y+half:j.y-half-h,w,h}))));
    const fill=(grow,color,list=roads)=>{
      for(const r of list){
        // Streets run off the edge of the city instead of ending in a kerb.
        const l=Math.max(6,r.x-grow),e=Math.min(cityWidth-6,r.x+r.w+grow);
        const left=r.x<=6?6:l,right=r.x+r.w>=cityWidth-6?cityWidth-6:e;
        rect(g,left,r.y-grow,right-left,r.h+2*grow,color)
      }
    };
    const all=[...roads,...curves];
    fill(8,'#956279',all);fill(6,'#f4c1a8',all);
    for(const r of roads){
      for(let x=r.x+12;x<r.x+r.w;x+=19)for(const y of [r.y-6,r.y+r.h])rect(g,x,y,1,6,'#a86f80');
      for(let y=r.y+12;y<r.y+r.h;y+=19)for(const x of [r.x-6,r.x+r.w])if(x>6&&x<cityWidth-6)rect(g,x,y,6,1,'#a86f80')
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
    // Broken centre lines stop short of the crossings.
    const clear=(x,y)=>!junctions.some(j=>Math.abs(x-j.x)<88&&Math.abs(y-j.y)<88);
    for(const r of roads){
      if(r.w>r.h){
        const y=r.y+half;
        for(let x=r.x+8;x<r.x+r.w-17;x+=31)if(clear(x,y)&&clear(x+17,y)){rect(g,x,y-1,17,2,'#f4b780');rect(g,x,y+1,17,1,'#ae7782')}
        for(const c of columns)if(c>r.x&&c<r.x+r.w){
          rect(g,c-85,r.y+2,14,6,'#302946');for(let i=0;i<6;i++)rect(g,c-84+i*2,r.y+3,1,4,'#91778b')
        }
      }else{
        const x=r.x+half;
        for(let y=r.y+8;y<r.y+r.h-17;y+=31)if(clear(x,y)&&clear(x,y+17))rect(g,x-1,y,2,17,'#f4b780')
      }
    }
  }
  // Parks are painted at double resolution, like the shops, then shaded with the ground.
  const parkLayers=[];
  function parkLayer(i){
    if(parkLayers[i])return parkLayers[i];
    const {x:cx,top,bottom,water:w,lake}=parks[i],h=bottom-top;
    const tile=document.createElement('canvas');tile.width=580;tile.height=(h+80)*2;
    const g=tile.getContext('2d');g.scale(2,2);g.translate(145-cx,60-top);
    let seed=77+i;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const l=cx-108;
    rect(g,l-1,top-1,218,h+3,'#764b62');rect(g,l,top,216,h,'#ffdeab');rect(g,l+3,top+3,210,h-6,'#52634c');rect(g,l+4,top+4,208,h-8,'#88a95d');
    for(let n=0;n<h*3;n++)rect(g,l+6+rnd(202),top+6+rnd(h-13),1+rnd(3),1,['#a5c26b','#6f9150','#b9d07a','#789a55'][rnd(4)]);
    // Sandy paths lead to the water from every side and circle it.
    const sand='#f3cf9c',edge='#c79a78';
    const band=(x,y,a,b)=>{rect(g,x-1,y-1,a+2,b+2,edge);rect(g,x,y,a,b,sand)};
    band(cx-12,top,24,h);band(l,w.y-9,216,18);
    oval(g,w.x,w.y,w.rx+17,w.ry+15,edge);oval(g,w.x,w.y,w.rx+16,w.ry+14,sand);
    rect(g,cx-11,top,22,h,sand);rect(g,l,w.y-8,216,16,sand);
    oval(g,w.x,w.y+2,w.rx+5,w.ry+5,'#7b5a72');oval(g,w.x,w.y,w.rx+5,w.ry+4,'#f0c6b0');
    oval(g,w.x,w.y,w.rx,w.ry,'#2f6f9d');oval(g,w.x,w.y+2,w.rx-3,w.ry-4,'#4b9fc4');
    for(let n=0;n<w.rx;n++){
      const a=rnd(628)/100,d=rnd(80)/100;
      rect(g,w.x+Math.cos(a)*d*w.rx,w.y+Math.sin(a)*d*w.ry,4+rnd(7),1,rnd(2)?'#8fd6e3':'#3b86b2')
    }
    if(lake){
      for(const [dx,dy,s] of [[-44,14,7],[-34,22,5],[40,-18,7],[50,-10,5],[8,30,6]]){
        oval(g,w.x+dx,w.y+dy,s,s*.55,'#3f8f58');rect(g,w.x+dx-1,w.y+dy-3,4,3,'#ff9cc0');rect(g,w.x+dx,w.y+dy-3,2,2,'#fff0c2')
      }
    }else{
      // Stone fountain.
      oval(g,w.x,w.y+4,15,7,'#7b5a72');oval(g,w.x,w.y+2,15,7,'#e9c0b0');oval(g,w.x,w.y+1,12,5,'#8fd6e3');
      rect(g,w.x-3,w.y-17,6,18,'#a87889');rect(g,w.x-2,w.y-17,3,18,'#f0c6b0');
      oval(g,w.x,w.y-17,9,4,'#a87889');oval(g,w.x,w.y-18,9,4,'#f0c6b0');oval(g,w.x,w.y-18,6,2,'#c9f3f2')
    }
    if(lake){
      prop(g,1,cx-72,top+86,100);prop(g,2,cx+72,top+88,96);
      prop(g,0,cx-88,bottom-22,84);prop(g,0,cx+90,bottom-24,84,true);
      prop(g,6,cx-44,bottom-38,27);prop(g,8,cx-70,bottom-30,19);prop(g,5,cx+48,bottom-26,48);
      for(const x of [-88,-52,52,88])prop(g,7,cx+x,bottom-3,23)
    }else{
      prop(g,1,cx-80,top+58,82);prop(g,2,cx+80,top+60,82);
      prop(g,6,cx-72,bottom-24,25);prop(g,6,cx+72,bottom-24,25);
      for(const x of [-88,-52,52,88])prop(g,7,cx+x,bottom-2,22)
    }
    return parkLayers[i]=tile
  }
  function drawParks(g,view){
    parks.forEach((p,i)=>{
      if(p.top-70>view.y+view.h||p.bottom+30<view.y||p.x+150<view.x||p.x-150>view.x+view.w)return;
      const tile=parkLayer(i);g.drawImage(tile,p.x-145,p.top-60,290,tile.height/2)
    })
  }
  function pavement(g){
    let seed=428;
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    // Canal and stone embankment.
    const water=g.createLinearGradient(0,quay-30,0,bakedHeight);
    water.addColorStop(0,'#473c75');water.addColorStop(.38,'#4d699e');water.addColorStop(1,'#26234a');
    rect(g,-800,213,cityWidth+1600,bakedHeight-213,water);
    for(let i=0;i<9500;i++)rect(g,rnd(cityWidth+1500)-750,rnd(bakedHeight-230)+215,4+rnd(22),1+rnd(2),['#fabcbb55','#657eca77','#58b4d742','#ad84dc55'][rnd(4)]);
    for(const x of [0,cityWidth-5]){
      rect(g,x-5,212,15,quay-192,'#443151');rect(g,x-3,212,12,quay-205,'#9f6684');
      for(let i=0;i<quay-210;i+=14)rect(g,x-3,214+i,10,12,'#d89697')
    }
    // Bricks, cream edging, storm drains and two traffic lanes.
    rect(g,5,211,cityWidth-10,quay-209,'#b67582');
    const tiles=['#eda78f','#edab92','#e8a08f','#eca691','#f1ae91','#e2a293'];
    for(let y=211;y<quay;y+=8){
      for(let x=6+(y%16>7?0:-8);x<cityWidth-6;x+=18){
        const px=Math.max(5,x),w=Math.min(cityWidth-7,x+17)-px;
        rect(g,px,y,w,7,tiles[rnd(tiles.length)]);
        rect(g,px+1,y,w-1,1,'#ffdbb65c');
        if(!rnd(8))rect(g,px+3,y+4,3,1,'#b56d7575')
      }
    }
    paveRoads(g,rnd);
    for(const [col,row] of cells){
      const x=columns[col],y=rows[row];
      {
        rect(g,x-111,y-88,222,90,'#b76e75');
        garden(g,x-109,y-88,218,88);
        // Doorstep and paving in front of each entrance.
        rect(g,x-24,y-2,48,9,'#814963');rect(g,x-23,y-3,46,7,'#efae83');
        for(let j=0;j<3;j++)rect(g,x-23,y-2+j*3,46,1,'#ffe0a7');
        for(let j=0;j<5;j++)for(let a=0;a<7;a++){
          rect(g,x-24+7*a,y+7+7*j,6,6,(a+j)%2?'#ffd69c90':'#ffe2b464')
        }
        for(let i=0;i<25;i++){
          const r=rnd(210)-105;
          if(Math.abs(r)>30)rect(g,x+r,y+5+rnd(30),2+rnd(2),2,['#e9737a','#f88753','#fff391','#c5746e'][rnd(4)])
        }
      }
    }
    // Walls at the river's edge.
    rect(g,0,quay,cityWidth,18,'#3e2e51');
    for(let x=0;x<cityWidth;x+=24)rect(g,x+1,quay+2,Math.min(23,cityWidth-x-1),9,'#8b5869');
    for(const y of [217,quay+1]){
      for(const a of [14,6])rect(g,0,y-a,cityWidth,2,'#543250');
      for(let x=2;x<cityWidth;x+=18){
        rect(g,x,y-18,3,19,'#49324a');rect(g,x-1,y-18,5,2,'#ffbd7b')
      }
      rect(g,0,y-1,cityWidth,3,'#ffcd91')
    }
  }
  let ground;
  function bake(){
    const b=document.createElement('canvas');b.width=cityWidth+1500;b.height=bakedHeight;
    const g=b.getContext('2d');g.translate(750,0);pavement(g);return b
  }
  function backdrop(g,view,time,lighting){
    if(!ground)ground=bake();
    if(view.y<232){
      // Preserve the skyline's proportions; the clouds drift more slowly than the shops.
      const offset=-(view.x+view.w/2-cityWidth/2)*.13;
      rect(g,-850,view.y-1,cityWidth+1700,500,'#4941be');
      // Wide enough to reach both edges at the far ends of the camera's travel.
      const width=Math.ceil(Math.max(cityWidth,view.w)+Math.max(0,cityWidth-view.w)*.13+8);
      const h=round(width*716/sky.width);
      cityLight.sky(g,sky,round(cityWidth/2-width/2+offset),227-h,width,h,time,lighting);
    }
    g.drawImage(ground,-750,0);
    drawParks(g,view);
    cityLight.shade(g,view,lighting);
    for(const {water:w} of parks)for(let i=0;i<9;i++){
      const a=i*2.4,d=.75*((i*37%100)/100);
      rect(g,w.x+Math.cos(a)*d*w.rx+Math.sin(time+i)*3,w.y+Math.sin(a)*d*w.ry,3+2*Math.sin(time*1.7+i),1,'#e2fbffb0')
    }
    // Reflections glitter beneath the promenade.
    for(let i=0;i<130;i++){
      const x=i*107%(cityWidth+210)-105,y=quay+22+(i*i*7)%260;
      rect(g,x+Math.sin(time*.9+i)*6,y,5+9*Math.cos(time*1.2+i),2,'#ffc19f87')
    }
  }
  // Cache each furnished shop in its own high-resolution layer so the camera can
  // move smoothly without decoding/scaling the full sprite sheets every frame.
  const shopLayers=[];
  function shopLayer(i){
    if(shopLayers[i])return shopLayers[i];
    const tile=document.createElement('canvas');tile.width=580;tile.height=416;
    const g=tile.getContext('2d');g.scale(2,2);g.translate(145,184);
    const x=0,base=0,row=Math.floor(i/3),col=i%3,b=buildings[i];
    const left=(col+row*2)%3,right=(col+row+1)%3;
    prop(g,left,x-86,base-48,94+10*(i%2),false);
    prop(g,right,x+84,base-38,99-7*(i%2),true);
    prop(g,7,x-84,base-12,28);prop(g,7,x+83,base-12,28,true);
    oval(g,x,base,99,8,'#6a334d5c');
    g.fillStyle='#5b304f32';g.beginPath();g.moveTo(x-b.width/2,base-2);
    g.lineTo(x-b.width/2-27,base+19);g.lineTo(x+b.width/2-25,base+19);
    g.lineTo(x+b.width/2,base);g.closePath();g.fill();
    image(g,i===9?solarShop.get():stores,shopRects[i],x,base,b.height);
    prop(g,7,x-96,base+1,17);prop(g,7,x+96,base+1,17,true);
    if(i%3===1)prop(g,5,x+96,base+4,48);
    else if(i%3===2)prop(g,6,x-95,base+3,28);
    else prop(g,4,x+93,base+4,29,true);
    prop(g,3,x+(i%3===2?103:-102),base+6,65);
    if([0,4,8].includes(i))prop(g,8,x-58,base+9,20,i===4);
    shopLayers[i]=tile;return tile
  }
  function buildingsAndProps(g,view,time,near,walker,lighting){
    // Secondary tree canopy, rooftop gardens and narrow alleys.
    for(const [i,b] of buildings.entries()){
        const {x,y:base}=b;
        if(base+45<view.y||base-230>view.y+view.h||x+175<view.x||x-175>view.x+view.w)continue;
        g.save();
        if(walker.y>=base-b.height-5 && walker.y<base-98 && Math.abs(walker.x-x)<b.width/2)g.globalAlpha=.46;
        cityLight.storefront(g,shopLayer(i),b,shopRects[i],lighting);
        cityLight.facade(g,b,lighting,time);
        if(near===i)light(g,x,base-4,38,'#ffdd6352');
        g.restore()
    }
  }
  function foliage(g,view,lighting){
    for(const [j,base] of rows.entries()){
      if(base+170<view.y||base-80>view.y+view.h)continue;
      for(let k=0;k<2;k++){
        const x=k===0?-11:cityWidth+10;
        prop(g,(j+k)%3,x,base+40,104,k===1);
        prop(g,7,x,base+52,28);
        prop(g,7,x,base+168,26)
      }
    }
    // Greenery closes the view where each avenue meets the railing.
    if(view.y<320)avenues.forEach((x,i)=>{
      prop(g,i?0:2,x-34,300,92);prop(g,i?2:0,x+34,300,92,true);prop(g,7,x,303,30)
    });
    if(view.y+view.h>quay-40)for(let x=45,i=0;x<cityWidth-20;x+=90,i++){
      if(i%3===1)prop(g,6,x,quay+4,29);
      else prop(g,7,x,quay+4,24);
      if(i%3===0){prop(g,3,x+35,quay+7,54);cityLight.lamp(g,x+35,quay+7,54,lighting.lit)}
    }
  }
  function motes(g,view,t){
    for(let i=0;i<130;i++){
      const x=(i*433+Math.sin(t*.7+i)*10)%cityWidth,y=214+(i*67+t*10)%(quay-214);
      if(x<view.x||x>view.x+view.w||y<view.y||y>view.y+view.h)continue;
      rect(g,x,y,2+(i%3),2,i%3?'#ff88a3bf':'#fff095ba')
    }
  }
  // Hand-drawn red hair and jacket, alternating footfall and arm movement.
  function character(g,p,time,dir,moving,step){
    const ink='#25162f',shoe='#35244b',denim='#4e4794',coral='#ec3b49',ruby='#a62148',skin='#ffcc93',peach='#ed8459';
    const side=dir==='left'||dir==='right',back=dir==='up';
    const phase=moving?Math.sin(step*.23):0;
    const stride=Math.round(phase*3),bounce=moving?Math.round(Math.abs(phase)*2):Math.round(.5+.5*Math.sin(time*2));
    g.save();g.translate(round(p.x),round(p.y));g.scale(.8,.8);
    oval(g,1,0,15,4,'#34193a70');oval(g,0,0,9,2,'#2d183a6b');
    if(dir==='left')g.scale(-1,1);
    const r=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
    function leg(x,lift){
      r(x-1,-11-lift,8,11,ink);r(x,-10-lift,6,8,denim);r(x+2,-9-lift,4,5,shoe);
      r(x,-4-lift,side?8:6,3,ink);r(x+1,-3-lift,side?6:4,2,'#fff2ce')
    }
    leg(-7+(side?3-stride:0),Math.max(0,stride));leg(side?-1+stride:1,Math.max(0,-stride));
    g.translate(0,-bounce);
    r(-8,-23,16,15,ink);r(-7,-22,14,12,coral);r(-7,-13,14,3,ruby);
    if(!back){r(side?3:-3,-20,6,9,ink);r(side?4:-2,-21,4,7,'#ffefc7')}
    function arm(x,y){
      r(x-1,y-1,6,11,ink);r(x,y,4,6,ruby);r(x,y+1,3,4,coral);r(x,y+6,4,3,skin)
    }
    if(!side){arm(-11,-21-stride);arm(7,-21+stride)}
    if(back||side){
      const left=side?-11:-6;r(left,-21,12,12,ink);r(left+1,-20,10,10,'#a34c37');r(left+2,-19,8,4,'#ef9557');r(left+5,-16,2,3,'#ffdb54')
    }
    if(side)arm(-1-stride,-20);
    // Head, ears, brows and hair.
    r(-9,-37,18,19,ink);r(-11,-34,22,13,ink);r(-7,-22,14,5,ink);
    r(-12,-30,24,7,ink);r(-10,-28,20,5,peach);
    r(-8,-34,16,14,peach);r(-6,-31,14,12,skin);
    if(side){r(3,-31,7,10,skin);r(9,-26,2,3,skin)}
    if(!back){
      for(const eye of side?[6]:[-6,4]){
        r(eye,-28,3,1,ruby);r(eye,-26,2,time%4.2>.14?4:1,ink);r(eye-1,-22,3,1,'#fa916c')
      }
      r(side?8:-1,-21,side?1:3,1,'#ae5049')
    }
    r(-12,-37,23,7,ink);r(-10,-40,19,4,ink);r(-7,-42,11,3,ink);
    r(-4,-44,5,4,ink);r(8,-39,4,6,ink);r(-14,-33,6,4,ink);
    r(-11,-36,21,5,ruby);r(-9,-39,17,5,coral);r(-6,-41,10,3,coral);
    r(-3,-42,3,2,'#ff825c');r(-10,-36,10,4,coral);
    r(-11,-32,4,6,ruby);r(-9,-30,2,4,ink);r(8,-34,3,5,ruby);
    if(back||side){
      r(-10,-34,side?13:20,10,ruby);r(-8,-30,side?10:16,6,'#701d42');
      r(-9,-27,side?7:17,3,ink);r(-8,-33,10,4,coral);
      if(side){r(0,-31,4,4,ruby);r(-1,-27,3,4,peach);r(1,-26,2,2,skin)}
    }else{
      r(-5,-32,10,2,ruby);r(-5,-30,5,2,ink);r(-4,-32,6,3,coral);r(-7,-32,4,2,coral)
    }
    r(-8,-38,8,2,'#ff935c');r(-5,-40,6,2,'#ffae6e');r(-11,-35,4,2,'#ff7359');r(6,-37,3,3,'#ff7654');
    g.restore()
  }
  return {buildings,shopRects,get traffic(){return traffic},pickBuilding,load,backdrop,buildingsAndProps,foliage,motes,character,rect,oval,light};
})();
