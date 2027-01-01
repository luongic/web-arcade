// Everything that stands in the streets, from the houses to the smallest flower pot, drawn from
// back to front together with whoever is on the move. Something further down the screen is
// closer, so it covers what stands behind it. Whatever hides the player fades.
const cityScene=(()=>{
  const {rect,oval,standing,still}=townArt;
  const {width,half,doors,venues:places,junctions,terraces,alleys,bridges,lines,north,south,onRoad}=streets;
  const ink='#241931';
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
  const list=[],quay=[];
  // y is the foot; l, r and up say how far the picture reaches around it. order settles ties.
  const add=(y,x,l,r,up,draw,order=1,more={})=>{const item={y,x,l,r,up,draw,order,fade:1,...more};list.push(item);return item};
  const ratio=[393/406,428/404,411/403,124/409,405/332,384/412,380/269,442/258,219/298];
  function put(i,x,y,h,flip=false,more={}){
    const w=h*ratio[i]/2;
    return add(y,x,w,w,h,(g,s)=>standing(g,i,x,y,h,s.lighting,flip),1,{prop:i,...more})
  }
  function lamp(x,y,h=62){
    return add(y,x,48,48,h+14,(g,s)=>{standing(g,3,x,y,h,s.lighting);cityLight.lamp(g,x,y,h,s.lighting.lit);if(townArt.festive)tet.pennant(g,x,y,h,s.lighting)},1,{lamp:true,thin:9})
  }
  // Doors, gates and crossings stay open, and so does the view of some fronts.
  const fronts={tdtu:315,kotiti:118,pizzahut:112,circlek:112},busy=[...doors,...places.map(v=>v.gate),...places.filter(v=>fronts[v.id]).map(v=>({x:v.x,y:v.gate.y,room:fronts[v.id]}))];
  const open=(x,y,room=74)=>busy.every(p=>Math.abs(p.x-x)>Math.max(room,p.room??0)||Math.abs(p.y-y)>60)&&
    !junctions.some(j=>Math.abs(j.x-x)<112&&Math.abs(j.y-y)<112)&&![-16,0,16].some(d=>onRoad({x:x+d,y}));

  // --- Houses, shops and the landmarks ---
  for(const h of houses.list)add(h.y,h.x+h.w/2,h.w/2,h.w/2,h.depth,(g,s)=>houses.draw(g,h,s.lighting),2);
  townArt.buildings.forEach((b,i)=>add(b.y,b.x,b.width/2,b.width/2,b.height,(g,s)=>townArt.shop(g,i,s.time,s.near,s.lighting),0,{shop:i,reach:145}));
  for(const v of places)if(landmarks.size[v.id]){
    const [l,r,up]=landmarks.size[v.id];
    add(v.foot,v.x,l,r,up,(g,s)=>venues.tower(g,v,s.time,s.lighting),1,{tower:v.id,body:v.solid[0]})
  }
  for(const s of riverLife.spans){const {w,h}=riverLife.rises[s.kind];add(s.y,s.x,w/2,w/2,h,(g,o)=>riverLife.above(g,s,o.time,o.lighting),1,{frame:true})}

  // --- Along the pavements: lamps and trees by the kerb, a few things people leave outside ---
  const level=lines.filter(([,a,,b])=>a===b);
  for(const [l,y,r] of level){
    const kerb=y-half-3;let n=0;
    for(let x=Math.max(l,0)+70;x<Math.min(r,width)-40;x+=104,n++){
      const at=x+hash(x+y)*34-17;
      if(!open(at,kerb))continue;
      if(n%2)lamp(Math.round(at),kerb);
      else if(hash(at)>.3)put([1,2,0,2][Math.floor(hash(at+3)*4)],Math.round(at),kerb-1,70+hash(at+5)*16,hash(at)>.6,{pit:true})
    }
  }
  terraces.forEach((t,i)=>{
    const street=level.some(([l,y,r])=>y===t.y+96&&l<t.r&&r>t.l);
    for(let x=t.l+24,k=0;x<t.r-20;x+=62,k++){
      const at=Math.round(x+hash(i*9+k)*22),kind=hash(i*5.1+k*2.3);
      if(street){
        if(!open(at,t.y+20,44))continue;
        if(kind<.2)put(4,at,t.y+12,23,kind<.1);
        else if(kind<.27)put(5,at,t.y+16,40);
        else if(kind<.42)stools(at,t.y+15,i+k);
        else if(kind<.47)put(8,at,t.y+12,14,kind<.45)
      }else if(kind<.14)put(8,at,t.y+13,13,kind<.07);else if(kind<.24)put(4,at,t.y+13,21,kind<.19)
    }
  });
  // A low table with plastic stools, and somebody having coffee.
  function stools(x,y,n){
    const look=n%12,top=['#4f86d8','#e2584f','#3fa58c'][n%3],seat=['#e2584f','#4f86d8','#f2b632'][n%3];
    add(y,x,20,20,26,(g,s)=>{
      still(g,'stools'+look,x,y,44,30,s.lighting,g=>{
        const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
        oval(g,0,0,19,4,'#27173850');
        venues.person(g,-13,-2,{top:['#ffd04a','#8fd0f0','#fff3dc','#ff9ac0'][look%4],bottom:'#4d4777',dir:'right',size:.62,long:look%2>0,hair:['#392a4e','#8a4b2f','#2c2440'][look%3]});
        for(const a of [-16,9]){r(a,-6,8,7,ink);r(a+1,-5,6,2,seat);r(a+1,-3,1,3,seat);r(a+6,-3,1,3,seat)}
        r(-6,-10,13,11,ink);r(-5,-9,11,3,top);r(-4,-6,2,6,top);r(3,-6,2,6,top);
        r(-3,-13,3,4,'#6a3b2a');r(-3,-13,3,1,'#fff');r(2,-12,3,3,'#fff6dc')
      });
      if(s.lighting.lit<.5){const k=(s.time*.6+n*.3)%1;rect(g,x-2+Math.sin(k*6)*1.5,y-15-k*8,1,2,`rgba(255,255,255,${.5*(1-k)})`)}
    })
  }
  // The mouth of an alley: a plate with its number, lanterns on a wire, pots along the walls.
  alleys.forEach(([x,y,u,v],i)=>{
    if(x!==u){for(let a=x+40;a<u-20;a+=150)lantern(a+hash(a)*40,y+1,i);return}
    const foot=v,street=level.some(([l,q,r])=>q===v+94&&x>l&&x<r);
    if(street){
      const number=String(12+Math.floor(hash(i*3.7)*88));
      add(foot,x,24,24,62,(g,s)=>{
        for(const a of [-22,20]){rect(g,x+a,foot-58,3,58,ink);rect(g,x+a+1,foot-57,1,57,'#8fa6c9')}
        rect(g,x-22,foot-60,45,15,ink);rect(g,x-21,foot-59,43,13,'#2563b0');rect(g,x-20,foot-58,41,1,'#9cc6f5');
        g.save();g.font='700 9px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('HẺM '+number,x+.5,foot-52);g.restore();
        if(s.lighting.lit>.02){g.save();g.globalAlpha*=s.lighting.lit;townArt.light(g,x,foot-50,34,'#8fc0ff70');g.restore()}
      },1,{frame:true})
    }
    lantern(x,Math.round((y+v)/2),i,20);
    for(const [k,a] of [[0,-18],[1,18]]){const at=y+30+hash(i*2+k)*Math.max(10,v-y-60);pot(x+a,at,i+k)}
  });
  function lantern(x,y,n,reach=30){
    const high=54;
    add(y,x,reach+4,reach+4,high+6,(g,s)=>{
      for(let k=-reach;k<=reach;k+=2)rect(g,x+k,y-high+8*(1-(k/reach)**2),2,1,'#3a2a4a');
      for(const [k,a] of [-.6,0,.6].entries()){
        const u=x+a*reach,v=y-high+8*(1-a*a)+Math.sin(s.time*1.3+n+k)*.6,c=townArt.festive?k===1?'#ffc94a':'#f0353f':['#ff5d5d','#ffc94a','#ff8fbf','#6fd9c0'][(n+k)%4];
        rect(g,u-3,v,7,8,ink);rect(g,u-2,v+1,5,6,c);rect(g,u-1,v+2,1,4,'#ffffff80');rect(g,u,v+8,1,3,c);
        if(s.lighting.lit>.02){g.save();g.globalAlpha*=s.lighting.lit;townArt.light(g,u+.5,v+4,15,'#ffc45ab0');g.restore()}
      }
    },1,{frame:true})
  }
  function pot(x,y,n){
    const look=n%6;
    add(y,x,6,6,16,(g,s)=>still(g,'pot'+look,x,y,16,18,s.lighting,g=>{
      const r=(a,b,w,h,c)=>rect(g,a,b,w,h,c);
      r(-4,-5,8,6,ink);r(-3,-5,6,5,'#b5603f');r(-3,-5,6,1,'#e59a6a');r(-5,-14,10,10,'#24563a');r(-4,-14,4,5,'#79bd55');r(1,-12,4,4,'#4f9a4a');r(-2,-9,3,3,'#66ad4f');
      if(look%2)r(0,-14,2,2,'#ff7fae');if(look%3===0)r(-4,-10,2,2,'#ffd15c')
    }))
  }

  // --- By the water and on the bridges ---
  const clearOf=(x,room)=>!bridges.some(b=>x>b.l-room&&x<b.r+room);
  for(let x=70,n=0;x<width-30;x+=96,n++){
    if(!clearOf(x,30))continue;
    const up=Math.round(north(x)),down=Math.round(south(x)),middle=x>1290&&x<1670;
    // Nothing stands between the tower and the water.
    if(n%2){if(Math.abs(x-1480)>90){lamp(x,up-5,60);quay.push(x)}}
    else if(!middle)put(n%4?6:0,x,up-(n%4?16:7),n%4?22:86+hash(x)*10,hash(x)>.5);
    if(n%2===0){if(hash(x+9)>.25)put([2,0,1][n/2%3],x+20,down+19,80+hash(x)*12,hash(x)>.5)}
    else if(n%4===1)put(6,x,down+23,22);else lamp(x,down+20,60)
  }
  // Signboards where people like to fish.
  for(const [x,foot] of [[1400,north(1400)-5],[610,north(610)-5],[2420,north(2420)-5],[610,south(610)+17],[1572,south(1572)+17],[2470,south(2470)+17]])
    add(foot,x,20,20,44,(g,s)=>still(g,'fish',x,foot,44,46,s.lighting,fishing.sign));
  for(const b of bridges)for(let y=1290;y<1770;y+=96)for(const x of [b.l+6,b.r-6])lamp(x,y,54);

  // --- Parks and the edges of the city ---
  for(const s of [-1,1])for(const [a,y,i,h] of [[176,1300,1,92],[226,1292,2,86],[284,1290,1,90],[180,1356,2,84],[236,1342,0,96],[182,1412,1,88]])put(i,1480+s*a,y,h,s>0);
  for(const [x,y,i,h] of [[1588,2180,1,92],[1632,2164,2,82],[1752,2180,1,92],[1708,2166,2,82],[1580,2216,7,20],[1760,2216,7,20]])put(i,x,y,h,x>1670);
  for(const s of [-1,1])put(6,1670+s*62,2238,24);
  for(const x of [-6,width+6])for(let y=250,n=0;y<2700;y+=74,n++){
    const inWater=y>north(x)-30&&y<south(x)+40,street=onRoad({x:x<0?20:width-20,y})||onRoad({x:x<0?20:width-20,y:y-20});
    if(inWater||street)continue;
    if(n%2)put(7,x,y,26);else put([1,2,0][n/2%3],x,y,92,x>0)
  }
  // The wood along the south, thick enough to close the view.
  for(let k=0;k<4;k++)for(let x=-10+(k%2)*38,n=0;x<width+30;x+=76,n++)put([1,1,0,1,2,1][Math.floor(hash(x*1.7+k*9)*6)],Math.round(x+hash(x+k)*22-11),2812+k*52+Math.round(hash(x*3+k)*16),96+hash(x+k*3)*16,hash(x)>.5);
  for(let x=20;x<width;x+=52)put(7,x,2756,25,hash(x)>.5);

  // The walking street has two rows of trees, in the beds that venues.js paints.
  const promenade=places.find(v=>v.id==='walk');
  if(promenade)for(const s of [-1,1])for(let y=promenade.top+26,n=0;y<promenade.bottom;y+=74,n++)put([1,2,2,1][(n+(s>0?1:0))%4],promenade.x+s*107,y+2,76+hash(y*s)*12,s>0);
  // Venues bring their own lamps, and the heroes stand in front of their tower.
  for(const v of places)for(const s of [-1,1])if(v.id!=='walk')lamp(v.x+s*(v.half-4),v.bottom+3,58);
  // What moves in front of a building is drawn after it.
  for(const v of places)if(venues.list[v.id].front)add(v.foot+8,v.x,130,130,160,(g,s)=>{g.save();g.translate(v.x,v.top);venues.list[v.id].front(g,s.time);g.restore()},1,{open:true});
  // Trees in the two courts of the university, between block C and the wings.
  const school=places.find(v=>v.id==='tdtu');
  if(school)for(const s of [-1,1])for(const [a,d,i,h] of [[112,3,1,60],[146,9,2,52],[92,12,7,18],[176,10,7,20]])put(i,school.x+s*a,school.foot+d,h,s>0);
  const base=places.find(v=>v.id==='tower');
  if(base)add(base.top+venues.squad.FLOOR,base.x,150,150,700,(g,s)=>venues.heroes(g,s.time),3,{open:true});

  list.sort((a,b)=>a.y-b.y||a.order-b.order);

  // --- From back to front ---
  const covers=(i,hero)=>i.y>hero.y+1&&i.y-i.up<hero.y&&Math.abs(hero.x-i.x)<(i.thin??Math.max(i.l,i.r)*(i.prop<3?.8:1))+6;
  // state: time, lighting, near (the shop whose door the player is at) and hero.
  // moving: everyone on the move, sorted by foot, each with y and draw(g).
  let spring;
  function draw(g,view,state,moving,quick=false){
    const all=townArt.festive?spring??=[...list,...tet.stands].sort((a,b)=>a.y-b.y||a.order-b.order):list;
    const l=view.x,r=view.x+view.w,t=view.y,b=view.y+view.h;
    let k=0;
    for(const i of all){
      if(i.y+30<t||i.y-i.up-30>b)continue;
      const reach=i.reach??0;
      if(i.x+Math.max(i.r,reach)<l||i.x-Math.max(i.l,reach)>r)continue;
      while(k<moving.length&&moving[k].y<=i.y)moving[k++].draw(g);
      const hide=!i.open&&covers(i,state.hero),goal=hide?(i.frame?.7:i.tower?.4:i.prop<3?.32:.45):1;
      i.fade=quick?goal:i.fade+(goal-i.fade)*.16;
      if(i.fade>.995)i.draw(g,state);
      else{g.save();g.globalAlpha=i.fade;i.draw(g,state);g.restore()}
    }
    while(k<moving.length)moving[k++].draw(g)
  }
  return {list,quay,open,level,draw}
})();
