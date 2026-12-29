/* Original grid art. Rebuild from the project root with node draw.mjs. */
import {writeFileSync} from 'node:fs'
let px=new Map(), ink='211538',white='fff9e8',glint='ffffff'
function dot(x,y,c=ink){let t=x+','+y;if(c)px.set(t,c);else px.delete(t)}
function rect(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,c)}
function cut(x,y,w,h,r,c){for(let j=0;j<h;j++){let d=Math.max(0,r-j,r-(h-1-j));rect(x+d,y+j,w-2*d,1,c)}}
function oval(x,y,rx,ry,c){for(let i=-ry;i<=ry;i++){let d=Math.round(rx*Math.sqrt(1-(i/(ry+.23))**2));rect(x-d,y+i,1+d*2,1,c)}}
function line(x,y,a,b,c,s=1){let n=Math.max(Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=n;i++)rect(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),s,s,c)}
function border(c=ink,w=1,diagonal=false){
 let tmp=px;px=new Map()
 for(let k of tmp.keys()){let [x,y]=k.split(',').map(Number);cut(x-w,y-w,2*w+1,2*w+1,diagonal?0:w,c)}
 px=new Map([...px,...tmp])
}
function layer(fn,c=ink,w=1,diagonal=false){let tmp=px;px=new Map();fn();border(c,w,diagonal);px=new Map([...tmp,...px])}
function save(name,width=32,height=width){
 let color=new Map()
 for(let [k,c]of px){let [x,y]=k.split(',').map(Number);if(x<0||y<0||x>=width||y>=height)throw new Error([name,k,width,height]);let paths=color.get(c)||'';color.set(c,paths+'M'+x+' '+y+'h1v1h-1z')}
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width*4+'" height="'+height*4+'" shape-rendering="crispEdges">'
 for(let [c,d]of color)s+='<path fill="#'+c+'" d="'+d+'"/>'
 writeFileSync('dist/art/'+name+'.svg',s+'</svg>');px=new Map()
}
let coral='ff5d62',burgundy='9d315f',red='eb354a',peach='ffa174',gold='ffca47',sun='fff099',purple='8063db',lilac='b0a5f2',bone='ffe5ba',cyan='64e8f6',blue='3673dc',sea='24b2cf',green='5bcc5e',lime='bbf866',shade='4e3e82',dark='372757'
// A compact CRT and mouse pointer
cut(8,24,16,4,1,'ae8caa');rect(10,22,12,4,'7e638d');rect(9,26,14,1,bone)
layer(()=>{
 cut(3,4,26,19,2,'a1778d');cut(3,4,25,18,2,'edbd9c');cut(3,4,24,17,1,'ffe9bb')
 rect(5,4,20,1,white);rect(3,6,1,12,white);rect(5,20,3,1,'c68473');rect(10,20,2,1,'c68473');rect(23,20,2,1,'579d63')
 cut(5,6,21,13,1,'835779');cut(6,7,19,11,1,dark);cut(7,8,17,9,1,'5b62c7')
 rect(7,10,17,6,blue);rect(8,9,15,6,'47c6ee')
 rect(8,9,15,2,purple);rect(8,9,1,1,coral);rect(10,9,1,1,gold);rect(12,9,1,1,lime)
 rect(9,12,4,4,white);rect(14,12,7,1,white);rect(14,14,5,1,white)
})
border()
layer(()=>{for(let i=0;i<10;i++)rect(20,14+i,Math.min(8,i+1),1,i>7?lilac:white);rect(21,24,2,1,lilac);dot(20,25,lilac);line(23,22,26,27,white,2);line(23,23,26,28,lilac)},ink,1,true)
save('styles')
// Painter's palette
oval(13,17,10,11,'a54547');oval(14,16,11,10,'d5773d');oval(13,15,10,10,'ffb445');oval(12,14,9,8,gold);oval(11,14,8,7,'ffdb84')
cut(17,18,10,10,3,null);rect(21,17,5,5,null)
cut(9,18,4,5,1,null);rect(9,23,4,1,white)
for(let [x,y,c,s] of [[7,15,'228deb','4f62b5'],[11,10,red,burgundy],[17,10,green,'3c8540'],[6,21,purple,'702893'],[13,25,'f65e98',burgundy]]){
 cut(x-2,y-2,5,5,1,s);cut(x-2,y-2,4,4,1,c);rect(x-1,y-2,2,1,white)
}
border()
layer(()=>{line(17,20,27,5,'783747',3);line(17,20,27,5,red,2);line(21,14,27,5,peach)
 line(17,20,20,15,shade,4);line(17,20,20,15,lilac,3);line(17,20,20,15,white)
 cut(14,20,6,5,1,'2c245b');rect(15,20,3,3,cyan);rect(14,22,4,3,blue);rect(13,24,4,2,cyan);rect(12,25,4,1,cyan);rect(15,22,1,2,white)})
save('color')
// A farmhouse hen
rect(11,22,2,6,peach);rect(9,27,5,1,gold);rect(20,22,2,6,peach);rect(18,27,4,1,gold)
cut(4,13,19,12,4,'bb88a8');cut(4,11,20,13,5,'f5ccad');cut(6,11,17,11,3,white)
rect(4,10,3,9,white);rect(3,12,2,4,bone);rect(7,13,2,6,white);rect(5,17,1,2,'c79999');rect(7,16,1,2,'c79999')
cut(9,15,9,6,2,'dc9e92');cut(9,14,9,6,2,bone);cut(10,14,8,5,2,white)
rect(9,15,2,1,'dc9e92');rect(12,18,2,1,'f4c3b3')
cut(18,11,6,8,2,burgundy);rect(21,13,4,4,red)
cut(13,6,12,10,3,'ffc9aa');cut(13,6,12,9,3,white)
cut(13,4,10,4,1,red);rect(14,3,2,3,coral);rect(17,2,2,4,coral);rect(20,3,2,3,coral);rect(14,7,8,1,burgundy)
rect(20,10,2,3,ink);dot(21,10,glint);rect(17,13,3,1,peach);rect(24,12,4,2,gold);rect(24,14,2,1,'df6955');dot(28,13,'ff9939')
border();save('farm')
// Leather work bag
cut(10,5,12,7,1,'994131');rect(12,7,8,4,null);rect(11,5,10,1,peach)
cut(3,11,26,16,2,'732d46');cut(3,10,25,15,1,'bd4935');rect(4,16,23,7,'e87939');rect(4,22,23,1,'fe993d')
cut(3,10,26,9,2,'7a3246');cut(3,10,25,7,1,'f79742');rect(4,10,23,1,'ffd287');rect(4,11,1,5,'ffbe59')
for(let x of [7,22]){rect(x,10,3,15,'833247');rect(x,11,2,13,'b74930');rect(x,10,2,1,peach);rect(x,16,2,2,gold)}
cut(12,15,7,6,1,ink);rect(13,16,5,4,gold);rect(13,16,4,1,sun);rect(15,17,1,2,'ba6240')
border();save('office')
// Matching tiles with a happy ginger cat
cut(10,3,18,21,2,'549ec5');cut(10,3,18,19,2,cyan);cut(11,4,16,17,1,'b8f9ff');rect(13,5,11,1,white);border()
layer(()=>{
 cut(3,8,19,20,2,'ae76a0');cut(3,8,19,18,2,'ffeac5');cut(4,8,17,17,1,white);rect(5,25,15,1,'ffbf83')
 cut(6,14,13,9,2,'ed7545');rect(6,11,2,6,'ed7545');rect(7,12,2,3,'ed7545');rect(17,11,2,6,'ed7545');rect(16,12,2,3,'ed7545')
 rect(7,13,1,2,coral);rect(17,13,1,2,coral);cut(7,14,11,8,2,'ffb539')
 rect(12,14,1,3,'ee7041');dot(10,14,'ee7041');dot(14,14,'ee7041');cut(9,19,7,4,1,white)
 rect(9,17,1,2,ink);rect(15,17,1,2,ink);dot(12,19,ink);dot(11,20,ink);dot(13,20,ink);dot(8,19,coral);dot(16,19,coral)
})
layer(()=>{rect(23,10,6,2,coral);rect(24,12,4,1,red);rect(25,13,2,1,red);rect(23,9,2,1,coral);rect(27,9,2,1,coral);dot(24,10,white)})
save('match')
// A numbered planet
oval(15,16,10,10,'6539c7');oval(15,15,10,9,'8752ed');oval(14,14,9,8,'5287e7')
oval(14,13,8,7,'47b9ee');oval(14,13,7,6,cyan);rect(10,9,4,1,white);rect(9,10,2,1,white);rect(8,11,1,2,white)
rect(12,11,7,2,'21428b');line(17,13,14,17,'21428b',2)
border()
layer(()=>{
 for(let x=2;x<=29;x++){let y=Math.round(27-.51*x+1.65*Math.cos((x-13)*.18));rect(x,y,1,2,x>20?'ff9938':'ffba29');dot(x,y,sun)}
 rect(2,21,1,5,gold);rect(3,20,1,2,sun);rect(28,10,2,2,gold);rect(26,9,3,1,sun)
})
rect(24,3,1,5,gold);rect(22,5,5,1,gold);dot(24,5,white);rect(4,9,2,2,white);rect(25,23,2,2,white);save('orbit')
// Language primer
cut(5,5,22,23,2,'a43357');cut(5,4,22,22,1,red)
rect(6,23,20,4,'e7ae98');rect(7,23,19,2,white);rect(7,26,19,1,white)
rect(6,4,19,18,coral);rect(7,4,17,1,'ffb482');rect(7,5,2,18,red);rect(9,5,1,17,'af3255');rect(10,5,1,17,peach);rect(24,5,1,16,peach)
rect(12,8,6,2,white);rect(16,10,2,4,white);rect(15,13,2,2,white);rect(13,15,3,1,white);dot(12,16,white)
rect(20,7,2,11,white);rect(22,11,2,2,white)
rect(12,24,4,5,sea);rect(12,24,3,4,cyan);dot(13,28,null);border();save('maru')
// A cluster of downtown towers
for(let [x,y,w,c,c2] of [[19,11,9,'e8687d','a53871'],[10,6,11,'4996ef','4057ac'],[3,15,9,'45cabd','2d82ab'],[16,19,8,'a178dc','594894']]){
 layer(()=>{rect(x,y,w,12+15-y,c2);rect(x,y,w-2,26-y,c);rect(x,y,w-2,1,'9ffaff')
 for(let j=y+2;j<25;j+=4)for(let i=x+1;i<x+w-3;i+=3)rect(i,j,2,2,(i+j)%3?sun:c2)
 if(y===6){rect(x+2,4,w-4,2,c2);rect(x+5,2,1,2,peach)}})
}
rect(2,27,28,2,ink);rect(3,27,26,1,sea);save('city')
// Red-haired avatar
cut(7,6,18,22,4,'ec8058');cut(8,7,16,19,3,'ffcf90')
rect(5,16,3,5,'ec8058');rect(24,16,3,5,'ec8058');rect(6,17,2,2,peach);rect(24,17,2,2,peach)
rect(10,17,2,4,ink);rect(20,17,2,4,ink);dot(11,17,white);dot(21,17,white);rect(15,23,3,1,'913035');rect(8,21,3,1,coral);rect(21,21,3,1,coral)
cut(4,4,24,12,4,'732044');rect(7,14,2,4,'732044');rect(23,14,2,4,'732044');cut(5,3,22,11,3,'ab2641')
rect(9,2,10,3,red);rect(19,3,6,3,red);rect(4,8,12,4,red);rect(7,5,11,6,red);rect(25,8,3,5,red);rect(5,5,4,2,red);rect(11,4,7,1,peach);rect(7,7,5,1,coral);rect(6,8,3,1,coral);rect(20,5,4,2,coral)
line(19,7,11,15,'a9263c',2);line(17,6,10,13,red,2);line(20,7,25,12,'f14949',2)
rect(14,14,5,2,'ffcf90');rect(18,13,4,3,'ffcf90');rect(13,15,4,1,'ffcf90')
rect(8,27,16,3,'37336c');rect(12,27,8,2,bone);border();save('luong')
// Two-colour, extruded logotype. Each glyph has an individual light/shadow pass.
const title={
W:['110000011','110000011','110000011','110000011','110111011','110111011','111111111','111101111','011000110'],
E:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1111111','1111111'],
B:['1111110','1111111','1100011','1100011','1111110','1100011','1100011','1111111','1111110'],
A:['0011100','0111110','1110111','1100011','1100011','1111111','1111111','1100011','1100011'],
R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011'],
C:['0111110','1111111','1100011','1100000','1100000','1100000','1100011','1111111','0111110'],
D:['1111100','1111110','1100111','1100011','1100011','1100011','1100111','1111110','1111100']
}
let x=5
for(let [i,ch] of [...'WEB ARCADE'].entries()){
 if(ch===' '){x+=10;continue}
 let grid=title[ch],on=(j,k)=>grid[j]?.[k]==='1'
 for(let j=0;j<9;j++)for(let k=0;k<grid[j].length;k++)if(on(j,k)){
  let a=x+k*3,b=4+j*3,gloss=i<3?['fffef5','fffaeb','fff7dc','fff5d5','fff2cd','ffe3ad','ffd69b','ffc38b','ffad78']:['fff38f','ffed78','ffe666','ffdc50','ffcf44','ffc03a','ffb432','ffa52d','ff912e']
  rect(a,b,3,3,gloss[j])
  if(!on(j,k-1))rect(a,b,1,3,i<3?'ffffff':'fff79e')
  if(!on(j-1,k))rect(a,b,3,1,i<3?'ffffff':'ffffd1')
  if(!on(j,k+1))rect(a+2,b,1,3,i<3?'fcb682':'f88c24')
  if(!on(j+1,k))rect(a,b+2,3,1,i<3?'ec865e':'ef6328')
 }
 x+=grid[0].length*3+5
}
let face=new Map(px)
for(let dy=5;dy>=1;dy--)for(let key of face.keys()){let [a,b]=key.split(',').map(Number);dot(a,b+dy,dy<3?'de4750':'962552')}
px=new Map([...px,...face]);border('221337',3,true)
// Eliminate small openings in the extrusion and outer stroke.
for(let a=8;a<x-8;a++)for(let b=3;b<38;b++){
  if(px.has(a+','+b))continue
  if(px.has(a+','+(b-1))&&[1,2,3,4].some(j=>px.has(a+','+(b+j))))dot(a,b,'221337')
}
let plate=px;px=new Map()
for(let key of plate.keys()){let [a,b]=key.split(',').map(Number);dot(a,b+2,'451e57')}
px=new Map([...px,...plate]);save('web-arcade',x,43)
const word={
L:'110000/110000/110000/110000/110000/110000/111111/111111',
U:'110011/110011/110011/110011/110011/110011/111111/011110',
O:'011110/111111/110011/110011/110011/110011/111111/011110',
N:'110011/111011/111011/111111/110111/110111/110011/110011',
G:'011111/111111/110000/110000/110111/110011/111111/011110',
i:'11/11/00/11/11/11/11/11',
C:'011110/111111/110011/110000/110000/110011/111111/011110'
}
x=0
for(let ch of 'LUONGiC'){
 let grid=word[ch].split('/')
 grid.forEach((row,y)=>[...row].forEach((v,j)=>v==='1'&&dot(x+j,y,ch==='i'&&y<2?'ffd245':white)))
 x+=grid[0].length+1
}
save('brand',x-1,8)
// Compact mechanical keyboard with a mint function row and coiled cable
line(14,12,14,8,dark,2);line(14,7,23,7,lilac,2);line(22,7,22,4,lilac,2)
rect(21,3,4,2,white);rect(22,2,2,1,lilac)
cut(2,11,28,16,2,'6c5d9a');cut(2,10,28,15,2,'b8a2df');cut(3,10,26,14,1,'fce9f3')
rect(4,11,24,12,'564680')
for(let j=0;j<3;j++)for(let i=0;i<6;i++){
 let h=4+i*4,v=11+j*4;let col=j===0&&i===0?'ff6752':j===2&&i===5?gold:i===5?cyan:white;
 rect(h,v,3,3,j===0&&i===0?'c7496d':j===2&&i===5?'e98034':i===5?sea:'afa1cd');rect(h,v,3,2,col)
}
rect(8,19,15,3,'358198');rect(8,19,15,2,cyan);rect(8,19,15,1,'c7fafa')
rect(4,25,5,1,white);rect(24,25,3,1,coral)
border();save('hankey')
// The Sun and its planets on a dark star chart
oval(16,16,14,13,'2b2466');oval(16,15,14,13,'35307f');oval(15,14,11,10,'403c96')
for(let [rx,ry,c]of [[13,11,'7d74cf'],[9,7,'a197e6']])for(let a=0;a<360;a+=3)dot(Math.round(16+rx*Math.cos(a*Math.PI/180)),Math.round(15+ry*Math.sin(a*Math.PI/180)),c)
for(let [x,y]of [[9,6],[23,8],[21,25],[7,20],[13,26]])dot(x,y,white)
oval(16,15,5,5,'e8702f');oval(16,15,4,4,'ff9f33');oval(15,14,3,3,gold);oval(15,14,2,1,sun);dot(14,13,white)
border()
layer(()=>{oval(25,20,2,2,'2f6fd0');oval(25,19,2,1,cyan);dot(24,19,white);dot(25,20,green)})
layer(()=>{rect(6,9,3,3,'c9483f');rect(6,9,2,2,'ff8a5c')})
layer(()=>{rect(20,7,2,2,'ffdf9a')})
layer(()=>{oval(8,24,2,2,'d99a55');oval(8,23,2,1,'ffd796');rect(4,24,9,1,'fff0c4')})
save('solar')
// A class calendar with the Sessio mark: an S that starts from a dot
cut(4,6,25,24,2,'8f86c9');cut(4,5,24,23,2,white);cut(4,5,24,7,2,'5a52d6');rect(4,9,24,3,'5a52d6');rect(6,5,20,1,'a7a4ff');rect(4,11,24,1,'3f389f')
rect(6,14,2,12,'ece4f7')
rect(13,14,8,2,'221a4a');rect(11,15,2,4,'221a4a');rect(12,18,8,2,'221a4a');rect(19,19,2,5,'221a4a');rect(14,23,6,2,'221a4a')
rect(10,23,2,2,'ff9d2e');rect(10,23,2,1,gold)
border()
for(let x of [9,21]){layer(()=>{rect(x,2,2,5,lilac);rect(x,2,1,4,white)})}
layer(()=>{line(22,25,24,27,'2f9e63',2);line(24,27,28,22,'2f9e63',2);line(22,24,24,26,lime);line(24,26,28,21,lime)})
save('sessio')
