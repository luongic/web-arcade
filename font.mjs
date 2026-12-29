/* The Web Arcade typeface. Run node font.mjs from the project root to rebuild
   dist/fonts/arcade.woff (layered colour font) and arcade-face.woff (plain letters). */
import {writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
// Nine rows per letter, strokes two squares wide. Lower case shares these shapes.
export const letters={
A:'0011100/0111110/1110111/1100011/1100011/1111111/1111111/1100011/1100011',
B:'1111110/1111111/1100011/1100011/1111110/1100011/1100011/1111111/1111110',
C:'0111110/1111111/1100011/1100000/1100000/1100000/1100011/1111111/0111110',
D:'1111100/1111110/1100111/1100011/1100011/1100011/1100111/1111110/1111100',
E:'1111111/1111111/1100000/1100000/1111110/1111110/1100000/1111111/1111111',
F:'1111111/1111111/1100000/1100000/1111110/1111110/1100000/1100000/1100000',
G:'0111110/1111111/1100011/1100000/1101111/1101111/1100011/1111111/0111110',
H:'1100011/1100011/1100011/1100011/1111111/1111111/1100011/1100011/1100011',
I:'111111/111111/001100/001100/001100/001100/001100/111111/111111',
J:'0000011/0000011/0000011/0000011/0000011/1100011/1100011/1111111/0111110',
K:'1100011/1100111/1101110/1111100/1111000/1111100/1101110/1100111/1100011',
L:'1100000/1100000/1100000/1100000/1100000/1100000/1100000/1111111/1111111',
M:'110000011/111000111/111101111/111111111/110111011/110010011/110000011/110000011/110000011',
N:'1100011/1110011/1111011/1111011/1111111/1101111/1101111/1100111/1100011',
O:'0111110/1111111/1100011/1100011/1100011/1100011/1100011/1111111/0111110',
P:'1111110/1111111/1100011/1100011/1111111/1111110/1100000/1100000/1100000',
Q:'0111110/1111111/1100011/1100011/1100011/1101011/1101111/1111110/0111011',
R:'1111110/1111111/1100011/1100011/1111110/1111100/1101110/1100111/1100011',
S:'0111110/1111111/1100000/1100000/1111110/0111111/0000011/1111111/0111110',
T:'11111111/11111111/00011000/00011000/00011000/00011000/00011000/00011000/00011000',
U:'1100011/1100011/1100011/1100011/1100011/1100011/1100011/1111111/0111110',
V:'1100011/1100011/1100011/1100011/1100011/1110111/0111110/0011100/0001000',
W:'110000011/110000011/110000011/110000011/110111011/110111011/111111111/111101111/011000110',
X:'1100011/1100011/1110111/0111110/0011100/0111110/1110111/1100011/1100011',
Y:'11000011/11000011/11100111/01111110/00111100/00011000/00011000/00011000/00011000',
Z:'1111111/1111111/0000111/0001110/0011100/0111000/1110000/1111111/1111111',
0:'0111110/1111111/1100111/1101111/1111011/1110011/1100011/1111111/0111110',
1:'001100/011100/111100/001100/001100/001100/001100/111111/111111',
2:'0111110/1111111/1100011/0000011/0001110/0111000/1110000/1111111/1111111',
3:'0111110/1111111/1100011/0000011/0011110/0000011/1100011/1111111/0111110',
4:'0001110/0011110/0110110/1100110/1100110/1111111/1111111/0000110/0000110',
5:'1111111/1111111/1100000/1111110/1111111/0000011/1100011/1111111/0111110',
6:'0111110/1111111/1100000/1111110/1111111/1100011/1100011/1111111/0111110',
7:'1111111/1111111/0000011/0000110/0001100/0011000/0011000/0011000/0011000',
8:'0111110/1111111/1100011/1100011/0111110/1100011/1100011/1111111/0111110',
9:'0111110/1111111/1100011/1100011/1111111/0111111/0000011/1111111/0111110',
'.':'00/00/00/00/00/00/00/11/11',
',':'000/000/000/000/000/000/011/011/110',
'!':'11/11/11/11/11/11/00/11/11',
'?':'0111110/1111111/1100011/0000011/0001110/0011100/0000000/0011100/0011100',
"'":'11/11/11/00/00/00/00/00/00',
':':'00/00/11/11/00/00/11/11/00',
'-':'00000/00000/00000/00000/11111/11111/00000/00000/00000',
'+':'000000/000000/001100/001100/111111/111111/001100/001100/000000',
'/':'000011/000011/000110/000110/001100/011000/011000/110000/110000',
'&':'0111100/1111110/1100110/1111100/0111000/1101111/1100110/1111111/0111011',
'#':'0110110/0110110/1111111/1111111/0110110/1111111/1111111/0110110/0110110'
}
// Colours in painting order: shadow, outline, two for the depth, nine bands from top to
// bottom, then the lit left and top edges and the shaded right and bottom edges.
export const palettes=[
'451e57 221337 962552 de4750 fff38f ffed78 ffe666 ffdc50 ffcf44 ffc03a ffb432 ffa52d ff912e fff79e ffffd1 f88c24 ef6328',
'451e57 221337 962552 de4750 fffef5 fffaeb fff7dc fff5d5 fff2cd ffe3ad ffd69b ffc38b ffad78 ffffff ffffff fcb682 ec865e',
'1c3566 221337 1f5f8c 2fa3b8 eafff0 d2ffe6 b6fbdc 98f5d6 7aebd2 5fdfd0 4bd0cf 3cbfcf 31abcb f4fff6 ffffff 2f9fc4 2a86b4',
'451e57 221337 7a2a8f c248b8 fff0fa ffdcf3 ffc6ea ffb0e0 ff9ad6 ff84cb ff70c0 fb5eb6 f04dab fff6fc ffffff e0459f c93a94'
].map(p=>p.split(' '))
// One em is the full height of the logo: 43 squares, with the baseline under the letters.
export const EM=43,BASE=31,UNIT=48,SPACE=10,EDGE=3
function paint(shape){
 const grid=shape.split('/'),width=grid[0].length*3,px=new Map(),on=(j,k)=>grid[j]?.[k]==='1'
 const rect=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)px.set((x+i)+','+(y+j),c)}
 grid.forEach((row,j)=>[...row].forEach((v,k)=>{
  if(v!=='1')return
  const a=EDGE+k*3,b=4+j*3
  rect(a,b,3,3,4+j)
  if(!on(j,k-1))rect(a,b,1,3,13)
  if(!on(j-1,k))rect(a,b,3,1,14)
  if(!on(j,k+1))rect(a+2,b,1,3,15)
  if(!on(j+1,k))rect(a,b+2,3,1,16)
 }))
 const face=[...px].map(([p,c])=>[...p.split(',').map(Number),c])
 for(let dy=5;dy>=1;dy--)for(const [x,y] of face)px.set(x+','+(y+dy),dy<3?3:2)
 for(const [x,y,c] of face)px.set(x+','+y,c)
 const add=(list,c)=>{for(const p of list)if(!px.has(p))px.set(p,c)}
 add([...px.keys()].flatMap(p=>{const [x,y]=p.split(',').map(Number);return Array.from({length:49},(_,i)=>(x-3+i%7)+','+(y-3+Math.floor(i/7)))}),1)
 // Close small gaps in the depth and the outline.
 for(let x=0;x<2*EDGE+width;x++)for(let y=3;y<38;y++)if(!px.has(x+','+y)&&px.has(x+','+(y-1))&&[1,2,3,4].some(j=>px.has(x+','+(y+j))))px.set(x+','+y,1)
 add([...px.keys()].map(p=>{const [x,y]=p.split(',').map(Number);return x+','+(y+2)}),0)
 return {px,face:new Set(face.map(([x,y])=>x+','+y)),advance:width+5}
}
// Outlines of a set of squares, clockwise, with holes the other way round.
function trace(cells){
 const next=new Map(),edge=(a,b)=>{if(!next.has(a))next.set(a,[]);next.get(a).push(b)}
 for(const p of cells){
  const [x,y]=p.split(',').map(Number)
  if(!cells.has(x+','+(y-1)))edge(x+','+y,(x+1)+','+y)
  if(!cells.has((x+1)+','+y))edge((x+1)+','+y,(x+1)+','+(y+1))
  if(!cells.has(x+','+(y+1)))edge((x+1)+','+(y+1),x+','+(y+1))
  if(!cells.has((x-1)+','+y))edge(x+','+(y+1),x+','+y)
 }
 const loops=[]
 while(next.size){
  const start=next.keys().next().value,loop=[];let at=start
  do{loop.push(at.split(',').map(Number));const to=next.get(at),b=to.pop();if(!to.length)next.delete(at);at=b}while(at!==start)
  loops.push(loop.filter(([x,y],i)=>{const [a,b]=loop.at(i-1),[c,d]=loop[(i+1)%loop.length];return !(a===x&&x===c||b===y&&y===d)}))
 }
 return loops.map(l=>l.map(([x,y])=>[x*UNIT,(BASE-y)*UNIT]))
}
const u8=(...v)=>Buffer.from(v.map(n=>n&255))
const u16=(...v)=>{const b=Buffer.alloc(v.length*2);v.forEach((n,i)=>b.writeUInt16BE(n&65535,i*2));return b}
const u32=(...v)=>{const b=Buffer.alloc(v.length*4);v.forEach((n,i)=>b.writeUInt32BE(n>>>0,i*4));return b}
const pad=b=>Buffer.concat([b,Buffer.alloc(-b.length&3)])
const box=loops=>{const p=loops.flat();return p.length?[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]:[0,0,0,0]}
function glyph(loops){
 if(!loops.length)return Buffer.alloc(0)
 const points=loops.flat();let end=-1,px=0,py=0
 const dx=[],dy=[];for(const [x,y] of points){dx.push(x-px);dy.push(y-py);px=x;py=y}
 return pad(Buffer.concat([u16(loops.length,...box(loops)),u16(...loops.map(l=>end+=l.length)),u16(0),u8(...points.map(()=>1)),u16(...dx),u16(...dy)]))
}
// The font tables. With colour, every letter is a stack of glyphs, one for each colour.
export function build(colour){
 const names=Object.keys(letters),glyphs=[],bases=[],layers=[]
 const put=(cells,advance)=>glyphs.push({loops:cells?trace(cells):[],advance})-1
 const drawn=names.map(n=>paint(letters[n]))
 put(new Set(['3,30','4,30']),8);put(null,SPACE)
 for(const d of drawn)put(d.face,d.advance)
 if(colour)drawn.forEach((d,i)=>{
  const first=layers.length
  // Each layer also covers everything painted after it, so no gaps show between colours.
  for(let c=0;c<17;c++){
   if(![...d.px.values()].includes(c))continue
   layers.push([put(new Set([...d.px].filter(([,v])=>v>=c).map(([p])=>p)),d.advance),c])
  }
  bases.push([i+2,first,layers.length-first])
 })
 const codes=[[32,1],[160,1]]
 names.forEach((n,i)=>{codes.push([n.charCodeAt(0),i+2]);if(/[A-Z]/.test(n))codes.push([n.toLowerCase().charCodeAt(0),i+2])})
 codes.sort((a,b)=>a[0]-b[0])
 const data=glyphs.map(g=>glyph(g.loops));let at=0
 const loca=u32(...data.map(d=>{const o=at;at+=d.length;return o}),at)
 const boxes=glyphs.map(g=>box(g.loops)),all=box(glyphs.flatMap(g=>g.loops))
 const up=BASE*UNIT,down=(EM-BASE)*UNIT,widest=Math.max(...glyphs.map(g=>g.advance))*UNIT
 const seg=codes.length+1,power=2**Math.floor(Math.log2(seg))
 const map=Buffer.concat([u16(4,16+seg*8,0,seg*2,power*2,Math.log2(power),(seg-power)*2),u16(...codes.map(c=>c[0]),65535),u16(0),u16(...codes.map(c=>c[0]),65535),u16(...codes.map(([c,g])=>g-c),1),u16(...Array(seg).fill(0))])
 const family=colour?'Arcade':'Arcade Face'
 const text=[[1,family],[2,'Regular'],[3,family+' 1.0'],[4,family],[5,'Version 1.0'],[6,family.replace(' ','')]].map(([id,s])=>[id,Buffer.from(s,'utf16le').swap16()])
 let offset=0;const records=text.map(([id,s])=>{const r=u16(3,1,1033,id,s.length,offset);offset+=s.length;return r})
 const tables={
  'OS/2':Buffer.concat([u16(4,Math.round(widest*.7),400,5,0,1300,1200,0,150,1300,1200,0,700,100,600,0),Buffer.alloc(10),u32(1,0,0,0),Buffer.from('LUON'),u16(64,codes[0][0],codes.at(-1)[0],up,-down,0,up,down),u32(1,0),u16(BASE*UNIT*.87,BASE*UNIT*.87,0,32,1)]),
  cmap:Buffer.concat([u16(0,1,3,1),u32(12),map]),
  glyf:Buffer.concat(data),
  head:Buffer.concat([u32(0x10000,0x10000,0,0x5f0f3cf5),u16(3,EM*UNIT),Buffer.alloc(16),u16(...all,0,8,2,1,0)]),
  hhea:Buffer.concat([u32(0x10000),u16(up,-down,0,widest,Math.min(...boxes.map(b=>b[0])),0,all[2],1,0,0,0,0,0,0,0,glyphs.length)]),
  hmtx:Buffer.concat(glyphs.map((g,i)=>u16(g.advance*UNIT,boxes[i][0]))),
  loca,
  maxp:Buffer.concat([u32(0x10000),u16(glyphs.length,Math.max(...glyphs.map(g=>g.loops.flat().length)),Math.max(...glyphs.map(g=>g.loops.length)),0,0,2,0,0,0,0,0,0,0,0)]),
  name:Buffer.concat([u16(0,text.length,6+12*text.length),...records,...text.map(t=>t[1])]),
  post:Buffer.concat([u32(0x30000,0),u16(-150,100),u32(0,0,0,0,0)])
 }
 if(colour){
  tables.COLR=Buffer.concat([u16(0,bases.length),u32(14,14+6*bases.length),u16(layers.length),...bases.map(b=>u16(...b)),...layers.map(l=>u16(...l))])
  const n=palettes[0].length
  tables.CPAL=Buffer.concat([u16(0,n,palettes.length,n*palettes.length),u32(12+2*palettes.length),u16(...palettes.map((_,i)=>i*n)),...palettes.flat().map(c=>{const v=parseInt(c,16);return u8(v,v>>8,v>>16,255)})])
 }
 return tables
}
const sum=b=>{let s=0;for(let i=0;i<b.length;i+=4)s=s+b.readUInt32BE(i)>>>0;return s}
export function woff(tables){
 const tags=Object.keys(tables).sort((a,b)=>a<b?-1:1),n=tags.length,power=2**Math.floor(Math.log2(n))
 let at=12+16*n
 const directory=[u32(0x10000),u16(n,power*16,Math.log2(power),(n-power)*16)]
 for(const t of tags){directory.push(Buffer.from(t),u32(sum(pad(tables[t])),at,tables[t].length));at+=pad(tables[t]).length}
 const checks=Object.fromEntries(tags.map(t=>[t,sum(pad(tables[t]))]))
 const head=Buffer.from(tables.head);head.writeUInt32BE(0xb1b0afba-sum(Buffer.concat([...directory,...tags.map(t=>pad(tables[t]))]))>>>0,8)
 const total=at;at=44+20*n
 const entries=[],body=[]
 for(const t of tags){
  const raw=t==='head'?head:tables[t],small=deflateSync(raw,{level:9}),use=small.length<raw.length?small:raw
  entries.push(Buffer.from(t),u32(at,use.length,raw.length,checks[t]));body.push(pad(use));at+=pad(use).length
 }
 return Buffer.concat([Buffer.from('wOFF'),u32(0x10000,at),u16(n,0),u32(total),u16(1,0),u32(0,0,0,0,0),...entries,...body])
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 for(const [file,colour] of [['arcade',true],['arcade-face',false]]){
  const data=woff(build(colour));writeFileSync('dist/fonts/'+file+'.woff',data);console.log(file+'.woff',data.length)
 }
}
