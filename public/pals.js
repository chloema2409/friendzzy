// Small original vector stickers. Shapes share a 100-unit viewBox so they stay crisp
// as a miniature profile picture and at the larger pack-opening size.
const red='#ec4156', ink='#322343', snow='#fff9ec', pink='#ff90af', rose='#ed4772', gold='#ffd349', sea='#64dafa', mint='#6fe096', leaf='#22ad73', violet='#a57af5', caramel='#df8d49', warmTan='#ffc38b'
const P=(path,fill='none',width=3.5,stroke)=>`<path d="${path}" fill="${fill}" stroke-width="${width}"${stroke?' stroke="'+stroke+'"':''}/>`
const E=(x,y,rx,ry,c,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${w}"/>`
const R=(x,y,w,h,s,c,l=3.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${s}" fill="${c}" stroke-width="${l}"/>`
const G=(t,s)=>`<g transform="${t}">${s}</g>`
const mirror=s=>s+G('translate(100 0) scale(-1 1)',s)
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const glint=(x,y,size=1,c=snow)=>G(`translate(${x} ${y}) scale(${size})`,P('M0 -10Q1 0 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',c,0))
const star=(x,y,s=1,c=gold)=>G(`translate(${x} ${y}) scale(${s})`,P('M-4 -7Q0 -19 4 -7Q18 -7 8 2Q12 16 0 9Q-13 16 -8 2Q-18 -7 -4 -7Z',c,2))
const shine=(x=31,y=31)=>G(`rotate(-34 ${x} ${y})`,E(x,y,6,3,'#ffffffaf')+E(x+10,y+1,2,2,'#ffffffbf'))
const eye=E(0,0,6.3,8.1,ink)+E(-2,-3,2.45,2.5,'white')+E(2,3,1.5,1.4,'#ab87cc')
const grin=P('M43 6Q50 9 57 6Q56 15 50 15Q44 15 43 6Z','#ef7191',2.6)
const catMouth=P('M46 5Q50 3 54 5L50 8Z',ink,1)+P('M42 10Q46 14 50 8Q54 14 58 10','none',2.4)
const face=(y=56,s=1,m='smile',wink=false)=>G(`translate(50 ${y}) scale(${s}) translate(-50 0)`,
  mirror(E(24,9,7,3.8,'#ff859e')+E(22,8,2,1,'#ffccd0'))+G('translate(30 0)',eye)+G('translate(70 0)',wink?P('M-5 2Q0 -5 5 2','none',3.8):eye)+
  (m==='cat'?catMouth:m==='happy'?grin:m==='bird'?P('M42 5Q50 -1 58 5L50 11Z','#ff912a',2.5):m==='none'?'':P('M44 6Q50 14 56 6','none',3)))
const head=c=>P('M10 57C10 10 86 8 90 55C98 102 0 102 10 57Z',c)+P('M14 67Q49 96 86 67C79 92 21 94 14 67','#5b265824',0)
const bib=(c=snow)=>E(50,69,21,13,c)
const ears=(c,round=false,inside=pink)=>mirror(round?E(23,30,17,18,c,3.5)+E(23,30,10,11,inside):P('M12 53Q5 6 18 14L43 30',c)+P('M18 42L16 22L32 36Z',inside,0))
const kitten=(c,inside=pink)=>P('M14 45Q8 4 24 16L39 27Q50 23 61 27L77 16Q92 4 86 46L93 55L88 57L94 65L87 65C81 94 19 94 13 65H6L12 57L7 55Z',c)+mirror(P('M19 41L17 22L32 31Z',inside,0)+P('M17 62L5 60M18 67L7 70','none',2))
const bear=c=>ears(c,true)+head(c)+bib()+face(56,1,'cat')
const patch=mirror(G('rotate(27 30 55)',E(30,55,11,14,'#493958')))
const leafTop=(c=leaf)=>P('M49 23Q43 5 20 7Q22 25 49 23Q54 1 79 6Q75 28 49 23Z',c)+P('M33 15L50 23L67 13','none',2)
const cherry=P('M54 18Q50 9 64 4')+E(51,16,10,9,'#fa415f',3)+E(47,13,3,2,snow)
const crown=P('M31 33L25 11L40 20L50 6L60 20L75 11L69 33Z',gold)+P('M50 17L55 23L50 29L45 23Z',rose,1.5)
const clover=each(4,i=>G('rotate('+i*90+' 50 19)',P('M50 19C28 13 43 -2 50 7C57 -2 72 13 50 19Z',leaf,2.6)))+E(50,19,4,4,mint)
const cloud=(c=snow)=>P('M19 81C-1 79 2 53 16 52C8 32 34 24 39 36C48 14 79 24 76 43C95 39 99 69 84 77Q58 89 19 81Z',c)
const fins=c=>mirror(P('M22 45Q16 18 7 23Q0 29 12 42Q-6 49 10 57Q2 77 24 68Z',c))
const wing=c=>mirror(P('M32 49Q22 27 4 22Q0 53 18 53Q12 69 33 67Z',c))
const horned=c=>mirror(P('M34 37Q8 25 25 6Q28 21 45 23Z',c))
const holiday=P('M18 41Q29 -9 69 9L88 31L64 31L56 23L54 36Z','#ef3453')+P('M22 34Q50 16 78 35Q86 48 74 46Q52 34 24 47Q11 52 16 38Z',snow)+E(85,33,11,11,snow,3)
const magicHat=P('M4 43Q4 36 23 32Q34 -3 66 6L83 14Q59 12 68 27L74 33Q108 37 91 46Q72 54 29 50Q3 49 4 43Z','#543288')+P('M25 30L32 21Q46 32 68 23L72 32Q54 44 25 30Z','#df63da',2)+P('M18 40Q51 50 87 40Q74 51 18 40Z','#9866df',0)+star(40,28,.92)+glint(55,14,.55)
const candyEye=E(48,16,4,3,'#ffe0ec')
const sprinkles=each(5,i=>G(`translate(${29+i*10} ${39-(i%3)*5}) rotate(${i%2?42:-35})`,R(-2,-4,4.6,8,2,[rose,sea,gold,'#ad5ae0',leaf][i],0)))
const caramelCup=P('M17 48L23 84Q50 95 77 84L83 48Z','#e483a2')+P('M23 58L28 81Q50 88 72 81L77 58Z','#ffacbc',0)+mirror(P('M31 58L34 81M41 58L42 84','none',1.6))
const buttercream=P('M13 51Q5 39 25 33Q22 23 37 21Q48 20 49 11Q72 14 68 27Q80 28 78 36C99 41 86 63 70 51Q61 60 49 51Q33 62 26 51Q20 58 13 51Z','#fff5ed')+P('M14 48Q18 53 26 46Q35 56 49 45Q60 53 70 45Q79 52 85 45C83 53 79 54 70 49Q60 57 49 49Q34 58 26 49Q18 55 14 48Z','#ffacd5',0)+P('M25 33Q58 36 68 27M38 21Q53 24 58 18','none',1.7)
const bow=mirror(P('M50 81Q27 63 31 88Q36 97 50 85Z',rose,2.7))+E(50,83,6,6,gold,2)
const antlers=mirror(P('M33 34Q21 28 23 10M23 22Q12 24 11 14','none',6))
const deer=ears('#ce7552',true,warmTan)+head('#e89553')+mirror(E(32,39,4,3,snow))+bib()+face(56,1,'cat')+antlers
const fir=P('M50 9L25 40H34L15 62H26L9 84H91L74 62H85L66 40H75Z','#30c886')
const blossom=(c,x,y,d=1)=>G(`translate(${x} ${y}) scale(${d})`,each(5,i=>G('rotate('+i*72+')',E(0,-12,10,12,c,2.5)))+E(0,0,9,9,gold,2))
const moon=(c=gold)=>P('M65 14C16 -3 -13 78 46 88Q81 92 90 58C58 81 30 37 65 14Z',c)
const spikes=c=>P('M14 55L4 36L19 34L16 15L34 21L42 4L54 18L73 5L74 22L89 17L84 40L95 42L85 61Z',c)
const rainbow=()=>each(5,i=>E(50,55,43-i*5,43-i*5,[rose,'#ff9040',gold,mint,blue][i],i===0?3:0))
const blue='#62abff'
const catStripe=mirror(P('M35 30L40 42L42 29M12 49L22 52L11 55','#d66525',0))+P('M46 27L50 43L54 27','#d66525',0)
const redPanda=kitten('#e75d37',snow)+mirror(P('M16 55Q14 39 33 40Q27 52 38 64L41 78Q21 74 16 55Z',snow,0)+E(31,49,7,7,snow))+bib()+face(55,1,'cat')
function penguin() {
  const hood=P('M9 55C9 31 26 15 50 15S91 31 91 55C91 76 74 88 50 88S9 76 9 55Z','#41406e')
  const cheeks=P('M50 31C38 19 16 31 16 56C16 74 31 83 50 83S84 74 84 56C84 31 62 19 50 31Z',snow,0)
  const beak=P('M40 57Q50 49 60 57Q56 65 50 66Q44 65 40 57Z','#ffac36',2.6)+
    P('M42 57Q50 60 58 57','none',1.8)
  return hood+cheeks+face(50,.92,'none')+beak
}
function elephant() {
  const sky='#8ccfff'
  const ears=mirror(
    P('M34 32C22 14 2 23 2 45C2 66 14 79 29 68Z',sky)+
    P('M29 39C15 22 4 39 12 55Q16 65 25 61Z','#ffabc4',0))
  const cheeks=P('M20 52C20 29 32 16 50 16S80 29 80 52C86 80 14 80 20 52Z',sky)+
    P('M22 56Q49 78 78 56C73 75 27 75 22 56Z','#64a8e6',0)
  const trunk=P('M42 56C42 68 38 90 57 90C70 90 76 80 72 73Q70 70 62 74C62 80 56 80 57 72L58 56',sky)+
    P('M47 60H53M47 67H52M63 75L71 73','none',2.2)
  return ears+cheeks+shine(38,29)+face(47,.84,'none')+trunk
}
// The glints stay on the same side in both eyes, even on mirrored faces.
const brightEye=(x,y,r,iris='#996492')=>
  E(x,y,r,1.13*r,ink)+E(x+.05*r,y+.54*r,.68*r,.38*r,iris)+
  E(x-.29*r,y-.4*r,.39*r,.39*r,'#fff')+E(x+.4*r,y+.31*r,.18*r,.18*r,'#fff')
const rosy=(x,y,s=1)=>mirror(E(x,y,6.7*s,3.7*s,'#ff859a')+E(x-2*s,y-s,2.4*s,1.1*s,'#ffced0'))

function woodlandOwl() {
  const body=P('M12 50C12 25 29 9 50 9S88 25 88 50Q88 89 50 91Q12 89 12 50Z','#bc6840')+
    E(50,68,26,21,'#ffda9a')+
    mirror(P('M14 45C3 50 3 77 14 81Q26 77 24 59Z','#985037',3)+
      P('M11 65Q13 70 16 71','none',2)+
      P('M24 87C24 79 41 79 42 87Q41 95 33 94Q24 95 24 87Z','#ffb132',2.8))+
    P('M36 70q4 6 8 0M56 70q4 6 8 0M46 78q4 5 8 0','none',2.4,'#c57a43')
  const mask=P('M39 16Q41 20 44 21L43 16ZM47 15L50 23L53 15ZM57 16L56 21Q59 20 61 16Z','#f8b569',0)+
    P('M50 33C39 14 11 21 11 45C11 60 26 70 42 64Q50 61 58 64C74 70 89 60 89 45C89 21 61 14 50 33Z',snow,3.2)+
    mirror(E(32,43,13,13.5,'#ffba37',2.3))+brightEye(33,43,9.5,'#94604d')+brightEye(67,43,9.5,'#94604d')+
    rosy(24,59,.72)
  const beak=P('M42 54Q50 47 58 54Q57 60 50 66Q43 60 42 54Z','#ff9526',2.7)+
    P('M46 54Q50 51 54 54Q50 59 46 54Z','#ffe470',0)
  return body+mask+beak
}

function hamster() {
  const ears=mirror(E(23,28,13.2,14,'#f3a554',3.4)+E(23,28,7.8,8.6,'#ff9b9d'))
  const cheeks=P('M14 46Q18 18 50 18Q82 18 86 46C105 70 85 91 50 89C15 91-5 70 14 46Z','#ffbc65')+
    P('M10 55C16 47 33 55 39 43C43 34 42 23 50 23C58 23 57 34 61 43C67 55 84 47 90 55C99 76 75 87 50 87C25 87 1 76 10 55Z',snow,0)+
    P('M11 67Q22 85 50 80Q78 85 89 67C85 82 67 87 50 87C33 87 15 82 11 67Z','#ffdfc4',0)
  const smile=brightEye(31,51,6.9)+brightEye(69,51,6.9)+rosy(21,63)+
    P('M46 54Q50 52 54 54Q54 57 50 59Q46 57 46 54Z','#ff8797',1.9)+
    P('M42 60Q46 65 50 59Q54 65 58 60','none',2.3)
  const snack=P('M50 69C35 81 40 94 50 94C60 94 65 81 50 69Z','#645474',2.6)+
    P('M50 74Q44 86 50 92Q53 85 50 74Z','#f8d8a9',0)+
    mirror(G('rotate(-24 35 80)',E(35,80,8.5,7.4,snow,2.7)+P('M34 81v4','none',1.6)))
  return ears+cheeks+smile+snack
}

function calico() {
  const coat='M13 41C10 21 12 6 22 11L39 23Q50 20 61 23L78 11C88 6 90 21 87 41C101 68 79 87 50 87C21 87-1 68 13 41Z'
  const markings=P('M13 41C10 21 12 6 22 11L39 23L46 22C46 37 37 43 24 44Q16 44 10 52Z','#ff9e39',0)+
    P('M61 23L78 11C88 6 90 21 87 41L90 49C77 44 77 38 67 37Q55 35 54 22Z','#534661',0)+
    P('M77 72Q84 70 89 59Q86 79 63 83Q64 75 77 72Z','#ff9e39',0)+
    P('M12 63Q22 63 26 73Q21 75 18 73Z','#534661',0)+P(coat,'none',3.6)
  const features=mirror(P('M20 34Q17 14 23 20L32 28Z','#ff9aab',1.9)+
    P('M20 60L5 57M20 65L6 69','none',2.5))+
    brightEye(32,52,7.5,'#4dbdad')+brightEye(68,52,7.5,'#4dbdad')+rosy(28,64,.88)+
    P('M46 57Q50 55 54 57L50 61Z','#ff849a',2)+
    P('M42 63Q46 67 50 61Q54 67 58 63','none',2.5)
  const collar=P('M28 80Q50 88 72 80L69 87Q50 94 31 87Z',rose,2.7)+
    E(50,89,7.5,7.5,gold,2.5)+E(48,86,2.4,1.6,snow)+P('M50 91V95','none',2)
  return P(coat,snow,0)+markings+features+collar
}

function toffee() {
  const ears=mirror(E(22,29,16,16,'#af5a36',3.4)+E(22,29,9.3,9.3,'#6a3841')+E(22,31,7,6,'#fa9a85'))
  const fur=P('M10 55C11 34 26 22 41 21Q38 17 39 13Q47 13 52 20Q56 13 64 14L61 22C79 27 90 40 90 57C90 92 10 92 10 55Z','#e99249')+
    P('M14 64Q50 86 86 64Q80 81 50 81Q20 81 14 64Z','#bc603c',0)+
    mirror(P('M24 41Q28 34 35 37Q33 43 24 41Z','#ffdda0',0))
  const muzzle=E(50,65,18,14,'#ffefca')+brightEye(30,51,7,'#a75b48')+brightEye(70,51,7,'#a75b48')+rosy(22,62,.9)+
    P('M43 59C43 54 57 54 57 59Q56 63 50 64Q44 63 43 59Z',ink,1.6)+E(48,58,2.4,1.2,'#ffe2ce')+
    P('M44 67Q50 63 56 67Q55 75 50 75Q45 75 44 67Z','#ff8298',2.3)+
    P('M41 66Q46 70 50 64Q54 70 59 66','none',2.3)
  const scarf=P('M26 76Q50 85 74 76L71 85Q64 87 50 96Q36 87 29 85Z','#35c5b6',3)+star(50,86,.53)
  return ears+fur+muzzle+scarf
}

function ladybug() {
  const feelers=mirror(P('M38 28Q36 15 25 11','none',3.4)+E(24,11,5,5,ink)+E(23,9,1.7,1.7,snow))
  const body=mirror(P('M20 59L8 52M19 72L5 73M27 82L17 91','none',4.3))+E(50,64,37,29,'#40334d',3.5)
  const wings=mirror(P('M50 48Q43 79 29 87C21 92 8 84 11 66Q13 45 34 38Z','#ff4155',3.3)+
    P('M13 74Q23 89 37 74Q17 100 13 74Z','#cb264d',0)+
    E(21,64,4.8,4.8,ink)+E(29,75,4.3,4.3,ink)+E(16,71,1.8,3,'#ffffffa8'))
  const head=P('M18 43C17 8 83 8 82 43C82 73 18 73 18 43Z','#433552')+
    P('M50 36C33 19 20 37 24 49C29 65 71 65 76 49C80 37 67 19 50 36Z','#fff4db',0)+
    brightEye(38,43,5.3)+brightEye(62,43,5.3)+rosy(31,51,.68)+
    P('M46 50Q50 56 54 50','none',2.4)
  return feelers+body+wings+head
}

function appleTree() {
  const trunk=P('M40 61L39 78Q38 86 30 91Q26 96 41 95L50 93L59 95Q74 96 70 91Q62 86 61 78L60 61Z','#c37743')+
    P('M43 70L43 80Q42 87 37 91L50 89L60 91Q56 84 56 74Z','#edac5d',0)+
    P('M48 78L47 85','none',2,'#9c5539')
  const canopy=P('M27 73C6 75-2 54 12 42C5 27 16 13 32 16C42-1 65 1 72 18C88 15 97 32 89 44C103 59 89 78 72 73Q62 81 50 74Q38 82 27 73Z','#36b978')+
    P('M11 55Q10 47 17 44Q9 22 34 20C43 2 64 7 70 22Q90 19 85 43Q96 54 84 63Q75 70 65 64Q53 74 39 65Q19 72 11 55Z','#86df61',0)+
    P('M35 23Q44 5 60 15Q50 14 46 24L39 25Q30 28 27 37Q21 31 15 35Q19 20 35 23Z','#d6f885',0)
  const apple=(x,y)=>G(`translate(${x} ${y})`,P('M0-6Q-1-11 5-12','none',2.6)+
    E(0,0,7.5,7.8,'#ff4958',2.4)+E(-2.2,-2.6,2,2,'#ffecd4'))
  return trunk+canopy+apple(23,34)+apple(52,21)+apple(77,35)+
    brightEye(33,49,6.5,'#648459')+brightEye(67,49,6.5,'#648459')+rosy(25,59,.86)+
    P('M44 55Q50 58 56 55Q55 64 50 64Q45 64 44 55Z','#ff7890',2.4)
}
function dragon(n){
  const body=[violet,'#ff6548','#93e3ff','#6ad579','#ff9adb','#7171ca'][n]
  const trim=[gold,'#ffbd3c','#fffaff',leaf,'#f667a8','#6df8ff'][n]
  const frill=n===4?fins(trim):n===1||n===5?spikes(trim):ears(body,false,trim)
  return frill+horned(trim)+head(body)+E(50,70,23,14,'#fff1c9',2)+face(53,1.08,'none')+mirror(E(42,66,2,3,ink))+P('M43 74Q50 80 57 74','none',2.5)+
   [crown,P('M43 33Q30 25 50 6Q49 16 61 24Q67 34 53 36Z',gold),glint(50,35,.86),leafTop(),blossom(snow,69,25,.7),P('M57 18L38 36H48L43 48L63 28H53Z',gold,2)][n]
}
function sticker(i) {
  if(i>=24 && i<=29) return dragon(i-24)
  switch(i){
    case 0:return kitten('#ffb543')+catStripe+bib()+face(55,1,'cat')
    case 1:case 18:return head(mint)+mirror(E(27,34,17,17,mint,3)+E(27,38,13,15,mint))+bib('#e3ffad')+face(43,1.09,'happy')+(i===18?G('translate(17 0) rotate(18 50 19)',clover):'')
    case 2:return mirror(P('M30 42C-3 -2 35 -10 43 34Z',snow)+P('M31 32Q14 3 28 13Q35 21 37 32Z',pink,0))+head(snow)+face(55,1,'cat')+bow
    case 3:return penguin()
    case 4:return bear('#be784a')
    case 5:return elephant()
    case 6:case 9:return kitten(i===6?'#ff823d':'#767ea2',ink)+mirror(P('M16 58Q28 53 36 67Q44 57 50 34V82Q18 82 16 58Z',snow,0))+face(54,1,'cat')
    case 7:return ears(ink,true,ink)+head(snow)+patch+bib()+face(55,1,'cat')
    case 8:return ears('#b5bdce',true,snow)+head('#a1aaca')+bib()+face(54,1,'none')+E(50,61,9,12,ink)+E(46,56,2,3,snow)
    case 10:return head(gold)+P('M41 28Q22 9 44 14Q67 -4 58 27',gold)+face(55,1,'bird')+shine()
    case 11:return fins('#ff507c')+head('#ffaacc')+face(54,1,'happy')+shine()
    case 12:return head(snow)+face(57,1,'smile')+P('M47 57L67 60L47 65Z','#ff9227',2)+holiday+P('M21 78Q50 87 79 78L77 88Q50 98 23 88Z',rose)
    case 13:return deer+E(50,63,8,6,red,2)+E(47,61,2,2,snow)
    case 14:return E(78,57,17,15,rose,4)+E(78,57,9,7,snow,3)+R(13,30,66,58,20,rose)+E(46,31,33,11,'#854337',3)+mirror(R(25,15,19,17,5,snow,2))+face(55,.88,'happy')
    case 15:return R(40,74,20,20,4,caramel)+fir+star(50,16,1.1)+face(59,.83,'happy')+mirror(E(30,72,4,4,red,1.8))
    case 16:return E(50,49,39,39,'#c57d47',3.5)+E(50,49,33,33,snow)+E(50,49,29,29,'#dc934e')+face(48,.91,'happy')+bow
    case 17:return kitten(snow,rose)+P('M42 27L35 41L46 39L55 26M64 28L55 44L68 41L73 26',red,0)+face(55,1,'cat')+G('translate(16 4) scale(.93)',clover)
    case 19:return head('#fc8a35')+E(50,57,32,21,warmTan)+face(55,.88,'happy',true)+R(23,6,54,33,6,leaf)+R(13,32,74,10,5,mint)+R(22,22,56,11,1,ink,0)+R(41,21,18,14,2,gold,2)
    case 20:return head('#595779')+each(5,n=>E(22+14*n,28-11*Math.sin(n*.8),11,9,gold,2.7))+R(12,33,76,10,5,'#7e6abb')+face(60,1,'happy')+glint(35,20,.8)
    case 21:return kitten('#46dca4',snow)+crown+face(56,1,'cat')+bow
    case 22:return rainbow()+G('translate(0 13)',cloud()+face(56,1,'happy'))
    case 23:return head('#aae153')+leafTop()+face(55,1,'happy')+shine()
    case 30:return P('M33 33Q48 6 65 7L69 33',blue)+fins(blue)+head(blue)+bib()+face(53,1,'happy')+mirror(P('M43 60L46 65L48 60Z',snow,1.5))
    case 31:return each(4,n=>E(20+20*n,74,10,14,'#e271a3',3))+E(50,43,37,34,'#fb8cad',3.4)+face(45,1,'none')+E(50,57,8,7,'#eb457a',2)+shine(30,23)
    case 32:return fins('#ff8a26')+head('#ff8f28')+E(50,56,12,30,snow)+face(56,1,'happy')
    case 33:return each(5,n=>E(19+n*15,45-Math.sin(n*.8)*12,14,24,'#be7ce4',2.7))+E(50,62,30,28,'#ffe8f8',3.5)+face(58,.83)+shine(36,49)
    case 34:return mirror(E(25,38,16,19,leaf,3))+head('#94df5c')+mirror(E(30,35,6,4,leaf))+face(54,1,'happy')
    case 35:return spikes('#ff9f38')+fins(gold)+head(gold)+bib()+face(53,1,'bird')
    case 36:return caramelCup+buttercream+sprinkles+cherry+face(68,.72,'happy')
    case 37:return P('M7 64C6 34 24 16 49 16C76 16 92 36 93 64C94 97 6 97 7 64Z','#ff9bc9')+P('M10 60C17 4 80 9 89 55C93 88 8 88 10 60Z','#ffd1e7',0)+face(55,1.04,'happy')+G('rotate(20 50 18)',leafTop())+shine(30,36)+mirror(E(21,79,7,2,'#ffe5f4'))
    case 38:return R(14,12,72,76,13,'#ef9449')+each(4,j=>each(4,k=>R(20+k*16,18+j*17,13,14,3,'#ffcb66',0)))+R(39,19,25,17,4,'#fff499',2)+face(57,1,'happy')
    case 39:return P('M12 47H88L68 87H32Z',blue)+E(50,47,38,19,snow,3)+buttercream+cherry+face(61,.75,'happy')
    case 40:return P('M50 92C30 92 -19 25 40 20L60 20C119 25 70 92 50 92Z','#ff5774')+leafTop()+mirror(E(27,40,2,4,gold)+E(40,74,2,3,gold))+face(53,.9,'smile')
    case 41:return E(50,50,42,40,caramel,3.5)+E(50,47,39,35,pink)+E(50,41,12,10,'#a63b71',3)+E(50,43,9,6,snow)+G('translate(0 -14)',sprinkles)+face(60,1,'happy')
    case 42:return redPanda
    case 43:return spikes('#935741')+head('#94593f')+E(50,61,30,24,'#ffdba4')+face(59,.84,'cat')
    case 44:return woodlandOwl()
    case 45:return ears('#aab7cd',true,ink)+head('#aab7cd')+patch+bib()+face(57,1,'cat')
    case 46:return deer
    case 47:return R(23,35,54,54,21,snow)+P('M7 46Q16 -22 76 16Q92 27 94 51Q70 43 42 49Q8 56 7 46Z',red)+mirror(E(25,34,7,7,snow))+E(52,22,10,8,snow)+face(65,.73)
    case 48:return E(50,49,34,35,violet,3.5)+P('M15 53Q-17 66 29 66Q96 63 88 42Q113 47 82 68Q48 87 7 73Q-5 65 15 53Z',gold,2.8)+face(45,.85,'happy')+shine(36,25)
    case 49:return mirror(P('M30 36L23 11')+E(23,11,7,7,mint,3))+head(mint)+mirror(E(28,54,10,12,ink))+face(55,1.1,'happy')
    case 50:return E(50,50,44,44,snow,3.5)+E(50,50,36,34,'#6d60aa',3)+G('translate(11 12) scale(.78)',kitten(warmTan)+face(56,1,'cat'))+shine(28,27)
    case 51:return moon()+face(59,.81,'smile',true)+star(72,29,1.3)+glint(81,47,.8)
    case 52:return P('M12 51L76 5L67 21L98 8L60 75Z',rose)+P('M30 50L72 23L62 36L79 27L49 64Z',gold,0)+E(37,61,30,29,'#ff9854',3.5)+G('translate(-13 0)',face(57,.82,'happy'))
    case 53:return P('M50 13V32')+E(50,14,9,9,red,3)+R(5,40,90,26,9,blue)+R(13,25,74,58,14,'#b5c8fa')+R(19,35,62,39,11,ink)+mirror(R(28,45,7,15,3,sea,0))+R(44,60,12,4,2,sea,0)
    case 54:return G('translate(5 -2) scale(.9)',leafTop())+mirror(E(33,55,26,31,'#ff752b',3))+E(50,55,25,33,'#ff9b36',2.5)+face(53,1,'happy')
    case 55:return P('M15 83C16 65 4 10 52 9Q89 11 86 58L94 76Q84 90 68 80Q56 96 43 81Q28 96 15 83Z',snow)+face(47,1,'none')+E(50,60,5,8,ink)
    case 56:return wing('#5b498d')+G('translate(10 8) scale(.8)',kitten('#8a70cf')+face(55,1,'cat'))+mirror(P('M41 61L43 67L46 61Z',snow,1))
    case 57:return kitten('#514068')+mirror(E(30,55,10,12,gold))+face(55,1,'cat')+glint(50,39,.8)
    case 58:return R(32,58,36,33,6,snow)+E(50,44,38,34,snow,3.5)+mirror(E(30,50,12,13,ink))+face(50,1,'none')+P('M43 90V80M57 90V80')
    case 59:return G('translate(4 15) scale(.92)',kitten('#8562bf',pink)+bib('#b996ed')+face(55,1,'cat')+bow)+magicHat
    case 60:return wing('#caffff')+mirror(P('M33 36L23 11')+E(23,11,5,5,ink))+E(50,53,32,36,gold,3)+P('M21 66Q50 80 79 66M26 77Q50 88 74 77','none',6)+face(45,.88,'happy')
    case 61:return blossom(snow,50,51,1.93)+E(50,51,24,24,gold,2)+face(49,.74)
    case 62:return mirror(E(25,32,18,23,violet,3)+E(24,70,17,16,pink,3)+E(26,32,8,11,gold))+G('translate(18 12) scale(.64)',head(rose)+face(55,1,'happy'))
    case 63:return ladybug()
    case 64:return G('translate(0 -13)',head(leaf))+R(17,58,66,15,5,'#ffab77')+P('M21 73H79L71 90H29Z','#de7154')+face(37,.86)+blossom(pink,63,17,.6)
    case 65:return appleTree()
    case 66:return head(warmTan)+mirror(P('M38 27Q3 4 6 54Q18 75 30 42Z','#985334'))+bib()+face(56,.91,'cat')+E(50,71,5,6,pink,1.5)
    case 67:return hamster()
    case 68:return calico()
    case 69:return ears('#d9d3e1',true)+head('#d9d3e1')+mirror(P('M8 72L23 67M8 62L22 64','none',2))+bib()+face(55,.92,'cat')
    case 70:return P('M43 29Q20 13 36 6Q54 14 59 28',gold)+head('#7ddfa6')+mirror(E(31,55,17,18,'#fff2b3'))+face(54,1,'bird')
    case 71:return toffee()
    case 72:return P('M19 46C-3 11 41 10 50 14C84 2 100 32 81 45V86H19Z',caramel)+P('M27 45Q3 17 50 21Q96 15 73 45V79H27Z','#fff2ba',0)+face(54,.9,'happy')
    case 73:return each(3,n=>E(50,71-n*17,40,15,'#f2a049',3))+E(50,33,40,14,'#ffd16f',3)+R(36,19,28,17,4,'#fff792',2)+face(54,1,'happy')
    case 74:return cloud()+E(48,54,24,23,gold,3)+face(53,.7,'happy')+shine(39,41)
    case 75:return P('M9 66Q14 16 50 40L77 8L85 45Q99 88 51 88Q14 91 9 66Z','#ffdb72')+face(63,1,'happy')+shine(28,49)
    case 76:return mirror(P('M18 42Q-2 98 37 77L50 29Z',gold))+E(50,48,31,23,'#ffae40',3)+face(48,.85,'happy')
    case 77:return R(18,24,64,66,10,'#c5edff')+P('M18 30L33 9H68L82 30Z',blue)+R(30,8,40,8,3,sea)+face(57,.95)+star(50,37,.6)
    case 78:return spikes('#409d6c')+head('#97e561')+bib()+face(55,1,'happy')+mirror(P('M44 61L46 68L49 61Z',snow,1.6))
    case 79:return horned(snow)+spikes('#ff885c')+head('#ffad61')+face(54,1,'smile')+P('M43 55L50 37L57 55Z',snow,2)
    case 80:return wing('#78bfff')+head(blue)+face(53,1,'bird')+shine()
    case 81:return E(50,51,33,40,'#fff0c9',3)+P('M17 56L27 45L39 53L52 40L65 52L79 42L82 60',mint)+E(43,70,7,5,leaf)+G('translate(11 6) scale(.78)',head(mint)+face(55,1,'happy'))
    case 82:return fins(violet)+head('#ad8ced')+bib('#fee7ff')+face(54,1,'happy')+star(50,34,.7)
    case 83:return G('translate(1 1)',spikes(rose))+head('#ffbb55')+mirror(E(32,36,5,4,snow))+face(54,1,'happy',true)
    case 84:return wing(gold)+R(23,16,57,72,7,'#8861db')+R(25,76,55,10,4,snow,2)+face(50,.8,'happy')+star(50,29,.8)
    case 85:return P('M38 36V15H62V36C102 63 78 91 50 91C19 91 0 60 38 36Z','#c8fcff')+E(50,65,30,23,'#e583fc')+R(33,9,34,15,4,caramel)+face(61,.89)+glint(30,49)
    case 86:return G('translate(4 12) scale(.92)',kitten('#f1a762',gold)+mirror(E(31,53,18,18,snow,2))+face(55,1,'bird'))+magicHat
    case 87:return P('M29 34Q26 3 50 9Q74 4 71 34')+R(21,29,58,52,14,'#ffec79')+R(16,21,68,13,4,'#665087')+R(19,76,62,12,5,'#665087')+face(53,.88)+glint(38,44)
    case 88:return wing(snow)+G('translate(10 11) scale(.8)',kitten('#fff1fb')+face(56,.95,'cat')+P('M39 39L50 -5L61 36Z',gold)+blossom(pink,64,35,.68))
    case 89:return ears('#8f5799',true,gold)+head(violet)+face(57,1,'happy')+moonCharm()+bow
    case 90:return each(10,n=>G('rotate('+n*36+' 50 50)',P('M42 22L50 4L58 22Z',gold,2)))+E(50,50,34,34,'#ffe056',3)+face(47,1,'happy',true)+shine()
    case 91:return kitten('#6853ad',violet)+face(55,1,'cat')+moonCharm()+mirror(glint(21,40,.5))
    case 92:return P('M8 54Q23 8 62 46Q76 69 77 47Q68 29 77 20L85 31L96 25Q100 48 86 49Q81 94 32 81Q1 76 8 54Z','#7bbcff')+G('translate(-14 0)',face(55,.78,'happy'))+star(44,22,.8)
    case 93:return E(50,50,43,43,sea,3)+G('translate(10 13) scale(.8)',bear('#eeae6a'))+star(80,29,.9)+shine(24,26)
    case 94:return wing('#ac75ec')+star(50,51,3.35)+face(51,.86,'happy')
    case 95:return cloud('#c8a2fc')+star(45,21,1.3)+glint(70,30)+face(58,1,'smile')
  }
}
const moonCharm=()=>G('translate(36 18) scale(.29)',moon())
export const pal=id=>`<svg data-pal="${id}" class="pal pal${id%6}" viewBox="-3 -3 106 106" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${sticker(id)}</svg>`
