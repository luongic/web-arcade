// The DayMark stationery shop: its upper floor is one large calendar page.
const daymarkShop=(()=>{
  let image;
  function paint(){
    const c=document.createElement('canvas');c.width=184;c.height=176;
    const g=c.getContext('2d'),ink='#14264a',mid=92;
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    let seed=53;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    // A box with its corners cut in steps.
    const soft=(x,y,w,h,color,cut=4)=>{for(let j=0;j<h;j++){const d=Math.max(0,cut-j,cut-(h-1-j));r(x+d,y+j,w-2*d,1,color)}};
    const daisy=(x,y,petal='#ffffff')=>{r(x-2,y,5,1,petal);r(x,y-2,1,5,petal);r(x-1,y-1,3,3,petal);r(x,y,1,1,'#ffc52e')};
    const pane=(x,y,w,h)=>{r(x-3,y-3,w+6,h+6,ink);r(x-2,y-2,w+4,h+4,'#3174e7');r(x,y,w,h,'#ffcf6a');r(x,y,w,h*.35,'#ffe59a')};
    // Ground floor in pale planks.
    r(14,98,156,74,ink);r(16,100,152,70,'#e6f0fc');
    for(let y=100;y<170;y+=7)r(16,y,152,1,'#bdd3ef');
    r(16,100,3,70,'#ffffff');r(161,100,7,70,'#a9c3e6');
    // The calendar: a few sheets behind, then the page with its blue heading.
    soft(23,17,138,86,ink,6);soft(25,19,134,82,'#a9c3e6',5);soft(23,14,138,84,ink,6);soft(25,16,134,80,'#ffffff',5);
    soft(25,16,134,20,'#3174e7',5);r(25,26,134,10,'#3174e7');r(30,17,124,2,'#8bb6ff');r(25,34,134,2,'#1f55b5');
    // Heading: a line of text and the arrows to other months.
    r(38,24,30,5,'#ffffff');r(72,24,18,5,'#bcd6ff');
    for(let i=0;i<4;i++){r(131-i,22+i,2,1,'#fff');r(131-i,29-i,2,1,'#fff');r(143+i,22+i,2,1,'#fff');r(143+i,29-i,2,1,'#fff')}
    const marks={2:'#3174e7',3:'#3174e7',8:'#ff9f43',10:'#35b58f',11:'#35b58f',19:'#3174e7',22:'#ff9f43',24:'#35b58f'};
    for(let k=0;k<28;k++){
      const x=33+k%7*17,y=41+Math.floor(k/7)*13,mark=marks[k];
      if(mark){soft(x-1,y-1,15,11,mark,2);r(x+1,y,11,1,'#ffffff70');r(x+4,y+3,5,4,'#ffffff')}
      else{r(x+4,y+3,5,1,k%7===6?'#e8564f':'#5a6f96');r(x+4,y+6,4,1,k%7===6?'#f3a09b':'#a4b4d0')}
    }
    // One day is circled with a pen.
    r(66,63,17,2,'#246bde');r(66,76,17,2,'#246bde');r(62,66,2,9,'#246bde');r(85,66,2,9,'#246bde');
    for(const [x,y] of [[64,64],[83,64],[64,75],[83,75]])r(x,y,2,2,'#246bde');r(80,61,7,2,'#246bde');
    // Metal rings hold the page.
    for(let x=38;x<152;x+=15){r(x-2,6,6,17,ink);r(x-1,7,4,14,'#6f83a8');r(x-1,7,2,13,'#dbe6f7');r(x-2,20,6,4,ink)}
    // A note bubble leans on the corner of the page.
    soft(132,70,40,26,ink,4);soft(134,72,36,22,'#ffe27a',3);r(138,95,8,4,ink);r(139,93,5,4,'#ffe27a');r(137,74,30,1,'#fff6c4');
    r(140,79,24,2,'#a8742a');r(140,84,17,2,'#a8742a');
    // Striped awning.
    r(10,104,164,15,ink);
    for(let i=0;i<20;i++){const x=12+i*8;r(x,105,8,9,i%2?'#ffffff':'#3174e7');r(x+1,114,6,3,i%2?'#cbdcf3':'#1f55b5')}
    r(12,105,160,2,'#ffffff80');
    // Shop windows: a desk calendar on the left, pots of coloured markers on the right.
    pane(24,126,38,30);r(31,133,24,18,ink);r(32,134,22,16,'#fff');r(32,134,22,4,'#3174e7');
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)r(34+i*5,140+j*3,3,2,(i+j)%4===1?'#ff9f43':(i*j)%3===2?'#35b58f':'#c4d2e8');
    pane(122,126,38,30);
    for(const [x,colors] of [[126,['#e85d9a','#3174e7','#35b58f']],[143,['#ff9f43','#7f5fe0','#e8564f']]]){
      colors.forEach((color,i)=>{r(x+i*4,133-i%2*2,3,13,color);r(x+i*4,133-i%2*2,3,2,'#fff')});r(x-1,143,14,12,ink);r(x,144,12,10,'#f5f9ff');r(x,150,12,2,'#8bb6ff')
    }
    // Door with the mark of the site: a day circled by hand.
    r(mid-20,122,40,48,ink);r(mid-18,124,36,46,'#3174e7');r(mid-15,127,30,43,'#ffd772');r(mid-15,127,30,13,'#ffeaa8');
    r(mid-1,127,2,43,'#3174e7');r(mid-5,148,2,8,ink);r(mid+3,148,2,8,ink);
    soft(mid-9,129,18,15,ink,3);soft(mid-8,130,16,13,'#ffffff',2);
    r(mid-4,131,8,1,'#246bde');r(mid-4,141,8,1,'#246bde');r(mid-6,133,1,7,'#246bde');r(mid+5,133,1,7,'#246bde');
    for(const [x,y] of [[-5,132],[4,132],[-5,140],[4,140]])r(mid+x,y,1,1,'#246bde');
    r(mid-1,133,2,7,'#1e304b');r(mid-2,134,1,1,'#1e304b');
    // Meadow along the wall, as on the site.
    r(10,168,164,8,ink);r(12,169,160,6,'#7fae4c');r(12,169,160,1,'#b9dc6e');
    for(const [from,to] of [[14,70],[114,170]])for(let x=from;x<to;x+=3){const h=5+rnd(8);r(x,169-h,2,h,['#4f8f3d','#6fb14c','#93cc58'][rnd(3)])}
    for(const [x,y,p] of [[20,160],[33,163],[47,159],[60,163,'#ffe04a'],[120,162],[133,159,'#ffe04a'],[147,163],[161,160]])daisy(x,y,p);
    r(mid-24,167,48,9,ink);r(mid-22,168,44,4,'#f4ead8');r(mid-22,172,44,3,'#c7b79f');
    return c
  }
  return {get:()=>image??=paint()}
})();
