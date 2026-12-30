// The simulation reads wall time, not frame count, so suspending a tab never
// leaves the city several hours behind. Preview hours use the same light curves.
const cityLight=(()=>{
  const {clamp}=streets;
  const smooth=(start,end,v)=>{
    const x=clamp((v-start)/(end-start),0,1);
    return x*x*(3-2*x)
  };
  const localHour=ms=>((ms/3600000+7)%24+24)%24;
  function lighting(hour){
    const night=1-smooth(4.9,5.98,hour)+smooth(17.65,19,hour);
    const day=smooth(5.95,7.25,hour)*(1-smooth(16.2,17.65,hour));
    const lit=1-smooth(5.4,6.12,hour)+smooth(17.42,18.35,hour);
    const dawn=smooth(5,5.85,hour)*(1-smooth(5.85,7.25,hour));
    return {night,day,lit,dawn}
  }
  const mix=(a,b,t)=>a+(b-a)*t;
  function clockText(hour){
    const minutes=Math.floor(hour*60+.000001)%1440;
    return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
  }
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c
  }
  // The skyline is painted small, about 24 times a second, then enlarged by a whole
  // number of screen pixels so that it stays as crisp as the Arcade backdrop.
  const SKY=179;
  let strip,painted;
  // Screen pixels for each pixel of the skyline, so that it covers a width and a height there.
  const grain=(w,h=0)=>Math.ceil(Math.max(w/skyline.W,h/SKY)-.02);
  function sky(g,center,ground,size,scale,time,light){
    strip??=canvas(skyline.W,SKY);
    const tick=[Math.floor(time*24),light.day,light.night,light.dawn].join();
    if(tick!==painted){painted=tick;skyline.paint(strip.getContext('2d'),time,light,false)}
    const w=skyline.W*size,h=SKY*size;
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(strip,Math.round((center-w/2)*scale)/scale,ground-h,w,h);
    g.restore()
  }
  function shade(g,view,light){
    const start=Math.max(view.y-1,211);
    g.save();
    if(light.night>.001){
      g.globalAlpha=light.night*.66;g.fillStyle='#0c184c';
      g.fillRect(view.x-1,start,view.w+2,view.h+2)
    }
    if(light.day>.001){
      g.globalAlpha=light.day*.14;g.fillStyle='#ffeeb4';
      g.fillRect(view.x-1,start,view.w+2,view.h+2)
    }
    g.restore()
  }
  // Original atlas coordinates for windows, signs and entrance lights. Limit
  // emission to these regions so warm roof tiles and flowers stay in shadow.
  // A fifth value marks signs that glow at night but are not glass by day.
  const panels=[
    [[69,268,284,114],[177,54,91,83],[74,224,302,18]],
    [[461,260,342,119],[524,143,225,71]],
    [[918,279,276,102],[1027,162,45,46]],
    [[80,521,258,268]],
    [[438,594,380,202],[487,472,295,108]],
    [[899,677,294,117],[992,621,88,59],[980,428,116,61]],
    [[72,1130,273,111],[26,1012,350,50]],
    [[576,1134,95,108],[600,1037,49,49],[591,931,68,49]],
    [[880,1113,344,121],[918,907,282,94]],
    [[18,104,148,70],[36,66,112,34,true],[60,2,64,50,true]],
    [[36,66,30,30],[118,66,30,30],[74,68,36,30],[22,122,40,34],[122,122,40,34],[75,122,34,48],[72,5,40,40,true]],
    [[24,126,38,30],[122,126,38,30],[74,127,36,43],[25,16,134,80,true],[134,72,36,22,true]]
  ];
  const tones={};
  function shopTone(tile,b,region,mode){
    const id=b.id+mode;if(tones[id])return tones[id];
    const s=canvas(tile.width,tile.height),g=s.getContext('2d');
    g.drawImage(tile,0,0);
    const night=mode==='night';
    const [sx,sy,sw,sh]=region;
    const u=sw/b.width*.5,v=sh/b.height*.5;
    let pixels;
    try{pixels=g.getImageData(0,0,s.width,s.height)}
    catch{
      g.globalCompositeOperation='source-atop';g.fillStyle=night?'#10144887':'#ffefd211';
      g.fillRect(0,0,s.width,s.height);return tones[id]=s
    }
    const data=pixels.data;
    for(let y=0;y<s.height;y++){
      const py=sy+(y-368)*v+sh;
      for(let x=0;x<s.width;x++){
        const k=(y*s.width+x)*4;
        if(data[k+3]<3)continue;
        const px=sx+(x-290)*u+sw/2;
        let panel=false,sign=false;
        for(const box of panels[b.id]){
          if(px>box[0]&&py>box[1]&&px<box[0]+box[2]&&py<box[1]+box[3]){panel=true;sign=!!box[4];break}
        }
        const r=data[k],a=data[k+1],blue=data[k+2];
        const warm=panel?smooth(143,226,r)*smooth(55,133,a):0;
        const neon=panel?smooth(185,250,blue)*smooth(142,228,Math.max(r,a)):0;
        if(night){
          const emission=Math.max(warm,neon*.89);
          data[k]=mix(.43*r+.06*blue,r*1.24,emission);
          data[k+1]=mix(.48*a+.09*blue,a*1.24,emission);
          data[k+2]=mix(.77*blue+19,blue*1.32,emission)
        }else{
          // Cool blue window reflections in daylight.
          const glass=sign?0:warm*.68;
          data[k]=mix(r*1.02,97+a*.35,glass);
          data[k+1]=mix(a*1.06+3,109+a*.55,glass);
          data[k+2]=mix(blue*1.03+3,143+a*.43,glass)
        }
      }
    }
    g.putImageData(pixels,0,0);return tones[id]=s
  }
  function storefront(g,tile,b,region,light){
    const paint=layer=>g.drawImage(layer,b.x-145,b.y-184,290,208);
    if(Math.max(light.day,light.night)<.999)paint(tile);
    for(const mode of ['day','night']){
      if(light[mode]<.001)continue;
      g.save();g.globalAlpha*=light[mode];paint(shopTone(tile,b,region,mode));g.restore()
    }
  }
  function pool(g,x,y,w,h,color){
    g.save();g.translate(x,y);g.scale(1,h/w);townArt.light(g,0,0,w,color);g.restore()
  }
  function lamp(g,x,base,h,lit){
    const y=base-h*.75;
    const {rect,light}=townArt;
    g.save();
    if(lit<1){
      g.globalAlpha*=1-lit;
      rect(g,x-5,y-4,10,8,'#6f4b56');rect(g,x-4,y-4,8,7,'#b5b4b9');rect(g,x-2,y-4,4,7,'#e1e5de')
    }
    g.restore();
    if(lit<=.001)return;
    const glow=halo(h),alpha=g.globalAlpha;
    g.globalAlpha=alpha*lit;g.drawImage(glow,x-56,base-h*.75-42,112,h*.75+68);g.globalAlpha=alpha
  }
  // The light of a lamp is the same everywhere, so it is painted once for each height.
  const halos=new Map();
  function halo(h){
    if(halos.has(h))return halos.get(h);
    const c=canvas(224,Math.ceil((h*.75+68)*2)),g=c.getContext('2d'),x=0,y=0,base=h*.75;
    g.scale(2,c.height/(h*.75+68));g.translate(56,42);
    const {rect,light}=townArt,beam=g.createLinearGradient(x,y,x,base+6);
    beam.addColorStop(0,'#ffcc6294');beam.addColorStop(1,'#ffb64709');
    g.beginPath();g.moveTo(x-3,y);g.lineTo(x-29,base+9);g.lineTo(x+29,base+9);g.lineTo(x+3,y);g.fillStyle=beam;g.fill();
    pool(g,x,base+6,47,13,'#ffbf62bb');
    light(g,x,y,39,'#ff9d3ac2');light(g,x,y,19,'#ffde5ede');light(g,x,y,8,'#ffffbfe6');
    rect(g,x-2,y-3,5,6,'#fffce0');
    halos.set(h,c);return c
  }
  function facade(g,b,light,t){
    const {x,y,id}=b;
    if(!light.lit)return;
    g.save();g.globalAlpha*=light.lit;
    const neon=id===4?'#ff3b9569':id===0?'#54edf277':'#ffad4a69';
    pool(g,x,y+7,54,14,'#ffb035cc');
    pool(g,x,y+14,22,23,'#ffd68242');
    for(const [px,py,w,h] of panels[id]){
      const [sx,sy,sw,sh]=townArt.shopRects[id];
      const cx=x+((px+w/2-sx)/sw-.5)*b.width;
      const cy=y+((py+h/2-sy)/sh-1)*b.height;
      pool(g,cx,cy,w/sw*b.width*.73+6,h/sh*b.height*.82+8,neon)
    }
    townArt.light(g,x,y-13,33+Math.sin(t*1.6+id)*1.5,'#ffbe4373');
    g.restore()
  }
  return {lighting,localHour,clockText,grain,sky,shade,storefront,lamp,facade,mix}
})();
