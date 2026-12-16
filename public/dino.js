// Dino Dig uses the same little Rex on the game card and the successful dig.
// The character is centred in the narrowest phone banner's crop.
const eye=`<ellipse rx="11.3" ry="13.6" fill="#fffef4"/>
  <ellipse cx="1" cy=".8" rx="9.3" ry="11.6" fill="#261c40" stroke="none"/>
  <path d="M-6 6Q1 11 8 5Q2 17-6 6" fill="#835398" stroke="none"/>
  <circle cx="-2.4" cy="-3.5" r="3.6" fill="white" stroke="none"/>
  <circle cx="4.7" cy="3.4" r="1.7" fill="#ffedff" stroke="none"/>`

const paw=`<path fill="#68df87" d="M0 7C-2 0 1-5 8-6C15-7 21-2 21 5C21 10 17 12 14 11Q11 14 7 12Q2 13 0 7Z"/>
  <path d="M6 7L7 11M14 7V10.5" stroke-width="1.8"/>
  <path d="M3 0Q6-6 13-3" stroke="#bdff9c" stroke-width="2"/>`

// Tail, body, broken shell and small arms leaning over the rim.
const shell=`<g stroke="#302340" stroke-width="3.3" fill="none">
  <path fill="#ff9450" d="M3 92Q-6 74 6 78L14 84Q23 73 26 81L29 92Z"/>
  <path fill="#3aca89" d="M61 118C31 137-6 119-8 89Q-8 79-1 86C11 101 28 99 39 87Z"/>
  <path fill="#adf390" stroke="none" d="M-5 91Q9 113 37 108L47 121Q3 128-5 91Z"/>
  <path fill="#118b76" stroke="none" d="M7 95L14 97Q14 107 7 95M19 98L27 95Q28 110 19 98"/>
  <path fill="#2fc384" d="M28 97Q36 63 69 61Q104 60 115 97L76 118Z"/>
  <path fill="#ffed9c" d="M53 103Q55 69 79 68Q104 73 102 107Z" stroke="none"/>
  <path fill="#fffdf1" d="M27 89Q25 85 29 86L46 96L59 88L73 99L88 88L101 97L116 86Q120 84 119 90C117 116 99 128 72 128C46 128 31 117 27 89Z"/>
  <path fill="#e4d7ed" stroke="none" d="M31 98Q43 116 71 119Q102 122 115 99C105 135 44 135 31 98Z"/>
  <g stroke="none" fill="#2fc49b">
    <ellipse cx="54" cy="107" rx="7.2" ry="6.1" transform="rotate(24 54 107)"/>
    <circle cx="75" cy="118" r="4.4"/><circle cx="87" cy="103" r="3.2"/>
    <ellipse cx="100" cy="110" rx="8" ry="6.2" transform="rotate(-34 100 110)"/>
  </g>
  <g transform="translate(29 85) rotate(11)">${paw}</g>
  <g transform="translate(116 85) scale(-1 1) rotate(12)">${paw}</g>
</g>`

const rex=`<g transform="translate(1 3) scale(.98 .96) rotate(-6 73 54)" stroke="#302340" stroke-width="3.4" fill="none">
  <path fill="#ff8946" d="M21 63Q-1 49 10 44L23 41Q1 15 19 18L33 22Q23-3 40 3L55 13Q58-2 67 2L82 20Z"/>
  <path stroke="none" fill="#ffcd59" d="M16 21L25 34L34 26ZM34 5L40 18L50 14ZM10 47L18 54L20 46Z"/>
  <path fill="#69e482" d="M20 53C20 25 44 13 69 13C91 12 109 21 115 42C129 44 136 53 135 65C134 84 111 90 86 89C63 88 49 83 39 80Q17 73 20 53Z"/>
  <path fill="#2bbf85" stroke="none" d="M22 50C26 70 47 78 64 76L112 84C80 92 55 81 39 78C26 73 20 65 22 50Z"/>
  <path fill="#b6fa89" stroke="none" d="M29 36C45 8 101 7 112 40C100 17 55 15 29 36Z"/>
  <path fill="#fff2ac" stroke="none" d="M57 70C65 56 88 54 101 56C115 57 125 53 131 58L133 64C134 84 104 90 76 86Q61 85 57 70Z"/>
  <g fill="#239875" stroke="none">
    <circle cx="36" cy="40" r="3.8"/><circle cx="30" cy="47" r="2.5"/>
    <ellipse cx="65" cy="23.5" rx="4.9" ry="3.2"/><circle cx="75" cy="23" r="2.4"/>
  </g>
  <path d="M42 28Q47 24 54 23" stroke="#e3ffb5" stroke-width="3.6"/>
  <g stroke-width="2.4">
    <g transform="translate(52 47.5)">${eye}</g>
    <g transform="translate(98 39.8) scale(.89 .93)">${eye}</g>
  </g>
  <ellipse cx="39" cy="62" rx="8" ry="4.6" fill="#ff8d88" stroke="none"/>
  <path d="M36 62L38 60M41 63L43 61" stroke="#ffcfaa" stroke-width="1.8"/>
  <path fill="#83ed8a" stroke="none" d="M66 65Q67 45 88 49L113 44Q132 47 133 61Q132 73 111 72L74 73Z"/>
  <path d="M67 56Q74 47 88 49L114 43" stroke-width="2.7"/>
  <ellipse cx="98" cy="57" rx="2.6" ry="3.6" fill="#257258" stroke="none"/>
  <ellipse cx="118" cy="55" rx="2.5" ry="3.4" fill="#257258" stroke="none"/>
  <path d="M118 49Q122 49 125 52" stroke="#ecffb3" stroke-width="2.8"/>
  <path fill="#582444" d="M60 64Q79 74 115 68Q107 82 87 82Q69 82 60 64Z" stroke-width="2.8"/>
  <path fill="#ff7290" stroke="none" d="M74 77Q84 70 98 78Q86 83 74 77Z"/>
  <path fill="#fffbef" d="M66 67L70 75Q71 77 76 69M100 70Q104 78 106 75L109 69Z" stroke-width="1.8"/>
  <path d="M58 65Q59 62 62 62M114 66Q117 66 117 69" stroke-width="2.5"/>
</g>`

export const hatchling=`<g class="hatchling" transform="translate(-72 -65)">${shell}${rex}</g>`

export const egg=`<g stroke="#302340" stroke-width="3">
  <path d="M0-31C21-31 44 28 0 28C-44 28-21-31 0-31Z" fill="#fffcec"/>
  <path d="M-22 5Q-12 25 9 19Q20 16 22 4C24 34-22 34-22 5Z" fill="#e1d7e9" stroke="none"/>
  <g fill="#32c493" stroke="none"><circle cx="-9" cy="-6" r="6.5"/><circle cx="9" cy="7" r="7.5"/>
    <circle cx="6" cy="-18" r="3.7"/><circle cx="-7" cy="15" r="4"/></g>
</g>`

const fronds=`<g stroke="#194959" stroke-width="2.3">
  <path d="M-6 24Q5-6 41 0Q71 3 79 24Q60 16 48 18L39 12L40 19Q24 17 14 25L-2 41Z" fill="#29a777"/>
  <path d="M-8-6Q37 15 39 54Q28 51 18 39L14 29L12 36Q0 34-6 24Z" fill="#63cf61"/>
  <path d="M-1 2Q29 5 51 9M0 8Q18 20 29 40" fill="none" stroke-width="1.8"/>
</g>`
const fern=`<g stroke="#20515a" stroke-width="2.5">
  <path d="M-5 142Q-10 102 8 75Q25 84 24 112Q36 93 53 91L50 105L42 109L48 112L32 132Z" fill="#1f9977"/>
  <path d="M-5 98Q15 107 25 131Q43 114 69 115Q67 126 47 139H-4Z" fill="#87dc52"/>
  <path d="M8 87L15 113M25 133L55 120" fill="none" stroke-width="1.8"/>
</g>`
const glint=`<path fill="#fffec7" d="M0-10Q2-1 8 0Q1 2 0 10Q-1 2-8 0Q-2-1 0-10Z"/>`

export const digScene=`
  <circle cx="247" cy="37" r="27" fill="#fffcb2"/>
  <path d="M210 46Q202 42 214 39Q222 24 233 36Q247 31 250 40Q272 41 266 46ZM11 45Q2 39 21 38Q25 27 37 33Q45 32 47 39Q57 39 58 45Z" fill="#fffef1"/>
  <path d="M2 94Q31 74 52 40Q64 36 76 40Q91 66 134 86L16 108Z" fill="#7393b1"/>
  <path d="M11 92L50 51L36 86ZM70 45L98 82L69 75Z" fill="#546c9b"/>
  <path d="M44 52L52 39Q65 35 76 40L85 54Q80 57 74 49Q70 46 69 59Q66 68 62 56Q60 43 54 50Q46 59 44 52Z" fill="#ff9562"/>
  <path d="M56 33C46 16 62 9 71 15C75 0 103 1 102 18Q91 17 84 25Q65 22 67 34Z" fill="#fffcf0"/>
  <path d="M0 81Q47 58 84 83Q118 57 173 83C249 89 242 30 320 58V132H0Z" fill="#66c8a0"/>
  <path d="M0 54Q12 37 26 61Q44 58 49 77Q65 69 76 86Q169 114 250 84Q256 61 277 68Q283 49 302 54L320 41V132H0Z" fill="#299c81"/>
  <path d="M0 78Q46 100 83 95L220 102Q267 92 277 84Q298 65 320 85V132H0Z" fill="#8cda60"/>
  <path d="M0 122Q92 90 160 100Q250 95 320 120V132H0Z" fill="#ffca69"/>
  <path d="M32 132Q77 118 132 124Q212 110 289 129L282 133Z" fill="#ed9452"/>
  <ellipse cx="160" cy="125" rx="68" ry="5.5" fill="#ae5b45"/>
  <ellipse cx="248" cy="122" rx="24" ry="4.5" fill="#bc6947"/>
  ${fronds}<g transform="translate(320 0) scale(-.93 1.12)">${fronds}</g>
  <g transform="translate(248 98) rotate(14) scale(.93)">${egg}</g>
  <g transform="translate(160 65) scale(.98)">${hatchling}</g>
  ${fern}<g transform="translate(320 0) scale(-1 1)">${fern}</g>
  <g fill="#fff095"><ellipse cx="73" cy="115" rx="6" ry="2.2"/><ellipse cx="109" cy="125" rx="4" ry="2"/>
    <ellipse cx="219" cy="117" rx="6" ry="2.4"/><circle cx="225" cy="126" r="2.3"/></g>
  <g transform="translate(83 64)">${glint}</g><g transform="translate(236 64) scale(.85)">${glint}</g>
  <g transform="translate(214 22) scale(.58)">${glint}</g>`
