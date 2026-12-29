// Each illustration is local. Only the explicit launch links leave the arcade.
function intro(root,vi,en){
  const text=el('p','instruction',tr(vi,en));root.append(text);return text
}
function button(title,act,kind='chip'){
  const b=el('button',kind,title);b.type='button';b.onclick=act;return b
}
function choices(root,items,selectOne,active=0){
  const row=el('div','choices');root.append(row);
  function set(i){
    [...row.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    selectOne(i);
  }
  items.forEach((label,i)=>row.append(button(label,()=>{beep();set(i)})));
  set(active);
}
function shuffled(list){
  const arr=[...list];
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr
}
function live(text){const msg=el('p','status',text);msg.setAttribute('role','status');return msg}
const demos={
  hankey(root){
    intro(root,'Nhập vào một trong hai ô. Ô còn lại sẽ đổi ngay theo bàn phím tiếng Hàn hai bộ.','Type in either field to convert with the Korean two-set keyboard layout.');
    const inputs=el('div','han-inputs');
    const makeField=(title,locale)=>{
      const box=el('label','',title),field=el('input');
      field.type='text';field.autocapitalize='off';field.autocomplete='off';field.spellcheck=false;
      field.lang=locale;field.setAttribute('autocorrect','off');box.append(field);inputs.append(box);return field
    };
    const ko=makeField(tr('Tiếng Hàn','Korean'),'ko'),latin=makeField('QWERTY','en');
    ko.oninput=()=>latin.value=hanKey.encode(ko.value);
    latin.oninput=()=>ko.value=hanKey.decode(latin.value);
    const load=sample=>{ko.value=sample;ko.oninput()};
    load('이지금');
    const samples=el('div','choices');
    for(const sample of ['이지금','안녕하세요','사랑해'])samples.append(button(sample,()=>{beep();load(sample)}));
    const github=el('a','repo',tr('Xem mã nguồn trên GitHub','View source on GitHub'));
    github.href=projects.find(p=>p.id==='hankey').repo;github.target='_blank';github.rel='noopener';
    root.append(inputs,samples,github);
  },
  styles(root){
    intro(root,'Chọn một phong cách để đổi diện mạo cho cùng một tấm vé.','Give the same arcade ticket three different looks.');
    const frame=el('div','sample-frame'),ticket=el('div','ticket');
    ticket.append(el('span','',tr('Vé vào cửa','Admit one')),el('strong','', 'Web Arcade'),el('span','', 'LUONGiC   /   SÀI GÒN'));
    frame.append(ticket);root.append(frame);
    choices(root,['Neo-brutalism','Art Deco','Pixel Art'],i=>frame.dataset.theme=i);
  },
  color(root){
    intro(root,'Kéo vạch chia để so sánh hai cách phối màu cho bầu trời Sài Gòn.','Drag across the skyline to compare two color treatments.');
    const stage=el('div','filter-demo'),before=el('div','before'),line=el('div','divider'),slider=el('input');
    slider.type='range';slider.min=0;slider.max=100;slider.value=50;slider.setAttribute('aria-label',tr('Tỷ lệ ảnh trước khi chỉnh','Before image percentage'));
    slider.oninput=()=>stage.style.setProperty('--pct',slider.value+'%');
    function caption(side,name){return el('span','caption '+side,name)}
    stage.append(before,line,caption('left',tr('Trước','Before')),caption('right',tr('Sau','After')),slider);
    root.append(stage);
    choices(root,[tr('Màu ấm','Warm'),tr('Màu lạnh','Cool'),tr('Đen trắng','Mono')],i=>before.style.filter=['sepia(.78) saturate(1.65)','hue-rotate(-52deg) saturate(.7)','grayscale(1)'][i]);
  },
  farm(root){
    intro(root,'Đổi mùa để xem gợi ý cho nông trại của bạn.','Change the season to get a tip for your farm.');
    const frame=el('div','season');
    const hen=el('img');hen.src='art/farm.svg';hen.alt='';
    const hint=live('');frame.append(hen);root.append(frame,hint);
    const tips=[
      tr('Mùa xuân · Trồng củ cải vàng, thu hoạch sau 4 ngày.','Spring · Plant parsnips for a harvest in 4 days.'),
      tr('Mùa hạ · Việt quất cho lứa quả đầu tiên sau 13 ngày.','Summer · Blueberries give their first harvest after 13 days.'),
      tr('Mùa thu · Bí ngô cần 13 ngày để trưởng thành.','Fall · Pumpkins take 13 days to mature.'),
      tr('Mùa đông · Tận dụng thời gian để nâng cấp bình tưới.','Winter · Take the opportunity to upgrade your watering can.')];
    choices(root,lang?['Spring','Summer','Fall','Winter']:['Xuân','Hạ','Thu','Đông'],i=>{frame.dataset.season=i;hint.textContent=tips[i]});
  },
  office(root){
    intro(root,'Chọn ô kề bên để đưa Lương tới chiếc cặp. Tránh các tòa nhà.','Pick a neighboring tile to guide Lương to the briefcase. Avoid the buildings.');
    const grid=el('div','route'),status=live('');root.append(grid,status);
    const walls=[1,8,10,12,15,18,22],goal=24;
    let pos=0,steps=0;
    function render(){
      Array.from(grid.children).forEach((b,i)=>{
        const art=i===pos?'luong':walls.includes(i)?'city':i===goal?'office':null;
        const legal=pos!==goal&&!walls.includes(i)&&(Math.abs(pos%5-i%5)+Math.abs(Math.floor(pos/5)-Math.floor(i/5))===1);
        b.disabled=!legal;b.setAttribute('aria-label',tr('Ô ','Square ')+(i+1));b.replaceChildren();
        if(art){const icon=el('img');icon.src='art/'+art+'.svg';icon.alt=art;b.append(icon)}
      });
      status.textContent=pos===goal?tr('Đến nơi sau '+steps+' bước!','Made it in '+steps+' steps!'):tr('Số bước đã đi · ','Steps · ')+steps;
    }
    for(let i=0;i<25;i++)grid.append(button('',()=>{pos=i;steps++;render();beep(pos===goal?'win':'tap');grid.querySelector(':enabled')?.focus({preventScroll:true})},'route-tile'));
    root.append(button(tr('Về điểm đầu','Start over'),()=>{pos=0;steps=0;render()}));render()
  },
  match(root){
    intro(root,'Tìm ba cặp biểu tượng giống nhau. Đường nối được rẽ tối đa hai lần, kể cả bên ngoài bàn.','Find three pairs of icons. Paths can turn twice, including around the board.');
    const grid=el('div','pairs'),msg=live('');root.append(grid,msg);
    let first=-1,left=3;
    function joined(from,to){
      const a=from%3,b=Math.floor(from/3),x=to%3,y=Math.floor(to/3);
      const moves=[[1,0],[0,1],[-1,0],[0,-1]];
      const queue=[[a,b,-1,0]],seen=new Set();
      while(queue.length){
        const [u,v,dir,bends]=queue.shift();
        for(let i=0;i<4;i++){
          const dx=u+moves[i][0],dy=v+moves[i][1],turn=bends+ +(dir!==-1&&dir!==i),key=[dx,dy,i,turn].join();
          if(dx< -1||dy< -1||dx>3||dy>2||turn>2||seen.has(key))continue;
          if(dx===x&&dy===y)return true;
          if(dx>=0&&dy>=0&&dx<3&&dy<2&&!grid.children[dy*3+dx].disabled)continue;
          seen.add(key);queue.push([dx,dy,i,turn])
        }
      }
      return false
    }
    function start(){
      first=-1;left=3;grid.replaceChildren();msg.textContent=tr('Còn 3 cặp','3 pairs left');
      const types=shuffled(['farm','office','orbit']);
      const order=[0,1,0,2,1,2];
      order.forEach((n,i)=>{
        const icon=el('img');icon.src='art/'+types[n]+'.svg';icon.alt=projects.find(p=>p.id===types[n]).title;
        const b=button('',()=>{
          if(first<0){b.setAttribute('aria-pressed','true');first=i;beep();msg.textContent=tr('Chọn hình còn lại','Pick its match');return}
          const prev=grid.children[first];prev.setAttribute('aria-pressed','false');
          if(first!==i&&order[first]===n&&joined(first,i)){
            prev.disabled=b.disabled=true;left--;beep(left?'go':'win');
            msg.textContent=left?tr('Còn '+left+' cặp',left+(left===1?' pair left':' pairs left')):tr('Đã ghép đủ ba cặp!','All three pairs matched!');
          }else if(first!==i){
            msg.textContent=tr('Thử một cặp khác nhé.','Try another pair.');beep('miss')
          }else msg.textContent=tr('Đã bỏ chọn','Selection cleared');
          first=-1;
        },'pair');
        b.append(icon);grid.append(b)
      });
    }
    root.append(button(tr('Chơi lại','Play again'),start));start();
  },
  orbit(root){
    intro(root,'Chạm lần lượt từ 1 đến 6. Đồng hồ chạy khi bạn chọn số 1.','Tap 1 through 6 in order. The clock starts on 1.');
    const ring=el('div','ring'),center=el('strong',''),status=live('');
    let next=1,started,errors=0;
    function draw(){
      next=1;errors=0;started=0;center.textContent='1';ring.replaceChildren(center);
      status.textContent=tr('Tìm số 1','Find number 1');
      shuffled([1,2,3,4,5,6]).forEach((n,i)=>{
        const b=button(n,()=>{
          if(n!==next){errors++;beep('miss');status.textContent=tr('Tìm số ','Find number ')+next+tr(' · Số lần sai ',' · Mistakes ')+errors;return}
          if(next===1)started=performance.now();
          b.disabled=true;next++;center.textContent=next>6?'✓':next;
          if(next>6){status.textContent=tr('Hoàn thành trong ','Finished in ')+((performance.now()-started)/1000).toFixed(2)+' s'+tr(' · Số lần sai ',' · Mistakes ')+errors;beep('win')}
          else{status.textContent=tr('Tìm số ','Find number ')+next;beep()}
        },'number');
        const angle=i*Math.PI/3-Math.PI/2;b.style.left=(50+48*Math.cos(angle))+'%';b.style.top=(50+48*Math.sin(angle))+'%';ring.append(b);
      })
    }
    root.append(ring,status,button(tr('Đảo số','Shuffle'),draw));draw();
  },
  maru(root){
    intro(root,'Chọn nghĩa đúng cho từng từ tiếng Hàn.','Pick the meaning of each Korean word.');
    const words=[['학교','Trường học','School'],['사과','Quả táo','Apple'],['친구','Bạn bè','Friend']];
    const card=el('div','flashcard'),actions=el('div','choices'),status=live('');card.lang='ko';
    root.append(card,actions,status);
    function show(i){
      card.textContent=words[i][0];actions.replaceChildren();status.textContent=tr('Từ ','Word ')+(i+1)+' / 3';
      shuffled(words).forEach(w=>{
        const b=button(w[lang+1],()=>{
          if(w!==words[i]){b.disabled=true;beep('miss');status.textContent=tr('Chưa đúng. Thử lại nhé!','Not quite. Try again!');return}
          beep(i===2?'win':'go');status.textContent=w[0]+' · '+w[lang+1]+(i===2?tr(' — Đã học đủ 3 từ!',' — All three words learned!'):'');
          actions.replaceChildren(button(i===2?tr('Ôn lại','Review'):tr('Từ tiếp theo','Next word'),()=>show((i+1)%3)));
          actions.firstChild.focus({preventScroll:true})
        });actions.append(b)
      })
    }
    show(0);
  },
  city(root){
    intro(root,'Đổi cách hiển thị để so sánh dân số hai thành phố.','Switch views to compare the populations of two cities.');
    const frame=el('div','chart'),cities=[['Hà Nội',8587.1],['TP. Hồ Chí Minh',9456.7]];
    root.append(frame);
    function draw(index){
      frame.replaceChildren();frame.dataset.kind=index;
      const format=new Intl.NumberFormat(lang?'en':'vi');
      const total=cities[0][1]+cities[1][1];
      if(index===1){const pie=el('div','donut');pie.style.setProperty('--split',100*cities[0][1]/total+'%');frame.append(pie)}
      cities.forEach(([name,n])=>{
        const row=el('div','city-row'),bar=el('div','bar'),label=el('div','city-name',name);
        const number=el('strong','',index===1?format.format(Math.round(1000*n/total)/10)+'%':format.format(n*1000));
        label.append(number);bar.style.width=n/100+'%';row.append(label,bar);frame.append(row)
      });
    }
    choices(root,lang?['Bars','Share of total','Table']:['Biểu đồ thanh','Tỷ trọng','Bảng'],draw);
    root.append(el('p','source',tr('Số liệu minh họa từ bảng dân số CiCo năm 2023.','Example figures from the 2023 CiCo population table.')))
  },
  solar(root){
    intro(root,'Kéo thanh ngày để xem bốn hành tinh gần Mặt Trời nhất chạy nhanh chậm khác nhau.','Drag through the days to see how fast the four inner planets travel.');
    // Orbital periods in days. Orbits are simplified to evenly spaced circles.
    const planets=[[tr('Sao Thủy','Mercury'),87.97],[tr('Sao Kim','Venus'),224.7],[tr('Trái Đất','Earth'),365.26],[tr('Sao Hỏa','Mars'),686.98]];
    const sky=el('div','orrery'),slider=el('input'),status=live('');
    sky.setAttribute('aria-hidden','true');sky.append(el('div','sun'));
    const dots=planets.map((_,i)=>{
      const orbit=el('div','orbit');orbit.style.setProperty('--size',31+i*20+'%');
      orbit.append(el('i','planet p'+i));sky.append(orbit);return orbit
    });
    slider.type='range';slider.min=0;slider.max=730;slider.value=120;slider.className='days';
    slider.setAttribute('aria-label',tr('Số ngày','Days'));
    let chosen=2;
    const number=n=>new Intl.NumberFormat(lang?'en':'vi',{maximumFractionDigits:2}).format(n);
    function draw(){
      const day=Number(slider.value),[name,year]=planets[chosen];
      // Seen from the north, the planets circle anticlockwise.
      dots.forEach((orbit,i)=>{orbit.style.transform='translate(-50%,-50%) rotate('+(-360*day/planets[i][1]-i*70)+'deg)';orbit.classList.toggle('chosen',i===chosen)});
      status.textContent=tr('Sau '+day+' ngày, '+name+' đi được '+number(day/year)+' vòng.','After '+day+' days, '+name+' has made '+number(day/year)+' orbits.')
    }
    slider.oninput=draw;root.append(sky,slider);
    choices(root,planets.map(p=>p[0]),i=>{chosen=i;draw()},chosen);root.append(status)
  },
  sessio(root){
    intro(root,'Chọn ngày học trong tuần. Bấm vào một buổi để báo nghỉ và xem ngày kết thúc lùi lại.','Pick the class days. Tap a session to take it off and watch the end date move.');
    const names=lang?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['T2','T3','T4','T5','T6','T7','CN'];
    const TOTAL=6,start=Date.UTC(2027,0,4),days=new Set([0,2]),away=new Set(); // 4 January 2027 is a Monday
    const date=d=>new Date(start+d*864e5);
    const long=new Intl.DateTimeFormat(lang?'en':'vi',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
    const week=el('div','course week'),sheet=el('div','course'),status=live('');
    week.setAttribute('role','group');week.setAttribute('aria-label',tr('Ngày học','Class days'));
    names.forEach((name,i)=>week.append(button(name,()=>{
      // A class needs at least one day a week.
      if(days.has(i)&&days.size===1){beep('miss');return}
      if(!days.delete(i))days.add(i);
      away.clear();beep();draw()
    })));
    function draw(focus=-1){
      [...week.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(days.has(i))));
      const held=[];
      for(let d=0;held.length<TOTAL;d++)if(days.has(d%7)&&!away.has(d))held.push(d);
      const last=held.at(-1);
      sheet.replaceChildren();
      for(let d=0;d<=last-last%7+6;d++){
        const n=date(d).getUTCDate(),off=away.has(d),number=held.indexOf(d)+1;
        if(!off&&!number){sheet.append(el('span','',n));continue}
        const cell=button(n,()=>{
          if(away.has(d))away.delete(d);
          else if(away.size>=3){beep('miss');status.textContent=tr('Bản thử chỉ cho nghỉ tối đa ba buổi.','This demo allows up to three days off.');return}
          else away.add(d);
          beep();draw(d)
        },'session'+(off?' off':d===last?' last':''));
        cell.dataset.day=d;cell.setAttribute('aria-label',long.format(date(d))+' · '+(off?tr('nghỉ','day off'):tr('buổi ','session ')+number));
        sheet.append(cell)
      }
      if(focus>=0)sheet.querySelector('[data-day="'+focus+'"]')?.focus({preventScroll:true});
      status.textContent=TOTAL+tr(' buổi · Kết thúc ',' sessions · Ends ')+long.format(date(last))+(away.size?tr(' · Nghỉ ',' · Days off: ')+away.size+tr(' buổi',''):'')
    }
    root.append(week,sheet,status);draw()
  },
  daymark(root){
    intro(root,'Chọn một nhãn màu rồi bấm vào các ngày. Một ngày có thể mang nhiều nhãn.','Pick a color label, then tap the days. One day can carry several labels.');
    const labels=[['Tập thể dục','Workout','#4c8dff'],['Học bài','Study','#35b58f'],['Đi chơi','Day out','#ff9f43']];
    const now=new Date(),year=now.getFullYear(),month=now.getMonth(),length=new Date(year,month+1,0).getDate();
    const blank=(new Date(year,month,1).getDay()+6)%7,marks=new Map([[3,[0]],[10,[0,1]],[17,[0]]]);
    const locale=lang?'en':'vi',long=new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long'});
    const title=el('div','month-name',new Intl.DateTimeFormat(locale,{month:'long',year:'numeric'}).format(now));
    const sheet=el('div','course month'),status=live('');
    let chosen=0;
    choices(root,labels.map(l=>l[lang]),i=>{chosen=i},chosen);
    [...root.lastElementChild.children].forEach((b,i)=>b.style.setProperty('--label',labels[i][2]));
    root.lastElementChild.classList.add('labels');
    for(const name of lang?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['T2','T3','T4','T5','T6','T7','CN'])sheet.append(el('b','',name));
    for(let i=0;i<blank;i++)sheet.append(el('i'));
    const show=(cell,day)=>{
      const own=marks.get(day)??[],part=100/own.length;
      // Several labels share the day as stripes.
      cell.style.background=own.length?'linear-gradient(90deg,'+own.map((n,i)=>labels[n][2]+' '+part*i+'% '+part*(i+1)+'%').join()+')':'';
      cell.classList.toggle('marked',!!own.length);cell.setAttribute('aria-pressed',String(!!own.length));
      cell.setAttribute('aria-label',[long.format(new Date(year,month,day)),...own.map(n=>labels[n][lang])].join(' · '));
      status.textContent=lang?marks.size+(marks.size===1?' day marked':' days marked'):'Đã đánh dấu '+marks.size+' ngày'
    };
    for(let day=1;day<=length;day++){
      const cell=button(day,()=>{
        const own=marks.get(day)??[],next=own.includes(chosen)?own.filter(n=>n!==chosen):[...own,chosen].sort();
        if(next.length)marks.set(day,next);else marks.delete(day);
        beep();show(cell,day)
      },'day');
      sheet.append(cell);show(cell,day)
    }
    root.append(title,sheet,status)
  }
};
