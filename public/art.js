// Each landscape is a self-contained vector. The same drawings are used for
// both the tiny cover picker and full-width library cards.
const repeat=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('')
const at=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const gleam=path('#fffbcf','M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11')
const cloud=path('#fffefa','M0 0C-12-4-7-18 8-16C10-40 42-40 46-22Q64-27 66-13C88-16 91 0 76 0Z')
const clouds=at(24,66,1.1,cloud)+at(160,43,.61,cloud)+at(377,74,.93,cloud)
const hills=(c,d)=>path(c,'M0 141Q65 94 153 140T341 138T500 133V223H0Z')+
  path(d,'M0 150Q90 188 210 145T480 148V222H0Z')
const bloom=c=>repeat(5,i=>at(0,0,1,dot(0,-6,5,c),i*72))+dot(0,0,4,'#ffb423')
const trees=(x,y,c)=>repeat(6,i=>at(x+23*i,y-8*Math.sin(i*2),.6+.28*Math.cos(i*4),
  path(c,'M0-80L-20-44H-13L-28-20H-18L-33 0H33L18-20H28L13-44H20Z')))

const space=repeat(50,i=>dot(17+i*157%464,9+i*93%191,1+i%3*.48,'#e8dbff'))+
  repeat(10,i=>at(35+i*133%430,19+i*67%163,.55+.17*(i%4),gleam))+
  dot(78,65,28,'#ff989f')+dot(70,58,21,'#ffc891')+dot(65,48,6,'#fbab86')+
  dot(417,165,33,'#7297fa')+dot(427,156,25,'#8cd2ff')+
  at(252,108,1,`
    <ellipse rx="155" ry="33" fill="none" stroke="#fff1b4" stroke-width="14"/>
    ${dot(0,0,82,'#f37691')}
    <clipPath id="planet">${dot(0,0,82,'white')}</clipPath>
    <g clip-path="url(#planet)">
      ${dot(-12,-13,80,'#ffb966')}
      ${path('#ffdf80','M-92-55H92V-34H-92ZM-92-24H92V-14H-92ZM-92 44H92V57H-92Z')}
      ${path('#fc9068','M-90-2H90V13H-90Z')}
    </g>
    <path d="M-155 0A155 33 0 0 0 155 0" fill="none" stroke="#fff1b4" stroke-width="14"/>`,-17)+
  at(332,53,1.42,gleam)+at(126,114,1.2,gleam)

const palm=`<path d="M0 9Q-16-34 12-95" fill="none" stroke="#985549" stroke-width="12"/>`+
  repeat(6,i=>at(10,-87,1,path(i%2?'#248571':'#43b86b','M0 0Q12-43 70-18Q49-15 40-3L37-13 29 0Q16-4 0 0'),-34+55*i))
const foliage=(c,y)=>repeat(16,i=>dot(i*34,y+15*Math.sin(i),24+i%3*8,c))
const jungle=clouds+dot(253,82,56,'#fffda6')+hills('#74ce94','#399e73')+
  path('#238777','M0 110Q92 96 144 39L226 86 289 60 369 103 480 77V192H0Z')+
  path('#6adaff','M190 68Q217 71 248 66Q241 138 261 157Q376 194 441 215H46Q89 166 170 157Q192 112 190 68Z')+
  path('#c0ffff','M196 78Q209 91 196 145L177 161Q189 132 196 78M225 72Q237 81 222 140Q222 88 225 72')+
  repeat(9,i=>dot(162+12*i,158+4*Math.sin(i*2),10,'#ddffff'))+
  at(70,165,1.38,palm,-12)+at(410,156,1.4,palm,8)+
  foliage('#146558',206)+foliage('#39ab53',226)+
  at(49,181,1.6,bloom('#ff808c'))+at(401,192,2,bloom('#ffd851'))+
  at(441,174,1.25,bloom('#ff9bc1'))

const japan=dot(328,76,45,'#ff8276')+clouds+
  path('#726cc1','M0 171Q118 125 192 55L244 56Q307 120 480 163Z')+
  path('#9998ee','M0 171Q118 125 192 55L220 55 174 137Z')+
  path('#fff8fc','M139 97Q171 78 192 55H244Q259 71 289 93L254 81 244 91 217 76 197 91 188 82 155 99 166 84Z')+
  hills('#9385c2','#abdefd')+
  repeat(12,i=>`<rect x="${i*103%460}" y="${155+i*13%58}" width="${23+i%4*12}" height="3" rx="2" fill="white" opacity=".65"/>`)+
  trees(-8,180,'#50417d')+trees(362,188,'#50417d')+
  '<path stroke="#603e68" stroke-width="10" fill="none" d="M-10 7Q54 0 80 37L152 47M430-4Q428 34 407 42L358 52"/>'+
  repeat(26,i=>at(i%2?463-i*3.8:i*6,3+(i*41%51),1+i%4*.6,bloom(['#ff8cb6','#ffb6cc','#ffdaea'][i%3])))+
  '<path d="M345 195V109M403 195V109M326 131H420M317 106Q371 116 430 106" stroke="#e94a49" stroke-width="10" fill="none"/><path d="M309 98Q374 111 438 98" fill="none" stroke="#48305d" stroke-width="9"/>'

const fish=(c,fin)=>path(fin,'M-14 0L-39-20Q-31 0-39 20Z')+
  path(c,'M-21 1Q6-40 35 0Q8 35-21 1Z')+
  path('#fff7cf','M-9-12Q-14 0-9 11L1 16Q-5 0 1-17Z')+dot(20,-4,4,'#383154')
const seaweed=c=>repeat(4,i=>at(0,0,1,path(c,'M0 0Q-33-36-3-85Q11-66 4-36Q-4-25 0 0Z'),i*20-28))
const ocean=path('#ffffff29','M60 0H155L259 215H80ZM220 0H255L344 215H275Z')+
  repeat(19,i=>`<circle fill="#ffffff22" stroke="#cbffff" stroke-width="2" cx="${20+i*79%454}" cy="${14+i*111%170}" r="${3+i%6}"/>`)+
  at(180,92,1.6,fish('#ffab46','#ff7948'),-7)+at(295,60,1,fish('#ffd447','#ff8e44'),6)+at(316,126,.88,fish('#ff89b3','#db589b'),3)+
  path('#ffe49e','M0 180Q150 216 253 180T480 180V215H0Z')+
  at(36,219,1.8,seaweed('#218e91'))+at(94,220,1.25,seaweed('#59d591'))+at(430,208,1.57,seaweed('#1081a3'))+
  at(387,210,.93,seaweed('#ff8c86'))+at(152,193,1.14,bloom('#ff8876'))

const desert=dot(180,99,70,'#ffeb90')+
  path('#c56460','M0 175L54 113 90 110 117 147 262 158 315 61 340 61 350 111 373 111 388 55 413 52 427 128 480 92V176Z')+
  hills('#ef8452','#ffbf60')+path('#ffdc7e','M0 201Q265 222 480 145V215H0Z')+
  at(84,213,1.25,'<path stroke="#317f6d" stroke-width="20" stroke-linecap="round" fill="none" d="M0 2V-108M0-55Q35-53 35-83M0-31Q-29-26-29-61"/>')+
  at(86,70,1.1,bloom('#fa5e87'))+repeat(6,i=>at(250+27*i,34+17*Math.sin(i),.7,path('#80405d','M-10 0Q-3-3 0 3Q3-3 10 0L0 7Z')))

const meadow=clouds+dot(314,56,35,'#fff89c')+trees(-4,154,'#418c80')+trees(375,151,'#418c80')+
  hills('#86dc74','#62bd65')+
  path('#ffe6a7','M257 143Q140 178 272 215H394Q143 167 282 143Z')+
  path('#fff1d6','M192 149L202 60H228L237 149Z')+path('#ef7656','M189 76L215 48 242 76Z')+
  at(215,88,1,repeat(4,i=>at(0,0,1,path('#ae6155','M-4 1L-4-56H12L3-18 3 1Z'),i*90+40)))+dot(215,88,7,'#833e57')+
  repeat(27,i=>at((i%2?389:12)+i*7%200,162+i*29%58,.52+.13*(i%7),bloom(['#ff8cbd','#fff9e7','#ffe536'][i%3])))

const pictures=[
  ['#29155e','#8060dc',space],['#81dcfc','#f9ffad',jungle],
  ['#87caff','#ffdae6',japan],['#5de9f5','#1563bf',ocean],
  ['#fb8694','#ffcb64',desert],['#70c7ff','#f9ffcd',meadow]
].map(([top,bottom,art])=>{
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 215" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="480" height="215" fill="url(#sky)"/>${art}</svg>`
  return '<img class="cover" alt="" src="data:image/svg+xml,'+encodeURIComponent(svg)+'">'
})
export const cover=id=>pictures[id]||pictures[0]
