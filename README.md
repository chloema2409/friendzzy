# QuizPals

Open [Friendzzy](https://friendzzy.com/) to play online. For a private local network game on a Mac, double-click **Play QuizPals.command**. With Node.js 20 or newer you can also run `node server.mjs` and open [the local game](http://127.0.0.1:4321/).

## Playing

- **Create Set** saves up to 100 questions in this browser. Add two to four answers and tick every answer that earns credit. Each player picks one. Click the title or picture to edit a set. The three sample sets are editable examples.
- **Solo** shuffles the questions. Check your answers at the end.
- **Host** opens a room. Leave **Play as** on to join in. Pick a time limit or **No timer**. Keep the host tab open until the game ends.
- Friends can open the same site on a computer or tablet, select **Join Game** and enter the six digits. An invite link or QR code fills in the code. Each player needs a different nickname.
- Sharing a computer? Click **…** next to a set title and choose **Pass & Play**. Two to eight players take turns. The answers appear once everyone has played.
- A correct answer earns 100 points, plus 10 per extra correct answer in a streak up to 150. A miss resets the streak. A question ends when everyone answers, time runs out or the host reveals the answer.

## Pals and coins

Each browser starts with 12 Pals and 25 play coins. A completed game earns 10 coins plus 2 per correct answer. Pass & Play rewards the first player on the shared device. A nonplaying host earns no coins. Coins cannot be bought with money or exchanged for money.

Open **Market** to choose from 12 packs and two Mystery Books. Each unlocks one new Pal from that collection with equal chances and no repeats. Standard packs and books cost 20 coins. Seasonal packs cost 25 or 15 during their event month. Christmas is in December, St. Patrick’s Day is in March, and Spooky Season is in October. Choose a new profile picture from **My Pals** or the profile button.

## Privacy and hosting

There is no public set directory, publishing button or account database. Sets, nicknames, coins and unlocks live in the current browser profile on the current site. Other people using the same profile can see them. Clearing site data removes them. The local Mac address and the website have separate storage.

The HTTPS game runs the room on the host’s device. PeerJS Cloud handles connection signaling. WebRTC data channels carry the current question, player nicknames, answers and scores between browsers. Like other peer connections, these can expose network addresses to peers. Only share the code with people you trust. Use nicknames and avoid sensitive details. The host tab stores the active game in session storage to support refreshing the same tab. Some managed networks restrict peer connections.

The local HTTP version uses a Node process on a trusted local network, with no external signaling. Join from the same Wi-Fi using the address in the lobby. The server keeps active rooms in memory. Closing the room removes it. Unattended LAN rooms expire after 15 minutes without host contact or two hours without activity. Stopping the local server ends its rooms.

## Development

Run `node --test` for game and collection tests. Vercel serves the static files in `public/` after tests pass. No build dependencies, accounts or database migrations are required. The site uses browser-native JavaScript, Canvas scenery, and SVG Pal illustrations. The fonts Lilita One and Nunito use the SIL Open Font License in `public/fonts/`. The QR encoder is qrcode-generator 2.0.4 by Kazuhiko Arase. The online game uses PeerJS 1.5.5. Both libraries have MIT licenses in `public/vendor/`.
