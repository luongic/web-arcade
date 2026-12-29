import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=name=>fs.readFileSync('dist/'+name,'utf8');
const hk=vm.runInNewContext(read('hankey.js')+'; hanKey');
for(const [ko,latin] of Object.entries({'이지금':'dlwlrma','이현양':'dlgusdid','사랑해':'tkfkdgo','안녕하세요':'dkssudgktpdy','괜찮아':'rhoscksgdk','가 까':'rk Rk','한글 123!':'gksrmf 123!','한국어':'gksrnrdj','😊':'😊','학교':'gkrry','값이':'rkqtdl'})){
 assert.equal(hk.encode(ko),latin);assert.equal(hk.decode(latin),ko);
}
for(let i=0;i<11172;i++){
 const ko=String.fromCodePoint(0xac00+i);
 assert.equal(hk.decode(hk.encode(ko)),ko)
}
const projects=vm.runInNewContext(read('arcade.js').split('const labels=')[0]+'; projects');
const demos=vm.runInNewContext(read('demos.js')+'; demos');
assert.equal(new Set(projects.map(p=>p.url)).size,12);
assert.deepEqual(Object.keys(demos).sort(),Array.from(projects,p=>p.id).sort());
for(const p of projects)assert.ok(fs.existsSync('dist/art/'+p.id+'.svg'));
const ids=[...read('index.html').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const [,name] of read('index.html').matchAll(/(?:href|src)="([^"]+)"/g)){
 if(name.startsWith('#'))assert.ok(ids.includes(name.slice(1)));
 else if(!name.startsWith('https:'))assert.ok(fs.existsSync('dist/'+name));
}
console.log('12 projects, required artwork, demos, links, IDs and all 11,172 Hangul syllables passed.');

const streets=vm.runInNewContext(read('streets.js')+'; streets');
assert.equal(streets.doors.length,projects.length);
assert.deepEqual([...streets.shops],Array.from(projects,p=>p.id),'Shops follow the order of the projects');
assert.ok(streets.plan.every(row=>row.length===5));
assert.equal(streets.plan[1][0],'badminton');
assert.equal(new Set(streets.plan.flat()).size,20);
let count=0;
function testWalk(start,finish){
  const route=streets.route(start,finish);
  assert.ok(route.length,'A route must always exist');
  assert.equal(streets.distance(route.at(-1),finish),0);
  let pos=start;
  for(const part of route){
    assert.ok(streets.clear(pos,part));
    const steps=Math.ceil(streets.distance(pos,part)/2);
    for(let j=0;j<steps;j++){
      assert.ok(streets.free({x:pos.x+(part.x-pos.x)*j/steps,y:pos.y+(part.y-pos.y)*j/steps}))
    }
    pos=part
  }
}
streets.doors.forEach((start,i)=>{
  assert.equal(streets.entrance(start),i);
  assert.ok(streets.free(start));
  for(const [j,finish] of streets.doors.entries()){
    if(i===j)continue;
    testWalk(start,finish);
    count++
  }
});
assert.equal(count,132);
const {doors}=streets;
let seed=75029;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let i=0;i<250;i++){
  const start=streets.ground({x:rng()*(streets.width+60)-50,y:rng()*900+210});
  assert.ok(streets.free(start));
  const end=streets.walk(start,rng()*520-260,rng()*520-260);
  assert.ok(streets.free(end));
  testWalk(end,doors[i%doors.length]);
}
assert.ok(streets.walk(doors[0],0,-140).y>310);
assert.equal(streets.entrance(streets.walk(doors[0],doors[1].x-doors[0].x,0)),1);
assert.equal(streets.entrance(streets.walk(doors[0],0,80)),-1);
// Four avenues and four streets, with a mix of junctions.
const arms=streets.junctions.map(j=>Object.values(j.legs).filter(Boolean).length);
assert.deepEqual([4,3,2].map(n=>arms.filter(a=>a===n).length),[5,10,1]);
for(const v of streets.venues){
  assert.ok(streets.free(v.gate),v.id+' has a gate');assert.equal(streets.venues[streets.venueAt(v.gate)].id,v.id);
  for(const b of v.solid)assert.ok(!streets.free({x:(b.l+b.r)/2,y:(b.t+b.b)/2}),'Nobody walks onto the court or the water');
  for(const door of doors)testWalk(door,v.gate)
}
const art=vm.runInNewContext(read('town-art.js')+'; townArt',{streets,Image:class{}});
art.buildings.forEach((b,i)=>{
  assert.equal(art.pickBuilding({x:b.x,y:b.y-45}),i);
  assert.equal(streets.entrance({x:b.x,y:b.y+20}),i);
});
for(const a of ['saigon','skyline','props','shops'])assert.ok(fs.existsSync('dist/art/'+a+'.webp'));
const skyline=vm.runInNewContext(read('skyline.js')+'; skyline');
assert.deepEqual([skyline.W,skyline.H],[418,235]);
{
  // The Arcade day opens at dusk, loops without a jump, and always has the sun or moon in turn.
  const length=skyline.DAY.at(-1)[0],hours=new Set();
  assert.ok(Math.abs(skyline.hourAt(0)-skyline.hourAt(length-.001))<.01);
  for(let s=0;s<length*2;s+=.05){
    const a=skyline.hourAt(s),b=skyline.hourAt(s+.05);hours.add(Math.floor(a));
    assert.ok((b-a+24)%24<.05,'time runs smoothly');
    for(const place of ['sunAt','moonAt']){const p=skyline[place](a),q=skyline[place](b);if(p&&q)assert.ok(Math.abs(p.x-q.x)<4&&Math.abs(p.y-q.y)<14)}
    if(a>7&&a<17)assert.ok(skyline.sunAt(a)&&!skyline.moonAt(a));if(a>20||a<4)assert.ok(skyline.moonAt(a)&&!skyline.sunAt(a))
  }
  assert.equal(hours.size,24)
}
assert.ok(streets.riverside(streets.ground({x:542,y:1700}))&&!doors.some(streets.riverside));
console.log('City passed tests for 132 inter-building routes, 250 ground points, keyboard collisions and twelve entrances.');

const venues=vm.runInNewContext(read('heroes.js')+read('venues.js')+'; venues',{streets,townArt:art});
for(const {id} of streets.venues){const v=venues.list[id];assert.ok(v.name.length===2&&v.note.length===2&&v.paint&&v.live,id)}
// Players stay on their side of the net and on the pitch, and never jump.
for(let t=0;t<240;t+=.05){
  for(const side of [-1,1])for(const i of [0,1]){
    const a=venues.shuttler(side,i,t),b=venues.shuttler(side,i,t+.05);
    assert.ok(a.x*side>12&&Math.abs(a.x)<90&&a.y>40&&a.y<130&&Math.hypot(a.x-b.x,a.y-b.y)<9)
  }
  for(const team of [0,1])for(let i=0;i<5;i++){
    const a=venues.footballer(team,i,t),b=venues.footballer(team,i,t+.05);
    assert.ok(Math.abs(a.x)<=90&&a.y>=20&&a.y<=276&&Math.hypot(a.x-b.x,a.y-b.y)<5)
  }
}
// Heroes: Iron Man goes up, lands on the deck and rejoins his round; the shield returns.
{
  const {squad}=venues,quiet={save(){},restore(){},translate(){},scale(){},fillRect(){},beginPath(){},ellipse(){},arc(){},fill(){},strokeText(){},fillText(){},drawImage(){},createRadialGradient:()=>({addColorStop(){}})};
  const tower=streets.venues.find(v=>v.id==='tower'),at=(x,y)=>venues.pickHero({x:tower.x+x,y:tower.top+y});
  for(const begin of [1,3.3,6,8.4]){
    const t0=begin*100;squad.draw(quiet,t0);
    assert.deepEqual([at(-46,150),at(44,150),at(78,145),at(0,60)],['cap','thor','hulk',null]);
    for(const id of ['cap','thor','hulk','iron']){assert.ok(squad.start(id));assert.ok(!squad.start(id),'no restart while busy')}
    let high=0,deck=0,last=squad.iron(t0);
    for(let t=t0;t<t0+18;t+=.02){
      squad.draw(quiet,t);const p=squad.iron(t);high=Math.min(high,p.y);if(p.mode==='stand')deck+=.02;
      if(p.seen&&last.seen)assert.ok(Math.hypot(p.x-last.x,p.y-last.y)<24,'Iron Man never jumps');last=p
    }
    assert.ok(high<-300&&deck>2&&last.mode==='orbit')
  }
  const out=squad.shieldAt(0),back=squad.shieldAt(9),far=squad.shieldAt(1.15);
  assert.ok(Math.hypot(out.x-back.x,out.y-back.y)<1&&far.x-out.x>100)
}
console.log('Heroes: four acts start on a press, end and can run again passed.');
console.log('Venues: '+streets.venues.length+' places reachable from every shop, badminton and football passed.');

const light=vm.runInNewContext(read('city-light.js')+'; cityLight',{streets});
assert.equal(light.clockText(light.localHour(Date.parse('2026-12-27T16:59:59.999Z'))),'23:59');
assert.equal(light.clockText(light.localHour(Date.parse('2026-12-27T17:00:00.000Z'))),'00:00');
assert.equal(light.clockText(light.localHour(Date.parse('2026-12-28T05:00:00Z'))),'12:00');
assert.equal(light.lighting(0).night,1);
assert.equal(light.lighting(23.99).lit,1);
assert.equal(light.lighting(12).lit,0);
assert.equal(light.lighting(12).day,1);
assert.equal(light.lighting(12).night,0);
assert.ok(light.lighting(5.75).lit>0&&light.lighting(5.75).lit<1);
assert.ok(light.lighting(17.85).lit>0&&light.lighting(17.85).lit<1);
assert.equal(light.lighting(19).night,1);
let previous=light.lighting(0);
for(let m=1;m<=1440;m++){
  const scene=light.lighting(m/60);
  for(const [key,v] of Object.entries(scene)){
    assert.ok(v>=0&&v<=1);
    assert.ok(Math.abs(previous[key]-v)<.04,'Lighting changes smoothly every minute')
  }
  previous=scene
}
console.log('Saigon time, midnight rollover, dawn, dusk and 1,440 lighting transitions passed.');

const life=vm.runInNewContext(read('couple.js')+read('city-life.js')+';cityLife',{streets,townArt:art});
assert.ok(fs.existsSync('dist/art/traffic.webp'));
const lengthOf=v=>v.path.across?v.w:v.long;
for(const seed of [2026,7]){
  const sim=life.create(seed),{cars,walkers}=sim;
  assert.equal(cars.length,life.CARS);assert.equal(walkers.length,life.WALKERS);
  assert.equal(new Set(cars.map(c=>c.type)).size,9);
  const driven=cars.map(()=>0),still=cars.map(()=>0),headings=new Set(),turned=new Set(),crossed=new Set();
  for(let t=0;t<2000;t++){
    sim.advance(.1,doors[0]);
    for(const [i,n] of walkers.entries()){
      assert.ok(streets.free(n),'Walkers stay outside buildings and ponds');
      const road=streets.roads.some(r=>n.x>r.x&&n.x<r.x+r.w&&n.y>r.y&&n.y<r.y+r.h);
      if(road){
        assert.ok(life.zebras.some(z=>Math.abs(n.x-z.x)<(z.across?12:64)&&Math.abs(n.y-z.y)<(z.across?64:12)),'Walkers use the zebra crossings');
        crossed.add(i)
      }
    }
    for(const [i,v] of cars.entries()){
      driven[i]+=v.v*.1;headings.add(v.dir);
      still[i]=v.v<1?still[i]+.1:0;
      assert.ok(still[i]<60,'No vehicle waits forever');
      if(v.path.from){
        if(!v.path.straight)turned.add(i);
        for(const w of cars)if(w!==v&&w.path.from&&w.path.junction===v.path.junction)assert.ok(!v.path.conflicts.has(w.path),'Routes through a junction never clash');
        for(const z of v.path.zebras)if(v.v>1)assert.ok(!z.walkers,'Vehicles wait for people on a crossing')
      }else for(const w of cars)if(w!==v&&w.path===v.path&&w.s>v.s){
        assert.ok(w.s-v.s-(lengthOf(w)+lengthOf(v))/2>life.GAP-.01,'Vehicles keep a safe gap')
      }
    }
  }
  assert.equal(headings.size,4);assert.equal(turned.size,life.CARS,'Every vehicle turns at a junction');
  assert.ok(crossed.size>life.WALKERS*.8);
  assert.ok(walkers.every(n=>n.step>2600),'All walkers continue to move');
  assert.ok(driven.every(d=>d>2600),'Traffic continues after three minutes');
}
// The couple stroll, cross at the stripes, and play every scene on open pavement.
{
  const {scenes,places}=vm.runInNewContext(read('couple.js')+';couple',{townArt:art}),sim=life.create(11),n=sim.pair,seen=new Set();
  let last=places(n),travelled=0,act=null;
  for(const [name,{length,play}] of Object.entries(scenes))for(let s=0;s<length;s+=.02)for(const who of ['him','her']){
    const a=play(s)[who],b=play(Math.min(length,s+.02))[who];
    assert.ok(Math.abs(a.x)<=46&&Math.hypot(a.x-b.x,a.y-b.y)<3.5,name+' has no jumps');assert.ok(a.dir&&isFinite(a.phase))
  }
  for(const {play,length} of Object.values(scenes))for(const s of [0,length-.001]){const p=play(s);assert.ok(Math.abs(p.him.x+9.5)<.1&&Math.abs(p.her.x-9.5)<.1,'Scenes begin and end side by side')}
  for(let t=0;t<6000;t++){
    sim.advance(.05,doors[0]);assert.ok(streets.free(n));
    if(n.act){seen.add(n.act.name);for(const x of places(n)){assert.ok(streets.free({x,y:n.y}));assert.ok(!streets.roads.some(r=>x>r.x&&x<r.x+r.w&&n.y>r.y&&n.y<r.y+r.h),'Scenes stay off the road')}}
  }
  assert.equal(seen.size,Object.keys(scenes).length);assert.ok(n.step>2500);
  console.log('Couple: '+seen.size+' scenes, smooth and on the pavement, passed.')
}
// A vehicle stops for the player in its lane, then drives on.
const yieldTest=life.create();
let lead;
for(let j=0;j<600&&!lead;j++){
  yieldTest.advance(.1,doors[0]);
  lead=yieldTest.cars.find(v=>v.path.across&&!v.path.from&&v.x>30&&v.x<streets.width-30&&v.path.len-v.s>150&&!yieldTest.cars.some(o=>o.path===v.path&&o.s>v.s))
}
assert.ok(lead,'A lead vehicle on an open street');
const player={x:lead.x+(lead.dir==='right'?110:-110),y:lead.y};
for(let j=0;j<60;j++)yieldTest.advance(.1,player);
assert.ok(lead.v<.1&&Math.abs(lead.x-player.x)>lead.w/2,'The vehicle stops before the player');
const waitingAt=lead.x;
for(let j=0;j<20;j++)yieldTest.advance(.1,doors[0]);
assert.ok(Math.abs(lead.x-waitingAt)>10,'The vehicle moves away after the player leaves');
console.log('All '+life.WALKERS+' NPCs, '+life.CARS+' vehicles, 16 junctions, turning, crossings, braking and restarting passed.');

const music=vm.runInNewContext(read('music.js')+'; music');
const heard=new Set();
for(let bar=0;bar<music.SONG*3;bar++){
  const events=music.compose(bar);
  assert.deepEqual(events,music.compose(bar),'The same bar always sounds the same');
  for(const {kind,step,note,power} of events){
    heard.add(kind);
    assert.ok(step>=0&&step<16&&power>0&&power<=1);
    if(['keys','bass','lead'].includes(kind))assert.ok(note>=34&&note<=84&&[0,2,4,5,7,9,11].includes(note%12),'Every note stays in C major')
  }
}
assert.equal(heard.size,6);
console.log('Music: 96 bars in key, with keys, bass, lead and drums passed.');

const fishing=vm.runInNewContext(read('fishing.js')+'; fishing');
assert.equal(new Set(fishing.fish.map(f=>f.id)).size,10);
for(const f of [...fishing.fish,...fishing.junk])assert.match(fishing.shapes[f.shape],/^[.obdlfwek\n]+$/);
let dice=99;
const roll=()=>((dice=Math.imul(dice,1664525)+1013904223>>>0)/4294967296);
const run=(g,seconds,until=()=>false)=>{for(let i=0;i<seconds*60&&!until();i++)g.advance(1/60)};
{
  // Casting, a missed bite, reeling in, and letting go without casting.
  const phases=[],g=fishing.create('',(phase,note)=>phases.push(note||phase),roll);
  g.press();run(g,.9);assert.ok(g.power>.85);g.release();
  run(g,20,()=>g.phase==='bite');assert.equal(g.phase,'bite');
  run(g,1.1);assert.equal(g.phase,'wait');g.press();assert.equal(g.phase,'idle');
  assert.deepEqual(phases,['charge','cast','wait','bite','missed','idle']);
  g.press();g.drop();assert.equal(g.phase,'idle');
  // Only a finished cast costs a turn, and without turns nothing is cast.
  assert.equal(g.turns,4);
  while(g.turns){g.press();g.release();g.cancel()}
  g.press();assert.equal(g.phase,'idle');g.turns++;g.press();assert.equal(g.phase,'charge');g.drop();
  assert.deepEqual([null,'','x','-2','0','7'].map(fishing.stock),[5,5,5,5,0,7]);
  // Doing nothing loses the fish.
  g.hook(fishing.fish[6]);run(g,40,()=>g.phase!=='reel');assert.equal(g.note,'lost');assert.equal(g.total,0);
}
// A simple player who follows the fish lands easy ones nearly always and hard ones less often.
const rate=fishing.fish.map(f=>{
  let won=0;
  for(let i=0;i<60;i++){
    const g=fishing.create('',()=>{},roll);g.power=.8;g.hook(f);
    for(let n=0;n<60*90&&g.phase==='reel';n++){
      if(n%6===0){const off=g.at+10-(g.barAt+g.bar/2)-g.barSpeed*14;if(off<0)g.press();else g.release()}
      g.advance(1/60);
      assert.ok(g.phase!=='reel'||g.barAt>=0&&g.barAt+g.bar<=fishing.TRACK+.01&&g.at>=0&&g.at<=fishing.TRACK)
    }
    assert.notEqual(g.phase,'reel','Every fight ends');
    if(g.phase==='caught'){
      won++;assert.equal(g.total,1);assert.equal(g.turns,fishing.TURNS);assert.ok(g.result.cm>=f.size[0]&&g.result.cm<=f.size[1]);
      assert.deepEqual({...fishing.create(JSON.stringify(g.log)).log},{...g.log})
    }
  }
  return won/60
});
assert.ok(rate[0]>.9&&rate.every(r=>r>.1),'Every fish can be caught: '+rate);
// Day, night and distance decide what bites; damaged saves are ignored.
for(const night of [0,1])for(const power of [0,1]){
  const g=fishing.create('',()=>{},roll);g.night=night;g.power=power;
  const seen=new Set(Array.from({length:3000},()=>g.choose()));
  assert.equal(seen.size-2,fishing.fish.filter(f=>f.deep<=power&&(!f.when||f.when===(night?'night':'day'))).length)
}
for(const bad of ['','{','null','[]','{"carp":3}','{"carp":[-1,2,3],"eel":[1,2,3]}'])assert.equal(fishing.create(bad).total,0);
console.log('Fishing: casting, bites, 600 fights, day and night fish and saved log passed. Catch rates '+rate.map(r=>Math.round(r*100)).join(' ')+'%.');

import {build,letters,palettes} from './font.mjs';
import {inflateSync} from 'node:zlib';
// The published fonts match the drawing script, and hold every letter of the logo.
for(const [file,colour] of [['arcade',true],['arcade-face',false]]){
  const data=fs.readFileSync('dist/fonts/'+file+'.woff'),tables=build(colour);
  assert.equal(data.toString('latin1',0,4),'wOFF');assert.equal(data.readUInt32BE(8),data.length);
  assert.equal(data.readUInt16BE(12),Object.keys(tables).length);
  for(let i=0;i<data.readUInt16BE(12);i++){
    const at=44+20*i,tag=data.toString('latin1',at,at+4),[start,size,full]=[4,8,12].map(n=>data.readUInt32BE(at+n));
    const raw=data.subarray(start,start+size),table=size<full?inflateSync(raw):raw;
    assert.equal(table.length,full);
    if(tag!=='head')assert.ok(table.equals(tables[tag]),file+' '+tag+' is out of date, run node font.mjs')
  }
}
for(const shape of Object.values(letters)){const rows=shape.split('/');assert.equal(rows.length,9);assert.equal(new Set(rows.map(r=>r.length)).size,1)}
assert.ok(palettes.every(p=>p.length===17));
const drawn=[...read('index.html').matchAll(/data-letter="(.)">(.)</g)];
assert.equal(drawn.map(m=>m[1]).join(''),'WEBARCADE');assert.ok(drawn.every(m=>m[1]===m[2]&&letters[m[1]]));
console.log('Typeface: '+Object.keys(letters).length+' letters in '+palettes.length+' colourings, both font files up to date.');
