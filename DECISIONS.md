# Decisions

Where the brief was open to more than one reading, the calmest and simplest reading was chosen. Changes requested during the build are noted too.

## Platform
- **Static site, no server.** TanStack Start prerenders `/` and every `/play/<id>` page to HTML at build time. Vercel serves the static files (`dist/client`) with clean URLs, so every game URL loads directly with a 200.
- **Deploys** go from the GitHub branch to the Vercel project `games` (team "Personal"). The `weather` project is untouched. DNS for magidmroueh.com is on Vercel, so `games.magidmroueh.com` needed no manual record.
- **Fonts are self-hosted** (`@fontsource`, Latin subset only) instead of Google Fonts, so the app works fully offline.
- **Offline:** `scripts/postbuild.mjs` generates `sw.js`, which precaches every built file. Pages use network-first (fresh builds win), with the cache as fallback. Assets are cache-first (they are content-hashed).
- **Design tokens** were copied directly from the weather repo (`tokens-light.css`, `tokens-dark.css`), as the brief allowed.

## Settings
- **One age level for all games** (requested). It is stored once and applies everywhere; level dots on each game show it.
- **The gear opens with a normal tap** (requested; the 2-second long-press was not user friendly). It is on the home screen and on every game screen.
- Theme is stored under `games-theme` and follows the system by default. An inline head script sets it before first paint.

## Calm rules, as implemented
- A wrong choice softly fades to 40% and is disabled, so the child picks another. There is no red, no shake and no sound.
- A wrong drag glides back. A wrong drop on the scale tips it briefly, then lifts off. A boat that bumps drifts back to the start with its plan kept.
- A correct answer plays one 600 ms glow. The next arrow appears ~650 ms later and takes focus.
- No progress counter inside a session (to avoid anything that reads like a score). After 5 puzzles: "All done for now".
- Sounds are generated tones (Web Audio), off by default.

## Per game
- **Rain jars L1:** one drop per tap (add or pour one out) toward a marked line. **L2/L3:** fill, empty and pour, checked by breadth-first search (L2: 2–3 moves, L3: 4–8 moves).
- **Scarf patterns:** answers are checked by an independent period finder, so no visible pattern allows two answers.
- **Garden rows L2:** each tap plants a whole row; a running count (5, 10, 15) supports skip counting. **L3:** the split is fixed at 5 columns (e.g. 3 × 7 = 3 × 5 + 3 × 2).
- **Cloud scale:** simplified after feedback. One format: mystery items (box, pumpkin, kitten or snowman) on one side and blocks on the other. The scale starts tipped (an empty "?" weighs nothing) and levels only at the right answer.
- **Forecast detective:** scenarios come from `offlineSource`. `cluesFromObservation({ tempC, windKph, cloudCover, precipitationChance, visibilityKm })` is the hook for real forecast data; pass a custom `ScenarioSource` to `generate`.
- **Water's journey:** simplified after feedback. One format (place each step), with variety from four themed, optionally mirrored landscapes and a shuffled tray.
- **Float or sink:** any prediction is fine. The drop shows what happens: "Just like you guessed" or "Now you know!". In L3 the puzzle is only finished when the shape floats.
- **Seed lab:** each round uses a plant with different needs (sunflower, cactus, bluebell); only its favourite conditions bloom within 5 days. L3 only lets the days run once the pots form a fair test.
- **Shadow clock:** the dial is a real sundial, so the shadow points away from the sun. L1 is matched by picture (±1 hour), L2 is set to a whole or half hour, and L3 picks the shadow from three small dials.
- **Snowflake maker / Free draw:** free play, no "All done" card. Galleries keep 12; the oldest drifts away when a 13th is saved.
- **Paper boat:** the L3 "repeat" tile repeats everything before it once (a tiny loop).
- **Free draw** was added as a 16th game on request.

## Known limits
- Drawing in Snowflake maker and Free draw needs a pointer (finger, pen or mouse); everything else can be played with a keyboard.

## Updates never strand an open page
After a deploy, a page or installed app that was already open could ask for code chunks that no longer exist (404), and the old service worker had just deleted its cache, so games failed to open. Now the service worker keeps the last 3 versions' caches, and a failed chunk load reloads the page once (guarded by sessionStorage) to pick up the new version.

## Free draw: stamps and full page
Stamps (star, heart, flower, sun, cloud, fish) are original shapes, placed with one tap in the chosen colour; the brush-size toggle also sets stamp size, so there is no extra control. A stamp is stored as a one-point mark with a `stamp` field, so undo, save and the gallery work unchanged. Full page is a fixed overlay rather than the Fullscreen API, because iPhone Safari does not support that API; the paper re-measures itself, and Escape or the shrink button returns.

## Free draw: eraser
The eraser draws wide lines in the paper colour, so undo, saving and the gallery need nothing new. Tapping the active tool again (brush, eraser or stamp) switches thin/thick. To keep every button at least 56 px on a phone, Clear moved to the paper's top-left corner, and Undo restores a cleared page, so an accidental clear is never a loss.

## Browser bar colour follows the theme
Two `theme-color` metas (light #FBF7F2, dark #1B1C2A) with `prefers-color-scheme` media queries. They are written directly in the document head, because the router's `head()` keeps only one meta per name. A manual light/dark choice retints both metas right away, and again after each page load, from an effect that runs after hydration. Retinting earlier, before hydration, made React insert a duplicate tag. On a manual choice the bar may show the system colour for a moment until the app loads.

## Play area placeholder
Until a game mounts (its puzzle seed comes from localStorage, so it renders only in the browser), the play area shows a soft rounded surface-coloured shape that breathes slowly in opacity (2.4 s). There is no text and it is aria-hidden. With reduced motion it stays still.

## Four groups: Math, Logic, Science, Create
A new `logic` category. Rain jars, Scarf patterns and Paper boat move to Logic, and Shadow clock moves from Create to Science. Slugs, progress keys and URLs are unchanged. The play-screen eyebrow reads the same category. Order within a group follows the registry, which is now arranged group by group.

## Coin jar
You tap a coin to drop it in, and tap a coin in the jar to take it out. That is simpler than dragging and works the same with a keyboard. A coin that would pass the target hops up and glides back, with a calm "Too much" note. The running total is shown so children learn by watching it grow. L2 amounts are friendly: under 50c any amount, above that in 5c steps. L3 alternates between "give the change" (pay €1, €2 or €5) and "fewest coins". With euro coins, picking the biggest coin that fits each time always gives the fewest, and the tests check this against an exhaustive count. A €5 payment is shown as an amount, not drawn as a note.

## Shape harbour
Four hand-made pictures (boat, house, fish, tree), each drawn three times on a unit grid, as 3, 5 and 7 pieces. Tests check that the pieces never overlap and that every piece can be turned into its spot. Turning uses two buttons (left and right) for the selected piece rather than tapping the piece itself, because a tap already selects it for tap-then-tap placing. L3 turns in 45° steps, so a turn is never more than 4 taps away. Identical pieces may swap spots. A mirror-image piece fits only its own side, because pieces turn but never flip. A drop near the right spot but the wrong way round gets a calm "Nearly! Try turning it." The shared drag helper now passes the drop point to games. This lets a drop land in the right spot when shapes overlap, which a rectangle hit test can't tell apart. It also exposes `useDragArea()` for games with their own drop surface. The L3 question ("Which piece covers the most space?") always has a single largest piece and comes after the picture is complete.

## Sunbeam mirrors
A 5×6 grid, so each mirror cell is at least 56 px on a phone. The sun peeks in from the left edge and always shines east. Mirrors are two-sided and turn in 45° steps. A diagonal mirror turns light by 90°. A flat or upright mirror sends a head-on beam straight back and lets a beam travelling along it pass. Each tap turns a mirror one step forward, and the angle animates. The beam is re-traced on every change, so it is drawn live. The prism splits incoming light into a warm and a cool beam, to its left and right. Flowers open for any light, so colour is decoration, not a rule. Tests try every mirror combination (at most 4³) to prove each puzzle is solvable and never starts solved. Loops are cut by remembering each cell and direction already visited.

## Lantern circuit
A 4×3 board with 64 px cells and one loop around the edge, with the battery on the left and + at the top. Each gap takes one wire shape: a straight piece or a particular corner. A piece dropped on a gap of another shape glides back with "That piece fits another gap." That is the only way to be wrong. Current is modelled simply: a lantern glows when some loop runs from + through it back to −, and its brightness is 1 ÷ the number of lanterns on that loop. Wires carrying current turn warm. L2 adds a switch that starts off. Filling every gap with the switch off brings a calm "Now turn the switch on." L3 is either two lanterns in a row (each at half brightness) or side by side on a ladder with two branches (both at full brightness). The one-line note appears when both glow. Tests check that lanterns stay dark until every gap is filled and the switch is on.

## Raindrop run
The motion is simple and deterministic, with no physics engine. The drop falls straight down. When it meets a ramp it rolls to the ramp's lower end, then falls straight down again. The angle matters in two ways: a steeper ramp is narrower, so it can miss the drop, and its lower end lands elsewhere. Each ramp has 3 or 4 fixed angles (never flat, so the drop never stops). A tap moves to the next angle, and small dots show which one is set. "Go" plays the run slowly (120 scene units a second); with reduced motion it jumps straight to the end. A miss shows a soft ripple and a note, and the drop drifts back to the cloud. I read "a gap to cross" (L3) as an open gap in the ground between the cloud and the bucket, which the ramps must carry the drop across. Tests check every tilt combination: some tilt wins, every winning tilt uses every ramp, and no puzzle starts solved.

## Rain music
- **Grid:** 8 beats by 5 notes. Eight 56 px drops need about 480 px, but a phone gives about 300, so on narrow screens the grid turns sideways: beats run downward and the 5 notes are columns. Where there is room (tablet or desktop), it is the 8×5 grid as specified. Every drop is a 56 px button either way.
- **Sound:** notes come from a five-note (pentatonic) scale, A G E D C, using soft triangle tones from Web Audio with no audio files. A test checks that no two notes are a semitone apart.
- **Tempo:** 520 ms per beat, or 800 ms with "Slower".
- **Asking about sound:** while sound is off, a single "Turn on sound?" card appears each time the game opens. "Yes" turns on the global sound setting, so it matches grown-up settings. "Not now" hides the card, and everything still works visually.
- **No surprise audio:** the audio context is created only inside a tap (Play, a drop, or "Yes"). A browser check confirmed no context exists on load.
- **Saved tunes:** up to 6 are kept in localStorage, newest first; data is cleaned on load, and tapping a saved tune loads it.

## Ages 5–6 answer with pictures, not words
Most 5–6-year-olds can't read yet, so at level 1 every answer is a picture. Numbers under 20 are fine.
- **Moon slices:** "whole / half / quarter" became small moons lit that much. The child matches the amount, even when the big moon is drawn as 2 of 4 slices.
- **Water's journey:** tray tiles and filled spots show only their step picture.
- **Forecast detective:** clues and answers are icons only.
- **Colour mixer:** blobs only.
- **Float or sink:** a ball on the water or on the bottom, instead of an arrow and a word.

The words stay as screen-reader labels, and levels 2 and 3 keep them. Prompts are text but always come with an icon, so a grown-up can read them aloud.

## Link previews
Every page carries Open Graph and Twitter card tags, built from one helper (`src/lib/share.ts`), so shared links on LinkedIn, WhatsApp, X and others show a title, a line of text and a picture. Game pages use the game's own title and blurb. The picture, `public/og-image.jpg`, is 2400×1260 (a 1200×630 layout at 2×, so it stays sharp on high-resolution screens), a 90%-quality JPEG of about half a megabyte so every app accepts it. It is made by `scripts/og-image.mjs` from the real home-screen thumbnails, so it can be regenerated when the games change. Crawlers need absolute URLs, so the site address lives in one constant. The image is kept out of the offline cache because players never need it.

## Play-time limit
A grown-up setting: play time before a rest (Off, 10, 15, 20 or 30 minutes; default 15). Children never see a countdown, so it is not a game timer.
- **What counts:** only time on a visible game screen counts, checked every 5 s. Home, a background tab and a sleeping device don't count, and any gap over 10 s is ignored. The count is stored on this device only.
- **At the limit:** the game stops at once. The calm "Time for a rest" card, with the resting-moon picture, replaces the game the moment time is up, mid-puzzle or mid-drawing. There used to be a "finish this puzzle first" rule and a 2-minute grace for drawing and music, but the owner found children could stay in one game far past the limit, so both were removed.
- **Staying locked:** the home screen and every game show the rest card until a grown-up unlocks more time. Unlocking gives a fresh allowance and returns the child to the same puzzle. Brain teasers also restore their saved progress.
- **Adult check:** unlocking, and changing the limit, both need a press-and-hold of 3 seconds followed by a two-digit sum with a carry.

## Brain teasers: shared helpers
- **Opt-in:** a game uses the `usePuzzle` hook (`src/lib/puzzle.tsx`) to get a move history, saved progress and hints. Games that don't call it are untouched.
- **Undo:** a 56 px round button at the left of the bottom bar. It steps back one move at a time with no limit, and is hidden when there is nothing to undo or the puzzle is solved.
- **Gentle hint:** after 45 s without a move, a lightbulb fades in next to Undo. It never opens by itself. Tapping it asks the game's `nextSafeMove(state)` for one move, which the game softly highlights for 3 s; the move is never made for the child. Any move, or using the hint, starts the 45 s wait again. Games with nothing safe to suggest (e.g. a single-answer question where the move would be the answer) offer no lightbulb at that moment.
- **Resume:** these games keep their session and puzzle number, and the in-progress state is saved per game. Leaving and coming back returns to the same puzzle. A finished session clears it, and a different seed or level never restores stale progress.
- **Sessions:** 3 puzzles instead of 5, because each takes longer.
- **Levels:** the app has one age setting (5–6, 7–8, 9–10). Brain teasers are deliberately harder at each step: L1 is pitched at ages 6–7, L2 at 8–9 and L3 at 10+, matched to the same setting. With the default setting, they start at L1.
- **Space:** brain-teaser boards get less padding, so big boards keep their 56 px targets where the screen allows.

## Weather grid
- **Generator:** fills a random full grid, then removes clues one at a time, keeping a removal only if a solver still finds exactly one solution. L1 also requires the puzzle to be solvable just by filling cells that have only one possible symbol. Tests confirm uniqueness, the clue counts (8–10, 5–6, 13–15) and the L1 rule.
- **Input:** tapping a square cycles its symbol (empty → sun → cloud → …). The palette sets the selected square directly. Keyboard: arrows move, number keys place, Backspace clears.
- **Clues:** given squares have the sunken background and are read-only.
- **Conflicts:** duplicates get only the soft dotted ink-mute outline.
- **Hint:** suggests a square with only one possible symbol where one exists, otherwise any empty square, otherwise a wrong one. It shows a faint ghost of the right symbol there. Tests check that following hints always finishes the grid.
- **Known limit:** the 6×6 grid (L3) fits a 390 px phone only with 49 px squares. That is under the 56 px target but well above the 44–48 px platform minimum; wider phones and tablets get 56 px or more.

## Island bridges
- **Generator:** grows a connected network of islands and bridges from one island, so every puzzle has a solution by construction. A solver then counts solutions under the level's rules and keeps only puzzles with exactly one. L1 has single bridges; L2 allows doubles; L3 allows doubles and must end connected.
- **Hit areas:** islands never touch, even diagonally, so each gets a touch circle of nearly two cells. That is above 56 px on every grid size, even though a 7×7 cell is about 45 px on a small phone.
- **Moves:** drag from island to island, or tap one and then the other (also with the keyboard). Each move cycles the bridge: none → one → two → none.
- **Gentle notes:** a move that would cross a bridge, or go between islands not in line, does nothing except show a calm note ("Bridges can't cross each other.").
- **Hint:** shows one bridge to change as a soft dashed ghost, ringing both islands. If a wrong bridge blocks a needed one, the hint points at the blocker first. Tests check that following hints from a messy start always ends solved.

## Lantern numbers
Lanterns hang biggest first (32 16 8 4 2 1) with the value written on each. The lit total shows below as a plain sum ("16 + 8 + 1 = 25"), and the word "binary" never appears. Every number has exactly one pattern of lit lanterns, and a test checks this for every puzzle.
- **L2 "Which number is lit?":** the two wrong choices are near misses (the same lanterns with one more or one fewer).
- **L3:** shows the two lit rows with their sums, so the child adds two numbers and then lights the answer.
- **Hint:** for lighting puzzles it rings the biggest lantern in the wrong state. For "which number" questions a safe move would be the answer itself, so the hint only fades one wrong choice (with the dotted outline). It does so only while two wrong choices remain, so it never reveals the answer.
- **Known limit:** six lanterns in one row are about 50 px wide on a 390 px phone (each is 80 px tall). They stay in one row because the order is the lesson.

## Wind chime
Weights hang at whole distances 1–4. Heavier chime tubes are drawn longer, and each shows its number.
- **Tilt:** computed directly from right minus left of weight × distance, capped at 13° and eased over 1.2 s, so it tips slowly toward the heavier side. There is no physics simulation.
- **L1:** one open mark at the same distance as the left weight, so only the weights need to match.
- **L2:** one left weight, and either an open mark at another distance (pick the weight) or one tray weight (pick the mark). Once level, the two products show quietly ("3 × 2 = 6 · 2 × 3 = 6").
- **L3:** the spec allowed "two weights on one side" or "a smaller second beam". I chose two weights on one side as the simpler, calmer reading.
- **Placing:** drag from the tray, or tap a weight then a mark (also with the keyboard). Tap a hung weight to take it off.
- **Uniqueness:** tests check that exactly one placement balances each puzzle and that the empty beam always tips.
- **Known limit:** the four right-side marks are about 34 px apart on a phone. Each mark's target is 56 px tall but only as wide as that spacing, and a drag snaps to the nearest open mark.

## Windmill gears
- **Animation:** the gears really mesh. Each gear turns at the first gear's speed × (its teeth ÷ the first gear's teeth); neighbours turn opposite ways, and each gear's starting phase puts teeth into gaps. The windmill's blades sit on the first gear's axle. A run is slow (2.6 s per turn of the first gear); with reduced motion it jumps to the end.
- **Flow:** pick a guess, then press Go. The gears always run, so after a wrong guess the child sees what really happens. That guess fades and another can be tried. L3 shows turn counters on the first and last gear during the run.
- **Level details:** L1 direction uses arrow pictures, no words. L2 shows tooth counts. L3 uses tooth counts of 8, 12, 16 or 24, so answers are whole numbers or halves (shown as ½).
- **Hint:** never gives the answer. For the 3-choice questions it fades one wrong choice while two remain. For the 2-arrow direction question it shows which way the second gear turns, only in chains of 3 or more, so it never shows the last gear.

## Stepping stones
- **Generator:** builds the layers, then checks every route, wrong ones included, so no total ever goes below 0, above the level's ceiling (20 at L1, 100 after), or into a fraction. It keeps the puzzle only if exactly one route lands on the target. Division therefore appears only where every value reaching it divides evenly; a test checks this.
- **Moves:** hop up one row at a time. Tapping an earlier row re-picks it and clears the rows after it. The running total shows on the stone you stand on, with a small frog. A complete route that misses just says where it landed.
- **L3 hidden start:** I read "works backwards from the target" as one fixed route with a hidden start, and three possible starts to choose from. All three are safe on the route (never negative or fractional), and only one lands on the lily pad.

## Home page: no topic navigation
I added a row of topic chips under the header, then removed it at the owner's request: they didn't want topic navigation at the top of the home page. The groups simply follow one another, and every game stays one tap away on the same page. The ten new groups come after Create: Words, Geography, Memory, Feelings, Music, Art, Everyday life, Nature, Space, Building.

## Shared pieces for the topic games
- **Sound prompt:** `SoundPrompt` is the one calm "Turn on sound?" card for games marked [sound]. "Yes" turns on the app-wide sound setting inside the tap, so audio may start. Audio never starts without a tap, and every sound game has a visual equivalent.
- **Content folder:** language-dependent content and real-world facts live in `src/content/` (types in `<topic>.types.ts`, English data in `en/<topic>.ts`, each fact with a source comment). Games import only from `~/content`, so a new language is a new folder.

## Back to home keeps your place
The in-game Back button and the "Home" buttons open the home page as a new navigation, which used to start at the top. Home now remembers its scroll position for the browser tab (sessionStorage, nothing leaves the device) and restores it on return, so a child comes back to the same spot in the list. The browser's own back button lands in the same place.

## Responsive home page
The home grid grows with the screen: 2 columns on phones, 3 from 600 px (small tablets), 4 from 1024 px, 5 from 1280 px and 6 from 1536 px. The page width grows with it, and cards keep their size and look. Game pages also get a little more room on bigger screens (up to 720 px). Boards stay their comfortable size inside, so no game changes.
## Breathing cloud
A guided breath, not a game: free play, no levels, nothing to get right.
- **Flow:** pick 5, 10 or 15 breaths (numbers only, so non-readers can choose). A soft cloud with a sleepy face grows for 4 s while "Breathe in" shows, then shrinks for 6 s with "Breathe out". A sine ease keeps the turn at the top and bottom soft.
- **No countdown:** no seconds or timer appear anywhere. A small row of dots fills in one by one as breaths finish. A soft Stop button goes back to the choice at any time.
- **Ending:** a still screen ("Quiet and calm", "Your cloud is resting now."), the resting cloud, every dot filled, and a gentle "Breathe again". No sound, no praise burst.
- **Reduced motion:** the cloud keeps one size and only fades slowly between dim and bright on the same 4 s / 6 s rhythm. The motion is driven by requestAnimationFrame with inline styles, so the global reduced-motion CSS does not freeze it.
- **Hidden tab:** time only advances while frames run (each step is capped at 250 ms), so leaving the tab pauses the breath rather than jumping ahead.
- **Tests:** the pure `breathAt(elapsed, breaths)` helper is tested for phase boundaries, breath counting, the end state, smooth growth and odd input.

## Feeling faces
A one-sentence everyday situation with a small picture, and four simple faces. The child picks how the person might feel.
- **Any fair answer counts:** each situation in `src/content/en/feelings.ts` lists every feeling that fairly fits (for example a birthday cake accepts happy, surprised and proud). Feelings are personal, so the game never says a reasonable feeling is wrong. A face that doesn't fit just fades softly.
- **L1 faces:** always the same four basic faces: happy, sad, angry and surprised. I picked surprised over worried for L1 because its face (round eyes, open mouth) is the easiest to tell apart for 5-year-olds. Worried comes in at L2. L1 faces have no word labels (the name is in the aria-label). The situation is text a grown-up can read, with a picture.
- **L2:** four of the eight feelings, with word labels. Exactly one of them fits, so the choice is clear.
- **L3 mixed feelings:** two faces fit and two don't. The child picks two; a fitting face stays highlighted, one that doesn't fit fades, and any two fitting faces finish the puzzle ("Happy and sad, both at once.").
- **Faces:** original SVG faces with a different colour and a different brow, eye and mouth shape for each feeling (shy has pink cheeks and a sideways glance, proud has a lifted chin and a tiny star).
- **Tone:** situations are everyday and gentle: lost teddies, a friend moving away, a first day at school, a wave washing away a sandcastle. Nothing about loss of life, harm or fear.
- **Tests:** every acceptable answer is a real feeling; each puzzle has four different faces with at least one that fits (exactly one at L2); every L3 puzzle has a valid pair; every situation is used. Data tests check unique ids and texts, one short sentence each, known pictures and enough situations per level.

## Weather inside
Free play, no levels, nothing to get right. The child picks today's inner weather from six pictures (sunny, cloudy, foggy, rainy, stormy, windy), then sees three of six calm ideas (take a deep breath, drink some water, have a stretch, draw it, hug someone, tell a grown-up), each with a picture.
- **Ideas only:** choosing an idea shows it large with a "Done" button. There is no other advice text, and the ideas don't depend on the weather: any weather is fine to have. A "Back" button lets the child skip the ideas.
- **Stormy:** drawn as a calm grey cloud with a small yellow flash, so it never looks scary.
- **Saved on the device only:** `games-weather-inside-v1` in localStorage holds just the weather names of the last 7 entries (no dates, no ideas, nothing else). They show as a small row of weather icons, oldest on the left. Bad or old saved data is cleaned on load; the helper is tested.
- **One entry per visit:** if the child goes Back and picks a different weather in the same visit, it replaces that visit's entry instead of adding another, so changing your mind doesn't fill the row.
- **Labels:** weather pictures carry a small word under them for grown-ups. The picture is the main choice, so non-readers can play.
## Quiet pairs
- **Turning cards:** tap a card and it turns over slowly (0.7 s). Two cards can be up at once. A pair stays face up with a soft green edge and one glow. Two cards that don't match stay up for about 1.3 s so they can be remembered, then simply turn back, slowly. Taps are ignored while two cards are up, so nothing ever flips by surprise.
- **Levels:** L1 has 6 cards in a 3 × 2 grid, L2 12 cards in a 4 × 3 grid, L3 16 cards in a 4 × 4 grid. On a 390 px phone each card is about 66 px wide, so all stay above 56 px.
- **L3 related pairs:** each deal mixes 3–5 animal pairs (grown-up and young) with number pairs (a numeral and its dot pattern, 1–9). The young are drawn smaller, with bigger eyes, and the tadpole, chick and duckling have their own look. Because the young can look alike at a glance, L3 animal cards also show their name under the picture (ages 9–10 read). Animal names and their young's names are in `src/content/en/memory.ts`, with a dictionary source comment.
- **Tests:** every deal is complete pairs; only the two cards of a pair are related, so there is never a second possible match; L1–L2 pairs are identical and L3 pairs never are; every content word has a picture.

## What changed?
- **Flow:** the scene shows with a Ready button below it (at L1 just a tick icon, no word). Tapping it drops a soft curtain over the scene (0.8 s), the change is made while it is shut, and it lifts again (0.8 s). Only then can spots be tapped. With reduced motion the curtain just appears and disappears, with the same short pause.
- **Board:** objects sit on a grid of faint round spots (3 × 3 at L1, 4 × 3 at L2, 4 × 4 at L3), so a spot that has become empty is still easy to point at. Every spot is a button, at least 56 px on a phone (about 70 px at 4 columns).
- **Levels:** L1 has 6 objects and one disappears. L2 has 10 objects and one changes colour or moves to an empty spot. L3 has 14 objects and two changes, each of any kind, on different objects and different spots. Every object in a scene is a different kind, so "the red cup" is always one thing.
- **What counts as finding it:** for a disappearance, the now-empty spot where it was. For a colour change, the object. For a move, the object itself in its new spot; I also accept its old, now-empty spot, since the child did spot a real difference there. Tests check that exactly the spots that look different are accepted, and nothing else.
- **Gentle help:** a tap on a spot that didn't change gets a soft dotted ring. After three such taps, one change softly glows for a moment. A found change gets a green ring, and a disappeared object (or a moved one's old spot) shows a faint grey ghost of what was there.
- **Colours:** colour changes never go between red and green or blue and purple, the pairs that are hardest to tell apart (also for colour-blind children). Colour and object names are in `src/content/en/memory.ts`.

## Firefly echo
- **Fireflies:** five, in fixed places in a night meadow (a gentle zigzag, about 64 px each, never overlapping). Each has its own note of the C major pentatonic scale (C5 D5 E5 G5 A5, low on the left to high on the right, using the soft triangle `playNote`) and its own soft glow colour, so place and colour alone carry the sequence with sound off.
- **Watching:** the sequence plays only after a tap on Watch (an eye; at L1 the button is just the icon, the word is only in its label). Each glow takes 700 ms: lit for about half a second, then a short dark gap, so the same firefly twice is never confused (and the generator never puts one twice in a row). Watch can be tapped again at any time between plays; it starts the echo over.
- **Echo:** tap the fireflies in the same order. Each tap glows and sounds that firefly. A row of small dots fills in with each tapped firefly's colour, so the child sees how long the sequence is. A miss has no buzzer: after a calm one-second pause the very same sequence plays again, and the child starts the echo from the beginning.
- **Levels:** each puzzle is one sequence. L1: 2–4 glows. L2: 3–6. L3: 5–8 forward, or, in about a third of puzzles, 4–6 to be tapped backwards (the instruction says so, with a back-arrow icon). I kept backwards rounds a little shorter, as backwards recall is harder.
- **Sound:** `SoundPrompt` sits at the top. Nothing plays without a tap; replays after a miss follow the child's tap.
## Letter pond
- **Play:** a picture (or, at L3, a short clue in quotes) sits above a row of empty letter boxes. Tapping a lily pad with the next letter makes the frog hop there and fills the next box. Any pad showing the right letter counts, so double letters (egg, apple) need no special care. A pad with another letter just bobs softly and a calm note says to try another; nothing is lost.
- **Levels:** L1 uses 3-letter words with only their own letters. L2 uses 4–5-letter words plus 2 extra letters. L3 uses 6–7-letter words plus 2 extra letters, with no picture. Extra letters are never letters of the word, so a leftover pad is always clearly unused.
- **Content:** the words and clues live in `src/content/en/words.ts`. Each L1/L2 word has an id that keys its original picture in the game's art; a test checks every id has one.
- **Layout:** pads sit on a nudged 3 × 3 grid inside the pond. Tests check pads never overlap on the smallest phone and stay inside the pond. Pads are 60 px.
- **Letters:** lower-case, as children first learn to read them.

## Rhyme kites
- **Play:** kites with words float in a 3-column sky. Drag a string from one kite to another, or tap one kite and then another (also with the keyboard). If the words rhyme, a coloured string stays tied between them. If not, the string slides softly back as a dashed grey line and a calm note says to try another kite.
- **Levels:** L1 has 3 pairs of short words spelled alike at the end (cat, hat). Ages 5–6 can't read yet, so every L1 kite is bigger and shows a picture of its word, with the word only small underneath; a child can match by saying the pictures aloud. Only the rhyme words marked `pictures` in the data are used at L1, and their pictures are shared with Letter pond's art (`src/games/letter-pond/art.tsx`, the Words picture set), so each word is drawn once. L2 has 4 pairs spelled alike plus one spare kite with no partner; a quiet line under the prompt says so, so the child knows one is left over. L3 has 4 pairs that rhyme with different spellings (blue, shoe); each pair is chosen so the last two letters differ.
- **Unambiguous pairs:** rhyme groups live in `src/content/en/words.ts`, each with a sound. Every pair and the spare come from different groups, and the sounds are all different, so no kite rhymes with a kite outside its pair. Tests check this for every puzzle, and check the data: no repeated words or sounds, same-spelling words end with their own ending and never another group's.
- **Spelling traps at L3:** some kites look alike but don't rhyme (toe and shoe, eight and night). That is on purpose: L3 is about the sound, not the spelling.
- **Colours:** kite colours are decorative and never hint at the pairs.

## Sentence train
- **Play:** an engine pulls a row of empty, numbered carriages; jumbled word carriages wait in the yard below. Drag a word onto a carriage, or tap a word and then a carriage (also with the keyboard). Once the train reads as a sentence it glows, and the finished sentence shows below with its capital letter and full stop.
- **Checking:** a word stays only if some accepted order has it in that carriage and agrees with every word already placed; otherwise it glides back and a calm note says it fits somewhere else. So the child can fill carriages in any order and can never get stuck, and a test makes random allowed moves to confirm every train still ends as a sentence.
- **Picture at L1:** ages 5–6 are only starting to read, so every L1 sentence comes with a picture of what it is about (e.g. "The dog barks." shows the dog), from the shared Words picture set in Letter pond's art. The words on the carriages are the game itself, so they stay; the picture is the help. A still picture shows the subject, not the action.
- **Levels:** L1 has 3–4 words, L2 5–6, L3 7–8. Only L2 keeps the capital letter on the first word and the full stop on the last as clues. L1 and L3 show plain lower-case words ("I" stays a capital) so the shape of a word never gives away its place; at L3 that matters because a word that starts one accepted order sits in the middle of another.
- **Several orders:** each sentence in `src/content/en/words.ts` lists every accepted order in full. Some L3 sentences have two or three (e.g. "After lunch we went to the park." and "We went to the park after lunch."). Sentences were picked so that other sensible orders are rare: no names, and no phrases that could easily move unless that order is listed. Tests check every order uses exactly the same words, word counts per level, that L1/L2 have one order, and that the yard never starts as a finished sentence.
- **Known limit:** sentences that are grammatical but odd ("The mat sleeps on the cat.") are not accepted; the goal is a sentence that makes sense.
## Compass walk
- **Map:** a 5×5 grass map with five landmarks (tree, house, pond, …). North is always at the top, with a compass rose beside the steps. The hidden spot is never under a landmark or on the start.
- **Walking:** the child walks one square at a time by tapping the next square. Only the square in the current step's direction moves the walker; any other square just gets the soft dotted outline and a calm note. Tapping the last footprint steps back one square. When the last step ends, the hidden thing (a kite, a nest or a chest) appears with the glow. I chose guided steps over "tap where you think it ends" because counting square by square is the lesson, and nothing can go wrong.
- **Steps never cross:** the generator rejects routes that leave the map, revisit a square, or undo the previous step (same or opposite direction twice in a row). Tests walk every route square by square.
- **L1:** 2 steps in 4 directions, shown as an arrow plus 1–3 hollow dots that fill in as the child walks. The words ("2 north") are only in aria-labels.
- **L2:** 4 written steps in 4 directions ("3 east"), with small progress dots.
- **L3:** the start is given as a grid reference ("Start at C1"): letters A–E across the top, numbers 1–5 down the side, row 1 at the top (read like a book). The child taps that square first; a wrong square says which square it is ("That is B2"). Then 3 steps in 8 directions, at least one in-between (north-east and so on), 1–2 squares each.
- **Known limit:** at L3 the row-number column takes 20 px, so squares are about 52 px on a 390 px phone instead of 56 px. L1 and L2 squares are 56 px.

## World puzzle
- **Shapes:** every outline is generated by `scripts/world-shapes.mjs` from Natural Earth data (public domain), read from the `world-atlas` package (110m for the world, 50m for Europe). The script projects with `d3-geo` (Equal Earth for the world, azimuthal equal-area centred on Europe), merges countries into continents with `polygon-clipping`, simplifies to about half a pixel, drops specks, and writes `src/games/world-puzzle/shapes.ts` (about 29 kB), which is committed. The app never needs the network or these packages at build time; they are devDependencies used only by the script. Re-run it with `bun scripts/world-shapes.mjs` when the continent lists, the twelve countries or the ocean label spots in `src/content/en/geography.ts` change, or when `world-atlas` is updated.
- **Continents:** the seven-continent model, with countries assigned by UN M49 regions; the Caribbean and Central America count as North America, Turkey, Cyprus, the Caucasus and Kazakhstan as Asia. Russia is split at 60°E (roughly the Urals). French Guiana goes with South America. Oceania is Australia, New Zealand, Papua New Guinea and nearby islands.
- **"Largest countries of Europe":** the twelve largest by total area among countries wholly or mostly in Europe (CIA World Factbook): Ukraine, France, Spain, Sweden, Germany, Finland, Norway, Poland, Italy, United Kingdom, Romania, Belarus. Russia, Turkey and Kazakhstan are left out because most of their land is in Asia. France means metropolitan France; Norway is drawn without Svalbard. The 13th, Greece, is far smaller, so the list is not borderline. Other countries show as plain grey land for context.
- **Puzzles:** a few places are empty in each puzzle and the rest are already coloured in, so a session of 5 covers most shapes without a crowded tray. L1: 3 continents. L2: 2 continents and 3 of the 5 ocean labels (the other two labels are already on the map). L3: 4 of the 12 countries on a map of Europe.
- **Placing:** drag a piece onto the map, or tap it and then tap the map (keyboard: pick a piece, then Tab to a dashed space and press Enter). A piece snaps in when dropped on its own outline, or within about 16 px of it over the sea; on a neighbour's land only a near miss along the border counts. Anything else glides back with "Try another spot." A piece only ever fits its own place, which tests check, along with every home point lying on its own land only and every ocean spot being in open water.
- **Tray:** each piece is scaled to fit a phone-sized tile, so small countries are enlarged in the tray but drop into a true-to-scale outline. L1 tiles show only the shape; L2 and L3 add the name under it. Antarctica is a thin strip in this projection, so its tile is thin too; the tile itself is still a 56 px target.
- **Arctic label:** the Arctic Ocean surrounds the North Pole, which is the flat top edge of an Equal Earth map, so its label sits on that edge.
- **Known limit:** the whole world is only about 320 px wide on a phone, so Europe's outline is about 55 × 35 px. Drops are forgiving (snapping) to make up for it, and tablets get a bigger map.

## Bird's-eye view
- **Objects:** six things (tree, house, car, tent, pond, rock), each drawn twice: from the side and from straight above (a tree is a round crown, a house a two-sided roof, a tent a square with a cross, and so on).
- **Where you stand:** every map has a small eye on one edge with an arrow pointing in, so "from which side" is always shown, not assumed. At L1 and L2 the eye is on the south (bottom) edge, so the scene's left and right match the map's left and right. The maps show the objects in one row.
- **L1:** a scene with 2 things; each wrong map swaps one thing for something not in the scene. Order does not count at L1, so only "which things are there" matters. Everything is pictures; words are only in aria-labels.
- **L2:** a scene with 4 things; all three maps have the same four things. One wrong map is the mirror image (left and right swapped), the other swaps one pair of neighbours (or is another shuffle).
- **L3 (reverse):** a 4 × 4 map with four things, each in its own row and column so every view has a clear left-to-right order, the eye on one side, and a written direction ("Seen from the east"; north is marked on the map). The three side views are what you would see from the stated side and from other sides (or a shuffle). Hidden objects are not modelled: a side view simply lists the things left to right.
- **Exactly one:** tests check over many seeds per level that exactly one choice matches, that the choices are all different, and that the four views of a map follow the rule (facing north from the south, west is on the left; from the east, south is on the left; and so on).
- **Wrong picks** fade softly, and the child can pick again.

## Pixel quilt
Copy a small picture onto a grid by choosing a colour and tapping squares.
- **Targets:** half come from a typed data set of original pixel pictures (`src/games/pixel-quilt/pictures.ts`: heart, tree, boat, owl, rocket, mushroom…, with colour slots a–d), half from a seeded generator of patchwork "quilt blocks" that are symmetric across both middles and both diagonals. Picture colours are picked from the app palette per puzzle and pictures may be flipped left–right. Tests check every target fits its grid, uses only the puzzle's palette, uses every palette colour and can be painted to a solved state.
- **Levels:** L1 6×6 with 2 colours, L2 8×8 with 4 colours, L3 10×10 with 3 colours. At L3 there is no picture: the instructions are coordinates per colour (columns A–J, rows 1–10, shown along the grid edges). Squares in a row are grouped into stretches like "D6–G6" so the list stays short (at most 18 stretches, tested), and each stretch fades once it is painted right.
- **Wrong squares:** any colour can go anywhere; there is no red. An eraser is always in the palette. The puzzle is solved when the grid matches the picture exactly (empty squares included).
- **Touch size (known limit):** cells fill the play area: about 52 px at 6×6, 39 px at 8×8 and 29 px at 10×10 on a 390 px phone, never more than 56 px. To make the small cells comfortable, painting works by tap-and-drag: press on a square and slide, and every square passed is painted (the grid has `touch-action: none`). The keyboard paints a square with Enter or Space.
- **Free mode:** two icon buttons at the top (an eye for copying, a pencil for free painting), no words. Free painting uses the whole six-colour palette on a grid of the level's size. Save keeps up to 12 pictures in `games-pixel-quilt-v1` (newest first); saved data is cleaned on load (wrong sizes, unknown colours, blank pictures and duplicates are dropped). Tapping a saved picture opens it again.
- **Shared bits:** the palette and the tap-and-drag helper live in the pixel-quilt folder and are reused by the other two Art games.

## Mirror half
Half a picture is drawn on a grid beside a dashed mirror line; the child colours the squares of the other half.
- **Levels:** L1 a vertical mirror on 6×6 (left half drawn). L2 8×8 with a vertical or a horizontal mirror. L3 8×8 with either a diagonal mirror (corner to corner; the lower-left triangle and the squares on the line are drawn) or two mirror lines at once (the top-left quarter is drawn and the child fills the other three quarters). I kept L3 at 8×8 so the squares stay big enough to tap.
- **Drawn vs open side:** the drawn side sits on a slightly darker paper and can't be changed; the open side is plain paper. One colour per puzzle.
- **Wrong squares:** tapping any open square colours it, and tapping again clears it. Nothing turns red. The puzzle is solved when the open side matches the mirror image exactly.
- **Generator:** the drawn half is random squares that touch the mirror line somewhere (so the picture joins across it), with 30–65 % of the open side to fill. Tests check, with an independent reflection for every kind, that the target is the exact mirror image of the drawn half, that each open square maps to a drawn square, and that tapping exactly the right squares solves it.
- **Touch size (known limit):** cells are about 52 px at 6×6 and 39 px at 8×8 on a 390 px phone. Tap-and-drag works here too: the first square's new state (on or off) is painted onto every square the finger passes. Keyboard: Enter or Space toggles a square.

## Pattern tiles
Free creation, no levels, nothing to get right. The child draws on one 4 × 4 tile and sees it repeat live as a 4 × 4-tile wallpaper underneath.
- **Brushes:** four shapes, each filling one cell: a square, a dot, a triangle (half a cell) and a quarter circle, in the six app palette colours. A turn button rotates the brush a quarter, and the shape buttons show the current turn, so triangles and quarter circles can point any way. There is also an eraser. Tap a cell to paint it, or drag across cells; Enter or Space paints with the keyboard.
- **Repeats:** three icon buttons, no words: plain repeat (a 2 × 2 squares icon), mirrored repeat (every other copy flipped left–right and top–bottom, the mirror icon) and quarter-turn repeat (in each 2 × 2 block the copies turn 0°, 90°, 180°, 270° around the block's middle, like a pinwheel). Mirrored is the starting choice because it makes the prettiest wallpaper from a first mark.
- **How it is drawn:** each copy of the tile is the same SVG group placed with a flip/turn matrix from the pure `tileMatrix` helper, so the shapes inside also flip and turn. Tests check that every copy lands in its own square, that `sourceCell` inverts the matrix, that plain repeat is unchanged, mirrored repeat reflects across every tile edge and quarter-turn repeat is unchanged by a quarter turn of each 2 × 2 block.
- **Saving:** up to 12 designs (tile and repeat choice) in `games-pattern-tiles-v1`, newest first, shown as small wallpapers; tapping one opens it again. Saved data is cleaned on load (unknown shapes, colours, turns or repeats, wrong sizes, blank tiles and duplicates are dropped); tested.
- **Touch size:** the tile's cells are about 59 px on a phone. The palette and brush rows share the width, so their buttons are 56 px tall but about 45–50 px wide.
## Rhythm rain
A row of big (long) and small (short) raindrops sits in a cloud. The child taps Listen to hear it, then taps it back with two big picture buttons: a big drop and a small drop.
- **Sound:** a soft sine drop at one pitch (C5); a long drop holds about twice as long as a short one. The pattern only plays after a tap on Listen, and the AudioContext is only created inside a tap. The game's own small helper lives in its folder (`audio.ts`), because the shared `playNote` has a fixed length.
- **Silent play:** while the pattern plays, each beat lights up for exactly as long as it sounds, and the drop sizes always show long and short. So the game is the same with sound off.
- **Rests (L2):** the spec gives only two buttons, so rests are part of listening, not tapping. A rest is drawn as a small cloud with no drop, in both the pattern and the answer row, and is skipped over by itself. Rests never come first, last, or two together.
- **L3 hidden:** the eight drops are visible until the first listen ends, then fade to dotted circles 1.2 s later (rests stay as clouds, so the shape of the row is kept). On every later listen each drop shows its size only while it sounds, the visual twin of hearing it. Solving reveals the whole pattern again.
- **Wrong tap:** the slip shows for a moment, the answer row fades softly and clears after 0.7 s, with "Listen again, then try once more." No count of tries.
- **Generator:** L1 3–4 beats, L2 5–6 beats with 1–2 rests, L3 8 beats with at most one rest. Every pattern has both long and short drops and never more than three of one kind in a row. Tests tap every pattern back to solved.
- **Input:** the buttons are disabled while the pattern plays, so sounds never overlap.
- **No words on buttons:** Listen is a speaker icon (a repeat icon once heard) and the answer buttons are a big and a small drop; words live only in aria-labels.

## High or low
Birds sit on a wire. Tapping a bird makes it sing one soft note (the shared `playNote`), and the child moves the birds onto a staircase, lowest note on the bottom-left step.
- **Notes:** two octaves of C major (C4 to C6). L1 has 3 notes at least four scale steps apart, L2 has 4 notes two or three steps apart, L3 has 5 notes one or two steps apart within six steps. Birds never start in order on the wire.
- **Size hint:** at L1 only, the lowest bird is the biggest and the highest the smallest. At L2 and L3 all birds are the same size. Colours are random and say nothing about pitch.
- **Silent play:** every tap shows the bird's song as a wave in a "song window": one more wiggle for each scale step up, so a higher note is a busier wave. The window keeps the last two different birds heard, one above the other, so two songs can be compared side by side, just like hearing two notes in a row. Tests check that sorting by wiggles always gives the right staircase. The wave shows with sound on too.
- **Moving:** drag a bird, or tap it and then a step (also with the keyboard). Dropping onto a taken step swaps the birds; tapping a bird on a step while another is picked does the same. A bird can go back to the wire by dropping it there.
- **Checking:** nothing is judged until every step holds a bird. If the order is wrong, only the birds on wrong steps hop back to the wire after 0.7 s, with "A few birds hopped back. Listen again." Right birds stay.
- **Fit:** five 56 px steps and five 56 px birds fit one row on a 390 px phone with no gap between the wire birds.
- **No words on options:** birds, steps and the wave are all pictures; colour names live only in aria-labels.

## Echo tune
A short tune is drawn as coloured dots on a simple three-line stave. The child taps Listen (a speaker icon, then a repeat icon, always available), then rebuilds the tune by tapping note tiles into the empty places in order.
- **Notes:** a pentatonic set, C4 D4 E4 G4 A4 C5, played with the shared soft triangle `playNote`. D, G and C5 sit on the three lines; C4, E and A in the spaces (C4 just under the bottom line). Each note also has its own colour, always together with its height, never instead of it.
- **Tiles:** each tile is a tiny three-line stave with one dot, so the tiles match the big stave by height. Tiles are the tune's own notes, shuffled, each used once; L2 and L3 add one spare tile that is not in the tune. Tapping a tile plays it and puts it in the first empty place; tapping a placed note takes it back. Tests rebuild every tune from its tiles.
- **Levels:** L1 has 3 notes moving by one step; L2 has 4–5 notes moving by one or two steps; L3 has 6 notes with at least two leaps and one leap of three or more steps. No note repeats straight after itself, so every move is clear.
- **L3 hidden:** the stave shows the dots until the first listen ends, then they fade to dotted circles 1.2 s later. On every replay each dot shows at its height only while it sounds, the visual twin of hearing it, so the game stays solvable with sound off.
- **Silent play:** during every playback the sounding dot grows and gets a soft halo, in time with the notes.
- **Checking:** nothing is judged until every place is full. Then only the notes in wrong places slide back to the tray after 0.7 s, with "A few notes slid back. Listen again." Right notes stay.
- **Known limit:** at L3 the six answer places share one row, so each is about 44 px wide (56 px tall) on a 390 px phone. One row keeps the tune readable left to right; the tray tiles stay 56 px.

## Sound prompt remembers "Not now"
"Not now" on the "Turn on sound?" card is remembered per game until the app is reloaded, so the card doesn't come back with every new puzzle in a session. It is kept in memory only, nothing is saved.

## No repeated puzzles within a session
Each puzzle used to get its own seed, independently. With small pools (an object, a target number, a weather) the same puzzle often came up twice in one session; in Float or sink, 25 of 30 sessions had a repeat. Each game now hands its pure generator to the shell. `sessionSeed()` picks seeds puzzle by puzzle and re-rolls, up to 20 times, any puzzle identical to an earlier one in the same session. The choice is deterministic, so resume and saved progress still land on the same puzzles. A test checks every game and level over 25 sessions and finds no repeats.

## Clock garden
- **Play:** a round garden-bed clock with flowers at the hours and the numbers 1–12. Drag a hand (pointer events, so touch and mouse) and it snaps: the minute hand to 5-minute steps, the hour hand to the nearest whole hour for the current minutes. Like a real clock, turning the minute hand past 12 moves the hour hand on (or back). Each movable hand is also a focusable slider: the arrow keys move the hour hand a whole hour and the minute hand 5 minutes. The puzzle is checked after each release or key press; there is no "check" button and no wrong-answer state, the clock just waits.
- **Grabbing:** touching a hand grabs it; touching elsewhere on the face grabs the hand pointing closest to the finger (near the centre, the short hand wins).
- **L1:** whole hours. Only the short (hour) hand moves; the long hand stays at 12, drawn paler. The target is a small picture clock with its digits ("8:00"), no words.
- **L2:** quarter and half hours. Most puzzles show a digital time to set on the clock. About a third show the clock and ask to pick its digital time from three; the wrong choices are the usual mix-ups (the next or previous hour, swapped hands, half an hour off), and a wrong one just fades.
- **L3:** elapsed time ("It is 11:20. What time will it be in 55 minutes?"). The clock starts at the first time; the child moves it on. Durations are 10 minutes to 2 hours, in 5-minute steps, said as "1 hour and 15 minutes" above an hour. About a third of puzzles start shortly before 12 so the answer passes 12.
- **No digital readout of the hands** while setting, since reading the clock is the point; screen readers get the time as the slider's value text.
- **Tests:** every target and start is a valid time in 5-minute steps and the start is never already the answer; L1 is whole hours, L2 quarters, L3 elapsed; every elapsed answer equals start plus minutes modulo 12 hours (with many puzzles crossing 12, and fixed cases like 11:40 + 35 min = 12:15 and 12:30 + 45 min = 1:15); walking the minute hand step by step reaches each answer; drag snapping and carrying are checked for every 5-minute time.

## My day
- **Play:** drag cards into places (or tap a card, then a place; also with the keyboard). Every place accepts exactly one card. A card that doesn't belong there glides back and a calm note says it goes somewhere else; nothing is lost. When every place is filled the cards glow once.
- **L1:** four picture cards of a day, no words: always wake up first and sleep last, with two of breakfast, lunch, play outside and dinner between, in that order. The four places are numbered 1–4. Pictures carry small time-of-day hints (a low morning sun, a high midday sun, a sunset window, the moon), which helps non-readers without giving the answer away on its own.
- **L2:** a column of five days or months in calendar order, wrapping (Saturday, Sunday, Monday…), with one gap (never the first, so there is always something before it). Three name cards: the missing one and two that are not in the column at all, so only one fits.
- **L3:** half the puzzles put one month from each season into its season (four baskets with a picture and the season's name); the other half ask "What day is 3 days after Thursday?" (2–5 days) or "What month is 4 months after October?" (2–6 months), with the answer and its two near misses (one short, one too far) as cards.
- **Seasons:** the meteorological seasons of the northern hemisphere (spring March–May, and so on, as used by the Met Office), with a source comment. Children in the southern hemisphere would see these differently; the app is in English for Europe for now, so I kept the one table and noted it in the content.
- **Week:** starts on Monday (ISO 8601, as in most of Europe).
- **Content:** event names, day names, month names and the season table live in `src/content/en/everyday.ts`; types in `src/content/everyday.types.ts`. Data tests check every event once in order, 7 unique days, 12 unique months, and every month in exactly one season of three months in a row.
- **Tests:** a brute-force solver tries every way to fill the places and finds exactly one for every puzzle at every level; L1 orders match the content's order of the day and never start solved; L2 rows are true calendar runs and the wrong choices are not in the row; L3 seasons come from the content table and "after" answers wrap past Sunday and December.

## Market list
- **Play:** drag things from the market stall into the basket (or tap a thing, then the basket; also with the keyboard). Tapping a thing in the basket puts it back on the stall; if a stall thing is picked at that moment, the tap counts as a tap on the basket instead, so a child who taps the middle of a full basket never loses something by surprise. The running total ("€3.40 / €5.50") and a soft bar sit above the basket all the time.
- **Never over:** a thing that would take the total past the budget is not taken: it glides back and a calm note says it would go over. The same happens for something the list already has enough of. Nothing is lost and the total never shows more than the budget.
- **L1:** no list (ages 5–6 can't read one). Five things with whole-euro price tags (€1–€3), €5 to spend, and together they always cost more than €5. The child picks any that fit; when nothing left on the stall fits any more, the basket is full and the puzzle is done. Options are pictures with a number price tag only; names are only in aria-labels.
- **L2:** a shopping list of three things (small picture plus name, ticked when in the basket). Each comes in a cheaper and a dearer version (the dearer one wears a small gold rosette), whole euros. The budget always covers all the cheaper ones but never all the dearer ones, so the choice matters; any mix within budget is accepted.
- **L3:** prices with cents, three list things in two versions each, and a fourth thing needed twice with one "2 for" offer (e.g. "2 for €1.60", each €0.90), which the total applies to each pair automatically. The offer price is always more than one and less than two singles, so adding the pair one at a time only ever goes up. The budget is a round 50c amount where one fits between the cheapest and dearest basket.
- **Content:** item names are in `src/content/en/everyday.ts`; each item id has an original picture in `art.tsx`. Prices are made up by the generator, so there are no facts to source.
- **Tests:** at L1 any run of allowed picks ends solved within €5; at L2 and L3 every list can be filled, at least one combination fits the budget and the dearest does not, and every fitting combination can be added in any order without being refused; the offer is applied per pair; random play never goes over or takes more than the list needs.
- **Layout:** at L2–L3 each list thing has its own small stand with its versions side by side (66 px wide cards), wrapping to one stand per row on very narrow phones.

## Life circles
- **Play:** a dotted circle with clockwise arrowheads and 4–6 empty places. The grown-up form sits faintly in the middle, so the child knows whose life it is. Drag stage cards onto the places (or tap a card, then a place; also with the keyboard). A card that doesn't fit glides back with a calm "Try another place". When every place is filled, the circle turns solid green and glows once.
- **No first place:** a circle has no start, so the first card can go anywhere; after that each card must sit in the right place going round clockwise from it (any turn of the cycle counts, counter-clockwise doesn't). The last stage leads back to the first (a butterfly lays eggs).
- **Levels:** L1 is always the butterfly (egg, caterpillar, chrysalis, butterfly), pictures only, names only in aria-labels. L2 is the frog, sunflower or chicken, 4 stages, with a small name under each card picture (ages 7–8 read). L3 tells a cycle in 5–6 stages (e.g. frogspawn, tadpole, tadpole with legs, froglet, frog) plus one wrong card from another animal. A quiet line says "One card belongs to another life"; when the circle is done, it says whose it is ("The chrysalis belongs to the butterfly").
- **Wrong card:** always a stage of another animal's cycle (also for the sunflower), and never an egg, spawn or seed, which could pass for the cycle's own first stage. Tests check it never belongs to the shown cycle and never fits any place.
- **Facts:** stages and cycles are in `src/content/en/nature.ts`, with sources (Butterfly Conservation, Froglife, RHS, BBC Bitesize). Data tests check each 5–6-stage cycle keeps the 4 basic stages in the same order, every stage is used once and has a picture.
- **Sizes:** places are 78 px at 4 stages and 64 px at 5–6, on a 300 px circle; cards are 70–76 px wide.

## Whose tracks?
- **Play:** a panel shows a short trail of four footprints walking up the screen (or, at L3, one leaf or seed), with three picture choices below. A wrong choice softly fades; the right one glows and a short line says what gave it away ("A cat! Four round toes and no claw marks.").
- **Levels:** L1 asks between a duck, a cat and a deer, which leave very different prints, with pictures only (names in aria-labels). L2 asks between a dog, a fox and a cat, which all leave four-toed paw prints; names show under the pictures. L3 shows a leaf or a seed and asks which of three trees (from oak, maple, horse chestnut, birch and beech) it comes from; tree pictures carry their names, as the trees themselves look alike to children.
- **Prints:** original simplified SVG, drawn from the shape data in `src/content/en/nature.ts` (toes, claws, webbing, hoof, outline, size). Duck: three forward toes joined by a web. Deer: two halves making a heart, point forward. Cat: four round toes, no claw marks, small. Dog: four toes with claw marks, biggest. Fox: narrow and oval, front toes further forward, with claws. Prints are drawn roughly to their real relative size, alternate left and right feet, and the duck's feet turn in. A fox walks almost on one line; a duck waddles.
- **Leaves and seeds:** oak (round-lobed leaf, acorn in its cup), maple (five-lobed hand-shaped leaf, a pair of winged seeds), horse chestnut (seven broad leaflets on one stalk, a conker by its spiky case), birch (small toothed triangle leaf, a hanging catkin), beech (oval wavy-edged leaf, three-sided nuts in an open bristly case). The trees: a broad oak, a round maple, a horse chestnut with white flower "candles", a slim white-barked birch and a smooth grey-trunked beech.
- **Screen readers:** the trail's label describes the print ("Webbed feet with three toes."), and each leaf or seed has a description that never names its tree; a data test checks that.
- **Tests:** every puzzle has three different choices and exactly one correct one, and no other choice has the same print data; each level uses its set of animals or trees; trails stay inside their box; bigger feet draw bigger prints.

## Pond dinner
- **Play:** empty places joined by arrows that point to the eater ("is eaten by"). Drag each plant or animal onto a place (or tap it, then a place; also with the keyboard). Plant places show a faint sprout. A wrong place glides the card back with a calm "Who eats whom?". When the chain is full it glows once and reads out below, e.g. "flowers → fly → spider".
- **Levels:** L1 has 3 links (e.g. rose bush → aphid → ladybird, algae → tadpole → fish), pictures only, names in aria-labels. L2 has 4 links (e.g. algae → tadpole → fish → heron, grass → grasshopper → frog → grass snake), with names under the pictures. L3 is a small web: two short chains (a plant and its eater) both lead to one shared animal, which is eaten by a top animal, e.g. grass → grasshopper and flowers → fly, both eaten by the frog, which is eaten by the heron. The two arms may go in either row.
- **L3 question:** once the web is built, a question appears with three answers (more, fewer, the same), each with an arrow or equals icon. Two kinds, both read only from the web's own links: if the animal that leaves was the only one here eating the asked animal, there are more of it ("If the frogs leave, what happens to the flies?" → more flies); if it was the asked animal's only food here, there are fewer ("If the frogs leave, what happens to the herons?" → fewer herons). About 70% of questions are the first kind, which is what the brief asks for. Questions the web alone can't settle (grasshoppers leaving, when frogs also eat flies) are never asked, and plants are never asked about, since real effects there (flies also pollinate flowers) aren't simple. "The same" is always offered but is never the answer; the animal that left fades to a dashed outline. After answering, a line explains why ("Frogs eat flies. With no frogs, more flies are left.").
- **Facts:** every living thing lists what it eats in `src/content/en/nature.ts`, with sources (The Wildlife Trusts, RSPB, Froglife, RHS, Butterfly Conservation). Only well-known links are listed; the fly is drawn as a hoverfly-like fly, which feeds at flowers. Tests check every chain is valid against that data and is the only valid order of its members, every web link is in the data, and every L3 answer follows from the web (fewer predators means more prey). The brief's example "plant → aphid → ladybird → bird" was left out at L2: many birds avoid ladybirds, so I kept rose bush → aphid → ladybird as a 3-link chain.
- **Sizes:** chain places are 72 px (3 links) or 60 px (4 links); web places are 58 px so six fit with their arrows on a 300 px board.
## Planet line-up
- **Facts:** distances, diameters, year lengths and gravity of the eight planets come from the NASA Planetary Fact Sheet and live in `src/content/en/space.ts` with that source. Tests check the data order: planets are listed by distance and farther ones have longer years; the size order is Mercury, Mars, Venus, Earth, Neptune, Uranus, Saturn, Jupiter, with no ties.
- **Play:** numbered dashed places in rows of four (book order: 1–4, then 5–8); in distance puzzles a sun peeks in at the start of the first row. Drag a planet onto a place, or tap the planet and then the place (also with the keyboard). A planet stays only in the place where it belongs; anywhere else it glides back with "Try another place." So every puzzle has exactly one correct order and the child can never get stuck. Tests check strictly increasing keys (no ties) and that each planet fits exactly one place.
- **Levels:** L1 the 4 inner planets by distance, pictures only (names only in aria-labels; the place numbers 1–4 are numbers under 20). L2 all 8 by distance, with names. L3 all 8 either smallest to biggest (each tile also shows its diameter in km, because Venus/Earth and Uranus/Neptune are too close in size to tell apart from a picture) or shortest year first; after the year puzzle a line notes that farther planets have longer years.
- **Sizes:** planets are drawn clearly different in size but not to scale (Jupiter is 29 times as wide as Mercury): a log scale over the puzzle's planets keeps the order and keeps Mercury visible. One quiet line says "Real distances are far, far bigger." (distance puzzles), or gives the true Jupiter-to-Mercury width ratio (size puzzles), or explains that a year is one trip round the Sun (year puzzles).
- **Art:** original flat SVG planets in their familiar colours (grey Mercury, cream Venus, blue-green Earth, red Mars with a polar cap, banded Jupiter with its red spot, Saturn with rings, pale cyan Uranus, deep blue Neptune). Saturn's rings reach slightly past its 64 px tile.

## Day and night
- **Scene:** the Sun at the left edge with soft beams, the Earth in the middle. At L1 and L2 the Earth is seen from above the North Pole (the pole is the white dot in the middle), so spinning is a simple turn. The half facing the Sun is lit; the other half is shaded as night, with the edge exactly through the middle. A small house marks the town.
- **L1:** "Spin the town into day / night", with a sun or moon icon. Drag round the Earth (it follows the pointer round and round), or use the arrow keys (30° a press; the Earth is a focusable slider). Two soft curved arrows show it can spin. The town must be clearly inside the half (at least 15° past the edge) when let go. It always starts well inside the other half. Earth spins counter-clockwise seen from above the North Pole; dragging either way is allowed because it is the child's hand, not a clock.
- **L2:** the orange town faces the Sun (noon) or faces away (midnight), shown by a sky picture in a bubble; the purple town on the opposite side has a "?" bubble. The prompt is shortened to "Noon here. And there?" (5 words) and the full question is in the aria-label. Three picture choices: sun high, sun low at sunset, moon and stars. The opposite side of noon is midnight and vice versa; sunset is a fair distractor and is never right. Spinning is off at L2 so "noon here" stays true. Wrong choices fade softly.
- **L3:** the Earth from the side with its axis tilted 23.4° (data file, NASA Earth Fact Sheet), N and S badges at the poles, and a town at 50° north and 50° south (the example latitude is in the data). "Make summer/winter in the north/south". Drag sideways (toward the Sun leans the North Pole toward it) or press the arrow keys. The tilt is always 23.4°: on letting go the axis settles leaning fully toward or fully away from the Sun, which is what happens at the two solstices; only while dragging does it pass through upright. Each town's circle of latitude is drawn as a line, yellow on the day side and dark on the night side, and two bars of 24 hours show daylight hours from cos H = −tan(latitude)·tan(23.4°): about 16 hours in the hemisphere leaning toward the Sun and 8 in the other (without the extra few minutes the atmosphere adds). Tests check the formula, symmetry (north + south = 24 h) and that summer always means more than 12 hours.
- **Known limit:** this is a picture of the solstices; the equinoxes (equal days everywhere) are not a puzzle.

## Gravity hop
- **Physics:** with the same take-off speed v, a jump rises v²/2g and stays in the air 2v/g, so both height and time are proportional to 1/g. Surface gravity comes from the data file (NASA fact sheets: Earth 9.8, Moon 1.62, Mars 3.7, Jupiter 23.1 m/s²). On screen the Earth jump is 30 px and lasts 0.9 s; every other world is scaled by g(Earth)/g, so the Moon jump is about 181 px and about 5.4 s (a slow, calm jump), Jupiter's about 13 px. Tests check that height × g is constant and the ratios: about 6 times higher on the Moon (9.8/1.62 = 6.05) and about 2.6 times on Mars (9.8/3.7 = 2.65, shown to one decimal as 2.6).
- **Play:** each world is a tall picture (sky, ground, the same small astronaut). The child drags up or down in a picture (or uses the arrow keys on the orange guess marker, a slider) to guess how high the feet will go, then taps the round play button. Every guess is fine: it is never marked right or wrong, it just stays as an orange dashed line to compare with. During the jump each peak is marked with a solid line and a faint astronaut at the top. The answer step comes after the jump; the button can replay the jump.
- **L1:** Earth and the Moon side by side; one of them (the reference) already shows its jump line. The child guesses and watches the other, then answers with arrow pictures (up = higher, down = lower). Both ways round occur. No visible words except the instruction; world names are in aria-labels and the ground shows only a little world picture.
- **L2:** Moon, Mars, Earth and Jupiter in shuffled columns, guessing in all four. After the jump, tap the worlds from the highest jump to the lowest (Moon, Mars, Earth, Jupiter); a correct tap gets a number badge, a wrong one just shows "Look at the lines again." A quiet line says Jupiter has no solid ground, so that jump is make-believe (its gravity is given at the cloud tops).
- **L3:** Earth (with its jump line shown) and the Moon or Mars. After the jump: "How many times higher?" with 3 number choices (e.g. 1.5×, 2.6×, 6×). Wrong choices are at least 1.6 times away from the answer and all under 20; wrong taps fade softly.

## Small puzzle pools and look-alike repeats
- **Same question, new order:** a repeat is now judged the way a child sees it. The same question with its options or tray in another order is the same puzzle (`puzzleKey` sorts every list before comparing), and the session re-rolls it. Where order is the puzzle (a rhythm, a melody) and every candidate shares pieces with an earlier one, the session at least avoids an exact repeat.
- **Short sessions:** some levels have only one or a few possible puzzles: Planet line-up L1 is always the four inner planets, Life circles L1 is always the butterfly, Gravity hop L2 is always the same four worlds. A session there is only as long as the number of different puzzles, then "All done for now", rather than showing the same task again. These levels would benefit from more content later.

## Bridge builder
Two cliffs, a road between them and a cart. The child adds beams under the road so the cart can cross.
- **The rule (pure, `check` in the generator):** the bridge is a graph of joints and beams. It holds if every piece of the road (deck) is there and every deck joint is part of a triangle of built beams. The heavy cart at L3 also needs a second row: every joint of the first row under the road must be part of a triangle that reaches down to the second row. Tests check the rule on hand-built bridges (a road alone, a gap, one joint without a triangle, a downward triangle, a first row only for a heavy cart) and on every generated puzzle.
- **Shape:** the beams all have the same length and make equal-sided triangles hanging under the road (rows of joints, each row half a beam in from the one above), so any beam fits any empty place. The truss hangs below the road so the cart rolls on top without passing through beams.
- **Levels:** L1 a 3-beam road with one empty place and one beam in the pile. L2 a 4-beam road with 6 empty places; the fewest beams that make it hold is 3, and the pile has 5, so 2 are spare. L3 a heavy cart (a cart of stones) and two rows of triangles; 8 empty places, and the pile has exactly the fewest beams needed (4), so where they go matters (tested: some ways of placing them fail). Any arrangement that follows the rule counts, not only the one the generator started from. The generator takes beams away from a full bridge while it still holds, empties some, adds some unneeded empty places, and checks by brute force that the fewest beams needed is exactly 1, 3 or 4.
- **Placing:** drag a beam from the pile onto an empty (dotted) place: it goes to the nearest empty place within half a beam of the drop point. Tapping an empty place (or Tab and Enter) also puts a beam there. A beam the child placed has a thin blue line and is taken back by tapping it.
- **Testing:** the round play button sends the cart. If the bridge holds, the cart rolls slowly across (about 3 s), the picture glows once and the puzzle is solved. If not, the cart rolls to the cliff edge and stops gently, and a calm note says why (a gap in the road, a deck joint needing a triangle, or the second row for the heavy cart); the joints that still need a triangle get a soft dotted ring in `var(--ink-mute)`. Nothing falls.
- **Touch size (known limit):** beams are about 53 px long on a phone and neighbouring places share joints, so each empty place is a 26-unit-wide (about 23 px) band along the beam rather than a 56 px square. Drag-and-drop snaps to the nearest place, which makes up for it; the pile beams and the play button are 56 px or more.

## Tall tower
Drag blocks of different widths onto a building place to stack a tower up to a flag; then a gentle breeze tests it.
- **The rule (pure, `judge` in the generator):** the tower stands if each block's centre is strictly inside the width of the block below, no block is more than 1 unit (`MARGIN`) wider than the one under it, and the heavy block (L3) is one of the bottom two ("low" = bottom two). Narrower on top is always fine.
- **Target:** the flag is at the height of all the blocks together, so every block is used and the breeze comes by itself when the last one is placed. Blocks are 1 or 2 units tall, so the flag is not just a block count.
- **Levels:** L1 three blocks with widths at least 2 units apart, so widest-first is the one standing order (tested). L2 five blocks, two of them narrow (1–2 units, often tall pillars). L3 six blocks with one heavy speckled stone block (with a small weight picture, no words) that is never the widest; widest-first puts it too high, so the child has to think (tested). Tests prove over many seeds that each puzzle has a standing order that reaches the flag, and that the pile never starts in a standing order.
- **Placing:** a dropped block lands on top of the tower with its centre where the finger let go, snapped to half units and kept inside the area. Tap-then-tap or keyboard (pick a block, then the building place) centres it on the block below. The round undo button takes the top block off.
- **Breeze:** wind lines drift across and the tower sways about 2°. A tower that wouldn't stand sways a little more from the lowest problem block up, then settles back exactly where it was; that block gets a soft dotted outline in `var(--ink-mute)` and a calm note says why. Nothing falls. A standing tower glows once and the puzzle is solved.
- **Pile pictures:** pile blocks are drawn at about half size (13 px per unit) so six fit on a phone; each button is at least 56 × 56 px.

## Lever lift
A plank on a pivot with a crate on the left end and a push on the right end. The child moves the pivot so the push can lift the crate.
- **The rule (pure, `lifts` in the generator):** the plank has whole steps 0..n, the crate is on step 0 and the push on step n. With the pivot on step p, the crate lifts if push × (n − p) is more than weight × p. An exact balance does not lift, so the generator avoids balances anywhere on the plank: every spot clearly lifts or clearly doesn't.
- **L1:** a 6-step plank and two dotted pivot spots (pictures only, no numbers or words). Tapping a spot moves the pivot there and the push presses at once. Exactly one spot lifts (tested); the other gives a small wobble and a calm note, and fades as tried.
- **L2:** an 8-step plank, the crate's weight and the push's size shown as numbers, and the distance on each side shown under the plank. The pivot slides by pointer drag (anywhere on the picture) or the arrow keys (Home and End too), always in whole steps; it is a `role="slider"`. The round push button tries it. The pivot starts on a spot that doesn't lift, and some but not all spots lift (tested).
- **L3:** the same plank with three pushes to choose from (small, medium, large, shown as numbers and arrow sizes). It is solved when the crate lifts with the smallest push that can lift it from any spot. Read simply: that push is the smallest one for which some pivot spot works, so the child moves the pivot close to the crate and then finds the push. The small push never works anywhere, so choosing matters; tests check that exactly one push is the smallest that works and that it fails from the starting spot. If a bigger push lifts the crate, it goes up, a note asks "Could a smaller push do it?", and the plank settles back down.
- **Motion:** a lift tips the plank slowly until the push end touches the ground (about 1.3 s), then the picture glows once. A push that can't lift only nudges the plank about 2° and back. Nothing drops or bounces.
- **Touch size:** dragging the pivot works from anywhere on the picture, so the wedge itself needn't be big. L1 spots have 60-unit (about 60 px) circles; buttons are 64 px.

## Startup safety net
A tablet once showed the pages but no working app: the games stayed on their placeholder and the settings button didn't respond. The likeliest cause was a stale offline cache after several updates in a row. A tiny plain-JavaScript guard now loads before the app. If the app hasn't started within 12 s, it clears the offline cache and reloads once. If it still can't start, it shows a small note with the actual error (or the file that failed to load) and the browser name, so a grown-up can report it. The app tells the guard it's running from its first effect.

## Older tablets: lower build target and small polyfills
Some kids' tablets (e.g. Amazon Fire with its own browser) run older browser engines, so the page drew but the games never started. The build now targets Chrome 70 / Safari 12 / Firefox 68 syntax, and a tiny plain-ES5 script in the page head fills in a few newer built-ins (Object.hasOwn, replaceAll, at, flat, fromEntries, queueMicrotask) only where they are missing. Storage reads on the home page are wrapped so a blocked storage can't stop the app.

## Game night (/night): grown-ups' party games on a TV
A separate area for adults, played on one shared screen with one remote. It lives in `src/night/` and the `/night` route, and touches the kids' app in only three places: a quiet "Game night · For grown-ups" card at the very bottom of the home page (opens after a 2 second hold), `/night` in the offline precache (automatic, it is a prerendered page), and the theme script, which keeps `/night` dark. The kids' games, their rules and their storage keys are unchanged; Game night saves under its own key (`night-v1`).
- **One page, no typing.** Every screen and panel (lobby, teams, round setup, games, pause, scores, how-to) is app state on `/night`; the URL never changes. There are no text or number inputs anywhere: names are picked from a list of 24, numbers use plus and minus buttons, choices are pill rows.
- **Back.** One extra history entry with the same URL catches the remote's Back (and Escape, Backspace, GoBack). Back closes the top panel; in a game it opens the pause card; on a finished game it goes to the lobby; on the lobby it asks "Leave game night?". Only "Leave" really leaves (two steps back, or to the kids' home page if /night was opened directly).
- **Focus.** One spatial-navigation system (`useFocusGrid`): arrows move between focusable items in the top layer only, left and right stay within the row, focus is restored to the layer's default whenever it is lost. Each screen marks its most likely next action as the default, so pressing OK repeatedly moves a game forward. Games that need the arrows for themselves (timeline, pin-it, card browsing) take them before focus moves.
- **Resume.** The whole evening (teams, scores, current game, question, used questions, timer) is saved on every change. A reload comes back to the same place with a running timer paused and the pause card open; Resume restarts the timer.
- **Quick start** plays Higher or lower (or the first game that has content) with 10 rounds, mixed topics and mixed difficulty, without changing the remembered setup. From opening /night: OK (Quick start), OK (how-to card, first time only), then the first question is on screen: 2 presses.
- **Setup panel.** Only the rows a game uses are shown. Start is the default focus, so OK starts at once with the remembered choices. The three conversation games (most likely to, would you rather, quiet questions) and Just for fun have no setup and start straight from their card.
- **Difficulty.** Easy and hard pick only those questions; when a topic has too few, medium questions are added, then all. The chosen topic is always kept.
- **No repeats.** Used question and card ids are remembered per pool for the whole evening (and across evenings); a pool is reshuffled only when it is used up.
- **Restart round** on the pause card restarts the current game from its first question, with scores back to where they were when it started.
- **Undo** reverts the last scoring action (score and screen) once, until the next question. Wrong answers are recorded the same way (0 points), so a mis-pressed answer can be undone too. Scores can also be fixed by hand with steppers in the scores panel.
- **New evening** resets scores and how-to cards; teams, settings and used questions are kept, so the next evening starts with fresh questions.
- **Sound** is off by default and switched on the pause card; it covers the soft reveal chime and the last-5-seconds tick.
- **TV layout.** Always dark, sized with viewport units (question text about 4vw, answers up to 8vw, labels at least 1.6vw), all content inside a 5% safe margin. Portrait phones get a calm note to turn the screen or cast.

## Game night trivia: the CSV pipeline
`content/night/questions.csv` is turned into `src/night/content/trivia.json` (and the parked Number rows into `numbers.json`) by `scripts/night/build-questions.mjs`, which runs before every build. Only rows with Status "Checked" are imported; each gets a stable id (FNV-1a hash of topic, type and question). The Source column is kept in the JSON and never shown. Rows that cannot be parsed fail the build with their line numbers. Compare rows the matcher cannot settle go in `COMPARE_OVERRIDES` and doubtful rows in `EXCLUDE`, both in the script; the CSV itself is never edited. When the CSV is missing, the build writes empty lists and the four trivia cards say "Questions coming soon".
- **Compare parsing** splits at the last colon followed by a space (so "3:2" stays whole) and the last " or ". The answer is matched ignoring case, accents and a leading article, then by containment, then by shared key words.

## Game night trivia games
- **Timeline.** One starter card, then 10 cards per game (the rounds setting does not apply, the spec fixes 10). Left and right move the card, OK drops it; teams take turns. Equal years count as right on either side. Cards shrink as the line grows, then the line scrolls to keep the active card centred.
- **Higher or lower** (Compare rows). The options' sides are randomised. Teams take turns, one question each; the streak counts a team's right answers in a row across its own turns.
- **Find the fib.** Each card has one false statement (the "fib", following the topic and difficulty setting) and two unused true statements from the same topic when there are two, else from any topic. Every team picks in turn (its colour shows the picker), then all three details are revealed.
- **Pin it.** An equirectangular world map built at build time from Natural Earth 110m land (public domain), so latitude and longitude map linearly to x and y. Each team aims in turn from the same starting view; other teams' pins stay hidden until the reveal. Arrows accelerate while held; pushing down past the bottom edge of the map reaches the buttons (Drop pin, Zoom in, Zoom out). Closest pin gets 2 points; equal distances (to the km) share them.

## Game night card and act games
- **Decks** are hand-written typed data in `src/night/content/decks/` (English), with tests for counts, unique ids and text, banned-word rules and length limits. They avoid sexual content, humiliation, real named people, and anything about a guest's body, money, religion or politics.
- **Most likely to, Would you rather, Quiet questions** have no setup, no scores and no team bar. OK shows the next card, Left the previous one (in Would you rather the arrows move between the vote steppers instead, so Previous is a button). The deck plays through once without repeats, then the game ends; Quiet questions never ends (Back, then Quit to lobby).
- **Quiet questions** is the calmest screen: one card, three depth pills changed with Up and Down, no timer, no scores, no turn colour.
- **Would you rather** vote counts are optional plus and minus steppers; the split bar appears once there is at least one vote. Votes reset on the next card.
- **City, country, river.** The classic set (city, country, river, name, animal) opens every game; the other 19 sets follow, unused first. Letters never repeat within a game and skip Q, X and Y. The time per letter (60, 90, 120 s) is chosen in the setup panel. After the clock, the host enters each team's points with +5 and +10 steppers; "Add points" is the default button, so a round with no points is one press. Without teams there is nothing to enter.
- **Back to the screen and Act it out** share one engine. A turn starts with a "Go" card (the guesser turns away or the actor comes to look), so the clock never runs while people are getting ready. "Correct" is the default button. Up to 3 skips per turn. The setup's difficulty picks the deck tags. Rounds = turns, rotating through the teams.
- **Five in thirty.** "Good answer" (default) fills a dot; Undo removes the last dot while the clock runs. Five dots end the turn at once. The points (2 for five, 1 for three or four) are added at the end of the turn and can be undone once from the end card.
- **Just for fun** (added at the owner's request): odd, literal descriptions of well-known films to guess, mixed with surprising true facts (two film riddles, then a fact). OK first shows the film, then moves on. No teams, no points, no setup, never shows the score pills' turn colour. It sits in the Act and describe group, which keeps the lobby a tidy 4-4-4 grid.

## Game night, simplified: one trivia screen (supersedes the four Game night sections above)

- The owner tried the 12-game version on a TV and asked for one simple trivia game instead: no teams, no scores, random topics, random questions. The lobby, teams, scores, pause card and all twelve games were removed (they are in git history before this change).
- /night opens straight on a question. "Show answer" reveals it, "Next question" picks another at random from every topic. No question repeats until all have been seen; then the pool starts over. The current question and the seen list are saved, so a reload resumes the same question.
- The pool is every question we have that has a single answer to reveal: all four CSV types (year, compare, true/false, place), the CSV's number rows (parked before, now used), and the 70 hand-written "Guess the film" clues. Fun facts were dropped: they are statements, not questions. The other card decks (most likely to, would you rather, etc.) were removed with their games.
- The questions come from the owner's "Game night question bank" Claude Sheet (330 rows, 30 per topic, all Checked), exported to content/night/questions.csv. All 330 parse: no overrides, no exclusions. Re-export the sheet to that file to update them.
- A number row whose Detail is a list of names rather than a unit (the founders of Apple) shows the number as the answer and the names under it.
- TV browsers (Samsung, LG) turn the remote into a pointer. The highlight now follows the pointer, so OK presses what the glow shows. Arrow keys still work where the browser passes them through.
- Back asks "Leave game night?" with Stay as the default.
