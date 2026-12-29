// The Sessio training centre, painted in code like the Solar System museum.
const sessioShop=(()=>{
  let image;
  function paint(){
    const c=document.createElement('canvas');c.width=184;c.height=176;
    const g=c.getContext('2d'),ink='#1f1238',mid=92;
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    let seed=37;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    function wall(x,y,w,h){
      r(x-2,y-2,w+4,h+2,ink);r(x,y,w,h,'#e9ddf0');
      for(let j=0;j<h;j+=7)for(let i=j%14?-8:0;i<w;i+=16){
        const a=Math.max(0,i),b=Math.min(w,i+15);
        r(x+a,y+j,b-a,Math.min(6,h-j),['#efe5f3','#e6d9ef','#f3ebf5','#e1d2ec'][rnd(4)])
      }
      r(x,y,3,h,'#fffaf6');r(x+w-6,y,6,h,'#bba6d3')
    }
    function ledge(x,y,w){r(x-2,y-2,w+4,9,ink);r(x,y,w,5,'#6a63dc');r(x,y,w,2,'#a7a4ff');r(x,y+4,w,1,'#4039a0')}
    function pane(x,y,w,h){
      r(x-3,y-3,w+6,h+6,ink);r(x-2,y-2,w+4,h+4,'#5a52c4');r(x,y,w,h,'#ffcf6a');r(x,y,w,h*.35,'#ffe59a')
    }
    // Two pupils seen from behind, in front of the board.
    const pupil=(x,y,hair,coat)=>{r(x-4,y-1,9,8,ink);r(x-3,y,7,7,coat);r(x-3,y-7,7,7,ink);r(x-2,y-6,5,6,hair)};
    wall(30,56,124,50);wall(14,104,156,66);
    // Upstairs: a classroom on each side of the sign.
    for(const [x,hair,coat] of [[36,'#7a4630','#38b6a0'],[118,'#392a4e','#ff7a66']]){
      pane(x,66,30,30);r(x+4,70,22,12,ink);r(x+5,71,20,10,'#2d7a68');r(x+7,73,11,1,'#e6fff4');r(x+7,76,15,1,'#a8e6cf');r(x+7,78,8,1,'#e6fff4');
      pupil(x+9,89,hair,coat);pupil(x+21,89,'#c9783d','#7f77ea')
    }
    r(72,66,40,34,ink);r(74,68,36,30,'#4039a0');
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)r(77+i*8,71+j*9,6,7,(i+j)%3?'#7a74e6':'#ffd766');
    ledge(24,50,136);ledge(8,100,168);
    // Left window: the week at a glance. Right window: a finished course.
    pane(22,122,40,34);r(25,125,34,27,'#fffaf0');r(25,125,34,6,'#f0605f');
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)r(27+i*6,133+j*6,5,5,[0,2,6,8,10].includes(i+j*5)?'#6a63dc':i+j*5===12?'#ffc23c':'#d9d0ea');
    pane(122,122,40,34);r(125,125,34,27,'#fffaf0');
    for(let i=0;i<4;i++){r(128,128+i*6,4,4,i<3?'#35b58f':'#d9d0ea');r(135,129+i*6,[20,16,19,12][i],2,i<3?'#8c7fc0':'#d9d0ea')}
    r(18,158,48,7,ink);r(118,158,48,7,ink);r(20,159,44,4,'#a7663f');r(120,159,44,4,'#a7663f');
    for(const x of [20,120])for(let i=0;i<11;i++){r(x+i*4,155+rnd(2),4,5,['#3f8f58','#63b05a'][rnd(2)]);if(i%2)r(x+i*4+1,154,3,3,['#ff7fb5','#ffd35c'][rnd(2)])}
    // Glass doors, lit from inside.
    r(mid-22,116,44,54,ink);r(mid-20,118,40,52,'#5a52c4');r(mid-17,122,34,48,'#ffd772');r(mid-17,122,34,14,'#ffeaa8');
    r(mid-1,122,2,48,'#5a52c4');r(mid-5,143,2,9,ink);r(mid+3,143,2,9,ink);r(mid-13,126,2,38,'#fff6cf');r(mid+7,126,2,38,'#fff6cf');
    // Striped awning over the ground floor.
    r(12,106,160,14,ink);
    for(let i=0;i<20;i++){const x=14+i*7.8;r(x,107,8,9,i%2?'#ffffff':'#6a63dc');r(x+1,116,6,2,i%2?'#d7cdea':'#4039a0')}
    r(14,107,156,2,'#ffffff80');
    r(10,168,164,8,ink);r(12,169,160,6,'#9c8bb4');r(12,169,160,1,'#d8c9e6');
    r(mid-26,166,52,10,ink);r(mid-24,167,48,4,'#f4e4d0');r(mid-24,171,48,4,'#c9a9a0');
    // Rooftop garden.
    for(let i=0;i<30;i++){const x=28+i*4.3;if(Math.abs(x-mid)<27)continue;r(x,44+rnd(4),5,7,['#2f6b45','#4b9150','#76b457'][rnd(3)]);if(!rnd(3))r(x+1,44+rnd(3),3,3,'#ff8fbe')}
    // The brand mark: a rounded tile with an S that starts from a dot.
    r(mid-23,46,5,6,ink);r(mid+18,46,5,6,ink);
    const tile=(n,color)=>{const s=48+2*n;for(let j=0;j<s;j++){const d=Math.max(0,7-j,7-(s-1-j));r(mid-24-n+d,1-n+j+n,s-2*d,1,color)}};
    r(mid-20,0,40,50,ink);r(mid-26,6,52,38,ink);r(mid-23,3,46,44,ink);
    tile(-2,'#4a43b4');
    r(mid-18,5,36,40,'#17122b');r(mid-20,8,40,34,'#17122b');
    const gap=(x,y,a,b,u,v)=>{const k=Math.min(1,Math.max(0,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2)));return Math.hypot(x-a-k*(u-a),y-b-k*(v-b))};
    for(let y=0;y<34;y++)for(let x=0;x<34;x++){
      const u=60+(x-16.5)*3.3,v=60+(y-16.5)*3.3;
      let d=Math.min(gap(u,v,48,22,86,22),gap(u,v,48,60,72,60),gap(u,v,54,98,72,98));
      if(u<48)d=Math.min(d,Math.abs(Math.hypot(u-48,v-41)-19));
      if(u>72)d=Math.min(d,Math.abs(Math.hypot(u-72,v-79)-19));
      if(d<8)r(mid-17+x,8+y,1,1,'#ffffff');
      else if(Math.hypot(u-32,v-98)<10)r(mid-17+x,8+y,1,1,'#ffd24a')
    }
    return c
  }
  return {get:()=>image??=paint()}
})();
