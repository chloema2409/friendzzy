// All scenery and sprites are drawn on a small integer grid, with no antialiasing.
const ink = '#30223e'
function brush(canvas, width, height, seed = 43) {
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  function random(n) {
    seed = seed * 16807 % 2147483647
    return Math.floor(seed / 2147483647 * n)
  }
  function rect(x,y,w,h,color) {
    c.fillStyle = color
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function ramp(top, bottom, y = 0, h = height) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    rect(0,y,width,h,g)
  }
  function oval(x,y,rx,ry,color,step=1) {
    for(let i = -ry; i < ry; i += step) {
      const w = Math.round(rx * Math.sqrt(1 - ((i + step/2)/ry)**2))
      rect(x-w, y+i, 2*w, step, color)
    }
  }
  function poly(color, ...p) {
    const ys = p.filter((_,i) => i%2)
    for (let y=Math.min(...ys)+0.5; y<Math.max(...ys); y++) {
      const edges = []
      for (let i=0; i<p.length; i+=2) {
        const j = (i+2)%p.length
        const a=p[i+1], b=p[j+1]
        if ((a<=y && b>y) || (b<=y && a>y)) edges.push(Math.round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
      }
      edges.sort((a,b)=>a-b)
      for (let i=0; i<edges.length; i+=2) rect(edges[i],Math.floor(y),edges[i+1]-edges[i],1,color)
    }
  }
  function sprite(x,y,colors,map,scale=1) {
    map.trim().split('\n').forEach((line,j)=> {
      for(const [i,s] of [...line.trim()].entries()) if(colors[s]) rect(x+i*scale,y+j*scale,scale,scale,colors[s])
    })
  }
  function shine(x,y,size=3, color='#fff') {
    rect(x,y-size,1,size*2+1,color)
    rect(x-size,y,size*2+1,1,color)
    if (size >= 3) rect(x-1,y-1,3,3,color)
  }
  function cloud(x, base, size, shade, lit) {
    const bumps = [[-26,8,4],[-19,10,9],[-7,13,15],[5,12,12],[15,11,8],[24,10,4]]
    for (let k=0; k<2; k++){
      const paint = k ? lit : shade
      const b = base - k * Math.ceil(3 * size)
      for(const [dx,rx,ry] of bumps) {
        const h = Math.ceil(ry*size)
        for(let i=0;i<h;i+=2) {
          const w = Math.round(rx*size*Math.sqrt(1-(i/h)**2))
          rect(x+dx*size-w,b-i-2,2*w,2,paint)
        }
      }
      rect(x-37*size,b-2,74*size,2,paint)
    }
    rect(x-19*size,base+2,size*32,1,shade)
  }
  return {c, rect, ramp, oval, poly, sprite, shine, random, cloud}
}

const cat = `
.........###...............###.........
........#yyw##...........##wyy#........
........#yoooW##.......##Woooy#........
........#oPppooy#######yooppPo#........
.......#yoPpooyyyooyooyyyoopPoy#.......
.......#yoPooyyyoooyoooyyyooPoy#.......
.......#yooyyyyyyoyyyoyyyyyyooy#.......
.......#oyyyyyyyyyyyyyyyyyyyyyo#.......
......#oyyyyyyyyyyyyyyyyyyyyyyyo#......
......#oyyyyyyyyyyyyyyyyyyyyyyyo#......
......#ooyyyy##yyyyyyyyy##yyyyoo#......
.####.#ooyyy####yyywyyy####yyyoo#......
#wWWw##oyyy##yy##ywwwy##yy##yyyo#......
#WwWw#oyyyyyyywwwwwwwwwyyyyyyyyyo#.....
#wwww#oyyppppwwwwwwwwwwwppppyyyo#.....
#woooy#ooyppwwww#wwwww#wwppyyyoo#.....
.#yooyy#oowwwwww#######wwwwwwoo#......
.#yyooyy#wwwwwww#rrrrr#wwwwwww#.......
..#ooyyy##Wwwwwww#ppp#wwwwwwW#....####
...#ooyyoV###Wwwww###wwwwW###....#www#
....#oyyoVVVV###########VVV#....#wwwW#
.....##oovvVVVVVVVVVVVVVVvv#....#wwwW#
.......#oovvvvVVVVVVVvvvvooo#...#yyo#
.......#oo#vvv#######vv#oyyyo#..#yyo#
.......#oo#v#wwwwwwwww#oyyyyo#..#ooo#
.......#oyy#wwwwwwwwwww#oooow#..#yyo#
.......#oyy#wwwwwwwwwww#wwwwW#.#yyoo#
.......#ooywwwwwwwwwwwww#WWW#.#yyoo#.
.......#yoywwwwwwwwwwwwww###o#ooyyo#.
.......#yyywwwwwwwwwwwwwWoyyooyyyo#..
.......#oyyywwwwwwwwwwwWoyyyooyoo#...
......#wwoooyWWWWWWWWWoooyyyo###.....
......#wwwwwyo#######oywwwww#........
......#Wwwww#........#wwwwwW#........
.......#####..........######.........
`
const catColors = { '#':ink, y:'#ffb43d',o:'#f47a28',w:'#fff9eb',W:'#ffd39a',p:'#ff8992',P:'#eb635d',r:'#a92d54',V:'#9c69ff',v:'#6137ca' }
const elephant = `
.........######.........
..####.##hhhhbb##.####..
.#hhbb#bhhwbbbbbb#bbhh#.
#hbbbb#bhbbbbbbbb#bbbbh#
#bbpp#bbbbbbbbbbbb#ppbb#
#bppp#bbbbbbbbbbbb#pppb#
#bppp#bb#bbbbbb#bb#pppb#
#bppp#bb#bbbbbb#bb#pppb#
#cbpp#bppbbbbbbppb#ppbc#
.#cbb#bbbb#bb#bbbb#bbc#.
..####cbbb#cc#bbbc####..
......##cc#bb#cc##......
......#b###bb###b#......
.....#bbb##bb#bb#b#.....
.....#hbbc#cbbbc#b#.....
.....#bbc#c####cbh#.....
.....#wwb######bww#.....
......###......###......
`
const chick = `
.....##.#....
.....#y#y#...
...##yyyy##..
..#yyyyyyyy#.
.#yyhyyyyyyy#
.#yhyy#yyy#y#
#yyyyy#yoo#y#
#yoyyypprrpp#
#oyoyyyyyyyy#
.#ooyyyyyyy#.
..##ooooo##..
....#####....
....o...o....
`
const star = `
....aa....
....ay....
...aywa...
...aywa...
.aayyyyaa.
ayyyyyyyya
.aayyyyaa.
...aya....
...aya....
....a.....
`
function bush(b,x,y,w,h,colors) {
  const {oval,rect,random} = b
  const [shade,mid,light,bright] = colors
  oval(x,y,w,h,shade,2)
  oval(x-1,y-2,w-1,h-3,mid,2)
  for(let j=0;j<15;j++) {
    let dx = random(w*2-6)-w+3
    const top=y-Math.floor((h-2)*Math.sqrt(1-(dx/w)**2))
    const r = random(4)+3
    oval(x+dx,top+4,r,r,mid)
    oval(x+dx,top+2,r-1,r-2,light)
    rect(x+dx-1,top+1,random(3)+1,1,bright)
    rect(x+dx-2,top+3,2,1,bright)
    rect(x+dx,top+random(5)+6,3,2,light)
  }
}
const green = ['#167858','#259555','#69c846','#b4e956']
const mint = ['#258d76','#35b277','#63d38c','#96e799']
function flower(b,x,y,color) {
  b.rect(x,y+1,1,4,'#428d36')
  b.rect(x-2,y+3,2,1,'#348844')
  b.rect(x+1,y+2,2,1,'#438744')
  b.rect(x-2,y-1,5,2,color)
  b.rect(x-1,y-2,3,4,color)
  b.rect(x,y-1,1,2,'#ffb92e')
}

export function scenery(canvas, compact = false) {
  const width = canvas.clientWidth
  const h = 112
  const w = Math.max(120, Math.round(width * h / (canvas.clientHeight || 320)))
  const b = brush(canvas,w,h)
  const {ramp,rect,random,cloud,oval,shine} = b
  ramp('#72ccff','#d2f6ff',0,94)
  const mobile = width < 660
  const cx = Math.round(w/2)
  const center = Math.round(w*(mobile ? .785 : .722))
  // Cloud banks at different depths
  for(let x=-8;x<w+60;x+=27+random(44)) cloud(x,81+random(9),1+random(7)/10,'#d0f4ff','#fffefa')
  cloud(cx-38,65,.62,'#c0efff','#ebfcff')
  cloud(center+19,57,1.06,'#cbf4ff','#fff')
  cloud(center-56,49,.45,'#b9eaff','#effcff')
  cloud(w-1,66,1.31,'#c2ecff','#fff')
  cloud(-6,50,1.06,'#c6edff','#ffffff')
  if(!mobile) {
    cloud(cx+2,26,.49,'#aae4ff','#dff6ff')
    cloud(cx-86,19,.31,'#9bddff','#dff8ff')
    cloud(w-8,32,.56,'#b1e9ff','#effdff')
  }
  for(let i=0;i<Math.floor(w/12);i++) {
    const x=random(w), y=random(67)+6
    if (i%4===0) shine(x,y,2,'#f9ffff')
    else rect(x,y,1+random(2),1+random(2),'#ffffffaa')
  }
  // Rounded mountain ridges
  for(let i=0;i<2;i++) {
    for(let x=-10;x<w+40;x+=15+random(35)) {
      const y=99, rx=25+random(38), ry=16+random(19)-i*9
      oval(x,y,rx,ry,i ? '#67d3ab':'#82dbd3',2)
      oval(x+8,y+2,rx-7,ry-1,i ? '#52c7ab':'#70cfd0',2)
      for(let j=0;j<7;j++) rect(x+random(17)-9,y-ry+random(8)+4,2,3,'#c2fff448')
    }
  }
  for (const side of [0,w]) {
    for(let i=0;i<4;i++) {
      const x=side+(side ? -1 : 1)*(i*13-4)
      bush(b,x,95,26, Math.max(8,31-i*6),mint)
    }
  }
  for(let x=-8;x<w+15;x+=15+random(25)) bush(b,x,100,19+random(12),7+random(9),mint)
  for(let x=-5;x<w+20;x+=15+random(22)) bush(b,x,104,18+random(10),8+random(7),green)
  for (const side of [0,w]) {
    bush(b,side,94,20,20,green)
    bush(b,side+(side?-17:17),97,16,14,green)
  }
  rect(0,96,w,16,'#a6df4b')
  rect(0,97,w,3,'#c6f767')
  rect(0,104,w,8,'#6cbe39')
  rect(0,108,w,4,'#389143')
  rect(0,111,w,1,'#286c4c')
  for(let x=0;x<w;x+=3+random(3)) {
    rect(x,103,random(5)+2,2+random(4),'#a6df4b')
    rect(x-2,107,random(4)+1,1+random(3),'#6cbe39')
    rect(x,96-random(3),1+random(3),3,'#a6df4b')
    if (random(2)) rect(x,99+random(4),random(4)+1,1,'#65b53a')
    if (random(2)) rect(x,100+random(3),random(4)+1,1,'#eaff83')
    if (!random(5)) flower(b,x,94+random(6),['#fff','#fff67d','#ff8bc8'][random(3)])
  }
  if (compact) return
  oval(center,98,mobile?16:24,2,'#449243aa')
  if(!mobile) {
    const d = Math.min(47, Math.round(w*.154))
    oval(center-d,99,9,2,'#449243aa')
    oval(center+d,99,12,2,'#449243aa')
    b.sprite(center-d-7,86,{'#':ink,y:'#ffdf46',h:'#fff4a2',o:'#ff972b',p:'#ff957a',r:'#ba5025'},chick)
    b.sprite(center+d-12,81,{'#':ink,b:'#8ccfff',c:'#5498d8',h:'#c3ecff',w:'#fff',p:'#ff9cb9'},elephant)
    const colors = {a:'#ed9227',y:'#ffda27',w:'#fffbb3'}
    b.sprite(center-43,48,colors,star)
    b.sprite(center+30,31,colors,star)
    b.sprite(center+46,59,colors,star)
    shine(center-29,32,3)
    shine(center-54,73,3)
    shine(center+31,71,3)
    flower(b,center-32,95,'#ff93bd')
    flower(b,center+31,93,'#fff')
  }
}

export function mascot(canvas) {
  const b=brush(canvas,46,39)
  b.poly(ink,16,25,8,23,4,24,0,26,4,28,3,31,10,29,17,30)
  b.poly('#9060fc',16,26,7,24,2,26,5,27,5,29,11,28,17,29)
  b.sprite(5,2,catColors,cat)
}

function space(b) {
  const {rect,poly,oval,shine,random,ramp} = b
  ramp('#231566','#8e49db')
  for(let i=0;i<84;i++) {
    const x=random(152),y=random(72)
    if(i%9===0) shine(x,y,2, i%2?'#ffea8a':'#ffcaff')
    else rect(x,y,i%5===0?2:1,1,i%3?'#8979ef':'#f7e6ff')
  }
  // Planet with a tilted ring
  poly('#b777d4',4,35,13,27,35,17,42,17,35,22,10,34)
  oval(23,26,12,12,'#ec7189')
  oval(22,25,11,11,'#ffaa55')
  oval(20,23,9,8,'#ffd870')
  poly('#ff9954',12,23,23,19,25,20,12,26)
  poly('#ff8757',18,34,32,25,34,27,23,34)
  poly('#ffe6bb',4,34,16,32,34,24,42,17,41,21,34,27,16,35,5,36)
  rect(14,35,6,1,'#fda5b0')
  oval(121,17,6,6,'#9d71ec')
  oval(120,16,5,5,'#89a9ff')
  rect(117,14,4,2,'#bdcdff')
  rect(122,17,2,2,'#7a6cec')
  for(const [x,y,r] of [[-3,65,19],[20,73,18],[118,72,16],[143,70,26],[158,55,18]]) {
    oval(x,y,r,r,'#cd83fa')
    oval(x,y+2,r,r,'#8d5ae4')
    oval(x-2,y+6,r,r,'#5932b5')
    oval(x-5,y+9,r,r,'#351d85')
  }
  // Flame trail
  poly('#ff6b3e',46,63,51,55,46,56,58,48,52,47,68,40,73,46,63,59,63,55)
  poly('#ffbe30',51,59,56,53,54,53,68,42,71,45,62,54,63,51)
  poly('#fff5ac',55,55,67,41,71,45)
  // Fins, engine and fuselage
  poly(ink,49,39,58,28,69,25,81,36,79,49,68,57,68,42)
  poly('#f13051',52,37,59,30,68,28,76,38,77,48,70,53,70,36)
  poly('#ff8580',52,37,59,30,68,28,59,33)
  poly(ink,57,40,63,33,76,45,70,53)
  poly('#94a4d5',59,40,63,36,74,45,70,50)
  poly(ink,59,35,68,21,78,14,88,10,99,9,98,19,93,31,85,40,73,48)
  poly('#b2c3f6',61,35,70,22,78,16,89,12,97,11,96,20,91,31,84,39,73,46)
  poly('#fff9ff',61,35,70,22,78,16,89,12,97,11,87,29,71,44)
  poly('#ed2d50',79,15,89,11,98,10,96,21,92,29)
  poly('#ff695a',80,15,89,11,98,10,87,22)
  poly('#ffc4a0',83,15,95,11,85,17)
  poly(ink,60,34,74,47,72,48,59,36)
  oval(77,30,7,7,ink)
  oval(77,30,6,6,'#6383bb')
  oval(77,30,5,5,'#256cc3')
  oval(76,29,4,4,'#46e2fd')
  rect(74,26,3,2,'white')
  rect(73,28,2,2,'white')
  shine(101,36,3,'#fff383')
  shine(49,16,3)
}

function jungle(b) {
  const {rect,oval,ramp,poly,random}=b
  ramp('#82d78b','#fff8a1',0,50)
  for(let i=0;i<12;i++) {
    const x=random(150)
    poly('#f5ffb745',x,0,x+6,0,x-18,60,x-27,60)
  }
  for(const x of [0,17,34,104,130,154]) {
    rect(x,0,6,60,'#54b478')
    rect(x+5,0,3,60,'#39936c')
    for(let y=2;y<57;y+=11) rect(x,y,8,1,'#9adb71')
  }
  for(let x=-3;x<158;x+=12) bush(b,x,61,20,random(13)+14,mint)
  for(const x of [1,12,145,156]) oval(x,0,28,19,'#257747')
  for(const x of [7,24,33,50,106,125,147]) {
    const drop=random(20)+7
    rect(x,0,1,drop,'#32824b')
    for(let y=1;y<drop;y+=5) {
      poly('#469e43',x,y,x+5,y,x+2,y+4,x,y+3)
      poly('#53b64e',x,y+4,x-5,y+1,x-3,y+5,x,y+6)
    }
  }
  const leaf=(x,y,dx,dy,color,mid)=>{
    const mx=x+dx/2,my=y+dy/2
    poly(color,x,y,Math.round(mx-dy*.18),Math.round(my+dx*.18),x+dx,y+dy,Math.round(mx+dy*.18),Math.round(my-dx*.18))
    poly(mid,x,y,Math.round(mx+dy*.18),Math.round(my-dx*.18),x+dx,y+dy)
  }
  for(const s of [-1,1]) for(let i=0;i<9;i++) {
    leaf(s<0?151:0,0,random(45)*s,random(38),'#105551','#148263')
    leaf(s<0?151:0,68,random(49)*s,-random(45),'#105551','#148263')
  }
  // Round tiger ears, face, markings, muzzle and paws
  for (const x of [59,93]) {
    oval(x,21,9,9,ink)
    oval(x,21,7,7,'#ffac2d')
    oval(x,21,5,5,ink)
    oval(x,22,4,4,'#ff9280')
  }
  oval(76,39,26,24,ink)
  oval(76,39,24,22,'#f08029')
  oval(76,37,23,20,'#ffb433')
  oval(76,31,19,13,'#ffc541')
  for (const s of [-1,1]) {
    const x=76+s*9
    oval(x,35,4,5,'#fff4bf')
    oval(x,37,3,4,ink)
    rect(x-2,34,2,2,'white')
    rect(x+s*4-3,41,6,2,'#ff8261')
    const u=76+24*s
    poly(ink,u-s*2,29,u-10*s,30,u,34)
    poly(ink,u,36,u-7*s,37,u,40)
    poly(ink,u,43,u-7*s,45,u-2*s,47)
    poly(ink,x-2,18,x+3,18,x-s*2,26,x-s*3,23)
    oval(x,49,11,6,'#fff3d9')
  }
  poly(ink,73,16,80,16,77,27,75,27)
  oval(76,48,6,6,ink)
  oval(76,51,4,2,'#f57177')
  for (const x of [72,80]) oval(x,45,5,4,'#fffbee')
  poly(ink,72,41,80,41,76,45)
  for(const x of [59,93]) {
    oval(x,57,7,6,ink)
    oval(x,57,6,5,'#fff0d9')
    rect(x-2,58,1,4,'#e0a675')
    rect(x+2,58,1,4,'#e0a675')
  }
  for (let x=0;x<167;x+=6) {
    const h = Math.abs(x-76)<25 ? 5 : 10+random(14)
    leaf(x,68,random(30)-15,-h,'#146343','#238e45')
    leaf(x,68,random(30)-15,-h+2,'#4cb344','#9ad932')
  }
  for(const x of [13,38,115,138]) flower(b,x,53+random(9),'#ff8568')
  b.shine(42,27,2,'#fffcb8')
  b.shine(110,35,2,'#ffffdf')
}
function japan(b) {
  const {rect,ramp,oval,poly,random,cloud}=b
  ramp('#fa8d98','#ffdf9d',0,45)
  oval(67,23,16,16,'#fffaac')
  cloud(108,16,.47,'#ffbd9d','#ffe0b0')
  cloud(32,24,.48,'#ffcfae','#ffe9ba')
  poly('#be668d',0,29,23,37,48,24,78,42,121,23,152,35,152,55,0,55)
  poly('#8067a3',16,48,53,31,71,17,80,17,95,31,132,48)
  poly('#585696',78,22,81,18,95,31,132,48,76,48)
  poly('#e491ac',16,48,53,31,71,17,75,17,68,28,39,42)
  poly('#fff6e4',53,31,71,17,80,17,95,31,84,25,85,30,79,25,76,34,75,25,64,31,69,24)
  poly('#ffd0cc',79,18,80,17,95,31,84,25,85,30,79,25,76,34)
  for(let x=0;x<164;x+=4) oval(x,49,9,random(6)+3,'#654981')
  ramp('#ffb8a6','#a46bb9',48,20)
  for(let i=0;i<110;i++) rect(random(150),random(20)+48,2+random(9),1, random(2)?'#ffdbb2':'#e38d9e')
  for(let y=49;y<68;y+=2) rect(67-random(17),y,12+random(18),1,'#fff39e')
  // Pagoda
  const x=107
  rect(x,7,1,38,ink)
  rect(x-1,11,3,5,'#713242')
  for(let i=0;i<3;i++) {
    const y=15+i*10, r=12+i*4
    rect(x-r+6,y+6,r*2-12,11,'#8c2d42')
    for(let j=x-r+8; j<x+r-6; j+=4) rect(j,y+9,2,5,'#ffc07b')
    rect(x-r+3,y+13,2*r-6,1,'#e94936')
    poly(ink,x-r-2,y+4,x-r,y+6,x-7,y+4,x,y,x+8,y+4,x+r,y+6,x+r+2,y+4,x+r-1,y+9,x-r+1,y+9)
    rect(x-r,y+8,r*2,1,'#d74a3b')
    rect(x-r+4,y+5,2*r-8,1,'#78416b')
  }
  for(const [x,y,r] of [[117,56,7],[132,48,11],[151,48,12],[10,53,12],[27,57,6]]) oval(x,y,r*2,r,'#473263')
  poly('#472547',0,7,14,19,32,14,47,6,34,17,17,23,29,47,38,68,10,68,10,44,0,35)
  poly('#472547',16,32,35,29,51,23,43,29,19,36)
  for(const [x,y,r] of [[0,3,28],[18,4,19],[34,1,14],[50,3,10],[42,22,7],[27,27,6],[0,23,10],[134,6,9],[150,6,16],[148,21,8],[138,41,6],[4,54,14],[24,58,9],[39,65,6],[146,60,15],[127,67,9]]) {
    oval(x,y,r+3,r,'#a72e69')
    for(let i=0;i<21;i++) {
      const dx=random(2*r+1)-r, dy=random(r+3)-Math.round(r*.7)
      oval(x+dx,y+dy,5,4,'#d94176')
      oval(x+dx,y+dy-2,4,3,'#ff7895')
      rect(x+dx,y+dy-4,3,2,'#ffb3b4')
    }
  }
  for(let i=0;i<45;i++) rect(random(152),random(68),2,1,'#ffafbf')
  for(const [x,y] of [[85,9],[91,11],[47,17]]) {
    rect(x,y,2,1,ink)
    rect(x+2,y+1,1,1,ink)
    rect(x+3,y,2,1,ink)
  }
}

function beach(b) {
  const {rect,ramp,oval,poly,random,cloud}=b
  ramp('#35acfb','#9efff4',0,36)
  oval(83,21,11,11,'#ffed8a')
  cloud(30,29,.67,'#bdf8ff','#fff')
  cloud(122,22,.51,'#bdf8ff','#fff')
  ramp('#1388de','#52ffeb',36,32)
  for(let i=0;i<70;i++) rect(random(152),37+random(31),random(10)+2,1,'#cdfffc')
  poly('#fff5af',0,44,39,50,89,68,0,68)
  poly('#ffcf7d',0,45,39,52,79,68,0,68)
  poly('#8b4134',3,58,16,33,38,18,24,32,12,58)
  for(const [x,y] of [[0,3],[12,0],[45,0],[73,10],[65,32],[36,44],[3,28]]) {
    poly('#197658',33,18,(x+33)>>1,y-8,x,y,32,22)
    poly('#7fcd45',33,17,(x+33)>>1,y-8,x,y,27,17)
  }
  poly('#f34554',107,23,107,47,87,47)
  poly('#fff',109,21,109,47,124,47)
  poly(ink,85,48,126,48,119,54,91,54)
}
function desert(b) {
  const {oval,ramp,poly,random,rect}=b
  ramp('#f8754d','#ffdf9c')
  oval(104,23,16,16,'#fffdbc')
  for(const [x,y] of [[104,23],[26,29],[64,10]]) {
    poly('#ffc355',x-41,57,x,y,x+43,57)
    poly('#b76041',x+2,57,x,y,x+43,57)
    for(let i=0;i<33;i++) {
      const yy=random(30)+12
      rect(x-random(Math.round(yy*.8)),y+yy,random(5),1,'#e99744')
    }
  }
  poly('#fa973f',0,45,55,54,152,42,152,68,0,68)
  poly('#d76638',0,52,152,67,152,68,0,68)
  poly('#ffcf62',20,68,152,51,152,68)
}
export function cover(canvas, id) {
  const b=brush(canvas,152,68,11)
  if(id===5) {
    b.ramp('#54bfff','#cafffc')
    b.cloud(32,33,.74,'#cdf4ff','#fff')
    b.cloud(132,27,1,'#cdf4ff','#fff')
    b.oval(112,64,74,26,'#77cc4a')
    b.oval(12,62,74,21,'#a6e544')
    b.rect(0,59,152,9,'#68bb32')
    for(let i=0;i<35;i++) flower(b,b.random(152),52+b.random(16),i%2?'#ffc2de':'#fff')
    b.sprite(54,11,catColors,cat)
  } else [space,jungle,japan,beach,desert][id](b)
}
