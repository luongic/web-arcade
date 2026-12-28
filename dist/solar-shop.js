// The Solar System museum, painted in code because the shop sheet holds nine buildings.
const solarShop=(()=>{
  let image;
  function paint(){
    const c=document.createElement('canvas');c.width=184;c.height=176;
    const g=c.getContext('2d'),ink='#1f1238',mid=92;
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const disc=(x,y,rx,ry,color)=>{for(let j=-ry;j<=ry;j++){const d=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.3))**2)));r(x-d,y+j,2*d+1,1,color)}};
    let seed=91;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    // Stone courses with uneven colours.
    function wall(x,y,w,h){
      r(x-2,y-2,w+4,h+2,ink);r(x,y,w,h,'#3a4a94');
      for(let j=0;j<h;j+=6)for(let i=j%12?-6:0;i<w;i+=12){
        const a=Math.max(0,i),b=Math.min(w,i+11);
        r(x+a,y+j,b-a,Math.min(5,h-j),['#4659a8','#4155a3','#4c62b4','#3f519c'][rnd(4)]);r(x+a,y+j,b-a,1,'#6079c9')
      }
      r(x,y,3,h,'#6c86d2');r(x+w-5,y,5,h,'#2d3878')
    }
    function ledge(x,y,w){r(x-2,y-2,w+4,9,ink);r(x,y,w,5,'#f0cfa6');r(x,y,w,2,'#fff0cf');r(x,y+4,w,1,'#b98577')}
    function planet(x,y,s,light,dark,ring){
      disc(x,y,s+1,s+1,ink);disc(x,y,s,s,dark);disc(x-1,y-1,s-1,s-1,light);r(x-s/2,y-s/2,Math.max(1,s/3),1,'#fff8e0');
      if(ring){r(x-s-4,y,2*s+9,2,'#ffe7ae');r(x-s-4,y+2,2*s+9,1,'#a8703f')}
    }
    function arch(x,y,w,h,glow,frame='#f0cfa6'){
      const cx=x+w/2,k=w/2;
      const shape=(n,color)=>{for(let j=0;j<k+n;j++){const d=Math.round((k+n)*Math.sqrt(1-((k+n-j)/(k+n+.2))**2));r(cx-d,y-n+j,2*d,1,color)}r(x-n,y+k,w+2*n,h-k,color)};
      shape(5,ink);shape(3,frame);shape(1,'#8c5a58');shape(0,glow)
    }
    // Upper storey, then the ground floor.
    wall(34,62,116,46);wall(16,104,152,66);
    // A band showing the planets in order from the Sun.
    r(42,72,100,24,ink);r(44,74,96,20,'#1c1850');
    for(let i=0;i<34;i++)r(45+rnd(93),75+rnd(18),1,1,['#fff3c4','#a9b6ff'][rnd(2)]);
    r(44,84,96,1,'#6a62b8');
    [[50,2,'#d8ccd6','#8d7d95'],[59,3,'#ffd796','#c98a4a'],[69,3,'#5cc4f5','#2b6fc0'],[79,2,'#ff8457','#b8433a'],
     [91,6,'#f2c08c','#b87850'],[107,5,'#ffe09a','#c99550',1],[121,4,'#9beff0','#4fa9bd'],[133,4,'#6a90ff','#3850b8']]
      .forEach(([x,s,a,b,ring])=>planet(x,84,s,a,b,ring));
    ledge(28,56,128);ledge(10,100,164);
    for(let x=18;x<172;x+=11){r(x,108,4,4,ink);r(x+1,109,2,2,'#ffe27a')}
    // Arched windows with a globe on display.
    for(const [x,a,b,ring] of [[26,'#ff9a62','#b04a3c',0],[128,'#ffdf96','#bd8340',1]]){
      arch(x,118,30,40,'#ffcf62');r(x,140,30,18,'#f3a344');r(x,154,30,4,'#8a4a3a');
      planet(x+15,138,8,a,b,ring);r(x+14,147,2,7,'#5a3550');r(x+9,153,12,2,'#5a3550');
      for(const s of [4,24])r(x+s,126,1,28,'#fff2b8')
    }
    // Entrance, lit from inside, with a small orrery hanging in the hall.
    arch(mid-19,112,38,58,'#ffb84a','#ffdfa0');
    r(mid-13,132,26,38,'#ffd772');r(mid-8,140,16,30,'#fff0a8');
    r(mid,118,1,9,'#7a4a4e');disc(mid,130,4,4,'#f07f35');disc(mid,130,3,3,'#fff0a0');r(mid-12,130,8,1,'#8c5a4e');r(mid+5,130,8,1,'#8c5a4e');disc(mid-13,130,1,1,'#3f7fd0');disc(mid+13,130,1,1,'#c8483e');
    r(mid-19,136,7,34,'#2f3f86');r(mid+12,136,7,34,'#2f3f86');r(mid-17,140,3,24,'#7fd4e8');r(mid+14,140,3,24,'#7fd4e8');
    // Columns, plinth and steps.
    for(const x of [mid-31,mid+24]){r(x-1,108,9,62,ink);r(x,109,7,60,'#e8c4a0');r(x,109,2,60,'#fff0cf');r(x+5,109,2,60,'#a87a78');r(x-2,108,11,4,'#fff0cf');r(x-2,165,11,5,'#d9ab8c')}
    r(12,168,160,8,ink);r(14,169,156,6,'#8f789c');r(14,169,156,1,'#c9afc4');
    r(mid-26,166,52,10,ink);r(mid-24,167,48,4,'#f0cfa6');r(mid-24,171,48,4,'#cf9f88');
    // The Sun turns above the roof inside two rings of planets.
    r(mid-9,48,18,9,ink);r(mid-7,49,14,7,'#c98d56');r(mid-7,49,14,2,'#ffdc93');
    const ring=(rx,ry,tilt,from,to,color)=>{
      for(let pass=0;pass<2;pass++)for(let a=from;a<to;a+=1){
        const q=a*Math.PI/180,x=Math.cos(q)*rx,y=Math.sin(q)*ry,px=mid+x*Math.cos(tilt)-y*Math.sin(tilt),py=28+x*Math.sin(tilt)+y*Math.cos(tilt);
        if(pass)r(px-1,py-1,2,2,color);else r(px-2,py-2,4,4,ink)
      }
    };
    ring(44,11,-.22,180,360,'#c98d56');ring(33,9,.3,180,360,'#a9b6e8');
    disc(mid,28,23,23,ink);disc(mid,28,22,22,'#e4682c');disc(mid-1,27,20,20,'#f88f2f');disc(mid-3,25,16,16,'#ffb53c');disc(mid-5,22,11,11,'#ffd75c');disc(mid-7,19,5,5,'#fff3ac');
    for(let i=0;i<34;i++){const a=rnd(628)/100,d=4+rnd(15);r(mid+Math.cos(a)*d,28+Math.sin(a)*d,2+rnd(4),1,['#ffe58a','#f27c2c','#ffc84e'][rnd(3)])}
    ring(44,11,-.22,0,180,'#ffdc93');ring(33,9,.3,0,180,'#dfe6ff');
    planet(mid+40,24,5,'#5cc4f5','#2b6fc0');planet(mid-39,40,4,'#ff8457','#b8433a');planet(mid+22,43,3,'#ffd796','#c98a4a');
    // Bougainvillea spills over the ledges like on the neighbouring shops.
    for(const [x,y,w,h] of [[10,100,34,20],[142,98,30,26],[30,54,20,16],[132,54,20,14]]){
      for(let i=0;i<w*h/7;i++){
        const px=x+rnd(w),py=y+rnd(h)*(.4+.6*rnd(10)/10);
        if(i%3)r(px,py,4,3,['#2f6b45','#4b9150','#76b457'][rnd(3)]);
      }
      for(let i=0;i<w*h/12;i++){
        const px=x+rnd(w),py=y+rnd(h)*(.4+.6*rnd(10)/10);
        r(px,py,4,4,'#a52a6c');r(px,py,3,3,'#ee4f9b');r(px+1,py,1,1,'#ffb3d3')
      }
    }
    return c
  }
  return {get:()=>image??=paint()}
})();
