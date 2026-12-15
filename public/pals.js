// Small original vector stickers. Shapes share a 100-unit viewBox so they stay crisp
// as a miniature profile picture and at the larger pack-opening size.
const red='#ec4156', ink='#322343', snow='#fff9ec', pink='#ff90af', rose='#ed4772', gold='#ffd349', sea='#64dafa', mint='#6fe096', leaf='#22ad73', violet='#a57af5', caramel='#df8d49', peach='#ffc38b'
const P=(path,fill='none',width=3.5)=>`<path d="${path}" fill="${fill}" stroke-width="${width}"/>`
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
const deer=ears('#ce7552',true,peach)+head('#e89553')+mirror(E(32,39,4,3,snow))+bib()+face(56,1,'cat')+antlers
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
    case 19:return head('#fc8a35')+E(50,57,32,21,peach)+face(55,.88,'happy',true)+R(23,6,54,33,6,leaf)+R(13,32,74,10,5,mint)+R(22,22,56,11,1,ink,0)+R(41,21,18,14,2,gold,2)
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
    case 44:return kitten(caramel,gold)+mirror(E(31,52,19,20,snow,2.5))+face(53,1,'bird')
    case 45:return ears('#aab7cd',true,ink)+head('#aab7cd')+patch+bib()+face(57,1,'cat')
    case 46:return deer
    case 47:return R(23,35,54,54,21,snow)+P('M7 46Q16 -22 76 16Q92 27 94 51Q70 43 42 49Q8 56 7 46Z',red)+mirror(E(25,34,7,7,snow))+E(52,22,10,8,snow)+face(65,.73)
    case 48:return E(50,49,34,35,violet,3.5)+P('M15 53Q-17 66 29 66Q96 63 88 42Q113 47 82 68Q48 87 7 73Q-5 65 15 53Z',gold,2.8)+face(45,.85,'happy')+shine(36,25)
    case 49:return mirror(P('M30 36L23 11')+E(23,11,7,7,mint,3))+head(mint)+mirror(E(28,54,10,12,ink))+face(55,1.1,'happy')
    case 50:return E(50,50,44,44,snow,3.5)+E(50,50,36,34,'#6d60aa',3)+G('translate(11 12) scale(.78)',kitten(peach)+face(56,1,'cat'))+shine(28,27)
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
    case 63:return E(53,50,34,35,rose,3)+P('M53 17V81','none',3)+mirror(E(31,42,6,6,ink))+G('translate(0 27) scale(1 .74)',head('#6d6291')+face(53,.88,'happy'))
    case 64:return G('translate(0 -13)',head(leaf))+R(17,58,66,15,5,'#ffab77')+P('M21 73H79L71 90H29Z','#de7154')+face(37,.86)+blossom(pink,63,17,.6)
    case 65:return E(50,55,40,33,'#ffadbf',3)+G('translate(0 -5)',leafTop())+face(57,1,'happy')+shine(26,38)
    case 66:return head(peach)+mirror(P('M38 27Q3 4 6 54Q18 75 30 42Z','#985334'))+bib()+face(56,.91,'cat')+E(50,71,5,6,pink,1.5)
    case 67:return ears('#ffae52',true)+head('#ffbf68')+mirror(E(28,68,17,14,snow))+bib()+face(54,.9,'cat')
    case 68:return kitten(snow)+P('M14 45Q10 8 22 17L39 28Q32 52 14 45Z','#6a6483',0)+mirror(E(32,55,7,9,'#976952'))+face(55,1,'cat')+bow
    case 69:return ears('#d9d3e1',true)+head('#d9d3e1')+mirror(P('M8 72L23 67M8 62L22 64','none',2))+bib()+face(55,.92,'cat')
    case 70:return P('M43 29Q20 13 36 6Q54 14 59 28',gold)+head('#7ddfa6')+mirror(E(31,55,17,18,'#fff2b3'))+face(54,1,'bird')
    case 71:return ears('#ed9e63',true,ink)+head(peach)+P('M22 38Q50 14 78 38L70 53Q50 42 30 53Z','#754945',0)+bib()+face(55,.94,'cat')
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
