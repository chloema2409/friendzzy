import { factoryIncome, factoryLimit, shippingPoints } from './modes.js'
import { prop } from './mode-art.js'
import { icon } from './ui.js'
import { gameLengths, minQuestions } from './rules.js'
import { startingCredits, payday } from './cyber.js'

// Each numbered guide explains the first move and gives a way to improve.
const guides={
  factory:[
    'Pick <b>Build</b> to add a machine, up to 4. Each one earns 20 points on every later bonus turn.',
    'Pick <b>Ship crate</b> for 65 extra points now. You keep your machines. Build early and ship near the end.'
  ],
  cyber:[
    'Each player starts with '+startingCredits+' credits. Secretly pick one of three game passwords.',
    'Answer correctly to choose <b>Get Credits</b> for +'+payday+' or <b>Hack</b> for one guess. A match steals half your rival’s credits, rounded down.',
    'Misses get crossed out. If your password is guessed, pick a new one. <b>Most credits wins!</b>'
  ],
  drift:[
    'Fly through three rows. Tap the lane ahead or the one on either side.',
    'Aim for stars. A rock ends your flight, so take an empty lane if it keeps you safe.'
  ],
  fish:[
    'Watch the moving marker. Tap <b>Reel in!</b> on gold for 135 points or green for 80.',
    'Prefer to skip the timing? Tap <b>Steady catch</b> for 55 points.'
  ],
  cafe:[
    'Answer correctly to open your café. Press <b>Space</b> or tap <b>Refill</b> to stock your counter for free.',
    'Tap 4 customers to serve their orders. Refill when you run low. Each $1 you earn adds 2 bonus points.',
    'Open the <b>Shop</b> to buy new foods or upgrade them. Higher levels hold more and pay more. Your café lasts one game.'
  ],
  mine:[
    'Start at the top. Pick one crystal per row, moving straight down or diagonally.',
    'Each gem earns 6 points. Look at all three rows to find the biggest total.'
  ],
  ghost:[
    'Remember the three windows with ghosts. Tap <b>Got it</b> to hide them.',
    'Tap those three windows in any order. Find all three for 145 points.'
  ],
  treasure:[
    'Choose one of three chests. Each hides a different prize.',
    'The prizes are 25, 75 and 145 points. The best chest changes each turn.'
  ],
  beat:[
    'Read the symbols from left to right, then tap <b>Got it</b>.',
    'Tap the pads in the same order. A wrong note ends your turn, so take your time.'
  ],
  rally:[
    '<b>Charge</b> adds fuel. <b>Cruise</b> saves it and earns 60 points.',
    '<b>Boost</b> spends all your fuel for 65 points per cell. Every third question adds 35 to a boost.'
  ],
  dive:[
    'Start with 6 air. Each dive earns 30 more points and uses 1 to 3 air.',
    'Tap <b>Surface</b> to keep your points. Zero air is safe, but below zero you keep only 10 points.'
  ],
  brew:[
    'Look at the target number of drops. Pick two different bottles that add up to it.',
    'For example, to make 9 drops you could pick 4 and 5. An exact mix earns 130 points.'
  ],
  snow:[
    'Stack three blocks. Tap <b>Drop!</b> when the moving block lines up with the one below.',
    'A close landing earns 50 points. <b>Steady drop</b> earns 20 and never slips.'
  ],
  keep:[
    'Each flame uses one shield. Add two with <b>Fortify</b>, one with <b>Patrol</b> or none with <b>Collect</b>.',
    'Block every flame to score. If you already have enough shields, Collect pays the most.'
  ],
  warp:[
    'Find the glowing gate. Follow the arrow around the eight gates.',
    'Count each jump, then tap your landing gate. One step clockwise from 8 lands on 1.'
  ],
  dig:[
    'Tap a tile to look for the egg. You have three digs. Count steps across and down.',
    'Hot means one step away, warm means two and cold means three or more. Find it sooner for more points.'
  ],
  volt:[
    'Guess whether the next number from 1 to 9 is higher or lower. It can’t stay the same.',
    'Each right guess adds 45 points. Tap <b>Bank</b> to keep them before a wrong guess drops you to 10.'
  ],
  reef:[
    'Look for pairs of matching sea creatures. One creature has no twin.',
    'Tap the one that appears only once. You get one pick.'
  ],
  mail:[
    'Look at the symbol on the package. Tap the port with the same symbol.',
    'Deliver four packages for 35 points each. Check again each time because the ports move.'
  ],
  orchard:[
    '<b>Plant</b> a tree or make <b>Juice</b> to earn points and keep your trees.',
    '<b>Sell fruit</b> clears your orchard. Wait for sunshine every third question to get 60 points per tree.'
  ],
  trail:[
    'Start on the green tile. Follow each arrow in your head, moving one square at a time.',
    'Tap only the tile where you finish. A correct landing earns 125 points.'
  ],
  prism:[
    'Light all four crystals in four taps. Tapping flips that crystal and its two neighbours on or off.',
    'The diagonal stays the same. If only one crystal is lit, tap the one diagonally opposite it.'
  ],
  vault:[
    'Guess a number from 1 to 15. After each guess, the possible numbers stay lit.',
    'Try the middle of the remaining numbers. You have four guesses and score more for solving it early.'
  ],
  classic:[
    'Pick one answer for each question. A correct answer starts your streak with 100 points.',
    'Each correct answer in a row adds 10 more points, up to 150 per question. A miss resets your streak.',
    'There are no bonus turns. Try to finish with the most points.'
  ],
  maze:[
    'Tap a neighbouring square to move up, down, left or right. Avoid the walls.',
    'Reach the flag in 10 moves or fewer. A shorter path earns more points.'
  ],
  stars:[
    'Find the numbered stars. Tap them in order from 1 to 6.',
    'Three mistakes end your turn. Find the next number before you tap.'
  ],
  pairs:[
    'Flip two cards at a time. Matching Pals stay face up.',
    'Find all three pairs in six tries. Remember where the missed cards were.'
  ],
  tide:[
    'Your net has five spaces. Check each fish’s size and points before you choose it.',
    'Choose a combination worth the most points. Fill the net or tap <b>Land catch</b> to finish.'
  ],
  tower:[
    'Move all three rings to the right tower. Tap a tower to lift its top ring, then tap where it should go.',
    'A bigger ring can’t go on a smaller one. Try moving the smallest ring to the right first.'
  ],
  spell:[
    'Unscramble the letters to name the animal. Tap each letter in spelling order.',
    'A wrong letter costs one of your three lives. Finish with all three for 150 points.'
  ],
  bloom:[
    'Start in the top left. Pick a symbol below the board to change your whole patch.',
    'Matching flowers touching its sides join in. Grow across all 16 squares in seven moves.'
  ],
  slide:[
    'Tap a tile next to the empty square to slide it into the gap.',
    'Make 1, 2, 3 on top and 4, 5, blank below. You have 14 slides.'
  ],
  mirror:[
    'Copy the four stars onto the right board as if you were looking in a mirror.',
    'Keep each star in its row. Swap left and right, and keep the middle stars in the middle.'
  ],
  scale:[
    'Read the target weight. Pick exactly three cakes that add up to it.',
    'After two cakes, subtract their weight from the target to find the last cake.'
  ],
  logic:[
    'Pick a pattern of three suns and moons. The clue tells you how many are in the right spot.',
    'Change one symbol at a time to test your idea. You have five guesses.'
  ],
  crush:[
    'Tap a gem to pop it and matching gems connected along their sides. Gems above fall down.',
    'You get four taps. Bigger groups pay more. Three gems earn 18 points and six earn 72.'
  ]
}

export function instructions(id) {
  const steps=guides[id]
  const lines=steps.length===3?steps:['Answer a quiz question correctly to get a bonus turn.',...steps]
  return '<ol class="guide-steps">'+lines.map(line=>'<li>'+line+'</li>').join('')+'</ol>'
}

// A practice turn has no player, timer or account state.
export function factoryDemo() {
  return `<section class="factory-demo" aria-label="Factory practice">
    <div class="practice-top">${prop('gear')}<b>Practice · no score</b>
    <button type="button" data-practice="reset">${icon('again',15)} Reset</button></div>
    <p role="status">Try Build, then Ship crate. Watch the points change.</p>
    <div class="practice-actions"><button type="button" data-practice="build">Build · +0</button>
      <button type="button" data-practice="ship">Ship crate · +${shippingPoints(0)}</button></div>
  </section>`
}
export function setupPractice(el) {
  let machines=0
  const message=el.querySelector('p')
  const initial=message.textContent
  const build=el.querySelector('[data-practice=build]')
  const ship=el.querySelector('[data-practice=ship]')
  el.onclick=e=>{
    const choice=e.target.closest('button')?.dataset.practice
    if(!choice)return
    const amount=factoryIncome(machines)
    if(choice==='reset') {
      machines=0
      message.textContent=initial
    } else if(choice==='build'&&machines<factoryLimit) {
      machines++
      message.textContent=`+${amount} now. Your ${machines===1?'machine earns':machines+' machines earn'} ${factoryIncome(machines)} points on each later bonus turn.`
    } else if(choice==='ship') {
      message.textContent=`${amount} from machines + 65 for shipping = ${shippingPoints(machines)} points. You keep all your machines.`
    }
    build.disabled=machines===factoryLimit
    build.textContent=build.disabled?'Factory full':'Build · +'+factoryIncome(machines)
    ship.textContent='Ship crate · +'+shippingPoints(machines)
  }
}

export function lengthOptions(size) {
  return gameLengths(size).map(n=>`<option value="${n}">${n} questions</option>`).join('')
}
export function lengthNote(size,count) {
  const extra=count-size
  if(!extra)return `At least ${minQuestions} questions. You’ll play the full set once.`
  if(size===1)return `At least ${minQuestions} questions. This question repeats ${extra} times with shuffled answers.`
  return `At least ${minQuestions} questions. Play all ${size}, then repeat ${extra} with shuffled answers.`
}
