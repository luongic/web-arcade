const projects = [
  {id:'styles', title:'Web Design Styles', url:'https://luongic.github.io/web-design-styles/',
   type:['Thiết kế','Design'], desc:['Khám phá 20 phong cách thiết kế web qua các mẫu có thể tương tác, từ Neo-brutalism đến Pixel Art.','Explore 20 web design styles through interactive examples, from Neo-brutalism to Pixel Art.']},
  {id:'color', title:'Color Lab', url:'https://colorlab-gamma.vercel.app/',
   type:['Nhiếp ảnh','Photography'],desc:['Phân tích histogram RGB, cân lại màu ảnh và kéo thanh trượt để so sánh trước và sau khi chỉnh.','Inspect the RGB histogram, correct color casts and slide between the original and edited image.']},
  {id:'farm', title:'Stardew Wiki', url:'https://luongic.github.io/stardew-wiki/',
   type:['Cẩm nang game','Game guide'],desc:['Tra cứu công thức, xem bản đồ và theo dõi tiến độ nông trại cùng bạn bè trong Stardew Valley.','Look up recipes, explore the map and track your Stardew Valley farm with friends.']},
  {id:'office', title:'Way to Office', url:'https://way-to-office.vercel.app/',
   type:['Dự án cá nhân','Side project'],desc:['Từ nhà đến văn phòng, bạn sẽ chọn lối nào? Thử tìm đường trên bản đồ nhỏ của Web Arcade.','Which way would you take to work? Try finding a route on the Web Arcade mini map.']},
  {id:'match', title:'Pikachu HSoft',url:'https://pikachu-hsoft.vercel.app/',
   type:['Game giải đố','Puzzle game'],desc:['Nối hai hình giống nhau bằng đường đi có tối đa hai lần rẽ. Chơi một mình hoặc đấu với bạn bè.','Connect matching tiles using at most two turns. Play solo or challenge a friend in a live duel.']},
  {id:'orbit', title:'Number Orbit',url:'https://number-orbit-53vh.web.app/',
   type:['Game phản xạ','Reflex game'],desc:['Tìm các số từ 1 đến 40 theo thứ tự trên bốn quỹ đạo. Đừng để 20 số còn lại làm bạn phân tâm.','Find 1 to 40 in order on four orbits and ignore the 20 decoys. How fast can you finish?']},
  {id:'maru', title:'Maru', url:'https://kor-learning.vercel.app/',
   type:['Học tiếng Hàn','Learn Korean'],desc:['Học tiếng Hàn từ bảng chữ cái Hangul đến những câu giao tiếp hằng ngày và ở nơi làm việc.','Learn Korean, starting with Hangul and moving on to everyday conversations and workplace phrases.']},
  {id:'city', title:'City Comparison', url:'https://city-comparison.vercel.app/',
   type:['Trực quan hóa dữ liệu','Data visualization'],desc:['So sánh các tỉnh thành Việt Nam qua bản đồ và biểu đồ về dân số, diện tích và kinh tế.','Compare Vietnamese provinces and cities with maps and charts on population, area and the economy.']},
  {id:'hankey',title:'HanKey',url:'https://luongic.github.io/HanKey/',repo:'https://github.com/luongic/HanKey',
   type:['Bàn phím','Keyboard'],desc:['Đổi chữ Hàn sang phím QWERTY và ngược lại. Thử gõ tên tiếng Hàn để tạo biệt danh.','Convert Korean to QWERTY keystrokes and back. Try typing your name to create a new username.']},
  {id:'solar',title:'Solar System',url:'https://luongic.github.io/solarity-system-planet/',repo:'https://github.com/luongic/solarity-system-planet',
   type:['Thiên văn','Astronomy'],desc:['Bay quanh mô hình 3D Hệ Mặt Trời với kích thước, khoảng cách và vị trí các hành tinh đúng theo từng ngày.','Fly around a 3D Solar System with true sizes, distances and planet positions for any date.']},
  {id:'sessio',title:'Sessio',url:'https://sessio-training.vercel.app/',
   type:['Quản lý lớp học','Class management'],desc:['Xếp lịch lớp, điểm danh và theo dõi tiến độ từng học viên đến buổi cuối. Đăng nhập bằng tài khoản Google.','Schedule classes, take attendance and follow each trainee to the last session. Sign in with Google.']},
  {id:'daymark',title:'DayMark',url:'https://luongic.github.io/daymark/',repo:'https://github.com/luongic/daymark',
   type:['Lịch cá nhân','Personal calendar'],desc:['Đánh dấu các ngày theo màu, viết ghi chú ngay trên lịch tháng rồi chia sẻ bằng một đường link.','Mark days in color, write notes right on the monthly calendar, then share it all with one link.']}
];
const labels={
  clockTitle:['Giờ Sài Gòn','Saigon time'],live:['Giờ thực','Live time'],previewTime:['Xem thử','Preview'],
  dawn:['Bình minh','Dawn'],day:['Ban ngày','Daytime'],sunset:['Hoàng hôn','Sunset'],night:['Ban đêm','Night'],
  cityMode:['Thành phố','City'], explore:['Khám phá thành phố','Explore the city'],
  map:['Bản đồ','Map'],mapTitle:['Bản đồ thành phố','City map'],mapTip:['Chọn một điểm đến hoặc bấm lên bản đồ, Lương sẽ tự đi tới.','Pick a destination or press the map, and Lương will walk there.'],
  earn:['Nhấn Enter hoặc Mở website ở cửa mỗi tòa nhà để được thêm 1 lượt câu.','Press Enter or Open site at any building to earn 1 more cast.'],
  visited:['Đã ghé','Visited'],move:['Di chuyển','Move'],mouseKey:['Chuột','Mouse'],mouse:['Giữ để đi, cuộn để zoom','Hold to walk, scroll to zoom'],
  touchHint:['Chạm để đi tới, giữ để dẫn đường, chụm để zoom.','Tap to walk there, hold to lead, pinch to zoom.'],
  subtitle:["Henley's Web Showcase","Henley's Web Showcase"],profile:['Hồ sơ','Profile'],
  open:['Mở website','Open site'],demo:['Thử nhanh','Quick demo'],random:['Ngẫu nhiên','Random pick'],
  clear:['Bỏ chọn','Clear'],choose:['Chọn dự án','Select project'],on:['Bật nhạc và âm thanh','Turn on music and sounds'],off:['Tắt nhạc và âm thanh','Turn off music and sounds'],
  tetOn:['Xem thành phố ngày Tết (T)','See the city at Tết (T)'],tetOff:['Trở lại thành phố ngày thường (T)','Back to the everyday city (T)'],
  fishing:['Câu cá','Fishing'],fishbook:['Sổ câu cá','Fishing log'],
  hideUi:['Ẩn giao diện, chỉ xem cảnh','Hide the interface and enjoy the view'],showUi:['Bấm vào màn hình hoặc nhấn Esc để hiện lại','Click anywhere or press Esc to bring everything back'],
  close:['Đóng','Close'],note:['Bản minh họa riêng cho Web Arcade.','A mini demo created for Web Arcade.']
};
const $=s=>document.querySelector(s);
const el=(tag,cl,content)=>{const item=document.createElement(tag);if(cl)item.className=cl;if(content!=null)item.textContent=content;return item};
const storage={read(key){try{return localStorage.getItem('luongic-'+key)}catch{}},write(key,value){try{localStorage.setItem('luongic-'+key,value)}catch{}}};
let lang=storage.read('lang')==='en'?1:0, enabled=storage.read('audio')==='on', context;
const tr=(vi,en)=>lang?en:vi, t=key=>labels[key][lang];
// Browsers only allow sound after a click or key press, so a saved "on" waits for one.
function playMusic(){
  if(!enabled||document.hidden||!window.AudioContext){music.stop();return}
  try{
    context??=new AudioContext();
    const begin=()=>{if(enabled&&!document.hidden&&context.state==='running')music.start(context)};
    if(context.state==='running')begin();else context.resume().then(begin,()=>{})
  }catch{}
}
for(const type of ['pointerup','keydown'])document.addEventListener(type,()=>{if(enabled&&!music.playing)playMusic()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.stop();else if(context)playMusic()});
function beep(kind='tap'){
  if(!enabled||!window.AudioContext)return;
  try{
    context??=new AudioContext();if(context.state==='suspended')context.resume();
    const v=context.createOscillator(),amp=context.createGain(),now=context.currentTime;
    const [start,end,duration]={tap:[520,770,.063],go:[400,1150,.14],back:[440,215,.105],miss:[235,110,.13],win:[740,1500,.22],bite:[1250,1900,.16],splash:[620,150,.18]}[kind];
    v.type='square';v.frequency.setValueAtTime(start,now);v.frequency.exponentialRampToValueAtTime(end,now+duration);
    amp.gain.setValueAtTime(.023,now);amp.gain.exponentialRampToValueAtTime(.0001,now+duration);
    v.connect(amp).connect(context.destination);v.start(now);v.stop(now+duration);
  }catch{}
}
const tablist=$('.projects'),modal=$('dialog');
const pointer='<svg viewBox="0 0 22 14" shape-rendering="crispEdges" aria-hidden="true"><path fill="#23113b" d="M0 0h22v4h-2v2h-2v2h-2v2h-2v2h-2v2h-2v-2H8v-2H6V8H4V6H2V4H0z"/><path fill="#ffce37" d="M3 2h16v2h-2v2h-2v2h-2v2H9V8H7V6H5V4H3z"/><path fill="#fff8bf" d="M3 2h16v2H3z"/></svg>';
let selected=-1; // -1 while no project is chosen
const tabs=projects.map((project,i)=>{
  const button=el('button','cartridge');button.id='project-'+project.id;
  button.setAttribute('role','tab');button.setAttribute('aria-controls','details');
  button.setAttribute('aria-label',project.title);button.dataset.name=project.title;
  const icon=el('img');icon.alt='';icon.src='art/'+project.id+'.svg';icon.draggable=false;
  const cursor=el('span','pointer');cursor.innerHTML=pointer;cursor.dataset.name=project.title;cursor.setAttribute('aria-hidden','true');
  button.append(el('span','socket'),icon,cursor);tablist.append(button);
  button.addEventListener('click',()=>{select(i);beep()});
  return button;
});
// The project a number of steps away; with nothing chosen, start from either end.
const neighbour=by=>selected<0?(by>0?0:projects.length-1):(selected+by+projects.length)%projects.length;
function deselect(save=true){
  selected=-1;
  tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected','false');tab.tabIndex=i?-1:0});
  $('.gallery').classList.add('unselected');$('#details').removeAttribute('aria-labelledby');
  if(save)saveAddress()
}
function select(index,focus=false,animate=true){
  if(index<0){deselect(false);return}
  const project=projects[index];
  $('.gallery').classList.remove('unselected');
  tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=index===i?0:-1});
  $('#category').textContent=project.type[lang];
  $('#index').textContent=String(index+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
  $('#title').textContent=project.title;$('#desc').textContent=project.desc[lang];
  for(const id of ['#launch','#demo-link']){$(id).href=project.url;$(id).setAttribute('aria-label',t('open')+' · '+project.title)}
  $('#details').setAttribute('aria-labelledby',tabs[index].id);
  const repo=$('.repo');repo.hidden=!project.repo;
  if(project.repo)repo.href=project.repo;else repo.removeAttribute('href');
  if(focus)tabs[index].focus({preventScroll:true});
  const summary=$('.summary');
  if(index!==selected&&animate){summary.classList.remove('swap');void summary.offsetWidth;summary.classList.add('swap')}
  selected=index;
  if(animate)saveAddress()
}
function saveAddress(){
  const id=projects[selected]?.id,exploring=document.body.classList.contains('exploring');
  const hash=exploring?'#explore'+(id?'/'+id:''):id?'#'+id:'';
  try{history.replaceState(null,'',hash||location.pathname+location.search)}catch{}
}
function audioLabel(){
  const button=$('#audio');button.title=t(enabled?'off':'on');
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(enabled));
  button.querySelector('use').setAttribute('href',enabled?'#sound':'#mute');
}
function translate(){
  document.documentElement.lang=lang?'en':'vi';
  document.querySelectorAll('[data-t]').forEach(node=>node.textContent=t(node.dataset.t));
  $('#lang').textContent=lang?'VI':'EN';$('#lang').setAttribute('aria-label',tr('Switch to English','Chuyển sang tiếng Việt'));
  $('#hide-ui').title=t('hideUi');$('#hide-ui').setAttribute('aria-label',t('hideUi'));
  $('#close').setAttribute('aria-label',t('close'));tablist.setAttribute('aria-label',t('choose'));
  $('.gallery').setAttribute('aria-label',t('choose'));audioLabel();select(selected,false,false);
}
$('#lang').onclick=()=>{lang=1-lang;storage.write('lang',lang?'en':'vi');translate();beep()};
$('#audio').onclick=()=>{enabled=!enabled;storage.write('audio',enabled?'on':'off');audioLabel();beep('go');playMusic()};
// Scenery only: everything but the moving picture is hidden until the next click or Esc.
// Nothing is stored, so a reload always starts with the interface in place.
const veil=$('#show-ui');
function scenery(on){
  if(on===!veil.hidden)return;
  veil.hidden=!on;document.body.classList.toggle('scenery',on);beep(on?'go':'back');
  (on?veil:$('#hide-ui')).focus({preventScroll:true})
}
$('#hide-ui').onclick=()=>scenery(true);
veil.onclick=()=>scenery(false);
// Hidden controls must not react to keys. In the city, walking still works.
window.addEventListener('keydown',e=>{
  if(veil.hidden||e.altKey||e.metaKey||e.ctrlKey)return;
  const walk=document.body.classList.contains('exploring')&&/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code);
  if(walk)return;
  e.stopPropagation();
  if(['Escape','Enter',' ','Tab'].includes(e.key)){e.preventDefault();if(!e.repeat&&e.key!=='Tab')scenery(false)}
},true);
$('#random').onclick=()=>{select(selected<0?Math.floor(Math.random()*tabs.length):neighbour(1+Math.floor(Math.random()*(tabs.length-1))));beep('go')};
$('#launch').onclick=$('#demo-link').onclick=()=>beep('go');
let clearDemo;
function preview(){
  const p=projects[selected];beep('go');
  $('#demo-title').textContent=p.title;$('#demo-art').src=tabs[selected].querySelector('img').src;
  const container=$('#demo-body');container.replaceChildren();
  clearDemo=demos[p.id](container);modal.showModal();
}
$('#demo').onclick=preview;
$('#close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{if(typeof clearDemo==='function')clearDemo();$('#demo-body').replaceChildren();beep('back')});
// Close on a click outside, but not when a drag (such as selecting text) merely ends there.
function closeOutside(box){
  const outside=e=>{
    const r=box.getBoundingClientRect();
    return e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
  };
  let pressed=false;
  box.addEventListener('pointerdown',e=>{pressed=outside(e)});
  box.addEventListener('click',e=>{if(pressed&&outside(e))box.close();pressed=false})
}
closeOutside(modal);
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||modal.open||document.body.classList.contains('exploring')||e.defaultPrevented)return;
  const onTab=tabs.includes(e.target),onBody=e.target===document.body;
  if(e.key==='Escape'){
    if(e.repeat||selected<0)return;
    if(onTab||$('#details').contains(e.target))e.target.blur();
    deselect();beep('back');return
  }
  const moves={ArrowLeft:-1,ArrowRight:1};
  if(window.matchMedia('(max-width:800px)').matches){moves.ArrowUp=-6;moves.ArrowDown=6}
  if(Object.hasOwn(moves,e.key)||onTab&&['Home','End'].includes(e.key)){
    e.preventDefault();select(e.key==='Home'?0:e.key==='End'?tabs.length-1:neighbour(moves[e.key]),true);beep();return;
  }
  // With nothing chosen, Enter and Space simply choose the focused icon.
  if(!onTab&&!onBody||e.repeat||selected<0)return;
  if(e.key==='Enter'){e.preventDefault();$('#launch').click()}
  if(e.code==='Space'){e.preventDefault();preview()}
});
let touchStart;
tablist.addEventListener('touchstart',e=>{touchStart=e.touches[0]},{passive:true});
tablist.addEventListener('touchend',e=>{
  if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
  if(Math.abs(dx)>42&&Math.abs(dy)<Math.abs(dx)*.68){select(neighbour(dx<0?1:-1));beep()}touchStart=null
},{passive:true});
// A right click opens no browser menu. Long touches keep theirs, for links and for pasting.
document.addEventListener('contextmenu',e=>{if(e.pointerType!=='touch')e.preventDefault()});
// A press on the empty backdrop clears the choice; scrolling and text selection do not.
let pressed=null;
const outside=e=>!document.body.classList.contains('exploring')&&!e.target.closest?.('.cartridge,.frame,button,a,dialog');
document.addEventListener('pointerdown',e=>{pressed=e.isPrimary&&e.button===0&&outside(e)?[e.clientX,e.clientY]:null});
document.addEventListener('pointercancel',()=>{pressed=null});
document.addEventListener('pointerup',e=>{
  if(pressed&&selected>=0&&outside(e)&&Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])<10){deselect();beep('back')}
  pressed=null
});
function hashSelect(){select(projects.findIndex(p=>p.id===location.hash.split('/').pop().replace(/^#/,'')),false,false)}
window.addEventListener('hashchange',hashSelect);
// Fill the hidden panel once so that it already has its usual height.
select(0,false,false);hashSelect();translate();
