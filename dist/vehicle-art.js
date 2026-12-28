// Front and rear views for vehicles driving down and up the avenues. The side views
// come from traffic.webp; these are painted here with matching colours and pixel size.
const vehicleArt=(()=>{
  const ink='#21143a',glass='#1f7f8c',shine='#5fc9c6',tyre='#3a3150',rim='#8d86a0',steel='#c9c5d6';
  const skin='#ffc290',hair='#2c1b38',PIXEL=.6;
  const cars={
    3:{body:'#f6b81c',dark:'#cf7f16',pale:'#ffd84c',sign:true},
    4:{body:'#79cfa4',dark:'#459b84',pale:'#f6ecd2',round:true},
    5:{body:'#ef5a50',dark:'#b2353f',pale:'#ff8474'}
  };
  const riders={
    0:{helmet:'#f4eee6',shade:'#bdb3c2',coat:'#1f8784',dark:'#14605f',legs:'#7b4a2c',bike:'#e23b44',trim:'#a3222f'},
    1:{helmet:'#f78a1d',shade:'#c25a12',coat:'#f78a1d',dark:'#c25a12',legs:'#40374f',bike:'#1d8f82',trim:'#12635f',box:true},
    2:{helmet:'#f58ba4',shade:'#c55d80',coat:'#b996dc',dark:'#8a68b5',legs:'#f5ecdf',bike:'#f0dcae',trim:'#c0a273',basket:true,long:true},
    8:{hat:true,coat:'#c9b0e6',dark:'#9a7fc4',legs:'#7b4a3a',bike:'#3f8a45',trim:'#2a6134',flowers:true,long:true,thin:true}
  };
  function sheet(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    const r=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
    // A block with clipped corners, the basic shape of every panel.
    const box=(x,y,a,b,color,n=2)=>{for(let i=0;i<n;i++){r(x+n-i,y+i,a-2*(n-i),1,color);r(x+n-i,y+b-1-i,a-2*(n-i),1,color)}r(x,y+n,a,b-2*n,color)};
    return {c,g,r,box}
  }
  function outline(source){
    const {c,g}=sheet(source.width,source.height);
    for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(source,x,y);
    g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,c.width,c.height);
    g.globalCompositeOperation='source-over';g.drawImage(source,0,0);return c
  }
  function windscreen({r,box},x,y,w,h,driver){
    box(x-1,y-1,w+2,h+2,ink,2);box(x,y,w,h,glass,2);
    if(driver){
      const a=x+Math.round(w*.58);
      r(a,y+h-6,12,6,'#f4eee6');r(a+2,y+h-12,8,7,skin);r(a+1,y+h-14,10,4,driver);
      r(a+3,y+h-9,1,2,ink);r(a+7,y+h-9,1,2,ink)
    }
    for(let i=0;i<Math.min(h-3,9);i++)r(x+9-i,y+2+i,4,1,shine)
  }
  function plate({r},x,y){r(x-6,y,12,5,ink);r(x-5,y+1,10,3,'#fff7e3');r(x-3,y+2,6,1,'#6c6484')}
  function car(type,front){
    const {body,dark,pale,sign,round}=cars[type],s=sheet(64,76),{r,box}=s;
    box(7,60,11,14,tyre);box(46,60,11,14,tyre);r(9,70,7,2,rim);r(48,70,7,2,rim);
    if(sign){box(22,3,20,8,'#fff7e3',1);r(24,5,16,3,'#e45b3c')}
    // Roof and pillars, then the wider body underneath.
    box(12,9,40,34,dark,4);box(13,9,38,14,round?pale:body,4);r(18,10,28,2,round?'#fffaf0':pale);
    windscreen(s,15,22,34,front?16:14,front?hair:null);
    box(5,37,54,29,dark,4);box(5,37,54,20,body,4);r(10,38,44,2,pale);
    if(front){
      r(3,33,6,5,dark);r(55,33,6,5,dark);r(4,34,4,3,pale);r(56,34,4,3,pale);
      r(17,41,1,8,dark);r(46,41,1,8,dark);
      box(8,47,10,9,ink);box(46,47,10,9,ink);box(9,48,8,7,'#ffe58a');box(47,48,8,7,'#ffe58a');r(10,49,3,2,'#fffdf0');r(48,49,3,2,'#fffdf0');
      box(21,48,22,8,ink);for(let y=50;y<55;y+=2)r(23,y,18,1,round?steel:'#6a6084')
    }else{
      r(14,41,36,1,dark);r(27,44,10,2,dark);
      box(7,45,8,10,ink);box(49,45,8,10,ink);r(8,46,6,5,'#ff5145');r(50,46,6,5,'#ff5145');r(8,51,6,3,'#ffb04a');r(50,51,6,3,'#ffb04a');
      plate(s,32,49)
    }
    box(4,58,56,7,'#6e6684');r(6,59,52,2,steel);if(front)plate(s,32,59);
    return finish(s,front?[[13,52],[51,52]]:[[11,49],[53,49]])
  }
  function bus(front){
    const s=sheet(72,108),{r,box}=s,cream='#f7e9c6',green='#2f8b4c',deep='#1f6540';
    box(8,90,13,16,tyre);box(51,90,13,16,tyre);r(11,102,8,2,rim);r(54,102,8,2,rim);
    box(5,6,62,90,'#d8bd95',5);box(5,6,62,54,cream,5);r(12,7,48,2,'#fffbe9');
    box(20,3,32,8,'#6aa982');r(23,4,26,2,'#9ed3ab');
    if(front){
      box(17,14,38,9,ink);r(20,17,3,3,'#ffc84a');r(25,17,14,3,'#ffc84a');r(41,17,3,3,'#ffc84a');r(46,17,6,3,'#ffc84a');
      windscreen(s,10,26,52,30,'#5b3a31');r(35,26,2,30,ink);
      r(2,30,4,13,ink);r(66,30,4,13,ink)
    }else{
      windscreen(s,14,18,44,22,null);r(18,45,36,1,'#c4a77e');r(18,48,36,1,'#c4a77e');r(18,51,36,1,'#c4a77e')
    }
    r(5,60,62,30,green);r(5,60,62,2,'#4fae67');r(5,72,62,4,cream);r(5,86,62,5,deep);
    if(front){
      for(const x of [9,51]){box(x,75,12,10,ink);box(x+1,76,10,8,'#ffe58a');r(x+2,77,4,3,'#fffdf0')}
      box(26,77,20,8,deep);for(let y=79;y<84;y+=2)r(28,y,16,1,'#7dbd89')
    }else{
      for(const x of [7,57]){r(x,72,8,14,ink);r(x+1,73,6,7,'#ff5145');r(x+1,80,6,5,'#ffb04a')}
      r(22,64,28,1,deep);r(22,67,28,1,deep)
    }
    box(4,88,64,8,'#6e6684');r(7,89,58,2,steel);plate(s,36,89);
    return finish(s,front?[[15,80],[57,80]]:[[11,77],[61,77]])
  }
  function van(front){
    const s=sheet(66,92),{r,box}=s,body='#79b9e8',dark='#4a80bd',pale='#b7e2f7';
    box(8,75,12,15,tyre);box(46,75,12,15,tyre);r(10,86,8,2,rim);r(48,86,8,2,rim);
    box(6,4,54,77,dark,4);box(6,4,54,62,body,4);r(11,5,44,3,'#e3f6fb');r(9,14,48,1,dark);
    if(front){
      windscreen(s,11,22,44,23,'#d9effa');r(2,32,5,9,dark);r(59,32,5,9,dark);
      box(25,8,16,5,'#fff7e3',1);r(28,10,10,1,'#c8743a');
      for(const x of [9,46]){box(x,54,11,11,ink);box(x+1,55,9,9,'#ffe58a');r(x+2,56,4,3,'#fffdf0')}
      box(23,55,20,8,dark);for(let y=57;y<62;y+=2)r(25,y,16,1,pale)
    }else{
      r(32,16,2,56,dark);box(12,20,17,15,ink);box(37,20,17,15,ink);box(13,21,15,13,glass);box(38,21,15,13,glass);r(15,23,3,6,shine);r(40,23,3,6,shine);
      // The bakery's loaf runs across both doors.
      box(18,42,30,11,'#8c4a24',4);box(19,43,28,9,'#dd8b3f',4);for(const x of [23,30,37])r(x,44,3,5,'#ffd28a');
      for(const x of [7,53]){r(x,54,6,13,ink);r(x+1,55,4,6,'#ff5145');r(x+1,61,4,5,'#ffb04a')}
    }
    box(5,72,56,8,'#6e6684');r(8,73,50,2,steel);plate(s,33,73);
    return finish(s,front?[[14,59],[52,59]]:[[10,59],[56,59]])
  }
  function rider(type,front){
    const o=riders[type],s=sheet(46,78),{r,box}=s,c=23;
    // Wheel, fork and body panels.
    const w=o.thin?5:9;
    box(c-(w>>1),54,w,22,tyre,1);r(c,57,1,16,rim);
    if(!o.thin){box(c-8,45,17,17,o.trim,3);box(c-7,45,15,14,o.bike,3)}else r(c-1,44,3,18,o.bike);
    // Legs sit either side of the seat.
    for(const x of [c-13,c+7]){box(x,41,7,19,o.legs,1);r(x,58,7,4,o.thin?skin:'#f4eee6')}
    if(front){
      r(c-16,38,33,2,ink);r(c-17,37,5,4,skin);r(c+13,37,5,4,skin);
      if(!o.thin){r(c-15,29,1,8,ink);r(c+15,29,1,8,ink);box(c-18,25,6,5,steel,1);box(c+13,25,6,5,steel,1)}
    }
    if(o.box&&front){box(c-15,17,31,18,'#b9560f');r(c-14,18,29,3,'#ffa844')}
    box(c-9,23,19,21,o.dark,3);box(c-8,23,17,18,o.coat,3);
    r(c-13,26,5,12,o.dark);r(c+9,26,5,12,o.dark);r(c-13,26,4,8,o.coat);r(c+9,26,4,8,o.coat);
    if(o.long&&!front)box(c-6,18,13,19,hair,3);
    if(o.long&&front){r(c-9,16,4,14,hair);r(c+6,16,4,14,hair)}
    // Head, helmet or conical hat.
    box(c-7,9,15,14,front?skin:hair,3);
    if(front){r(c-7,10,15,3,hair);r(c-4,14,2,4,ink);r(c+3,14,2,4,ink);r(c-1,19,3,1,'#b5534b')}
    if(o.hat){
      for(let i=0;i<11;i++)r(c-2-Math.round(i*1.45),2+i,5+Math.round(i*2.9),1,i>8?'#c98f4c':i%3?'#ffe2a0':'#efc578');
    }else{
      box(c-9,2,19,11,o.shade,4);box(c-8,2,17,9,o.helmet,4);r(c-4,3,6,2,'#ffffff99');
      if(front)r(c-9,11,19,2,o.shade)
    }
    if(front){
      if(o.basket){box(c-9,42,19,11,'#574c69',1);for(let x=c-7;x<c+9;x+=3)r(x,43,1,9,'#a49bb8');r(c-8,46,17,1,'#a49bb8')}
      if(o.flowers){
        box(c-8,47,17,10,'#a35f31',2);r(c-7,49,15,1,'#d18f52');r(c-7,52,15,1,'#d18f52');
        box(c-11,37,23,12,'#3d8a45',3);
        for(const [x,y] of [[-9,38],[-3,36],[4,37],[8,41],[-6,43],[1,42]]){r(c+x,y,4,4,'#f07aa6');r(c+x+1,y+1,2,2,'#ffd0dc')}
      }else{
        const y=o.basket?55:46;box(c-5,y-1,11,8,ink,2);box(c-4,y,9,6,'#ffe58a',2);r(c-3,y+1,3,2,'#fffdf0')
      }
    }else{
      if(o.box){box(c-15,18,31,27,'#a84c0d',2);box(c-14,19,29,24,'#f58a1f',2);r(c-13,20,27,2,'#ffb052');r(c-1,19,3,24,'#7e3a12');r(c-14,29,29,2,'#7e3a12');r(c-9,34,6,4,'#fff3dc')}
      if(type===0){box(c+1,30,11,9,'#6d3e26',2);r(c+2,31,9,3,'#9a5c36')}
      if(!o.thin)box(c-9,41,19,5,o.dark,2);
      r(c-3,49,7,5,ink);r(c-2,50,5,3,'#ff5145')
    }
    return finish(s,front?[[c,o.basket?57:49]]:[[c,51]])
  }
  function finish({c},lamps){
    return {image:outline(c),w:c.width*PIXEL,h:c.height*PIXEL,lamps:lamps.map(([x,y])=>[(x-c.width/2)*PIXEL,(y-c.height)*PIXEL])}
  }
  const cache={};
  function get(type,front){
    const key=type+(front?'f':'b');
    return cache[key]??=type===6?bus(front):type===7?van(front):cars[type]?car(type,front):rider(type,front)
  }
  return {get}
})();
