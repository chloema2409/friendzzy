// Original little landscapes featuring the Pals from the player's collection.
import { pal } from './pals.js'

const ink='#2d2049', gold='#ffca38', cream='#fff5c5'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const group=(x,y,s,contents,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${contents}</g>`
const pet=(id,x,y,size,angle=0)=>group(x,y,size/100,pal(id).replace('<svg ','<svg width="100" height="100" style="width:100px;height:100px;background:none" '),angle)
const shape=(fill,d,w=0,stroke=ink)=>`<path fill="${fill}" stroke="${stroke}" stroke-width="${w}" d="${d}"/>`
const box=(color,x,y,w,h,r=0,b=0)=>`<rect x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}" fill="${color}" stroke="${ink}" stroke-width="${b}"/>`
const dot=(color,x,y,r,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${ink}" stroke-width="${w}"/>`
const star=shape(gold,'M0-15Q3-16 6-6L16-4Q18-2 10 5L10 15Q8 17 0 11Q-13 19-11 12L-10 4Q-23-6-7-6Z',2.4)
const sparkle=shape('#fff9c8','M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z')
const glow=many(9,i=>group(16+(i*79)%297,12+(i*37)%102,.45+(i%3)*.22,sparkle))
const cloud=shape('#fffdf1','M0 0C-13 0-10-19 7-16C6-39 43-45 47-21C62-31 79-15 74 0Z')
const clouds=group(6,53,.79,cloud)+group(240,31,.68,cloud)+group(294,70,.6,cloud)
const sky=clouds+shape('#9de77c','M0 88Q83 45 171 95Q225 52 330 82V143H0Z')+shape('#55c77b','M0 106Q83 76 171 108Q225 77 330 98V143H0Z')
const sea=shape('#19aeda','M0 85Q36 75 104 84T220 82T330 88V145H0Z')+many(10,i=>box('#95fff9',(i*129)%320,84+(i*31)%45,17+i,3,2))
const leaf=shape('#38aa63','M0 0Q-3-41 68-53Q45-41 44-28L32-31 34-21Z',2.2)
const palm=shape('#b2684d','M-4 112Q-11 39 2 0Q-1 66 13 109Z',3)+many(5,i=>group(0,0,.9,leaf,10+68*i))
const gem=shape('#73fff3','M-13-4L-6-11H7L14-4L0 12Z',2)+shape('#28acee','M-10-3H10L0 9Z')
const chest=box('#ac5345',-46,-30,92,67,11,4)+box('#ffb22a',-44,-21,88,18,3,3)+box('#ffd95c',-35,-30,10,67,3,3)+box('#ffd95c',25,-30,10,67,3,3)+box(gold,-43,5,86,8,0,3)+box('#fff175',-12,-4,24,24,6,3)+dot(ink,0,7,4)
const bolt=shape(gold,'M-1-19L-15 3H-3L-7 20L14-6H3L9-19Z',2.5)
const gear=many(8,i=>group(0,0,1,box('#ffbf38',-6,-30,12,16,3,3),i*45))+dot('#ffcd49',0,0,23,3)+dot('#fffbb9',0,0,12,3)
const egg=shape('#fffcdf','M0-31C21-31 45 27 0 27C-44 27-21-31 0-31Z',3)+dot('#5fca7c',-8,-7,6)+dot('#5fca7c',10,5,7)+dot('#5fca7c',-4,16,4)
const tower=box('#f4cf9e',-15,0,30,60,1,3)+box('#675095',-5,14,10,19,6,2)+shape('#ff7679','M-24 0L0-43L24 0Z',3)+shape('#ffdd47','M0-42V-65L22-58L0-52Z',3)
const trophy=shape('#fac740','M-32-4H-52Q-52 28-18 29H18Q52 28 52-4H32L32 4H42Q40 18 18 19H-18Q-40 18-42 4H-32Z',4)+
  shape(gold,'M-33-14H33Q32 24 7 32V49H-7V32Q-33 26-33-14Z',4)+box('#ffed76',-37,-20,74,12,5,3)+box('#ff9340',-23,45,46,11,3,3)+group(0,9,.66,star)
const rock=shape('#917eaa','M-29-9L-10-28L12-25L28-9L23 12L5 27L-17 22L-30 8Z',3)+
  shape('#bdb0d3','M-25-8L-10-24L10-22L-5-18L-17-4Z')+dot('#655984',9,-7,7)+dot('#655984',-11,8,5)
const moon=dot('#fff7bd',248,43,31)+dot('#ffdd97',238,33,7)+dot('#ffdf96',257,54,5)
const crystal=shape('#9beaff','M0-35L15-15L9 14L-10 16L-15-13Z',3)+shape('#7460e8','M0-29L11-13L7 11L0 13Z')+shape('#fff','M-3-23L-10-12L-7 4Z')
const cluster=group(-16,7,.94,crystal,-34)+group(19,9,.9,crystal,31)+group(0,0,1.3,crystal)+group(-12,-18,.65,sparkle)
const flask=shape('#e8fcff','M-10-25H10V-8Q48 35 0 33Q-48 35-10-8Z',3)+shape('#bd73ff','M-16 5Q-5 0 5 6T17 5Q32 31 0 29Q-32 31-16 5Z')+box('#ec965e',-12,-35,24,14,3,3)+box('#8feff6',-15,-25,30,8,3,2)+dot('white',-9,13,3)
const pink='#ff6da0',mint='#77ffdf'
const parcel=box('#ffab50',-24,-21,48,42,4,3)+box(cream,-6,-20,12,40)+box('#fffdf1',5,4,14,9,2,1.5)
const note=shape('#ffdd49','M-6-24L19-30V6C19 20-1 21-3 12S4-3 12 0V-17L1-14V17C0 30-19 31-21 22S-14 7-6 10Z',3)
const tree=box('#ac6944',-7,21,14,50,4,3)+dot('#289e70',0,0,35,3)+dot('#69da65',-6,-7,27)+many(4,i=>dot('#ff665a',[-16,11,-4,16][i],[-10,-15,12,6][i],7,2))
const house=box('#493880',-50,-7,100,100,5,3)+shape('#292555','M-60-7L-3-52L60-7Z',3)+
  many(6,i=>box(i%3===1?'#292555':'#ffdf75',-38+i%3*29,5+29*Math.floor(i/3),18,23,3,2))
const seaFloor=many(16,i=>dot('#abfcff',i*53%315,(i*97)%125,1+i%5,.5))+
  many(8,i=>group(i*39,143,.45+(i%3)*.26,leaf,-60+(i%2)*35))
const blocks=(colors,shape='')=>many(3,i=>box(colors[i],-43,-16-20*i,86,20,6,2.8)+group(0,-6-i*20,.42,shape))
const dial=dot('#515798',0,0,52,4)+dot('#c3daff',0,0,43,4)+many(12,i=>group(0,0,1,box(ink,-2,-40,4,9,2),i*30))+
  group(0,0,1,box('#f45881',-4,-35,8,39,3,2),40)+dot(gold,0,0,12,3)
const sunrise=dot(cream,69,43,30)+sky
const path=shape('none','M-8 120Q61 73 115 109T226 96T329 46',6,cream)
const planet=dot('#f993b4',0,0,30,3)+shape('none','M-29-9C-76 29 76 12 29-9',7,gold)
const trails=many(9,i=>group(10+(i*83)%315,10+(i*37)%124,.5+i%4*.18,box('#eafaff',-22,0,44,3,2),-27))
const skyline=glow+group(255,38,.9,planet,-20)+trails
const tiles=(x,y,size,colors,art)=>group(x,y,size,many(4,i=>group(i%2*42,Math.floor(i/2)*42,1,
  box(colors[i],-20,-20,40,40,7,3)+group(0,0,.9,art))),-8)
const wheel=[pink,gold,mint,'#b09aff']
const island=shape('#85d891','M0 126Q65 93 154 118T330 116V145H0Z')
const newArt={
  drift:skyline+group(51,35,.94,rock,-22)+group(270,116,.85,rock,14)+group(81,108,.97,star,-14)+
    group(155,64,1,shape('#ffec85','M-7 7H8L6 67L-2 56L-11 78Z')+
    shape('#8dedff','M0-57Q18-45 29-5L54 33Q50 45 7 25H-7Q-50 45-54 33L-29-5Q-18-45 0-57Z',4)+
    dot('#735ccd',0,-2,30,4)+pet(51,-29,-32,58)+box(pink,-15,28,30,10,4,3),33)+group(209,29,.8,star,7),
  mine:glow+moon+shape('#6c69b6','M0 103L83 52L188 106L304 66L324 99V145H0Z')+group(47,93,1.17,cluster)+
    pet(49,105,0,111,-4)+box('#554786',-5,98,333,35,3,3)+group(111,112,.74,cluster)+group(232,93,1.5,cluster)+glow,
  ghost:moon+glow+group(82,76,1.15,house)+group(281,85,.86,house)+pet(55,121,7,127,4)+group(94,95,.9,sparkle),
  beat:glow+many(28,i=>box([mint,'#ff83bd','#9c83ff'][i%3],12*i,57+(i*39)%61,8,99,4))+
    pet(9,102,-1,110,3)+shape('none','M105 61C96-14 219-12 214 60',9)+
    box(pink,94,44,22,39,9,4)+box(pink,203,44,22,39,9,4)+box('#543694',64,91,192,50,10,4)+
    many(2,i=>dot('#231947',107+106*i,118,22,3)+dot(mint,107+106*i,118,9,2))+group(50,44,.86,note,-12)+group(266,55,1.07,note,21),
  dive:seaFloor+shape('#87fffc4c','M19 0H80L148 132H90ZM100 0H141L181 132H165Z')+
    group(158,70,1,box(gold,-82,-39,165,78,39,4)+box('#ff7f52',-91,-17,18,36,5,3)+box('#ffad2d',-35,-56,44,19,6,3)+
    dot('#59ddeb',20,0,34,4)+pet(11,-11,-32,62)+dot('#ff8946',-44,0,15,3),-10)+dot(cream,274,96,14,3)+group(281,82,.75,sparkle),
  brew:glow+box('#9862b1',0,94,320,46)+group(61,83,1.1,flask,-13)+pet(59,104,1,116)+group(215,87,1.22,flask,8)+
    many(6,i=>dot(i%2?mint:pink,200+i*17%63,8+i*23%44,3+i%4,1.5))+group(95,36,.72,star),
  snow:clouds+shape('#e9fcff','M0 94Q66 70 159 104T321 74V140H0Z')+pet(12,52,3,129,-4)+
    group(225,114,1.16,blocks(['#58bce9','#99e9ff','#e5fdff'],sparkle))+group(205,25,1,box('#9defff',-47,-10,94,20,6,3),-9)+glow,
  warp:glow+many(4,i=>shape('none','M'+(10+i*19)+' 0L160 66L'+(310-i*19)+' 132',3,'#9468da'))+
    group(163,66,1,dot('#322873',0,0,58,4)+many(8,i=>group(0,0,1,box(i===2?gold:mint,-15,-64,30,17,6,3),i*45))+pet(50,-44,-44,88))+group(65,45,.88,planet,-25)+group(260,82,.9,star),
  volt:glow+group(237,35,1.16,bolt,10)+group(70,60,1.65,bolt,-15)+pet(27,111,1,118,6)+
    box('#302362',84,90,152,37,10,4)+many(5,i=>box(i===4?'#6e5793':mint,93+28*i,96,22,25,4)),
  reef:seaFloor+pet(32,24,41,83,-9)+pet(34,99,1,129,5)+pet(32,223,31,84,12)+group(95,35,.66,sparkle)+group(208,93,.7,star),
  mail:clouds+trails+shape('#fff4df','M22 95L280 30L156 122L130 95L226 54L93 94Z',3)+pet(44,85,1,98,4)+
    group(238,88,1.24,parcel,16)+group(66,58,.79,parcel,-12),
  orchard:sunrise+group(51,67,1.2,tree)+group(259,61,1.35,tree)+pet(43,90,12,118,-4)+pet(65,183,55,75,7),
  trail:sky+path+group(49,68,1,tree)+pet(45,112,4,119,7)+group(96,47,.84,shape('#ffe690','M-52-14H19L37 0L19 14H-52Z',3)+box('#bc754b',-21,14,11,85,0,3),-13)+group(259,88,1.12,star),
  prism:glow+tiles(63,47,1,wheel,gem)+pet(25,135,3,121,4)+group(240,100,.93,cluster),
  vault:glow+box('#584283',21,11,278,113,12,4)+many(6,i=>box('#7c66a6',35+i*43,22,32,90,8))+
    pet(47,48,11,119,-6)+group(209,68,1.05,dial,7),
  maze:glow+shape('none','M0 18H96V51H41V110H114M307 112H248V85H283V23H217V48H245M0 79H16M71 79H99M170 0V22',9,mint)+
    pet(48,101,9,112,-8)+group(219,87,1.15,bolt),
  stars:skyline+shape('none','M20 106L80 35L141 96L206 48L265 93L304 22',3,'#f3d9ff')+
    [[20,106],[80,35],[265,93],[304,22]].map(([x,y])=>group(x,y,.77,star)).join('')+pet(94,90,1,137,-6),
  pairs:moon+glow+clouds+many(2,i=>group(109+102*i,72,1,box('#fff3ff',-45,-52,90,105,11,4)+pet(95,-41,-40,82),i?12:-12)),
  tide:clouds+sea+shape('#fff9dd','M54 88H265Q235 134 100 124Z',4)+pet(31,72,5,99,-10)+pet(35,151,30,92,6)+group(246,40,.71,star),
  tower:sunrise+group(69,80,1.07,tower)+group(252,50,.75,tower)+pet(88,93,2,116,-5)+group(220,127,1,blocks([pink,gold,mint],star)),
  spell:clouds+glow+pet(10,103,-1,123)+['A','B','C'].map((c,i)=>group([73,218,262][i],[82,55,96][i],1,box(wheel[i],-24,-24,48,48,7,3)+`<text text-anchor="middle" y="11" fill="${ink}" font-family="Lilita" font-size="32">${c}</text>`,i*13-16)).join(''),
  bloom:sunrise+pet(62,91,5,128,6)+island+many(5,i=>pet(61,[5,50,193,235,268][i],61+i*31%36,67,i%2?9:-12)),
  slide:glow+tiles(74,45,1.12,wheel,star)+pet(67,146,9,110,5)+group(246,100,.9,parcel,12),
  mirror:moon+glow+sea+group(86,16,.84,palm)+pet(93,107,-7,110)+group(215,175,1,pet(93,0,0,108),180)+box('#70eaff88',0,84,320,60),
  scale:clouds+box('#ffa282',0,103,320,32)+box('#ffc050',154,17,12,93,6,3)+box('#ffd56d',57,67,206,12,6,3)+
    pet(36,61,-3,71)+pet(38,189,2,67)+dot('#fff3b6',160,75,15,3)+box(gold,100,107,120,13,6,3),
  logic:moon+glow+dot(gold,62,47,27,3)+group(65,45,.91,sparkle)+pet(53,91,7,124)+island,
  crush:glow+group(54,82,1.22,cluster)+pet(28,105,-5,124,-3)+group(226,90,1.36,cluster)+group(136,115,1.17,gem,8)+group(96,60,.83,star)
}
const illustrations={
  ...newArt,
  cyber:many(14,i=>box(i%2?'#393092':'#281962',24*i,40+i*79%60,23,105,3)+box('#7b5dff',24*i+4,47+i*79%60,14,3,1))+
    shape('none','M0 54H44L77 87H95M340 74H269L241 102H230M280 0V22L241 61H225M0 95H62L81 114',3,'#5afaea')+
    dot('#81f9f7',44,54,5)+dot('#81f9f7',269,74,5)+glow+group(65,49,1.05,bolt,12)+group(246,42,.88,bolt,4)+
    pet(91,89,0,131,-4)+group(159,68,1,box('#21183d',-48,-14,96,25,9,3)+shape('none','M-38-5H-8L-18 4H-29M38-5H8L18 4H29',3,mint),-3)+shape('#398de3','M99 87Q95 80 103 80H218Q225 80 222 88L215 125H106Z',4)+
    shape('#55efd9','M139 98L128 107L139 116M182 98L193 107L182 116M169 92L151 119',4)+box('#9cbbff',88,124,145,11,5,3),
  cafe:many(8,i=>box('#fff2d4',i*42-7,0,29,133))+box('#e98359',0,103,330,36)+box('#ffbd82',0,100,330,12,0,2)+
    many(11,i=>box(i%2?'#fffad5':'#ff697b',i*31-3,-18,31,45,15,2.2))+
    pet(0,111,15,113,4)+group(81,55,.53,star,-10)+group(246,49,.48,star,12)+pet(36,36,61,72,-7)+pet(41,217,62,66,8)+pet(40,244,77,48)+pet(39,127,72,70),
  treasure:dot('#fff9ac',65,45,28)+clouds+sea+shape('#ffe499','M0 120Q75 89 163 108T324 119V155H0Z')+group(22,28,.93,palm,-12)+group(309,53,.64,palm,14)+
    pet(5,65,4,129,7)+group(216,86,1.07,chest,-6)+group(258,111,.95,gem,17)+group(69,111,.83,gem,-13)+group(194,28,.8,sparkle)+group(282,44,.7,sparkle),
  rally:glow+dot('#ff946c',257,92,37)+shape('none','M194 105C178 92 329 61 314 83Q297 102 221 108Q204 108 194 105Z',6,'#ffe67a')+
    dot('#a685ff',45,29,18)+group(98,106,1,shape('#ff8634','M0-23Q-45-21-84 19Q-40 9 1 18Z',4)+shape('#ffed73','M0-16L-58 5L0 10Z')+
      shape('#ff6561','M19-24L-12-50Q-8-59 51-53L68-33V22L29 49H-16L15 15Z',4)+
      shape('#fff9e9','M0-28Q84-53 163 0Q94 52 0 28Z',4)+shape('#ff685d','M123-20Q149-10 163 0Q143 14 123 20Q114-3 123-20Z',4)+
      dot('#54caff',66,0,33,5)+pet(3,38,-33,57)+box('#6872cd',-10,-25,19,50,5,4)+group(17,0,.74,star),-24),
  fish:dot('#fff9bb',238,44,31)+clouds+sea+shape('#1576be','M0 107Q54 87 112 114T228 113T320 104V140H0Z')+
    shape('none','M276-10Q284 5 262 28Q241 52 248 64Q257 78 227 80',3)+box('#fd6858',248,18,25,35,12,3)+box('#fff',248,33,25,8,0,2)+
    pet(30,80,13,125,-9)+pet(34,46,64,66,14)+many(7,i=>dot('#c0fcff',(i*57)%280,80+(i*19)%44,2+i%4))+group(228,61,.56,star,-8),
  factory:box('#518cf3',0,76,320,61)+many(6,i=>box('#97e8ff',i*57,80,49,59,4,2))+
    shape('none','M32 0V42H80V72M302 0V25H262V86',14,'#c2fff5')+group(44,48,.86,gear)+group(275,55,1.11,gear)+
    pet(1,98,-5,124)+box('#4d4a87',-6,106,332,25,10,4)+many(13,i=>dot('#aaa5fc',i*26+4,118,8,2))+
    many(3,i=>group(67+89*i,85,1,box('#ffa458',-24,-20,48,40,4,3)+box('#ffde95',-5,-20,10,14)+group(0,5,.66,star))),
  dig:sky+group(8,12,.82,palm,-19)+group(297,29,.72,palm,10)+
    shape('#db9554','M0 110Q79 90 141 106T320 102V144H0Z')+pet(78,84,-3,137,7)+group(218,91,1.21,egg,10)+group(87,106,.9,egg,-12)+
    group(1,137,1.2,leaf,10)+group(318,144,1.2,leaf,-103)+group(223,34,.89,sparkle),
  keep:dot('#fff5ab',216,41,32)+glow+group(27,93,.94,tower)+group(285,87,1.09,tower)+group(73,108,.78,tower)+group(240,102,.72,tower)+
    pet(24,98,-3,130)+box('#ffdb9f',0,112,321,32,0,3)+many(11,i=>box('#ffe6b4',30*i,98,18,19,1,2.5))+
    shape('#995fef','M139 87L160 81L181 87Q184 120 160 129Q136 120 139 87Z',3)+group(160,103,.78,star),
  classic:sky+many(16,i=>group(i*103%314,13+i*45%109,1,box(['#fd6687','#9c68ed','#ffc329'][i%3],0,0,6,11,2),i*37))+
    pet(2,46,2,129,-6)+group(216,73,1.07,trophy,7)+group(41,63,.9,star,-12)+group(265,35,.66,star,12)+glow
}
export const scene=id=>`<svg class="mode-art art-${id}" aria-hidden="true" viewBox="0 0 320 132" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round" stroke-linecap="round">${illustrations[id]}</svg>`
const ship=shape('#87f9eb','M0-32Q8-30 13-10L34 18Q35 25 26 23L0 16L-26 23Q-35 25-34 18L-13-10Q-8-30 0-32Z',3)+
  dot('#8473fc',0,-2,8,3)+shape(gold,'M-8 18L0 35L8 18Z',2)
const props={chest,gear,egg,bolt,gem,star,rock,ship}
export function prop(key) {
  const radius=({star:20,rock:36,gem:17,ship:39,bolt:24})[key]||56
  return `<svg aria-hidden="true" class="prop" viewBox="-${radius} -${radius} ${radius*2} ${radius*2}" stroke-linejoin="round" stroke-linecap="round">${props[key]}</svg>`
}
