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
  const skies={};
  // Day, dusk and night share an identical skyline. Palette passes are cached
  // and blended on the GPU, so the towers never move as the sun sets.
  function skyTexture(original,mode){
    if(skies[mode])return skies[mode];
    const w=original.width,h=716,s=canvas(w,h),g=s.getContext('2d'),night=mode==='night';
    g.drawImage(original,0,0);
    let pixels;
    try{pixels=g.getImageData(0,0,w,h)}
    catch{
      // Some browsers disallow canvas sampling for file:// URLs.
      g.globalCompositeOperation=night?'multiply':'screen';
      g.fillStyle=night?'#283784':'#3384af';g.fillRect(0,0,w,h);
      g.globalCompositeOperation='source-over';
      return skies[mode]=s
    }
    const data=pixels.data;
    // Follow the roof line per column. In particular, preserve lit windows
    // below the first silhouette instead of tinting a rectangular sky area.
    const horizon=new Uint8Array(w);
    for(let y=0;y<h;y++){
      const f=y/h;
      for(let x=0;x<w;x++){
        const k=(y*w+x)*4,r=data[k],a=data[k+1],b=data[k+2];
        const onLeft=x<234&&y>400+x*.26;
        const onRight=x>1608&&y>512-(x-1608)*.27;
        const tower=(x>312&&x<367&&y>272)||(x>1450&&x<1525&&y>430);
        if(y>500&&(r<194||b>r*.87)&&!horizon[x]){
          // Ignore antennas, small cloud shadows and the overhang of Bitexco.
          let count=0;
          for(let d=1;d<13&&y+d<h;d++){
            const j=k+4*w*d;
            if(data[j]<202||data[j+2]>data[j]*.86)count++
          }
          if(count>6)horizon[x]=1
        }
        const sky=!horizon[x]&&!onLeft&&!onRight&&r>54&&a>43&&
          (!tower||r>151&&a<159);
        let R,G,B;
        if(sky){
          const disk=Math.hypot(x-1266,y-430);
          const cloud=clamp((a-85-f*67)/78,0,1)*(night?smooth(54,87,disk):1);
          const sun=disk<54&&a>184;
          if(night){
            const glow=f**2.6;
            R=14+61*glow+cloud*36;G=19+41*glow+cloud*16;B=58+109*glow+cloud*43;
          }else{
            R=59+127*f+cloud*112;G=157+79*f+cloud*59;B=229+22*f+cloud*16;
            if(sun){R=255;G=255;B=224}
          }
        }else if(night){
          const lights=clamp((r+a-351)/84,0,1);
          R=mix(r*.35,r*1.1,lights);G=mix(a*.56,a*1.17,lights);B=mix(b*.73+9,b*1.2,lights);
        }else{
          R=r*.61+a*.29+16;G=a*.67+b*.55+15;B=b*.75+a*.32+42
        }
        data[k]=R;data[k+1]=G;data[k+2]=B
      }
    }
    g.putImageData(pixels,0,0);return skies[mode]=s
  }
  function sky(g,original,x,y,w,h,time,light){
    g.drawImage(original,0,0,original.width,716,x,y,w,h);
    g.save();
    for(const mode of ['day','night']){
      if(light[mode]<=.001)continue;
      g.globalAlpha=light[mode];g.drawImage(skyTexture(original,mode),x,y,w,h)
    }
    if(light.dawn>.01){
      g.globalAlpha=light.dawn*.28;
      const haze=g.createLinearGradient(0,y+h*.37,0,y+h);
      haze.addColorStop(0,'#7de7fc');haze.addColorStop(1,'#ffecb9');
      g.fillStyle=haze;g.fillRect(x,y,w,h)
    }
    if(light.night>.35){
      const {rect}=townArt;
      g.translate(x,y);g.scale(w/original.width,h/716);
      for(let i=0;i<112;i++){
        const sx=230+i*877%1225,sy=32+(i*137)%467;
        if(sx<380&&sy>265)continue;
        const twinkle=.68+Math.sin(time*1.8+i*.95)*.32;
        g.globalAlpha=twinkle*light.night;
        rect(g,sx,sy,i%5?3:5,i%5?3:5,i%3?'#cdecff':'#fff0bf');
        if(i%11===0){
          rect(g,sx-5,sy+1,14,2,'#fffdcc');rect(g,sx+1,sy-5,2,14,'#fffdcc')
        }
      }
      g.globalAlpha=smooth(.72,1,light.night);
      const cx=1266,cy=404;
      townArt.light(g,cx,cy,125,'#98c4ff70');
      for(let dy=-36;dy<=36;dy+=3){
        const edge=Math.round(Math.sqrt(37**2-dy*dy)/3)*3;
        const cut=24-Math.round(Math.sqrt(Math.max(0,34**2-(dy+13)**2))/3)*3;
        rect(g,cx-edge,cy+dy,Math.max(0,edge+Math.min(edge,cut)),3.5,'#fff6cf')
      }
    }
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
    [[18,104,148,70],[36,66,112,34,true],[60,2,64,50,true]]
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
    g.save();g.globalAlpha*=lit;
    const beam=g.createLinearGradient(x,y,x,base+6);
    beam.addColorStop(0,'#ffcc6294');beam.addColorStop(1,'#ffb64709');
    g.beginPath();g.moveTo(x-3,y);g.lineTo(x-29,base+9);g.lineTo(x+29,base+9);g.lineTo(x+3,y);g.fillStyle=beam;g.fill();
    pool(g,x,base+6,47,13,'#ffbf62bb');
    light(g,x,y,39,'#ff9d3ac2');light(g,x,y,19,'#ffde5ede');light(g,x,y,8,'#ffffbfe6');
    rect(g,x-2,y-3,5,6,'#fffce0');
    g.restore()
  }
  function facade(g,b,light,t){
    const {x,y,id}=b;
    lamp(g,x+(id%3===2?103:-102),y+6,65,light.lit);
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
  return {lighting,localHour,clockText,sky,shade,storefront,lamp,facade,mix}
})();
