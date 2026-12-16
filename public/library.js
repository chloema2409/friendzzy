// The order here is also the order in the game picker.
const library=[
  ['cyber','Cyber Hack','Two players. Collect credits or steal them with a password guess.','Strategy'],
  ['drift','Star Drift','Dodge asteroids and steer through star fields.','Space'],
  ['fish','Fin Frenzy','Reel in a prize catch at just the right time.','Ocean'],
  ['cafe','Pal Café','Serve customers and grow your menu.','Strategy'],
  ['mine','Moon Miner','Plan a path through the richest crystals.','Space'],
  ['ghost','Ghost Lights','Remember which windows lit up at midnight.','Memory'],
  ['treasure','Treasure Cove','Pick a chest and hunt for rare gems.','Ocean'],
  ['beat','Beat Drop','Replay the DJ’s track on the neon pads.','Memory'],
  ['rally','Rocket Rally','Charge your rocket and time your boost.','Space'],
  ['dive','Deep Dive','Bank pearls before you run out of air.','Ocean'],
  ['brew','Potion Pop','Mix two ingredients to brew the perfect potion.','Puzzles'],
  ['snow','Snow Stack','Drop moving ice blocks to build a tower.','Arcade'],
  ['keep','Dragon Keep','Build shields to protect your castle.','Strategy'],
  ['warp','Warp Gates','Predict where a spinning planet will land.','Space'],
  ['dig','Dino Dig','Follow the clues to uncover a dino egg.','Puzzles'],
  ['volt','High Voltage','Guess higher or lower. Bank your energy.','Strategy'],
  ['reef','Reef Rescue','Find the sea creature with no twin.','Ocean'],
  ['factory','Pal Factory','Build machines and ship crates for points.','Strategy'],
  ['mail','Air Mail','Sort a rush of packages into matching ports.','Arcade'],
  ['orchard','Orchard Rush','Grow an orchard and sell on sunny days.','Strategy'],
  ['trail','Wild Trail','Trace the ranger’s directions to find a Pal.','Puzzles'],
  ['prism','Prism Shift','Flip the switches to light up every crystal.','Puzzles'],
  ['vault','Vault Run','Use hot tips to find the secret number.','Arcade'],
  ['classic','Classic','Play a straight quiz and build a streak.','Quiz']
]
const extras=[
  ['maze','Neon Maze','Guide a spark through a twisting circuit.','Arcade'],
  ['stars','Star Map','Connect the numbered stars in order.','Space'],
  ['pairs','Dream Pairs','Flip cards and remember where the pairs hide.','Memory'],
  ['tide','Tide Tactics','Choose the most valuable catch that fits your net.','Ocean'],
  ['tower','Sky Towers','Move three rings to the far tower in order.','Strategy'],
  ['spell','Word Wing','Unscramble the letters to name the animal.','Puzzles'],
  ['bloom','Bloom Burst','Spread one flower colour across the garden.','Strategy'],
  ['slide','Tile Shuffle','Slide the tiles into order using the empty space.','Puzzles'],
  ['mirror','Mirror Lake','Build a reflection on the other side of the lake.','Puzzles'],
  ['scale','Cake Scales','Balance both trays with the right cakes.','Puzzles'],
  ['logic','Colour Lab','Use clues to uncover a three-symbol pattern.','Puzzles'],
  ['crush','Gem Cascade','Pop connected jewels and set up bigger combos.','Arcade']
]
const entry=soloOnly=>([id,name,description,category])=>({id,name,description,category,soloOnly})
export const modes=library.map(entry(false))
export const allModes=[...modes,...extras.map(entry(true))]
export const modeInfo=id=>allModes.find(m=>m.id===id)
const soloModes=allModes.filter(m=>m.id!=='cyber')
export const availableModes=kind=>kind==='host'||kind==='shared'?modes:kind==='solo'?soloModes:allModes
export const canPlay=(kind,id)=>availableModes(kind).some(m=>m.id===id)
