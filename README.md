# Cat Chess

**A perfectly good game of chess, ruined by a cat.**

You play white against the computer. Ginger, a ginger cat, lives on the chessboard. In Kitten mode he teaches you. In House Cat and Fluff Master he wanders around the board and, when chaos is on, messes with the pieces, both yours and the computer's. He isn't trying to win. He's just being a cat.

This is version 3.1, the web app release. It's the same game as version 3 (Ginger lives on the board, his mischief is animated, every game ends with zoomies, and the computer-turn freeze is fixed). Once it's on a website, people can install it on their phone's home screen and play offline.

---

## How to play it on your computer

You don't need to install anything.

1. Unzip the folder.
2. Open the `cat-chess` folder.
3. Double-click `index.html`. It opens in your web browser (Chrome, Edge, Safari or Firefox) and you can play straight away.

It works without internet, because everything it needs (the chess rules, the fonts and the drawings) is inside this folder.

(Installing it as an app only works once it's on a website. Opened from a folder, it's just a normal page.)

**Keep the folder together.** `index.html` needs the `css`, `js`, `lib` and `fonts` folders next to it. If you move `index.html` on its own, the game won't load.

---

## Using the game

- **The label at the top right** (for example "Fluff Master · Chaos: ON ▾") shows the current difficulty and chaos setting. Tap it to open Settings.
- **Settings** has the difficulty, Chaos on or off, help options, New game, and the problem log. Changing difficulty starts a new game.
- **Every time you open or reload the game** it starts on Fluff Master with chaos on. Changes you make last until you close or reload the page.
- **Ginger's speech bubble** sits under the board on phones and beside it on bigger screens. Tap **×** to hide it and tap Ginger's picture to show it again. A small **!** means there's a message waiting.

---

## The three difficulty levels

**Kitten (Beginner): Ginger teaches, no chaos**
- Pieces that can move have an orange circle around them.
- Tap a piece and Ginger hops onto it and leaves paw prints on every square it can move to. Pieces it can capture are circled in red.
- Ginger explains how each piece moves, and why a piece can't move (blocked, pinned, or your king is in check).
- **Ginger's ideas**: up to three suggested moves each turn, with a reason for each. Tap one and the square glows, but you still make the move yourself.
- Ginger tells you what the computer just did.
- **Hint** and **Take back** buttons.

**House Cat (Intermediate)**
- A solid opponent. Ginger stays quiet unless you tap **Hint**.
- Paw prints show the legal moves when you pick a piece (you can turn this off).

**Fluff Master (Advanced)**
- The toughest opponent. No paw prints or hints unless you turn them on in Settings.

| Level | How the computer thinks | Thinking time |
|---|---|---|
| Kitten | Looks 1 move ahead and adds lots of randomness, so it makes mistakes. | Instant |
| House Cat | Looks 2 moves ahead, then follows every capture to the end so it doesn't leave pieces hanging. A little randomness. | About 1 second or less |
| Fluff Master | Keeps searching deeper (usually 4 to 6 moves ahead) for about 2.5 seconds, and plays the best move it finds. | About 2.5 seconds |

In testing, House Cat beat Kitten 12 games to 0, and Fluff Master beat House Cat 10 games to 0. Fluff Master is tough for most players, but it isn't a professional engine: a strong club player will beat it.

---

## Ginger

**Ginger lives on the board.** After every move, by you or the computer, he walks somewhere new. He sits and watches, lies down, stretches out, or sits with a little halo looking innocent. When he's just lying around, you can still move to his square and he scoots out of the way.

**Chaos (House Cat and Fluff Master).** Chaos is ON by default. When it's on, after any move there's about a 1 in 3 chance Ginger causes trouble, as long as he isn't already busy. He picks your pieces or the computer's at random. You see him do it:

| Mischief | What you see | What it means |
|---|---|---|
| Sit | He walks over and sits on a piece. | That piece can't move, and nothing can capture it. |
| Nap | He lies down on an empty square with "z z z". | Nothing can move onto that square. |
| Stretch | He stretches out across two squares. | Nothing can move onto either square. |
| Steal | He paws a piece, carries it off, rolls onto his back and tosses it around. Its square shows a faint outline. | The piece can't move and nothing can move onto its square. He brings it back later. It still counts on the board for the chess rules. |
| Swipe | He reaches out a paw, taps a piece three times while it wobbles, and knocks it tumbling onto a nearby square. | The piece really has moved. |
| Swap | He zooms past and two neighbouring pieces fly past each other. | They really have swapped places. |
| Face | His face covers the board while the computer moves. | You don't see the computer's move. Work out what changed. |
| Lamp | A lamp appears at the edge of the board. He nudges it, it wobbles and falls with a CRASH, the lights flicker and half the board goes dark. He sits in the dark with glowing eyes. | You play from memory. The pieces are all still there. |

Sitting, napping, stretching, stealing and the lamp last until both you and the computer have moved once. If you try to move somewhere he's blocking, he shakes and hisses. The computer has to play around him too.

Ginger always leaves the player to move at least one move he allows. If he's blocking everything, he gets bored and moves. He doesn't protect anyone otherwise: if he steals your best defender, you have to cope.

**Chaos OFF.** Ginger still wanders around the board, but he leaves the pieces alone.

**End-of-game zoomies.** In every mode, when someone wins, a banner announces the winner. Then Ginger races around the board, knocking pieces over and sending some flying off the screen, and finishes sitting innocently with his halo. A **Play again** button appears. For a draw, he flops down and falls asleep.

---

## Safety nets (the freeze fix)

An earlier version could freeze on the computer's turn. Each turn waited for animations to report that they'd finished. Browsers pause animations when the page isn't being shown (for example, when your phone screen sleeps), so the game could wait forever. This version fixes that and adds several safety nets:

- **Time limits on animations.** No animation can hold up the game for longer than it's meant to last.
- **The computer thinks in the background.** Its thinking runs in a separate "worker", so the page stays responsive while it thinks. If a browser can't run the worker, the game thinks on the page instead.
- **A backup move.** If the computer's thinking fails or takes too long (4 seconds for Kitten, 6 for House Cat, 9 for Fluff Master), it plays a quick backup move. The backup is always legal and respects what Ginger is blocking.
- **A 30-second safety timer.** If a turn is ever stuck for 30 seconds, the game recovers on its own. Ginger says "Oops! Ginger knocked something over. The game carries on."
- **The problem log.** Anything that goes wrong is recorded on your device. Open Settings to see it. If it shows any problems, tap **Copy problem log** and paste it into a message to share it.

---

## What's in the folder

```
cat-chess/
├── index.html          The page you open. Holds the layout and loads everything else.
├── README.md           This file.
├── manifest.webmanifest  The app's name, colours and icons, used when someone installs it.
├── sw.js               The "service worker": keeps a copy of the game so it works offline.
├── css/
│   └── style.css       How everything looks: the pink board, Ginger, the bubble, menu and animations.
├── js/
│   ├── app.js          The game itself (see below).
│   ├── engine.js       The computer opponent (Kitten, House Cat and Fluff Master).
│   ├── coach.js        Ginger's ideas and warnings.
│   ├── chaos.js        Plans Ginger's mischief and decides which moves he's blocking.
│   └── pwa.js          Switches on installing and offline play when the game is on a website.
├── lib/
│   └── chess.js        The chess rules library (not written by us, see Credits).
├── fonts/              The two fonts the game uses (Baloo 2 and Nunito).
├── icons/              Ginger app icons in the sizes phones and browsers need.
├── assets/             Copies of Ginger's drawings and the lamp as image files (see note below).
└── licenses/           Licence files for the chess library and fonts.
```

**index.html**: the skeleton of the page: the header with the settings label, the board, the layer Ginger walks around on, the end-of-game banner, Ginger's speech bubble, the Hint and Take back buttons, and the settings menu (hidden until you tap the label). At the bottom it loads the five script files in a set order, because each one uses things from the ones before it.

**css/style.css**: all the visual styling. The colours are near the top in `:root`: `--light-sq` and `--dark-sq` are the pink board colours and `--ginger` is the orange. The board size is worked out from the screen size (the `--size` line) so it fills as much of the screen as possible.

**js/app.js**: the heart of the game. It:
- draws the board and pieces
- holds Ginger's drawings (written as SVG, a text format for pictures)
- moves Ginger around the board, changes his poses, and animates his mischief and the computer's moves
- runs each turn: yours, then Ginger's, then the computer's, then Ginger's again
- runs the end-of-game zoomies
- writes everything Ginger says, including Kitten's teaching
- runs the settings menu
- contains the safety nets: time-limited animations, the background worker, backup moves, the safety timer and the problem log

**js/engine.js**: the computer's brain. It tries possible moves, imagines the replies, and scores each position by the value of the pieces plus a bonus for good squares.

**js/coach.js**: how Ginger chooses ideas. In order: checkmate, a free capture, rescuing a piece under attack, check, castling, putting a pawn in the centre, and bringing out knights and bishops. It only looks one move ahead, so now and then it suggests a move that walks into a trap.

**js/chaos.js**: works out exactly what each piece of mischief does to the board (which piece or square, and where a swiped piece lands), checks the result is a legal chess position, and decides which moves Ginger is blocking. The face and the lamp only change what you can see, so they live in `app.js`.

**lib/chess.js**: a free, widely used library that knows all the rules of chess. It's wrapped in a few extra lines so the game runs by double-clicking and the computer can reuse it in the background. That's the only change from the original.

**manifest.webmanifest, sw.js and js/pwa.js**: these turn the game into an installable web app (sometimes called a PWA, a Progressive Web App). The manifest tells phones the app's name and icon. The service worker (`sw.js`) saves a copy of the game's files on the device: when online it always fetches the newest files first, and when offline it uses the saved copy. `pwa.js` switches the service worker on. Browsers only allow this on websites, so when you open `index.html` from a folder these files simply do nothing.

**icons/**: Ginger on the pink board colour, in the sizes phones and browsers ask for. The "maskable" versions keep Ginger in the middle, because Android crops app icons into circles and other shapes.

**assets/**: Ginger's drawings (sitting, innocent, napping, stretching, on his back, in the dark, his face), the lamp and a paw print, saved as separate image files for you to reuse, for example as an app icon. The game draws these from the code in `app.js`, so editing these files won't change the game.

---

## Making small changes yourself

Save the file, then refresh the browser to see the change. Keep a copy of the folder first, in case something breaks.

- **Board colours**: in `css/style.css`, change `--light-sq` and `--dark-sq`.
- **How often Ginger causes chaos**: in `js/app.js`, find `const CHAOS_CHANCE = 0.35;`. `0.35` means about a 1 in 3 chance after each move.
- **How long his mischief lasts**: in `js/app.js`, `const CHAOS_TURNS = 2;` means until both players have moved once.
- **Starting settings**: in `js/app.js`, near the top, the `settings` list sets what the game starts with (`difficulty: "fluff"`, `chaosOn: true`).
- **How long Fluff Master thinks**: in `js/engine.js`, find `timeMs: 2500` (2.5 seconds).
- **What Ginger says**: in `js/app.js`, search for the phrase, for example `Mine now.`

---

## Releasing it on the web with GitHub Pages

GitHub Pages is GitHub's free website hosting. It publishes the files in a repository (a project folder on GitHub) as a website.

**First, a decision: public or private?** On GitHub's free plan, GitHub Pages only works if the repository is **public**, which means anyone can see and copy the code. To keep the code private and still use GitHub Pages, you need **GitHub Pro** (a paid plan). The website itself is public either way. GitHub's rules also say Pages isn't meant for websites run mainly as a business, which is worth knowing if you add advertising later.

**Step 1: put the files on GitHub**
1. Sign in at github.com and click **New repository**.
2. Name it, for example `cat-chess`. The name becomes part of the web address.
3. Choose **Public** (free) or **Private** (needs GitHub Pro). Click **Create repository**.
4. Click **uploading an existing file**.
5. Open your unzipped `cat-chess` folder, select **everything inside it** (not the folder itself), and drag it onto the page. `index.html` must end up at the top level of the repository, not inside another folder.
6. Write a short note like "Cat Chess version 3.1" and click **Commit changes**.

**Step 2: turn on the website**
1. In your repository, click **Settings**, then **Pages** (in the list on the left).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Under **Branch**, choose **main** and **/ (root)**, then click **Save**.
4. Wait a few minutes, then refresh the page. GitHub shows your game's address at the top, usually `https://your-username.github.io/cat-chess/`.

**Step 3: check it**
Open the address on your computer and your phone, play a few moves, and check the label at the top right says "Fluff Master · Chaos: ON".

Menus on GitHub change from time to time, so if a button has moved, look for something with a similar name.

## Installing it on a phone or computer

Once it's on the web, players can install it like an app. It gets Ginger as its icon, opens full screen, and works offline after the first visit.

- **iPhone or iPad (Safari):** open the game, tap the **Share** button, then **Add to Home Screen**.
- **Android (Chrome):** open the game, tap the **⋮** menu, then **Install app** or **Add to Home screen**.
- **Computer (Chrome or Edge):** open the game and click the **install** icon at the right of the address bar.

## Updating the website later

1. Make your changes (or get an updated zip).
2. In your repository on GitHub, click **Add file**, then **Upload files**, and drag in everything inside the updated `cat-chess` folder. Files with the same name are replaced.
3. Click **Commit changes**. The website updates within a few minutes.

Players get the new version the next time they open the game while online. Installed copies update themselves too. You don't need to change any version numbers.

---

## Credits and licences

- **chess.js** (the chess rules) by Jeff Hlywa and contributors, version 1.4.0, BSD 2-Clause licence. See `licenses/chess.js-LICENSE.txt`.
- **Baloo 2** and **Nunito** fonts, SIL Open Font License. See the files in `licenses/`.
- Everything else (the game, Ginger and his drawings, the lamp, the computer opponents, the coach, the chaos and the animations) was made for this project.

Keep the licence files with the game when you share or publish it. Before publishing, you may also want to choose a licence for your own code. GitHub offers a "Choose a license template" option when you add a file called `LICENSE` to your repository.

---

## Privacy

Cat Chess itself doesn't collect or send any information. There are no accounts, no tracking and no adverts. (Like any website host, GitHub keeps standard records of visits to its sites.) Your settings aren't saved. The only thing stored is the problem log, which stays on your own device until you clear it in Settings.

## Known limits

- You always play white. Pawns that reach the far side always become a queen.
- Take back is only in Kitten.
- A stolen piece still counts on the board for the chess rules, so it can still give check or pin something from its square.
- When Ginger is just lying around, he looks the same as when he's napping to block a square. If he's blocking, he shakes and hisses when you try to move there.
- The face only ever hides the computer's move, not yours.
- Ginger's ideas only look one move ahead.
