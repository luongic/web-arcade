// Drawing helpers, the twelve shops and the character. Coordinates are independent of
// device pixels.
const townArt=(()=>{
  const shopRects=[
    [10,28,404,360],[431,1,392,389],[845,0,409,389],
    [24,417,363,389],[417,459,418,347],[846,415,402,392],
    [0,879,406,366],[413,808,423,437],[841,866,413,380],
    [0,0,184,176],[0,0,184,176],[0,0,184,176]
  ];
  const propRects=[
    [12,0,393,406],[409,0,428,404],[840,8,411,403],
    [138,418,124,409],[408,490,405,332],[844,415,384,412],
    [13,927,380,269],[400,920,442,258],[913,895,219,298]
  ];
  const heights=[159,169,161,175,150,168,159,179,157,172,166,166];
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
  let stores,props,traffic,ready;
  function load(){
    if(!ready){
      stores=bitmap('shops');props=bitmap('props');traffic=bitmap('traffic');
      // The shop signs are written in the page's own font; without it they still work.
      const letters=document.fonts?.load('700 16px Nunito','Phở Bánh mì').catch(()=>{});
      ready=Promise.all([skyline.load(),letters,...[stores,props,traffic].map(im=>im.decode())]).then(()=>{
        cityFloor.get();houses.paintAll();landmarks.paintAll()
      }).catch(err=>{ready=null;throw err});
    }
    return ready
  }
  const round=Math.round;
  function rect(g,x,y,w,h,c){
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function oval(g,x,y,w,h,c){
    g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,Math.PI*2);g.fill()
  }
  // Draws around 0, 0 at the size things have from the usual distance, however near or far the
  // player looks from. x, y is the spot in the city where 0, 0 lands.
  function steady(g,view,x,y,paint){
    const k=view.normal/view.zoom;
    g.save();g.translate(round(x*view.sx)/view.sx,round(y*view.sy)/view.sy);g.scale(k,k);paint(k);g.restore()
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
    image(g,kit.festive&&i===BLOSSOM?garden(x>0?0:1):props,propRects[i],x,y,h,flip)
  }
  // For Tết the pink trees turn into yellow apricot (0) and pale peach blossom (1). Pixels of a
  // page opened from disk cannot be read, so there the trees stay as they are.
  const blooms=[[[120,66,20],[250,186,34],[255,246,160]],[[168,66,104],[255,146,178],[255,226,234]]],gardens=[];
  function garden(kind){
    if(gardens[kind])return gardens[kind];
    const c=document.createElement('canvas');c.width=props.width;c.height=props.height;
    const g=c.getContext('2d');g.drawImage(props,0,0);
    try{
      const [x,y,w,h]=propRects[BLOSSOM],image=g.getImageData(x,y,w,h),d=image.data,[low,mid,high]=blooms[kind];
      for(let k=0;k<d.length;k+=4){
        if(d[k]<d[k+1]*1.35||d[k+2]<d[k+1]*.95||d[k]<100)continue;
        const v=(d[k]*.55+d[k+1]*.6+d[k+2]*.2)/255,f=Math.min(1,Math.max(0,(v-.3)/.75)),[a,b,s]=f<.5?[low,mid,f*2]:[mid,high,f*2-1];
        for(let i=0;i<3;i++)d[k+i]=a[i]+(b[i]-a[i])*s
      }
      g.putImageData(image,x,y)
    }catch{}
    return gardens[kind]=c
  }
  const BLOSSOM=2;
  // The same props out in the streets, where they darken after sunset like the houses do.
  const reach=[110,110,110,70,42,60,40,40,40],stands=[];
  function standing(g,i,x,y,h,light,flip=false){
    const [,,rw,rh]=propRects[i],w=round(rw*h/rh),kind=kit.festive&&i===BLOSSOM?round(x/37)%2:-1,id=kind<0?i:'bloom'+kind;
    if(!stands[id]){
      const c=document.createElement('canvas');c.height=reach[i]*2;c.width=Math.ceil(c.height*rw/rh);
      const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(kind<0?props:garden(kind),...propRects[i],0,0,c.width,c.height);
      // Fairy lights in the blossom after dark.
      const glow=kind<0?null:copy(c,(q,w,h)=>{q.globalCompositeOperation='destination-in';q.fillStyle='#0008';q.fillRect(0,0,w,h)});
      stands[id]=tones(c,glow)
    }
    if(flip){g.save();g.translate(round(x),0);g.scale(-1,1);x=0}
    toned(g,stands[id],round(x-w/2),round(y-h),w,h,light);
    if(flip)g.restore()
  }
  // Small things drawn by hand are kept as pictures too. w and h are the room around the foot.
  const stills=new Map(),BELOW=6;
  function still(g,name,x,y,w,h,light,paint){
    if(!stills.has(name)){
      const c=document.createElement('canvas');c.width=w*2;c.height=(h+BELOW)*2;
      const q=c.getContext('2d');q.scale(2,2);q.translate(w/2,h);paint(q);stills.set(name,tones(c))
    }
    toned(g,stills.get(name),round(x)-w/2,round(y)-h,w,h+BELOW,light)
  }
  // A solid shape made of whole pixels. The colour may depend on the place: fill(x, y).
  function poly(g,points,fill){
    const ys=points.map(p=>p[1]),n=points.length;
    for(let y=round(Math.min(...ys));y<Math.max(...ys);y++){
      const at=y+.5,cuts=[];
      for(let i=0;i<n;i++){
        const [a,b]=points[i],[c,d]=points[(i+1)%n];
        if(b>at!==d>at)cuts.push(a+(at-b)/(d-b)*(c-a))
      }
      cuts.sort((p,q)=>p-q);
      for(let i=0;i+1<cuts.length;i+=2){
        const l=round(cuts[i]),r=round(cuts[i+1]);
        if(typeof fill!=='function'){if(r>l){g.fillStyle=fill;g.fillRect(l,y,r-l,1)}continue}
        for(let x=l;x<r;x++){const color=fill(x,y);if(color){g.fillStyle=color;g.fillRect(x,y,1,1)}}
      }
    }
  }
  // --- Pictures for every hour: at dusk, in the sun, at night, and their lights alone ---
  const copy=(source,paint)=>{
    const c=document.createElement('canvas');c.width=source.width;c.height=source.height;
    const g=c.getContext('2d');g.drawImage(source,0,0);paint(g,c.width,c.height);return c
  };
  function tones(day,glow=null){
    const sun=copy(day,(g,w,h)=>{g.globalCompositeOperation='source-atop';g.fillStyle='#ffeeb424';g.fillRect(0,0,w,h)});
    const night=copy(day,(g,w,h)=>{
      g.globalCompositeOperation='multiply';g.fillStyle='#6672be';g.fillRect(0,0,w,h);
      g.globalCompositeOperation='destination-in';g.drawImage(day,0,0);
      g.globalCompositeOperation='source-atop';g.fillStyle='#1c2c8426';g.fillRect(0,0,w,h);
      if(glow){g.globalCompositeOperation='source-over';g.drawImage(glow,0,0)}
    });
    return {day,sun,night,glow}
  }
  function toned(g,set,x,y,w,h,light){
    const alpha=g.globalAlpha,put=(image,a)=>{if(image&&a>.002){g.globalAlpha=alpha*a;g.drawImage(image,x,y,w,h)}};
    if(light.night>.998)put(set.night,1);
    else if(light.day>.998)put(set.sun,1);
    else{put(set.day,1);put(set.sun,light.day);put(set.night,light.night);put(set.glow,light.lit)}
    g.globalAlpha=alpha
  }
  function backdrop(g,view,time,lighting){
    if(view.y<232){
      // The skyline is far away: zooming leaves its size on the screen alone (view.grain), and
      // it slides by only slowly, less so from close by, where it has little width to spare.
      const size=view.grain/view.sx,spare=size*skyline.W-view.w-8;
      const middle=view.x+view.w/2,far=Math.min(.15,spare/Math.max(1,streets.width-view.w));
      rect(g,view.x-1,view.y-1,view.w+2,cityFloor.TOP+20-view.y,'#4941be');
      cityLight.sky(g,middle-(middle-streets.width/2)*far,227,size,view.sx,time,lighting);
    }
    cityFloor.draw(g,view);
    if(kit.festive)tet.ground(g,view);
    riverLife.water(g,view,time,lighting);
    cityLight.shade(g,view,lighting);
    riverLife.lights(g,view,time,lighting);
    venues.draw(g,view,time,lighting)
  }
  // Cache each furnished shop in its own high-resolution layer so the camera can
  // move smoothly without decoding/scaling the full sprite sheets every frame.
  const shopLayers=[],painted={9:()=>solarShop.get(),10:()=>sessioShop.get(),11:()=>daymarkShop.get()};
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
    image(g,painted[i]?.()??stores,shopRects[i],x,base,b.height);
    prop(g,7,x-93,base+1,17);prop(g,7,x+93,base+1,17,true);
    if(i%3===1)prop(g,5,x+83,base+4,44);
    else if(i%3===2)prop(g,6,x-87,base+3,28);
    else prop(g,4,x+90,base+4,29,true);
    if([0,4,8].includes(i))prop(g,8,x-58,base+9,20,i===4);
    shopLayers[i]=tile;return tile
  }
  function shop(g,i,time,near,lighting){
    const b=buildings[i];
    cityLight.storefront(g,shopLayer(i),b,shopRects[i],lighting);
    cityLight.facade(g,b,lighting,time);
    if(near===i)light(g,b.x,b.y-4,38,'#ffdd6352')
  }
  function motes(g,view,t){
    if(kit.festive){tet.petals(g,view,t);return}
    for(let i=0;i<700;i++){
      const x=(i*433+Math.sin(t*.7+i)*10)%streets.width,y=214+(i*67+t*10)%(cityFloor.height-214);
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
    if(kit.festive){
      // A red áo dài with a gold hem and collar.
      r(-8,-11,16,8,ink);r(-7,-12,14,8,coral);r(-7,-5,14,1,'#ffd45a');r(-1,-9,2,5,ruby);
      for(const [a,b] of [[-5,-19],[3,-17],[-3,-14],[4,-10],[-6,-9]])r(a,b,2,2,'#ffd45a');
      if(!back)r(side?2:-4,-22,side?5:8,2,'#ffd45a')
    }else if(!back){r(side?3:-3,-20,6,9,ink);r(side?4:-2,-21,4,7,'#ffefc7')}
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
  // festive: whether the city is dressed for Tết (tet.js). explore.js turns it on and off.
  const kit={festive:false,buildings,shopRects,get traffic(){return traffic},pickBuilding,load,backdrop,shop,motes,character,rect,oval,steady,light,poly,prop,standing,still,tones,toned};
  return kit
})();
