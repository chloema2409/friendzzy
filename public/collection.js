// Saved profiles use numeric IDs. Keep every Pal in its slot when replacing artwork.
export const starters = ['Marmalade','Frog','Bunny','Penguin','Bear','Elephant',
  'Fox','Panda','Koala','Husky','Chick','Axolotl']

export const packs = [
  {name:'Christmas', month:12, color:'#ea4564', dark:'#a82650', tint:'#ffddd8',
    names:['Snowball','Jingle','Cocoa','Tinsel','Gingersnap','Peppermint']},
  {name:'St. Patrick’s Day', month:3, color:'#32c278', dark:'#087c64', tint:'#cefacf',
    names:['Clover','Lucky','Goldie','Emerald','Rainbow','Sprout']},
  {name:'Dragon Isles', color:'#a277fc', dark:'#6136be', tint:'#ece0ff',
    names:['Amethyst','Ember','Frost','Moss','Bubbles','Storm']},
  {name:'Ocean Pals', color:'#39b8fa', dark:'#1664c9', tint:'#c8f3ff',
    names:['Finn','Inky','Coral','Pearl','Shelly','Puff']},
  {name:'Sweet Treats', color:'#ff7db6', dark:'#be408e', tint:'#ffe0ef',
    names:['Cupcake','Mochi','Waffle','Sundae','Berry','Donut']},
  {name:'Woodland', color:'#ff9e48', dark:'#c95832', tint:'#ffebbe',
    names:['Red Panda','Hedgehog','Owl','Raccoon','Deer','Mushroom']},
  {name:'Outer Space', color:'#5863df', dark:'#302278', tint:'#d7dfff',
    names:['Orbit','Nova','Cosmo','Luna','Comet','Astro']},
  {name:'Spooky Season', month:10, color:'#a75adb', dark:'#502577', tint:'#f1dcff',
    names:['Pumpkin','Boo','Bat','Midnight','Bones','Spellcat']},
  {name:'Garden Party',color:'#38c6a0',dark:'#178562',tint:'#d7fff1',names:['Honeybee','Daisy','Butterfly','Ladybug','Cactus','Apple Tree']},
  {name:'Pet Shop',color:'#ef7e47',dark:'#b54c66',tint:'#ffe3d6',names:['Cookie','Hamster','Calico','Mouse','Pip','Toffee']},
  {name:'Breakfast Club',color:'#ffc43c',dark:'#da6a21',tint:'#fff1c4',names:['Toast','Pancake','Sunny','Banana','Croissant','Milk']},
  {name:'Dino Valley',color:'#92cd3b',dark:'#369254',tint:'#efffb8',names:['Rex','Tricera','Sky','Hatchling','Nessie','Stego']},
  {name:'Enchanted Forest',book:true,color:'#b76dfa',dark:'#552582',tint:'#f7dfff',names:['Grimoire','Potion','Wise Owl','Lantern','Unicorn','Moon Bear']},
  {name:'Cosmic Dreams',book:true,color:'#419fea',dark:'#203e96',tint:'#d8edff',names:['Sunshine','Star Cat','Sky Whale','Space Bear','Stardust','Dream Puff']}
]
export const avatars = [...starters, ...packs.flatMap(p=>p.names)]
export const packIds = pack => pack.names.map(name=>avatars.indexOf(name))
export const price = (pack, month = new Date().getMonth()+1) => pack.month === month ? 15 : pack.month ? 25 : 20
export const starterIds = starters.map((_,i)=>i)
export const freshWallet = () => ({ coins:25, owned:[...starterIds], completed:[] })
export const reward = hits => 10 + 2*hits

export function finish(wallet, roundId, hits) {
  if(wallet.completed.includes(roundId)) return wallet
  return {...wallet, coins:wallet.coins+reward(hits), completed:[...wallet.completed.slice(-255),roundId]}
}

export function openPack(wallet, pack, month) {
  const cost=price(pack,month)
  const pool=packIds(pack).filter(id=>!wallet.owned.includes(id))
  if(!pool.length || wallet.coins<cost) return null
  const id=pool[Math.floor(Math.random()*pool.length)]
  return {...wallet, coins:wallet.coins-cost, owned:[...wallet.owned,id]}
}
