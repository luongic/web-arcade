/* Interactive city. Both modes share the catalog, current selection, links,
   translations, sound switch and quick demos from arcade.js. */
(()=>{
  const world=$('#world'),ctx=world.getContext('2d',{alpha:false});
  const town=$('#town'),directory=$('#directory'),mapButton=$('#map-open');
  const {doors,distance,clamp}=streets;
  const {buildings,rect,oval}=townArt;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const crowd=cityLife.create();
  const face=$('#clock-face'),choices=$('#clock-choices'),clockWidget=$('#clock');
  let currentLight,override=null,clockKey='';
  const presets=Array.from(choices.querySelectorAll('[data-hour]'));
  function updateClock(dt=0){
    const local=cityLight.localHour(Date.now()),shown=override??local;
    const target=cityLight.lighting(shown);
    if(!currentLight||reduced.matches||dt===0)currentLight=target;
    else for(const k of ['day','lit','night','dawn']){
      const delta=target[k]-currentLight[k];
      currentLight[k]=Math.abs(delta)<.001?target[k]:currentLight[k]+delta*(1-Math.exp(-dt*6))
    }
    const time=cityLight.clockText(local),key=time+'/'+override+'/'+lang;
    if(key===clockKey)return;
    clockKey=key;
    const preview=override!==null,value=cityLight.clockText(shown);
    $('#clock-city').textContent=preview?t('previewTime'):tr('Sài Gòn','Saigon');
    face.querySelector('time').textContent=value;
    presets[0].querySelector('time').textContent=time;
    clockWidget.classList.toggle('preview',preview);
    clockWidget.classList.toggle('night',target.night>.5);
    face.title=tr('Xem thử các buổi trong ngày','Preview the time of day');
    face.setAttribute('aria-label',t('clockTitle')+' · '+(preview?t('previewTime'):t('live'))+' '+value+' · '+face.title);
    for(const btn of presets){
      btn.setAttribute('aria-pressed',String(preview?Number(btn.dataset.hour)===override:btn.dataset.hour==='auto'))
    }
  }
  function setChoices(open){
    choices.hidden=!open;face.setAttribute('aria-expanded',String(open));
    if(open){resetInput();choices.querySelector('[aria-pressed="true"]').focus({preventScroll:true})}
  }
  face.onclick=()=>{beep();setChoices(choices.hidden)};
  for(const btn of presets)btn.onclick=()=>{
    override=btn.dataset.hour==='auto'?null:Number(btn.dataset.hour);
    setChoices(false);beep('go');face.focus({preventScroll:true});
  };
  document.addEventListener('pointerdown',e=>{if(!choices.hidden&&!clockWidget.contains(e.target))setChoices(false)});
  document.addEventListener('focusin',e=>{if(!choices.hidden&&!clockWidget.contains(e.target))setChoices(false)});
  const river=$('#river'),castButton=$('#cast'),fishbook=$('#fishbook');
  const covered=()=>modal.open||directory.open||fishbook.open;
  let bank=false;
  const game=fishing.create(storage.read('fish-log')||'',(phase,note)=>{
    const sound={cast:'tap',bite:'bite',reel:'go',caught:'win'}[phase]??(note==='lost'?'miss':phase==='wait'&&!note?'splash':'');
    if(sound)beep(sound);
    if(phase==='cast')storage.write('fish-turns',game.turns);
    if(phase==='caught'&&!game.result.fish.junk)storage.write('fish-log',JSON.stringify(game.log));
    riverCard()
  },Math.random,fishing.stock(storage.read('fish-turns')));
  const casts=()=>lang?game.turns+(game.turns===1?' cast left':' casts left'):'Còn '+game.turns+' lượt câu';
  let earned=false,asking=false;
  function riverCard(){
    const {phase,note,result}=game,empty=phase==='idle'&&!game.turns,level=tr('Cấp ','Level ')+(game.level+1);
    river.classList.toggle('alert',phase==='bite');
    town.classList.toggle('playing',game.busy&&phase!=='caught');
    let type=t('fishing')+' · '+level,title=empty?tr('Hết lượt câu','No casts left'):casts(),pic=fishing.fish[0];
    const tips={
      idle:note==='lost'?tr('Cá thoát mất rồi! Giữ nút để quăng lại.','It got away! Hold to cast again.'):tr('Giữ nút hoặc Space, rồi thả để quăng.','Hold the button or Space, then let go to cast.'),
      charge:tr('Thả khi thanh lực gần đầy để câu cá to.','Let go near full power to reach bigger fish.'),
      cast:tr('Vút…','Whoosh…'),
      wait:note==='missed'?tr('Hụt mất! Chờ con khác…','Too slow! Wait for another…'):tr('Chờ dấu chấm than rồi giật cần.','Wait for the exclamation mark, then strike.'),
      bite:tr('Cá cắn câu, giật ngay!','A bite! Strike now!'),
      reel:tr('Giữ để nâng, thả để hạ. Giữ cá trong ô xanh.','Hold to rise, let go to sink. Keep the fish in the green bar.')
    };
    const names={idle:tr('Quăng câu','Cast'),charge:tr('Thả ra!','Let go!'),cast:'…',wait:tr('Thu dây','Reel in'),bite:tr('Giật!','Strike!'),reel:tr('Giữ để nâng','Hold to rise'),caught:tr('Câu tiếp','Fish again')};
    let tip=tips[phase];
    if(empty)tip=(note==='lost'?tr('Cá thoát mất rồi! ','It got away! '):'')+t('earn');
    else if(phase==='idle'&&game.turns<3)tip+=' '+tr('Mở website ở tòa nhà: +1 lượt.','Open a building’s site: +1 cast.');
    if(phase==='caught'){
      pic=result.fish;title=result.fish.name[lang];
      if(result.fish.junk){type=tr('Không phải cá…','Not a fish…');tip=tr('Cảm ơn bạn đã dọn sạch dòng sông!','Thanks for cleaning up the river!')}
      else{
        type=result.first?tr('Loài mới!','New species!'):result.record?tr('Kỷ lục mới!','New record!'):t('fishing')+' · '+level;
        tip=result.cm+' cm'+(result.star?' · '+'★'.repeat(result.star):'')+(result.perfect?tr(' · Hoàn hảo!',' · Perfect!'):'')
      }
    }
    fishing.show($('#river-icon'),pic);
    $('#river-type').textContent=type;$('#river-title').textContent=title;$('#river-tip').textContent=tip;
    castButton.textContent=empty?tr('Tìm tòa nhà','Find building'):names[phase];
    document.querySelectorAll('.casts').forEach(b=>b.textContent=casts()+'.');
    const bonus=$('#door-bonus');bonus.classList.toggle('earned',earned);
    bonus.textContent=earned?tr('+1 lượt câu! ','+1 cast! ')+casts()+'.':tr('Mở website để được thêm 1 lượt câu cá.','Open the site to earn 1 more fishing cast.');
    $('#fishbook-open').textContent=tr('Sổ cá ','Log ')+game.species+'/'+fishing.fish.length
  }
  function pull(){
    keys.clear();touches.clear();focusGame();
    // Out of casts: show the map only once the key or tap is over, so the same press
    // cannot also act on the map that appears under it.
    asking=game.phase==='idle'&&!game.turns;
    game.press();resume()
  }
  function findBuilding(){
    if(asking){asking=false;if(bank)openMap()}
  }
  // Each visit to a project's site from its building is worth one cast.
  function earn(){
    game.turns++;earned=true;storage.write('fish-turns',game.turns);riverCard()
  }
  function openLog(){
    freeze();beep();
    $('#fishbook-count').textContent=game.species+'/'+fishing.fish.length+tr(' loài · đã câu ',' species · caught ')+game.total;
    $('#catches').replaceChildren(...fishing.fish.map(f=>{
      const seen=game.log[f.id],item=el('li',seen?'':'unknown'),icon=el('canvas');fishing.show(icon,f);
      item.append(icon,el('span','',seen?f.name[lang]:'???'));
      if(seen){
        item.append(el('small','',tr('Lớn nhất ','Best ')+seen[1]+' cm · ×'+seen[0]));
        if(seen[2]){const stars=el('small','stars','★'.repeat(seen[2]));stars.setAttribute('role','img');stars.setAttribute('aria-label',seen[2]+tr(' sao',' stars'));item.append(stars)}
      }else item.append(el('small','',f.when==='night'?tr('Chỉ ban đêm','Night only'):f.when==='day'?tr('Chỉ ban ngày','Day only'):f.deep>=.5?tr('Quăng thật xa','Cast far'):tr('Chưa câu được','Not caught yet')));
      return item
    }));
    fishbook.showModal()
  }
  function shore(){
    const at=loaded&&!path.length&&streets.riverside(p);
    const here=path.length?-1:streets.venueAt(p);
    if(at!==bank||here!==spot){if(!at)game.cancel();bank=at;spot=here;sync()}
  }
  const keys=new Set(),touches=new Map();
  const vectors={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
  const directions={arrowup:'up',arrowleft:'left',arrowright:'right',arrowdown:'down',a:'left',w:'up',d:'right',s:'down'};
  // Read letters by position, so WASD also works while a Korean layout is active.
  const command=e=>/^Key[WASDEM]$/.test(e.code||'')?e.code.slice(3).toLowerCase():e.key.toLowerCase();
  let active=false,loaded=false,error=false,frame=0,stamp=0;
  let p=null,near=-1,target=-1,path=[],lastProject=-1,view,age=1,cheer=null,step=0,dir='down',moving=false;
  const visited=new Set((storage.read('city-visits')||'').split(',').filter(id=>projects.some(q=>q.id===id)));
  // A held press on the city: the character walks after the pointer until it is let go.
  let lead=null,led=false;
  const HOLD=200;
  function resetInput(){lead=null;game.drop();keys.clear();touches.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
  // Even a key tap shorter than one animation frame should take one small step.
  function firstStep(direction){
    const [x,y]=vectors[direction];stopRoute();
    const next=streets.walk(p,x*12,y*12);
    step+=distance(next,p);p=next;dir=direction;
    arrive(streets.entrance(p),true)
  }
  function freeze(){resetInput();cancelAnimationFrame(frame);frame=0;stamp=0}
  function resume(){if(active&&loaded&&!frame&&!document.hidden&&!covered())frame=requestAnimationFrame(render)}
  function focusGame(){if(active&&!covered())world.focus({preventScroll:true})}
  const signs=[],places=[];
  // The couple's name tag is a real link; a press on either of them follows it too.
  const tag=el('a','couple-name');
  tag.href=couple.url;tag.target='_blank';tag.rel='noopener';tag.hidden=true;
  tag.append(couple.names[0],el('i','','♥'),couple.names[1]);
  tag.addEventListener('click',()=>beep('go'));$('#signs').append(tag);
  projects.forEach((project,i)=>{
    const sign=el('button','building-name',project.title);
    const place=el('button','destination');
    const icon=el('img');icon.src='art/'+project.id+'.svg';icon.alt='';
    place.append(icon,el('span','',project.title));
    sign.tabIndex=-1;sign.hidden=true;
    sign.onclick=()=>{focusGame();go(i)};
    place.onclick=()=>{directory.close();go(i)};
    $('#signs').append(sign);$('.locations').append(place);
    // On wide screens the map mirrors the streets.
    const [column,row]=streets.cells[i];
    place.style.setProperty('--cell',(row+1)+'/'+(column+1));
    signs.push(sign);places.push(place)
  });
  // Sports courts, parks and the rest: a sign, a place on the map and a line of text.
  const spots=streets.venues.map(v=>{
    const {name}=venues.list[v.id],sign=el('button','building-name venue-name'),place=el('button','destination venue');
    const visit=()=>{focusGame();goVenue(v)},label=el('span');
    sign.tabIndex=-1;sign.hidden=true;sign.onclick=visit;
    const picture=el('canvas');place.append(picture,label);place.onclick=()=>{directory.close();visit()};
    place.style.setProperty('--cell',(v.cell[1]+1)+'/'+(v.cell[0]+1));
    $('#signs').append(sign);$('.locations').append(place);
    return {v,name,sign,label,picture}
  });
  function goVenue(v){if(loaded){resetInput();routeTo(v.gate)}}
  let drawnMap=false,spot=-1;
  function counters(){
    const count=visited.size+'/'+projects.length;
    document.querySelectorAll('.count').forEach(el=>el.textContent=count);
    mapButton.setAttribute('aria-label',t('map')+' · '+t('visited')+' '+count);
    signs.forEach((s,i)=>{
      const seen=visited.has(projects[i].id);
      for(const b of [s,places[i]]){
        b.classList.toggle('here',near===i);
        b.classList.toggle('seen',seen);
        b.classList.toggle('destination-active',target===i);
        b.setAttribute('aria-label',projects[i].title+(near===i?tr(' · Bạn đang ở đây',' · You are here'):seen?' · '+t('visited'):''))
      }
    })
  }
  function sync(){
    town.setAttribute('aria-label',t('explore'));
    $('#city-mode').title=t('explore');$('.modes').setAttribute('aria-label',tr('Chế độ','View mode'));
    $('#pad').setAttribute('aria-label',t('move'));
    $('#map-close').setAttribute('aria-label',t('close'));
    world.setAttribute('aria-label',tr('Thành phố, dùng W A S D hoặc phím mũi tên để đi. Nhấn M để chọn điểm đến.','City, use W A S D or arrow keys to move. Press M for destinations.'));
    document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-label',lang?b.dataset.step:({up:'Lên',left:'Trái',right:'Phải',down:'Xuống'})[b.dataset.step]));
    counters();
    for(const {name,sign,label} of spots)sign.textContent=label.textContent=name[lang];
    const show=active&&near>=0&&target<0&&loaded&&!path.length;
    const dock=$('#door'),status=$('#route-status');
    dock.hidden=!show;
    if(show){
      const project=projects[near];
      $('#door-type').textContent=project.type[lang];
      $('#shop-title').textContent=project.title;
      $('#shop-icon').src='art/'+project.id+'.svg';
      $('#visit').href=project.url;$('#visit').setAttribute('aria-label',t('open')+' · '+project.title);
      const gh=$('#door-repo');gh.hidden=!project.repo;
      if(project.repo)gh.href=project.repo;else gh.removeAttribute('href')
    }
    river.hidden=!(active&&loaded&&bank);town.classList.toggle('at-river',!river.hidden);
    $('#fishbook-close').setAttribute('aria-label',t('close'));riverCard();
    let message='';
    if(error)message=tr('Không tải được tranh. Bấm để thử lại.','Artwork unavailable. Tap to retry.');
    else if(!loaded)message=tr('Đang mở thành phố…','Opening the city…');
    else if(target>=0)message=tr('Đang tới ','Walking to ')+projects[target].title;
    else if(cheer&&!show&&!bank)message=venues.squad.cheers[cheer.id][lang];
    else if(!show&&!bank&&!path.length)message=spot>=0?venues.list[streets.venues[spot].id].name[lang]+' · '+venues.list[streets.venues[spot].id].note[lang]:tr('Chọn tòa nhà hoặc đi đến cửa để mở dự án.','Pick a building or walk to its door to open a project.');
    status.textContent=message;status.hidden=!message;
    status.classList.toggle('error',error);
    status.onclick=error?openArt:null
  }
  // A press on one of the heroes at the tower. With reduced motion only the text appears.
  function callHero(id){
    focusGame();
    if(!reduced.matches){if(!venues.squad.start(id))return;venues.squad.play(id)}
    cheer={id,until:age+venues.squad.LENGTH[id]};sync()
  }
  function arrive(n,announce){
    if(n===near)return;
    near=n;earned=false;
    if(n>=0){
      select(n,false,true);lastProject=n;
      const count=visited.size;
      visited.add(projects[n].id);
      if(count!==visited.size)storage.write('city-visits',[...visited].join(','));
      if(announce)beep(visited.size===projects.length&&count<projects.length?'win':'go')
    }
    sync()
  }
  function go(i){
    if(!loaded)return;
    resetInput();
    if(i===near&&!path.length&&distance(p,doors[i])<2){preview();return}
    routeTo(doors[i],i)
  }
  function routeTo(dest,i=-1){
    game.cancel();path=streets.route(p,dest);
    if(!path.length)return;
    target=i;
    near=-1;earned=false;sync();beep('tap')
  }
  function stopRoute(){
    if(path.length||target>=0){path=[];target=-1;sync()}
  }
  // Where to step next on the way to the pointer, going around whatever stands between.
  function follow(){
    if(!lead)return null;
    if(!lead.on){
      if(performance.now()-lead.since<HOLD)return null;
      lead.on=led=true;stopRoute()
    }
    const goal=streets.ground({x:view.x+lead.x/view.zoom,y:view.y+lead.y/view.zoom});
    lead.goal=goal;lead.away=distance(p,goal);
    if(lead.away<5)return null;
    if(streets.clear(p,goal)){lead.next=null;return goal}
    // The way round is worked out a few times a second, or on reaching a corner.
    if(!lead.next||age-lead.asked>.15||distance(p,lead.next)<2){lead.next=streets.route(p,goal)[0]??null;lead.asked=age}
    return lead.next
  }
  function move(dt){
    let dx=0,dy=0;
    for(const v of new Set([...keys,...touches.values()])){
      dx+=vectors[v][0];dy+=vectors[v][1]
    }
    const prev=p,next=dx||dy?null:follow();
    if(next){
      dx=next.x-p.x;dy=next.y-p.y;
      // Unhurried close to the pointer, quicker the farther it is.
      const d=Math.hypot(dx,dy),travel=Math.min(d,dt*clamp(lead.away*2.4,80,280));
      p=streets.walk(p,dx*travel/d,dy*travel/d)
    }else if(dx||dy){
      stopRoute();
      const speed=dt*189/Math.hypot(dx,dy);
      p=streets.walk(p,dx*speed,dy*speed)
    }else if(path.length){
      let left=dt*360;
      while(left>0&&path.length){
        const point=path[0],diff=distance(p,point);
        if(diff<=left){left-=diff;p={...path.shift()}}
        else{p={x:p.x+(point.x-p.x)*left/diff,y:p.y+(point.y-p.y)*left/diff};left=0}
      }
      if(!path.length){target=-1;sync()}
    }
    const travel=distance(prev,p);moving=travel>.01;
    if(moving){
      step+=travel;
      const x=p.x-prev.x,y=p.y-prev.y;
      dir=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
    }
    if(game.busy)dir='down';
    if(!path.length){
      const i=streets.entrance(p);
      if(i!==near)arrive(i,true);
      if(i>=0&&!dx&&!dy)dir='down'
    }
  }
  function position(){
    const {w,h}=view;
    // Keep the hero above the controls, the roofline below the top bar, and
    // the camera still when the whole row fits on the screen.
    const minX=Math.min(0,(streets.width-w)/2),maxX=Math.max(streets.width-w,minX);
    return {x:clamp(p.x-w/2,minX,maxX),y:p.y-h*view.anchor+(game.busy?70:0)}
  }
  function resize(){
    if(!active)return;
    const w=world.clientWidth,h=world.clientHeight;
    if(!w||!h)return;
    const zoom=Math.min(Math.max(w/streets.width,h/603),h/455);
    const size=Math.min(window.devicePixelRatio||1,2);
    world.classList.remove("drawn");world.width=round(w*size);world.height=round(h*size);ctx.imageSmoothingEnabled=true;
    view={w:w/zoom,h:h/zoom,cw:w,ch:h,zoom,sx:world.width*zoom/w,sy:world.height*zoom/h,
      anchor:w<700 ? .568 : Math.max(.63,310*zoom/h)};
    Object.assign(view,position())
  }
  const round=Math.round;
  function render(now){
    frame=0;
    const elapsed=stamp?(now-stamp)/1000:0;
    if(stamp&&!lead&&!path.length&&!keys.size&&!touches.size&&!moving&&!game.busy&&elapsed<1/30&&Math.abs(view.x-position().x)+Math.abs(view.y-position().y)<.3){resume();return}
    const dt=Math.min(path.length ? .35 : .095,elapsed);stamp=now;
    age+=dt;move(dt);shore();
    if(cheer&&age>cheer.until){cheer=null;sync()}
    const to=position(),factor=reduced.matches?1:1-Math.exp(-13*dt);
    view.x+=(to.x-view.x)*factor;view.y+=(to.y-view.y)*factor;
    const xView=round(view.x*view.sx),yView=round(view.y*view.sy);
    ctx.setTransform(view.sx,0,0,view.sy,-xView,-yView);
    const clock=reduced.matches?1:age;
    updateClock(dt);game.advance(dt,currentLight.night);
    if(!reduced.matches)crowd.advance(dt,p);
    townArt.backdrop(ctx,view,clock,currentLight);
    townArt.buildingsAndProps(ctx,view,clock,near,p,currentLight);
    townArt.foliage(ctx,view,currentLight);
    fishing.river(ctx,view,clock);
    if(path.length){
      let last=p,skip=6-((age*22)%6);
      for(const point of path){
        const d=distance(last,point);
        for(;skip<d;skip+=10){
          const x=last.x+(point.x-last.x)*skip/d,y=last.y+(point.y-last.y)*skip/d;
          oval(ctx,x,y,2.8,2.5,'#773b5688');oval(ctx,x,y-.5,2,1.7,'#fff491')
        }
        skip-=d;last=point
      }
      const end=path.at(-1);
      oval(ctx,end.x,end.y,10,5,'#ffbb4acc');oval(ctx,end.x,end.y,7,3,'#fff4ca')
    }
    if(lead?.on&&lead.away>=5){
      const {x,y}=lead.goal,r=Math.sin(age*7);
      oval(ctx,x,y,11+r,5.5+r*.5,'#ffbb4acc');oval(ctx,x,y,7.5+r,3.6+r*.5,'#fff4ca')
    }
    townArt.motes(ctx,view,clock);
    cityLife.draw(ctx,view,crowd,clock,currentLight.lit,townArt.traffic,p,()=>townArt.character(ctx,p,clock,dir,moving,step));
    const marker=round(p.y)-48+round(Math.sin(clock*4)*1.7);
    fishing.draw(ctx,view,game,p,age);
    if(!game.busy)for(let i=0;i<7;i++){
      rect(ctx,p.x-7+i,marker+i,15-2*i,2,'#2a153b');
      if(i>0&&i<6)rect(ctx,p.x-5+i,marker+i,11-2*i,1,i===1?'#fff8bb':'#ffda36')
    }
    for(let i=0;i<buildings.length;i++){
      const b=buildings[i],s=signs[i],x=(b.x-view.x)*view.zoom,y=(b.y-181-view.y)*view.zoom;
      const hide=y<0||y>view.ch||x<4||x>view.cw-4||p.y<b.y-99||p.y>b.y+205;
      if(s.hidden!==hide)s.hidden=hide;
      if(!hide){
        const side=clamp(x,Math.min(85,view.cw*.18),view.cw-Math.min(85,view.cw*.18));
        const transform='translate('+round(side)+'px,'+round(y)+'px) translate(-50%,-100%)';
        if(s.style.transform!==transform)s.style.transform=transform
      }
    }
    {
      const n=crowd.pair,x=(n.x-view.x)*view.zoom,y=(n.y-38-n.lift-view.y)*view.zoom,hide=y<0||y>view.ch||x<0||x>view.cw;
      if(tag.hidden!==hide)tag.hidden=hide;
      // Near the edge the tag stays whole, like the signs on the buildings.
      const reach=Math.min(76,view.cw/2);
      if(!hide)tag.style.transform='translate('+round(clamp(x,reach,view.cw-reach))+'px,'+round(y)+'px) translate(-50%,-100%)'
    }
    for(const {v,sign} of spots){
      const x=(v.x-view.x)*view.zoom,y=(v.top-(venues.list[v.id].sign??venues.list[v.id].rise??33)-view.y)*view.zoom;
      const hide=y<0||y>view.ch||x<4||x>view.cw-4||p.y<v.top+30||p.y>v.bottom+203;
      if(sign.hidden!==hide)sign.hidden=hide;
      if(!hide){
        const side=clamp(x,Math.min(85,view.cw*.18),view.cw-Math.min(85,view.cw*.18));
        const transform='translate('+round(side)+'px,'+round(y)+'px) translate(-50%,-100%)';
        if(sign.style.transform!==transform)sign.style.transform=transform
      }
    }
    if(!world.classList.contains("drawn"))world.classList.add("drawn");
    if(active&&!covered()&&!document.hidden)resume()
  }
  async function openArt(){
    error=false;sync();
    try{await townArt.load();loaded=true}
    catch{error=true;sync();return}
    if(!active)return;
    resize();arrive(streets.entrance(p),false);shore();sync();resume()
  }
  function changeMode(value,save=true,reset=false){
    freeze();game.cancel();setChoices(false);active=value;stopRoute();if(!value)override=null;else updateClock();
    document.body.classList.toggle('exploring',active);
    $('#arcade-mode').setAttribute('aria-pressed',String(!active));
    $('#city-mode').setAttribute('aria-pressed',String(active));
    town.hidden=!active;
    if(save){saveAddress();beep(active?'go':'back')}
    if(active){
      if(!p||selected>=0&&lastProject!==selected||reset){
        const start=Math.max(0,selected);
        p={...doors[start]};lastProject=start;dir='down';near=-1
      }
      resize();openArt();if(save)focusGame()
    }else if(save)(tabs[selected]??tabs[0]).focus({preventScroll:true})
  }
  function openMap(){
    if(!active||covered())return;
    freeze();counters();beep();
    if(!drawnMap&&loaded){drawnMap=true;for(const {v,picture} of spots)venues.thumbnail(picture,v)}
    directory.showModal()
  }
  function useDoor(openDemo){
    if(near<0||path.length||!loaded)return;
    if(openDemo)preview();else $('#visit').click()
  }
  $('#arcade-mode').onclick=()=>{if(active)changeMode(false);else (tabs[selected]??tabs[0]).focus()};
  $('#city-mode').onclick=()=>{if(!active)changeMode(true);else focusGame()};
  $('#visit').onclick=()=>{beep('go');earn();focusGame()};
  $('#play-demo').onclick=()=>useDoor(true);
  $('#lang').addEventListener('click',()=>{sync();if(active)focusGame()});
  $('#audio').addEventListener('click',()=>{if(active)focusGame()});
  mapButton.onclick=openMap;
  $('#map-close').onclick=()=>directory.close();
  closeOutside(directory);closeOutside(fishbook);
  fishing.show($('#go-fishing canvas'),fishing.fish[2]);
  $('#go-fishing').onclick=()=>{directory.close();if(loaded){resetInput();routeTo({x:500,y:streets.bounds.b-6})}};
  $('#fishbook-open').onclick=openLog;
  $('#fishbook-close').onclick=()=>fishbook.close();
  for(const type of ['pointerup','pointercancel','lostpointercapture'])castButton.addEventListener(type,()=>game.release());
  castButton.addEventListener('pointerdown',e=>{
    if(e.button||!bank)return;
    e.preventDefault();castButton.setPointerCapture(e.pointerId);pull()
  });
  castButton.addEventListener('click',findBuilding);
  castButton.addEventListener('contextmenu',e=>e.preventDefault());
  // At the railing, a press on the water casts; once the line is out, any press counts.
  let playing=false;
  world.addEventListener('pointerdown',e=>{
    playing=active&&loaded&&bank&&!e.button&&(game.busy||view.y+e.offsetY/view.zoom>streets.bounds.b+8);
    if(playing){world.setPointerCapture(e.pointerId);pull();return}
    if(!active||!loaded||lead||e.button||e.ctrlKey)return;
    led=false;lead={id:e.pointerId,x:e.offsetX,y:e.offsetY,since:performance.now(),on:false};
    world.setPointerCapture(e.pointerId);focusGame();resume()
  });
  world.addEventListener('pointermove',e=>{
    if(lead?.id!==e.pointerId)return;
    // Dragging clearly means "follow me", so there is no need to wait.
    if(!lead.on&&Math.hypot(e.offsetX-lead.x,e.offsetY-lead.y)>12)lead.since=0;
    if(lead.on||!lead.since){lead.x=e.offsetX;lead.y=e.offsetY}
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,e=>{if(lead?.id===e.pointerId)lead=null});
  // A long touch would otherwise open the browser's own menu.
  world.addEventListener('contextmenu',e=>{if(lead||led)e.preventDefault()});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,()=>{if(playing)game.release()});
  for(const box of [modal,directory,fishbook])box.addEventListener('close',()=>{if(active){focusGame();resume()}});
  new MutationObserver(()=>{if(modal.open&&active)freeze()}).observe(modal,{attributes:true,attributeFilter:['open']});
  world.addEventListener('pointermove',e=>{
    if(!active||!loaded||e.pointerType!=='mouse')return;
    const point={x:view.x+e.offsetX/view.zoom,y:view.y+e.offsetY/view.zoom};
    world.style.cursor=townArt.pickBuilding(point)<0&&!venues.pickHero(point)&&!couple.hit(crowd.pair,point)?'crosshair':'pointer'
  });
  world.addEventListener('click',e=>{
    if(playing){playing=false;findBuilding();return}
    // Letting go after leading the character is not a press on what lies beneath.
    if(led){led=false;return}
    if(!active||!loaded)return;
    const bounds=world.getBoundingClientRect();
    const point={x:view.x+(e.clientX-bounds.left)/view.zoom,y:view.y+(e.clientY-bounds.top)/view.zoom};
    if(couple.hit(crowd.pair,point)){tag.click();focusGame();return}
    const hero=venues.pickHero(point);
    if(hero){callHero(hero);return}
    const i=townArt.pickBuilding(point);
    if(i>=0){go(i);return}
    // A tap on a court, a building or anything else solid leads to its gate.
    const v=streets.venues.find(v=>v.solid.some(b=>point.x>=b.l&&point.x<=b.r&&point.y>=b.t-(venues.list[v.id].rise??0)&&point.y<=b.b));
    if(v)goVenue(v);else routeTo(point)
  });
  document.addEventListener('keydown',e=>{
    if(!active||modal.open||fishbook.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    const key=command(e);
    // Holding Escape should not also leave the city once a walk or dialog has ended.
    if(key==='escape'&&e.repeat)return;
    if(!choices.hidden){
      if(key==='escape'){e.preventDefault();setChoices(false);face.focus();return}
      if(key==='arrowdown'||key==='arrowup'){
        e.preventDefault();
        const next=presets.indexOf(document.activeElement)+(key==='arrowup'?-1:1);
        presets[(next+presets.length)%presets.length].focus();return
      }
      if(key==='m'||Object.hasOwn(directions,key))setChoices(false)
    }
    if(key==='m'&&!e.repeat){e.preventDefault();if(directory.open)directory.close();else openMap();return}
    if(directory.open)return;
    const action=key==='enter'||key==='e'||e.code==='Space';
    if(bank&&action&&[world,document.body,castButton].includes(e.target)){e.preventDefault();if(!e.repeat)pull();return}
    if(key==='escape'){
      if(game.busy)game.cancel();else if(lead)lead=null;else if(path.length)stopRoute();else changeMode(false);return
    }
    if(Object.hasOwn(directions,key)){
      e.preventDefault();if(!loaded||game.phase==='reel')return;game.cancel();focusGame();if(!e.repeat&&!keys.has(directions[key]))firstStep(directions[key]);keys.add(directions[key]);return
    }
    if(e.repeat||![world,document.body].includes(e.target))return;
    if(action){
      e.preventDefault();useDoor(e.code==='Space')
    }
  });
  window.addEventListener('keyup',e=>{
    const key=command(e);keys.delete(directions[key]);
    if(key==='enter'||key==='e'||e.code==='Space'){game.release();findBuilding()}
  });
  document.querySelectorAll('[data-step]').forEach(b=>{
    b.addEventListener('pointerdown',e=>{
      if(!active||!loaded)return;e.preventDefault();focusGame();
      b.setPointerCapture(e.pointerId);firstStep(b.dataset.step);touches.set(e.pointerId,b.dataset.step);b.classList.add('held')
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{
      touches.delete(e.pointerId);b.classList.remove('held')
    });
    b.onclick=e=>{
      if(e.detail!==0||!active||!loaded)return;
      const [x,y]=vectors[b.dataset.step];stopRoute();p=streets.walk(p,x*24,y*24);focusGame()
    }
  });
  window.addEventListener('resize',resize);
  window.addEventListener('blur',resetInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze();else resume()});
  function readMode(){if(modal.open)modal.close();if(directory.open)directory.close();if(fishbook.open)fishbook.close();changeMode(/^#explore(?:\/|$)/.test(location.hash),false,true)}
  window.addEventListener('hashchange',readMode);
  sync();readMode()
})();
