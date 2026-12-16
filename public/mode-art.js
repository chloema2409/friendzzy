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
const illustrations={
  cyber:many(14,i=>box(i%2?'#393092':'#281962',24*i,40+i*79%60,23,105,3)+box('#7b5dff',24*i+4,47+i*79%60,14,3,1))+
    shape('none','M0 54H44L77 87H95M340 74H269L241 102H230M280 0V22L241 61H225M0 95H62L81 114',3,'#5afaea')+
    dot('#81f9f7',44,54,5)+dot('#81f9f7',269,74,5)+glow+group(65,49,1.05,bolt,12)+group(246,42,.88,bolt,4)+
    pet(91,89,0,131,-4)+shape('#398de3','M99 87Q95 80 103 80H218Q225 80 222 88L215 125H106Z',4)+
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
export const prop=key=>`<svg aria-hidden="true" class="prop" viewBox="-56 -56 112 112" stroke-linejoin="round" stroke-linecap="round">${({chest,gear,egg,bolt,gem,star})[key]}</svg>`
