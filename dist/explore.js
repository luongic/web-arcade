/* Interactive city. Both modes share the catalog, current selection, links,
   translations, sound switch and quick demos from arcade.js. */
(()=>{
  const world=$('#world'),ctx=world.getContext('2d',{alpha:false});
  const town=$('#town'),directory=$('#directory'),mapButton=$('#map-open');
  const {doors,distance,clamp}=streets;
  const {rect,oval}=townArt;
  const corner=$('#minimap'),radar=$('#radar'),atlas=$('#atlas');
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
  // The New Year view: the same city and the same walk, in another dress and with another tune.
  const tetButton=$('#tet');
  let festive=storage.read('tet')==='on',greet=0;
  function dress(){
    const on=festive&&active;
    townArt.festive=on;document.body.classList.toggle('tet',on);music.change(on?'tet':'calm')
  }
  function celebrate(){
    festive=!festive;storage.write('tet',festive?'on':'off');
    greet=festive?age+7:0;drawnMap=false;
    dress();beep(festive?'win':'back');sync();
    if(loaded){resetInput();paint()}
    focusGame();resume()
  }
  tetButton.onclick=celebrate;
  const river=$('#river'),castButton=$('#cast'),fishbook=$('#fishbook');
  const covered=()=>modal.open||directory.open||fishbook.open;
  // The bank the player can fish from: 1 north of the river, -1 south of it, 0 anywhere else.
  let bank=0;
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
    const at=loaded&&!path.length&&!riding?streets.shore(p):0;
    const here=path.length?-1:streets.venueAt(p),close=!riding&&!path.length&&distance(p,scooter)<66;
    if(at!==bank||here!==spot||close!==beside){if(!at)game.cancel();bank=at;spot=here;beside=close;sync()}
  }
  const keys=new Set(),touches=new Map();
  const vectors={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
  const directions={arrowup:'up',arrowleft:'left',arrowright:'right',arrowdown:'down',a:'left',w:'up',d:'right',s:'down'};
  // Read letters by position, so WASD also works while a Korean layout is active.
  const command=e=>/^Key[WASDEMT]$/.test(e.code||'')?e.code.slice(3).toLowerCase():e.key.toLowerCase();
  let active=false,loaded=false,error=false,frame=0,stamp=0;
  let p=null,near=-1,target=-1,path=[],lastProject=-1,view,age=1,cheer=null,step=0,dir='down',moving=false;
  // Where the player is heading, in degrees from north, and where the arrow on the maps points.
  let heading=180,arrow=180,told=-1;
  // The scooter: where it stands and which way it points. While riding it goes where p goes.
  // boarding means the player is on the way to it, pace is how far it has sped up, from 0 to 1.
  let scooter=null,riding=false,boarding=false,pace=0,beside=false,touching=matchMedia('(pointer:coarse)').matches;
  // How to get off is shown for a few seconds after getting on, whatever is nearby.
  let reminder=0;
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
  // Each project and each place is a sign in the street, a button in the list and a pin on the maps.
  const signs=[],places=[],pins=[];
  const mark=(pin,button,visit)=>{
    pin.visit=visit;const n=pins.push(pin)-1;
    for(const type of ['pointerenter','focus'])button.addEventListener(type,()=>drawAtlas(n));
    for(const type of ['pointerleave','blur'])button.addEventListener(type,()=>drawAtlas())
  };
  // Pressing the couple opens their page. Nothing on screen says so: it is there to be found.
  const secret=el('a');secret.href=couple.url;secret.target='_blank';secret.rel='noopener';
  projects.forEach((project,i)=>{
    const sign=el('button','building-name',project.title);
    const place=el('button','destination');
    const icon=el('img');icon.src='art/'+project.id+'.svg';icon.alt='';
    place.append(icon,el('span','',project.title));
    sign.tabIndex=-1;sign.hidden=true;
    sign.onclick=()=>{focusGame();go(i)};
    place.onclick=()=>{directory.close();go(i)};
    $('#signs').append(sign);$('#go-fishing').before(place);
    signs.push(sign);places.push(place);
    mark({x:doors[i].x,y:doors[i].y-40,shop:i},place,()=>go(i))
  });
  // Sports courts, parks, towers and the rest also have a line of text.
  const spots=streets.venues.map(v=>{
    const sign=el('button','building-name venue-name'),place=el('button','destination venue');
    const visit=()=>{focusGame();goVenue(v)},label=el('span');
    sign.tabIndex=-1;sign.hidden=true;sign.onclick=visit;
    const picture=el('canvas');place.append(picture,label);place.onclick=()=>{directory.close();visit()};
    $('#signs').append(sign);$('#go-fishing').before(place);
    mark({x:v.x,y:v.id==='walk'?(v.top+v.bottom)/2-90:v.id==='tdtu'?v.foot-40:v.bottom-(landmarks.size[v.id]?.[2]<160?60:landmarks.size[v.id]?110:22),get name(){return venues.look(v.id).name}},place,visit);
    return {v,sign,label,picture}
  });
  const towers=streets.venues.filter(v=>landmarks.size[v.id]);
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
    corner.title=tr('Mở bản đồ thành phố','Open the city map');
    corner.setAttribute('aria-label',tr('Bản đồ nhỏ: vị trí và hướng đi. Nhấn để mở bản đồ lớn.','Small map with your position and heading. Press for the full map.'));
    world.setAttribute('aria-label',tr('Thành phố, dùng W A S D hoặc phím mũi tên để đi. Nhấn M để chọn điểm đến.','City, use W A S D or arrow keys to move. Press M for destinations.'));
    document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-label',lang?b.dataset.step:({up:'Lên',left:'Trái',right:'Phải',down:'Xuống'})[b.dataset.step]));
    counters();
    for(const {v,sign,label} of spots)sign.textContent=label.textContent=venues.look(v.id).name[lang];
    tetButton.title=t(festive?'tetOff':'tetOn');tetButton.setAttribute('aria-label',tetButton.title);tetButton.setAttribute('aria-pressed',String(festive));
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
    else if(greet&&!show&&!bank)message=tet.greeting(Date.now(),lang);
    else if(boarding)message=tr('Đang tới xe…','Walking to the scooter…');
    else if(!show&&!bank&&!path.length&&(beside||riding&&(spot<0||reminder)))message=(beside&&spot>=0?venues.look(streets.venues[spot].id).name[lang]+' · ':'')+(riding?
      touching?tr('Đang lái xe · Chạm vào người lái để xuống xe.','Riding · Tap the rider to get off.'):tr('Đang lái xe · Chuột phải hoặc Esc để xuống xe.','Riding · Right-click or press Esc to get off.'):
      touching?tr('Chạm vào xe để lái.','Tap the scooter to ride it.'):tr('Bấm chuột phải vào xe để lái.','Right-click the scooter to ride it.'));
    else if(!show&&!bank&&!path.length)message=spot>=0?venues.look(streets.venues[spot].id).name[lang]+' · '+venues.look(streets.venues[spot].id).note[lang]:tr('Chọn tòa nhà hoặc đi đến cửa để mở dự án.','Pick a building or walk to its door to open a project.');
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
    boarding=false;
    if(!path.length)return;
    target=i;
    near=-1;earned=false;sync();beep('tap')
  }
  function stopRoute(){
    if(path.length||target>=0){path=[];target=-1;boarding=false;sync()}
  }
  // --- The scooter: walk up to it, get on, and leave it wherever the ride ends ---
  function fetchScooter(){
    resetInput();stopRoute();focusGame();
    if(distance(p,scooter)<4){mount();return}
    routeTo(scooter);boarding=path.length>0;sync()
  }
  function mount(){
    boarding=false;riding=true;pace=0;reminder=age+6;p={x:scooter.x,y:scooter.y};
    dir=scooter.dir;heading={up:0,right:90,down:180,left:270}[dir];near=-1;
    beep('go');shore();sync()
  }
  function dismount(){
    resetInput();stopRoute();riding=false;
    scooter={x:p.x,y:p.y,dir};
    // Step off to whichever side has room.
    const ways=dir==='left'||dir==='right'?[[0,13],[0,-15],[34,0],[-34,0]]:[[24,0],[-24,0],[0,16],[0,-16]];
    for(const [x,y] of ways){const q=streets.walk(p,x,y);if(distance(p,q)>11){p=q;break}}
    dir='down';near=-1;beep('back');shore();sync();focusGame();resume()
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
    const prev=p,next=dx||dy?null:follow(),fast=riding?1+pace*.95:1;
    if(next){
      dx=next.x-p.x;dy=next.y-p.y;
      // Unhurried close to the pointer, quicker the farther it is.
      const d=Math.hypot(dx,dy),travel=Math.min(d,dt*clamp(lead.away*2.4,80,280)*fast);
      p=streets.walk(p,dx*travel/d,dy*travel/d)
    }else if(dx||dy){
      stopRoute();
      const speed=dt*189*fast/Math.hypot(dx,dy);
      p=streets.walk(p,dx*speed,dy*speed)
    }else if(path.length){
      let left=dt*360*(riding?.6+pace*1.1:1);
      while(left>0&&path.length){
        const point=path[0],diff=distance(p,point);
        if(diff<=left){left-=diff;p={...path.shift()}}
        else{p={x:p.x+(point.x-p.x)*left/diff,y:p.y+(point.y-p.y)*left/diff};left=0}
      }
      if(!path.length){target=-1;if(boarding)mount();sync()}
    }
    const travel=distance(prev,p);moving=travel>.01;
    pace=riding&&moving?Math.min(1,pace+dt*1.8):0;
    if(moving){
      step+=travel;
      const x=p.x-prev.x,y=p.y-prev.y;
      dir=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
      heading=minimap.bearing(x,y)
    }
    if(game.busy)dir=bank<0?'up':'down';
    if(!path.length){
      const i=streets.entrance(p);
      if(i!==near)arrive(i,true);
      if(i>=0&&!dx&&!dy&&!riding)dir='down'
    }
  }
  // How far the player sees: 1 is the usual distance, less is farther away, and 0 asks for the
  // distance that shows all of the Avengers tower. The camera never zooms by itself: only the
  // wheel and two fingers change this.
  const FARTHEST=.45,CLOSEST=2;
  let scale=1,zoomed=false;
  const limit=()=>{scale=clamp(scale||view.tall,Math.max(FARTHEST,view.cw/streets.width/view.normal),CLOSEST)};
  function zoom(by){zoomed=true;scale*=by;limit()}
  function lens(){
    // From farther away the player stands lower on the screen, which leaves room for the towers.
    return {zoom:view.normal*scale,anchor:view.level+(view.low-view.level)*clamp((1-scale)/(1-view.tall),0,1)}
  }
  function focus(to,share){
    for(const k of ['zoom','anchor'])view[k]+=(to[k]-view[k])*share;
    view.w=view.cw/view.zoom;view.h=view.ch/view.zoom;view.sx=world.width/view.w;view.sy=world.height/view.h
  }
  function position(){
    const {w,h}=view;
    // Keep the hero above the controls, the roofline below the top bar, and the camera inside
    // the city. While fishing from the north bank, show more of the water below.
    const minX=Math.min(0,(streets.width-w)/2),maxX=Math.max(streets.width-w,minX);
    return {x:clamp(p.x-w/2,minX,maxX),y:Math.min(cityFloor.height-h,p.y-h*view.anchor+(game.busy&&bank>0?70:0))}
  }
  function resize(){
    if(!active)return;
    const w=world.clientWidth,h=world.clientHeight;
    if(!w||!h)return;
    const normal=Math.min(Math.max(w/streets.width,h/603),h/455),level=w<700 ? .568 : Math.max(.63,310*normal/h);
    const low=w<700 ? .66 : .72,tall=h/normal*low/(landmarks.size.tower[2]+110);
    const size=Math.min(window.devicePixelRatio||1,2);
    world.width=round(w*size);world.height=round(h*size);ctx.imageSmoothingEnabled=true;
    // Names step aside for the controls at the top.
    const bars=[face,tetButton,mapButton,$('.modes')].map(e=>e.getBoundingClientRect());
    // The skyline has to be wide enough at both ends of the camera's travel, and tall enough
    // behind the northernmost row from the farthest zoom.
    const usual=w/normal,wide=Math.max(740,usual+Math.max(0,streets.width-usual)*.15+8)*normal;
    const grain=cityLight.grain(wide*size,(low*h-84*normal*FARTHEST)*size);
    view={cw:w,ch:h,normal,level,low,tall,grain,zoom:normal,anchor:level,bars};
    limit();focus(lens(),1);Object.assign(view,position());
    if(loaded)paint();
    if(directory.open)drawAtlas()
  }
  const round=Math.round;
  function render(now){
    frame=0;
    const elapsed=stamp?(now-stamp)/1000:0;
    if(stamp&&!lead&&!path.length&&!keys.size&&!touches.size&&!moving&&!game.busy&&elapsed<1/30&&Math.abs(view.x-position().x)+Math.abs(view.y-position().y)<.3&&Math.abs(view.zoom-lens().zoom)<.001){resume();return}
    const dt=Math.min(path.length ? .35 : .095,elapsed);stamp=now;
    age+=dt;move(dt);shore();
    if(reminder&&age>reminder){reminder=0;sync()}
    if(greet&&age>greet){greet=0;sync()}
    if(cheer&&age>cheer.until){cheer=null;sync()}
    // Changing the zoom keeps the player where they are on the screen.
    const share=rate=>reduced.matches?1:1-Math.exp(-rate*dt),at=[(p.x-view.x)*view.zoom,(p.y-view.y)*view.zoom];
    focus(lens(),share(10));view.x=p.x-at[0]/view.zoom;view.y=p.y-at[1]/view.zoom;
    const to=position(),factor=share(13);
    view.x+=(to.x-view.x)*factor;view.y+=(to.y-view.y)*factor;
    arrow=minimap.turn(arrow,heading,share(11));
    updateClock(dt);game.advance(dt,currentLight.night);
    if(!reduced.matches)crowd.advance(dt,p);
    paint();
    if(active&&!covered()&&!document.hidden)resume()
  }
  function paint(){
    const xView=round(view.x*view.sx),yView=round(view.y*view.sy);
    ctx.setTransform(view.sx,0,0,view.sy,-xView,-yView);
    const clock=reduced.matches?1:age;
    townArt.backdrop(ctx,view,clock,currentLight);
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
    // Everything that stands or moves, from the back of the city to the front.
    const people=cityLife.actors(view,crowd,clock,currentLight.lit,townArt.traffic,p);
    const add=o=>{const behind=people.findIndex(q=>q.y>o.y);people.splice(behind<0?people.length:behind,0,o)};
    if(riding)add({y:p.y,draw:g=>bike.draw(g,p,{dir,rider:true,time:clock,moving,lit:currentLight.lit})});
    else{
      add({y:scooter.y,draw:g=>bike.draw(g,scooter,{dir:scooter.dir})});
      add({y:p.y,draw:g=>townArt.character(g,p,clock,dir,moving,step)})
    }
    cityScene.draw(ctx,view,{time:clock,lighting:currentLight,near,hero:p},people,reduced.matches);
    townArt.motes(ctx,view,clock);
    if(festive&&!reduced.matches)tet.sky(ctx,view,age,currentLight.night);
    fishing.draw(ctx,view,game,p,age);
    // The arrow over the player is as easy to find from far away.
    if(!game.busy)townArt.steady(ctx,view,round(p.x),round(p.y)-(riding?58:40),()=>{
      const top=round(Math.sin(clock*4)*1.7)-8;
      for(let i=0;i<7;i++){
        rect(ctx,i-7,top+i,15-2*i,2,'#2a153b');
        if(i>0&&i<6)rect(ctx,i-5,top+i,11-2*i,1,i===1?'#fff8bb':'#ffda36')
      }
    });
    // Names hang over whatever is next to the player. On a long lot the name slides along.
    townArt.buildings.forEach((b,i)=>hang(signs[i],b.x,b.y-181,p.y>=b.y-99&&p.y<=b.y+205));
    for(const {v,sign} of spots){
      const high=v.top-(venues.list[v.id].sign??33),low=v.bottom-v.top>250&&!landmarks.size[v.id]?v.bottom-110:high;
      hang(sign,v.x,clamp(view.y+150/view.zoom,high,Math.max(high,low)),p.y>=v.top+30&&p.y<=v.bottom+203)
    }
    minimap.draw(radar,{p,heading:arrow,path,time:reduced.matches?null:age,ratio:Math.min(window.devicePixelRatio||1,2),
      pins:[...pins.filter(q=>'shop' in q).map(q=>({x:q.x,y:q.y,seen:visited.has(projects[q.shop].id),goal:target===q.shop})),...riding?[]:[{...scooter,color:'#ff7a4d'}]]});
    if(Math.abs(age-told)>.12){
      told=age;
      const {lat,lng}=minimap.gps(p),digits=view.cw<700?4:5,text=lat.toFixed(digits)+', '+lng.toFixed(digits),name=minimap.wind(heading)[lang];
      const point='rotate('+Math.round(heading/45)*45+'deg)',needle=corner.querySelector('i').style;
      if($('#gps').textContent!==text)$('#gps').textContent=text;
      if($('#heading').textContent!==name)$('#heading').textContent=name;
      if(needle.transform!==point)needle.transform=point
    }
    if(!world.classList.contains("drawn"))world.classList.add("drawn")
  }
  function hang(sign,left,top,close){
    const x=(left-view.x)*view.zoom,y=(top-view.y)*view.zoom;
    // The bar of a fight stands where the names hang.
    const hide=!close||game.phase==='reel'||y<0||y>view.ch||x<4||x>view.cw-4||view.bars.some(b=>y>b.top&&y-34<b.bottom&&x+64>b.left&&x-64<b.right);
    if(sign.hidden!==hide)sign.hidden=hide;
    if(hide)return;
    const side=clamp(x,Math.min(85,view.cw*.18),view.cw-Math.min(85,view.cw*.18));
    const transform='translate('+round(side)+'px,'+round(y)+'px) translate(-50%,-100%)';
    if(sign.style.transform!==transform)sign.style.transform=transform
  }
  async function openArt(){
    error=false;sync();
    try{
      await townArt.load();
      // The first trip works out which corners can see each other. Do that before it is needed.
      if(!loaded)streets.route(streets.hub,doors[0]);
      loaded=true
    }catch{error=true;sync();return}
    if(!active)return;
    resize();arrive(streets.entrance(p),false);shore();sync();resume()
  }
  function changeMode(value,save=true,reset=false){
    freeze();game.cancel();setChoices(false);active=value;stopRoute();if(!value)override=null;else updateClock();
    document.body.classList.toggle('exploring',active);
    dress();
    $('#arcade-mode').setAttribute('aria-pressed',String(!active));
    $('#city-mode').setAttribute('aria-pressed',String(active));
    town.hidden=!active;
    if(save){saveAddress();beep(active?'go':'back')}
    if(active){
      // Start at the chosen project, or in front of the tower while nothing is chosen.
      if(!p||selected>=0&&lastProject!==selected||reset){
        p={...(doors[selected]??streets.hub)};lastProject=selected;dir='down';heading=arrow=180;
        riding=boarding=false;scooter={...bike.beside(p,innerWidth<700),dir:'right'};
        if(!zoomed)scale=doors[selected]?1:0
      }
      // Arriving again at the same door also chooses its project again.
      near=-1;
      resize();openArt();if(save)focusGame()
    }else if(save)(tabs[selected]??tabs[0]).focus({preventScroll:true})
  }
  function openMap(){
    if(!active||covered())return;
    freeze();counters();beep();
    if(!drawnMap&&loaded){drawnMap=true;for(const {v,picture} of spots)venues.thumbnail(picture,v)}
    directory.showModal();drawAtlas()
  }
  let tags=[];
  function drawAtlas(chosen=-1){
    if(!directory.open||!loaded)return;
    tags=minimap.chart(atlas,{p,heading,path,chosen,ratio:Math.min(window.devicePixelRatio||1,2),
      pins:pins.map(q=>'shop' in q?{x:q.x,y:q.y,shop:true,name:projects[q.shop].title,seen:visited.has(projects[q.shop].id)}:{x:q.x,y:q.y,name:q.name[lang]})})
  }
  // The large map takes presses too: on a pin, or on any spot to walk there.
  const spotted=e=>({point:minimap.under(atlas,e.offsetX,e.offsetY),pin:minimap.pick(atlas,tags,e.offsetX,e.offsetY)});
  let marked=-1;
  atlas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const {pin}=spotted(e);atlas.style.cursor=pin<0?'crosshair':'pointer';
    if(pin!==marked){marked=pin;drawAtlas(pin)}
  });
  atlas.addEventListener('pointerleave',()=>{if(marked>=0){marked=-1;drawAtlas()}});
  atlas.addEventListener('click',e=>{
    if(!loaded)return;
    const {point,pin}=spotted(e);marked=-1;directory.close();
    if(pin>=0)pins[pin].visit();else{resetInput();routeTo(point)}
  });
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
  mapButton.onclick=corner.onclick=openMap;
  $('#map-close').onclick=()=>directory.close();
  closeOutside(directory);closeOutside(fishbook);
  fishing.show($('#go-fishing canvas'),fishing.fish[2]);
  $('#go-fishing').onclick=()=>{directory.close();if(loaded){resetInput();routeTo({x:1480,y:1470})}};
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
  // Two fingers zoom like the wheel. The first one may already have started a walk or a cast.
  const fingers=new Map();
  let pinch=0;
  const spread=()=>{const [a,b]=[...fingers.values()];return Math.max(20,distance(a,b))};
  world.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&active&&loaded){
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(fingers.size>1&&(!game.busy||game.phase==='charge')){game.drop();playing=false;lead=null;led=true;pinch=spread();return}
    }
    playing=active&&loaded&&bank&&!e.button&&(game.busy||streets.wet({x:view.x+e.offsetX/view.zoom,y:view.y+e.offsetY/view.zoom}));
    if(playing){world.setPointerCapture(e.pointerId);pull();return}
    if(!active||!loaded||lead||e.button||e.ctrlKey)return;
    led=false;lead={id:e.pointerId,x:e.offsetX,y:e.offsetY,since:performance.now(),on:false};
    world.setPointerCapture(e.pointerId);focusGame();resume()
  });
  world.addEventListener('pointermove',e=>{
    if(pinch&&fingers.has(e.pointerId)){
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const now=spread();zoom(now/pinch);pinch=now;return
    }
    if(lead?.id!==e.pointerId)return;
    // Dragging clearly means "follow me", so there is no need to wait.
    if(!lead.on&&Math.hypot(e.offsetX-lead.x,e.offsetY-lead.y)>12)lead.since=0;
    if(lead.on||!lead.since){lead.x=e.offsetX;lead.y=e.offsetY}
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,e=>{if(lead?.id===e.pointerId)lead=null;if(fingers.delete(e.pointerId))pinch=0});
  // Firefox counts the wheel in lines instead of pixels. With Ctrl it still zooms the browser's page.
  for(const area of [town,$('#show-ui')])area.addEventListener('wheel',e=>{
    if(!active||!loaded||e.ctrlKey)return;
    e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?33:1),-240,240)*.0012))
  },{passive:false});
  // A long touch would otherwise open the browser's own menu.
  world.addEventListener('contextmenu',e=>{if(lead||led)e.preventDefault()});
  // A right click on the scooter gets on, and one anywhere else gets off again. Fingers tap instead.
  const place=e=>{const b=world.getBoundingClientRect();return {x:view.x+(e.clientX-b.left)/view.zoom,y:view.y+(e.clientY-b.top)/view.zoom}};
  document.addEventListener('pointerdown',e=>{const now=e.pointerType==='touch';if(now!==touching){touching=now;if(active)sync()}},true);
  town.addEventListener('contextmenu',e=>{
    if(!active||!loaded||touching||covered())return;
    if(riding){if(!bike.hit({...p,dir},place(e)))dismount()}
    else if(e.target===world&&!game.busy&&bike.hit(scooter,place(e)))fetchScooter()
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,()=>{if(playing)game.release()});
  for(const box of [modal,directory,fishbook])box.addEventListener('close',()=>{if(active){focusGame();resume()}});
  new MutationObserver(()=>{if(modal.open&&active)freeze()}).observe(modal,{attributes:true,attributeFilter:['open']});
  world.addEventListener('pointermove',e=>{
    if(!active||!loaded||e.pointerType!=='mouse')return;
    const point={x:view.x+e.offsetX/view.zoom,y:view.y+e.offsetY/view.zoom};
    world.style.cursor=townArt.pickBuilding(point)<0&&!venues.pickHero(point)&&!couple.hit(crowd.pair,point)&&!pickTower(point)&&(riding||!bike.hit(scooter,point))?'crosshair':'pointer'
  });
  // The tower at a point, unless the player stands behind it and sees through it.
  const pickTower=point=>towers.find(v=>p.y>v.foot-18&&landmarks.hit(v.id,point.x-v.x,point.y-v.foot));
  world.addEventListener('click',e=>{
    if(playing){playing=false;findBuilding();return}
    // Letting go after leading the character is not a press on what lies beneath.
    if(led){led=false;return}
    if(!active||!loaded)return;
    const point=place(e);
    if(touching&&bike.hit(riding?{...p,dir}:scooter,point)){if(riding)dismount();else fetchScooter();return}
    if(couple.hit(crowd.pair,point)){beep('go');secret.click();focusGame();return}
    const hero=venues.pickHero(point);
    if(hero){callHero(hero);return}
    const tower=pickTower(point);
    if(tower){goVenue(tower);return}
    const i=townArt.pickBuilding(point);
    if(i>=0){go(i);return}
    // A tap on a court, a pond or anything else solid leads to its gate.
    const v=streets.venues.find(v=>v.solid.some(b=>point.x>=b.l&&point.x<=b.r&&point.y>=b.t&&point.y<=b.b));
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
    if(key==='t'){if(!e.repeat)celebrate();return}
    const action=key==='enter'||key==='e'||e.code==='Space';
    if(bank&&action&&[world,document.body,castButton].includes(e.target)){e.preventDefault();if(!e.repeat)pull();return}
    if(key==='escape'){
      if(riding){dismount();return}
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
