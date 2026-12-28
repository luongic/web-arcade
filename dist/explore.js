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
  const keys=new Set(),touches=new Map();
  const vectors={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
  const directions={arrowup:'up',arrowleft:'left',arrowright:'right',arrowdown:'down',a:'left',w:'up',d:'right',s:'down'};
  // Read letters by position, so WASD also works while a Korean layout is active.
  const command=e=>/^Key[WASDEM]$/.test(e.code||'')?e.code.slice(3).toLowerCase():e.key.toLowerCase();
  let active=false,loaded=false,error=false,frame=0,stamp=0;
  let p=null,near=-1,target=-1,path=[],lastProject=-1,view,age=1,step=0,dir='down',moving=false;
  const visited=new Set((storage.read('city-visits')||'').split(',').filter(id=>projects.some(q=>q.id===id)));
  function resetInput(){keys.clear();touches.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
  // Even a key tap shorter than one animation frame should take one small step.
  function firstStep(direction){
    const [x,y]=vectors[direction];stopRoute();
    const next=streets.walk(p,x*12,y*12);
    step+=distance(next,p);p=next;dir=direction;
    arrive(streets.entrance(p),true)
  }
  function freeze(){resetInput();cancelAnimationFrame(frame);frame=0;stamp=0}
  function resume(){if(active&&loaded&&!frame&&!document.hidden&&!modal.open&&!directory.open)frame=requestAnimationFrame(render)}
  function focusGame(){if(active&&!modal.open&&!directory.open)world.focus({preventScroll:true})}
  const signs=[],places=[];
  projects.forEach((project,i)=>{
    const sign=el('button','building-name',project.title);
    const place=el('button','destination');
    const icon=el('img');icon.src='art/'+project.id+'.svg';icon.alt='';
    place.append(icon,el('span','',project.title));
    sign.tabIndex=-1;sign.hidden=true;
    sign.onclick=()=>{focusGame();go(i)};
    place.onclick=()=>{directory.close();go(i)};
    $('#signs').append(sign);$('.locations').append(place);
    // The map mirrors the streets: four rows, with the parks in between.
    const [column,row]=streets.cells[i];
    place.style.gridArea=(row+1)+'/'+(column+1);
    signs.push(sign);places.push(place)
  });
  for(const {cell:[column,row]} of streets.parks){
    const park=el('div','map-park',t('park'));park.dataset.t='park';
    park.style.gridArea=(row+1)+'/'+(column+1);$('.locations').append(park)
  }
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
    let message='';
    if(error)message=tr('Không tải được tranh. Bấm để thử lại.','Artwork unavailable. Tap to retry.');
    else if(!loaded)message=tr('Đang mở thành phố…','Opening the city…');
    else if(target>=0)message=tr('Đang tới ','Walking to ')+projects[target].title;
    else if(!show&&!path.length)message=tr('Chọn tòa nhà hoặc đi đến cửa để mở dự án.','Pick a building or walk to its door to open a project.');
    status.textContent=message;status.hidden=!message;
    status.classList.toggle('error',error);
    status.onclick=error?openArt:null
  }
  function arrive(n,announce){
    if(n===near)return;
    near=n;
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
    path=streets.route(p,dest);
    if(!path.length)return;
    target=i;
    near=-1;sync();beep('tap')
  }
  function stopRoute(){
    if(path.length||target>=0){path=[];target=-1;sync()}
  }
  function move(dt){
    let dx=0,dy=0;
    for(const v of new Set([...keys,...touches.values()])){
      dx+=vectors[v][0];dy+=vectors[v][1]
    }
    const prev=p;
    if(dx||dy){
      stopRoute();
      const speed=dt*189/Math.hypot(dx,dy);
      p=streets.walk(p,dx*speed,dy*speed)
    }else if(path.length){
      let left=dt*305;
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
    if(!path.length){
      const i=streets.entrance(p);
      if(i!==near)arrive(i,true);
      if(i>=0&&!dx&&!dy)dir='down'
    }
  }
  function position(){
    const {w,h}=view;
    // Keep the hero above the controls, the roofline below the top bar, and
    // the camera still when all three storefronts fit on the same screen.
    const minX=Math.min(0,(streets.width-w)/2),maxX=Math.max(streets.width-w,minX);
    return {x:clamp(p.x-w/2,minX,maxX),y:p.y-h*view.anchor}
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
    if(stamp&&!path.length&&!keys.size&&!touches.size&&!moving&&elapsed<1/30&&Math.abs(view.x-position().x)+Math.abs(view.y-position().y)<.3){resume();return}
    const dt=Math.min(path.length ? .35 : .095,elapsed);stamp=now;
    age+=dt;move(dt);
    const to=position(),factor=reduced.matches?1:1-Math.exp(-13*dt);
    view.x+=(to.x-view.x)*factor;view.y+=(to.y-view.y)*factor;
    const xView=round(view.x*view.sx),yView=round(view.y*view.sy);
    ctx.setTransform(view.sx,0,0,view.sy,-xView,-yView);
    const clock=reduced.matches?1:age;
    updateClock(dt);
    if(!reduced.matches)crowd.advance(dt,p);
    townArt.backdrop(ctx,view,clock,currentLight);
    townArt.buildingsAndProps(ctx,view,clock,near,p,currentLight);
    townArt.foliage(ctx,view,currentLight);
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
    townArt.motes(ctx,view,clock);
    cityLife.draw(ctx,view,crowd,clock,currentLight.lit,townArt.traffic,p,()=>townArt.character(ctx,p,clock,dir,moving,step));
    const marker=round(p.y)-48+round(Math.sin(clock*4)*1.7);
    for(let i=0;i<7;i++){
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
    if(!world.classList.contains("drawn"))world.classList.add("drawn");
    if(active&&!modal.open&&!directory.open&&!document.hidden)resume()
  }
  async function openArt(){
    error=false;sync();
    try{await townArt.load();loaded=true}
    catch{error=true;sync();return}
    if(!active)return;
    resize();arrive(streets.entrance(p),false);sync();resume()
  }
  function changeMode(value,save=true,reset=false){
    freeze();setChoices(false);active=value;stopRoute();if(!value)override=null;else updateClock();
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
    if(!active||modal.open||directory.open)return;
    freeze();counters();beep();directory.showModal()
  }
  function useDoor(openDemo){
    if(near<0||path.length||!loaded)return;
    if(openDemo)preview();else $('#visit').click()
  }
  $('#arcade-mode').onclick=()=>{if(active)changeMode(false);else (tabs[selected]??tabs[0]).focus()};
  $('#city-mode').onclick=()=>{if(!active)changeMode(true);else focusGame()};
  $('#visit').onclick=()=>{beep('go');focusGame()};
  $('#play-demo').onclick=()=>useDoor(true);
  $('#lang').addEventListener('click',()=>{sync();if(active)focusGame()});
  $('#audio').addEventListener('click',()=>{if(active)focusGame()});
  mapButton.onclick=openMap;
  $('#map-close').onclick=()=>directory.close();
  closeOutside(directory);
  for(const box of [modal,directory])box.addEventListener('close',()=>{if(active){focusGame();resume()}});
  new MutationObserver(()=>{if(modal.open&&active)freeze()}).observe(modal,{attributes:true,attributeFilter:['open']});
  world.addEventListener('pointermove',e=>{
    if(!active||!loaded||e.pointerType!=='mouse')return;
    const i=townArt.pickBuilding({x:view.x+e.offsetX/view.zoom,y:view.y+e.offsetY/view.zoom});
    world.style.cursor=i<0?'crosshair':'pointer'
  });
  world.addEventListener('click',e=>{
    if(!active||!loaded)return;
    const bounds=world.getBoundingClientRect();
    const point={x:view.x+(e.clientX-bounds.left)/view.zoom,y:view.y+(e.clientY-bounds.top)/view.zoom};
    const i=townArt.pickBuilding(point);
    if(i>=0)go(i);else routeTo(point)
  });
  document.addEventListener('keydown',e=>{
    if(!active||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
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
    if(key==='escape'){
      if(path.length)stopRoute();else changeMode(false);return
    }
    if(Object.hasOwn(directions,key)){
      e.preventDefault();if(!loaded)return;focusGame();if(!e.repeat&&!keys.has(directions[key]))firstStep(directions[key]);keys.add(directions[key]);return
    }
    if(e.repeat||![world,document.body].includes(e.target))return;
    if(key==='enter'||e.code==='Space'||key==='e'){
      e.preventDefault();useDoor(e.code==='Space')
    }
  });
  window.addEventListener('keyup',e=>keys.delete(directions[command(e)]));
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
  function readMode(){if(modal.open)modal.close();if(directory.open)directory.close();changeMode(/^#explore(?:\/|$)/.test(location.hash),false,true)}
  window.addEventListener('hashchange',readMode);
  sync();readMode()
})();
