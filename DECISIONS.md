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
A grown-up setting: play time before a rest (Off, 10, 15, 20 or 30 minutes; default 15). Children never see a countdown, so it is not a game timer and does not break the "no timers" rule.
- **What counts:** only time on a visible game screen counts, checked every 5 s. Home, a background tab and a sleeping device don't count, and any gap over 10 s is ignored. The count is stored on this device only.
- **At the limit:** a puzzle in progress is never cut off. When the child taps Next, a calm "Time for a rest" card with the resting-moon picture appears instead of the next puzzle. Drawing and music games have no "next", so a quiet "Time to finish up" note with a moon icon appears, and the rest card follows 2 minutes later, giving time to save the picture.
- **Staying locked:** the home screen shows the rest card instead of the games. Opening a game directly does the same.
- **Unlocking:** only a grown-up can unlock (the owner chose this over a daily reset). Unlocking starts a fresh allowance.
- **Adult check:** unlocking, and changing the limit, both need a press-and-hold of 3 seconds followed by a two-digit sum with a carry (e.g. 27 + 48). The hold is the main barrier for small children; the sum stops most older ones. A wrong answer just shows a new sum.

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

## Home topic chips
With 15 groups the home page is long, so a single row of topic chips (one per group with games) sits under the header and stays pinned while scrolling. Each chip is a 44 px pill, the row scrolls sideways with no visible scrollbar, and a tap scrolls smoothly to the group (a jump with reduced motion). Picking a game is still one tap: every game stays on this one page, and chips only scroll; they never filter, open sub-pages or add steps. The ten new groups come after Create: Words, Geography, Memory, Feelings, Music, Art, Everyday life, Nature, Space, Building.

## Shared pieces for the topic games
- **Sound prompt:** `SoundPrompt` is the one calm "Turn on sound?" card for games marked [sound]. "Yes" turns on the app-wide sound setting inside the tap, so audio may start. Audio never starts without a tap, and every sound game has a visual equivalent.
- **Content folder:** language-dependent content and real-world facts live in `src/content/` (types in `<topic>.types.ts`, English data in `en/<topic>.ts`, each fact with a source comment). Games import only from `~/content`, so a new language is a new folder.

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
