"use strict";

const MAX_EVENTS = 30;
const EVENTS_PER_BOSS = 10;
const MAX_ITEMS = 4;
const MAX_HEALTH = 8;
const RUNE_GLYPHS = ["✦", "◐", "⌁", "⌘"];
const RUNE_NAMES = ["Star", "Moon", "Tide", "Gate"];
const MAZE_DIRECTIONS = [
  { row: -1, col: 0, wall: "top", opposite: "bottom", glyph: "↑", name: "north" },
  { row: 0, col: 1, wall: "right", opposite: "left", glyph: "→", name: "east" },
  { row: 1, col: 0, wall: "bottom", opposite: "top", glyph: "↓", name: "south" },
  { row: 0, col: -1, wall: "left", opposite: "right", glyph: "←", name: "west" }
];

const chapterMap = {
  path: "M140 18 C140 52 76 48 76 90 S202 118 202 156 S84 185 84 225 S178 260 178 297 S140 325 140 350",
  points: [[140, 24], [76, 90], [202, 156], [84, 225], [178, 297], [140, 350]]
};

const chapterOneBosses = [
  { name: "The Archive Warden", glyph: "♜", type: "pattern" },
  { name: "The Floodgate Widow", glyph: "♛", type: "maze" },
  { name: "The Drowned Orchestra", glyph: "♫", type: "memory" }
];

const itemCatalog = [
  { name: "Lucky Thimble", glyph: "♧", effect: "Adds 17% to rare map reward odds.", kind: "luck" },
  { name: "Warden's Bell", glyph: "◉", effect: "Absorbs one boss-trial mistake; ward items stack.", kind: "ward" },
  { name: "Borrowed Minute", glyph: "◷", effect: "Adds 15 seconds to every boss trial.", kind: "time" },
  { name: "Red Thread", glyph: "⌁", effect: "The first mistake in each trial costs no time.", kind: "thread" },
  { name: "Moss Locket", glyph: "❋", effect: "Recover 1 vitality after every 3 events.", kind: "heal" },
  { name: "Glass Eye", glyph: "◉", effect: "Adds 17% to rare map reward odds.", kind: "luck" },
  { name: "Salt Key", glyph: "⚿", effect: "Absorbs one boss-trial mistake; ward items stack.", kind: "ward" },
  { name: "Pocket Sundial", glyph: "◴", effect: "Adds 10 seconds to every boss trial.", kind: "time" }
];

const encounterScenes = [
  {
    title: "The ferryman's toll",
    tag: "A FIGURE IN THE FOG",
    art: "☽",
    paragraphs: ["A boat waits where the street gives way to black water. Its ferryman has no face, only a little brass bell where one ought to be."],
    dialogue: "“One memory to cross. Or one coin, if you have forgotten how to remember.”",
    choices: [
      { title: "Pay 2 shards", detail: "Keep your memories. The ferryman is pleased.", action: "pay" },
      { title: "Give up a little blood", detail: "Lose 1 vitality, gain 3 shards.", action: "blood" },
      { title: "Tell the ferryman a story", detail: "Risk a little; a good tale may earn a charm.", action: "story" }
    ]
  },
  {
    title: "The house that breathes",
    tag: "SOMETHING BEHIND THE WALL",
    art: "⌂",
    paragraphs: ["A narrow house exhales warm air through its keyhole. The wallpaper inside is covered in tiny hand-drawn doors. One of them is moving."],
    dialogue: "“Come in,” whispers the house. “I kept something for you.”",
    choices: [
      { title: "Reach through the keyhole", detail: "A small risk, with a chance of something rare.", action: "reach" },
      { title: "Take the front door", detail: "Trade 1 vitality for a handful of shards.", action: "door" },
      { title: "Leave a flower on the step", detail: "A gentle offering might be returned in kind.", action: "flower" }
    ]
  },
  {
    title: "The drowned orchestra",
    tag: "A SONG BELOW THE STONE",
    art: "♫",
    paragraphs: ["Far beneath the paving, an orchestra plays a waltz in three-four time. The music makes your shadow dance a moment before you do."],
    dialogue: "“Stay for the final measure,” sings a voice, “and you may leave with the tune.”",
    choices: [
      { title: "Listen until the end", detail: "Risk 1 vitality; the melody may reveal a relic.", action: "listen" },
      { title: "Dance with your shadow", detail: "Gain 2 shards if you can keep up.", action: "dance" },
      { title: "Conduct the orchestra", detail: "A bold gesture. The deep may answer.", action: "conduct" }
    ]
  }
];

const chapterTwoRoutes = {
  orchard: {
    name: "The Glass Orchard",
    glyph: "♧",
    cacheGlyph: "❄",
    shrineGlyph: "❋",
    heading: "Where the stars grew.",
    description: "A forest of crystal branches turns in the wind. Every fruit contains a small, sleeping sky.",
    intro: "The first bell breaks the seabed open. Beyond it, a glass forest blooms beneath a cold blue moon.",
    mapTag: "THE ORCHARD REMEMBERS",
    mapTitle: "What will you follow?",
    mapCopy: "The crystal paths split around a silver tree. Something glitters beneath its roots.",
    cacheTitle: "A seed vault, sealed in ice.",
    shrineTitle: "The roots are listening.",
    bossIntro: "Three keepers guard the orchard: redirect a living beam, balance thorn weights, then grow a plant through changing constraints.",
    bosses: [
      { name: "The Glass Stag", glyph: "♘", type: "mirror" },
      { name: "The Thorn Matron", glyph: "♜", type: "balance" },
      { name: "The Starved Gardener", glyph: "♛", type: "cultivate" }
    ],
    ending: "The last crystal cracks. Above the orchard, a new constellation begins to grow.",
    encounters: [
      {
        title: "The astronomer's fruit", tag: "A SKY IN A SEED", art: "✧",
        paragraphs: ["A silver tree offers one perfect fruit. Through its glass skin, a tiny constellation drifts from branch to branch."],
        dialogue: "“It remembers a sky that has not happened yet.”",
        choices: [
          { title: "Trade 2 shards for it", detail: "Pay for the strange fruit.", action: "pay" },
          { title: "Prick your finger on its stem", detail: "Lose 1 vitality for 3 shards.", action: "blood" },
          { title: "Tell it what the sky looked like", detail: "A story might wake something inside.", action: "story" }
        ]
      },
      {
        title: "The pale gardener", tag: "A FIGURE OF FROST", art: "❋",
        paragraphs: ["A gardener with a porcelain face tends a row of glass flowers. Each petal holds a different hour of the night."],
        dialogue: "“Pick only one. The others have already picked you.”",
        choices: [
          { title: "Reach for the blue bloom", detail: "Risk a little; a rare charm may be inside.", action: "reach" },
          { title: "Take the thorn path", detail: "Trade 1 vitality for 2 shards.", action: "door" },
          { title: "Leave a warm breath on the glass", detail: "The gardener may return the kindness.", action: "flower" }
        ]
      },
      {
        title: "The orchard at midnight", tag: "A CHIME IN EVERY BRANCH", art: "♫",
        paragraphs: ["When the wind rises, every crystal branch rings. The notes arrange themselves into a melody you almost recognize."],
        dialogue: "“Stay for the last falling star,” the trees whisper.",
        choices: [
          { title: "Wait for the final note", detail: "Something may fall from the branches.", action: "listen" },
          { title: "Dance beneath the falling glass", detail: "Gather 2 shards from the bright leaves.", action: "dance" },
          { title: "Set the branches ringing", detail: "A bold tune might call up a gift.", action: "conduct" }
        ]
      }
    ]
  },
  choir: {
    name: "The Ashen Choir",
    glyph: "♫",
    cacheGlyph: "♨",
    shrineGlyph: "♩",
    heading: "A hymn made of cinders.",
    description: "A cathedral burns without flame. Its choir sings from behind a wall of warm, black glass.",
    intro: "A second bell answers from below. The stair opens into a cathedral built from cooled fire.",
    mapTag: "THE CHOIR IS AWAKE",
    mapTitle: "Which note will you follow?",
    mapCopy: "Three passages hum in different keys. One of them is singing your name.",
    cacheTitle: "A reliquary beneath the soot.",
    shrineTitle: "The silence has a pulse.",
    bossIntro: "Three voices guard the cathedral: balance a dissonant chord, tune a choir with limited measures, then reflect the final verse through glass.",
    bosses: [
      { name: "The Cinder Cantor", glyph: "♬", type: "balance" },
      { name: "The Ash Conductor", glyph: "♜", type: "cultivate" },
      { name: "The Unfinished Hymn", glyph: "♛", type: "mirror" }
    ],
    ending: "The final note rises through the stone. The cathedral's dark windows fill with dawn.",
    encounters: [
      {
        title: "The cantor with no mouth", tag: "A VOICE IN THE WALL", art: "♫",
        paragraphs: ["A voice slips through the cracks in the black glass. It knows the tune you hummed as a child, but it has forgotten the words."],
        dialogue: "“Give me a word, and I will give you back its echo.”",
        choices: [
          { title: "Offer 2 shards for the echo", detail: "Make a quiet bargain.", action: "pay" },
          { title: "Offer a drop of blood", detail: "Lose 1 vitality; gain 3 shards.", action: "blood" },
          { title: "Teach it a new verse", detail: "A kind story may earn a relic.", action: "story" }
        ]
      },
      {
        title: "The choir of one", tag: "ONE SHADOW, MANY VOICES", art: "◖",
        paragraphs: ["A long shadow conducts an empty nave. When it turns, every pew answers with a different voice."],
        dialogue: "“The next verse is yours,” they sing.",
        choices: [
          { title: "Reach for the conductor's baton", detail: "A risk, with a chance of rare treasure.", action: "reach" },
          { title: "Cross the nave by the cinder aisle", detail: "Lose 1 vitality and find 2 shards.", action: "door" },
          { title: "Leave a candle at the altar", detail: "A small kindness may be returned.", action: "flower" }
        ]
      },
      {
        title: "The last rehearsal", tag: "A SONG THAT BURNS SLOWLY", art: "♬",
        paragraphs: ["A score lies open on a lectern. Its last page is blank, though the ink is still warm."],
        dialogue: "“We cannot finish it without you.”",
        choices: [
          { title: "Listen for the missing measure", detail: "The silence may hide a gift.", action: "listen" },
          { title: "Tap out a rhythm on the rail", detail: "Find 2 shards in the ringing metal.", action: "dance" },
          { title: "Conduct the unseen choir", detail: "Answer the music with your own.", action: "conduct" }
        ]
      }
    ]
  }
};

const chapterOneSceneBases = [
  ...encounterScenes,
  { title: "The mapmaker's cell", tag: "A MAP THAT MOVES", art: "⌖", paragraphs: ["A mapmaker draws streets that appear only when nobody watches. One route ends at a door marked with your handwriting."], dialogue: "“Which place are you trying to forget?”", choices: encounterScenes[0].choices },
  { title: "The bell foundry", tag: "A HAMMER IN THE DEEP", art: "♨", paragraphs: ["A foundry glows beneath the waterline. The smith strikes a bell that gives off no sound, only ripples."], dialogue: "“Every silence has a shape. Choose one.”", choices: encounterScenes[1].choices },
  { title: "The ragpicker's garden", tag: "FLOWERS OF LOST THINGS", art: "❋", paragraphs: ["A gardener grows flowers from buttons, letters, and scraps of old maps. One bloom turns toward your shadow."], dialogue: "“It knows what you left behind.”", choices: encounterScenes[2].choices },
  { title: "The submerged market", tag: "A BARGAIN BELOW", art: "◇", paragraphs: ["Stalls line a flooded arcade. The merchants trade in small, ordinary things that should not be missed."], dialogue: "“Nothing costs what it says on the tag.”", choices: encounterScenes[0].choices },
  { title: "The unlit station", tag: "THE TRAIN THAT WAITS", art: "⌁", paragraphs: ["A train idles at a station with no tracks. Every carriage window shows a different hour of the night."], dialogue: "“The next stop is yours to name.”", choices: encounterScenes[1].choices },
  { title: "The flooded library", tag: "BOOKS THAT BREATHE", art: "▤", paragraphs: ["Books drift between the shelves like pale fish. One opens itself and releases a warm breath."], dialogue: "“Read only what you can bear to keep.”", choices: encounterScenes[2].choices },
  { title: "The stair beneath the river", tag: "DOWN IS NOT ALWAYS DOWN", art: "↓", paragraphs: ["A narrow stair descends through a river without getting wet. Footsteps climb toward you from far below."], dialogue: "“Someone is coming back.”", choices: encounterScenes[0].choices }
];

const orchardSceneBases = [
  ...chapterTwoRoutes.orchard.encounters,
  { title: "The star gardener", tag: "A SKY IN THE SOIL", art: "✧", paragraphs: ["A silver gardener plants tiny constellations in the dark earth. One seed is still warm from the sky."], dialogue: "“It fell upward. Help me understand why.”", choices: chapterTwoRoutes.orchard.encounters[0].choices },
  { title: "The mirror pond", tag: "REFLECTIONS IN BLOOM", art: "◉", paragraphs: ["A pond reflects a summer orchard though frost covers every bank. Your reflection is already tending the trees."], dialogue: "“It has been waiting longer than you.”", choices: chapterTwoRoutes.orchard.encounters[1].choices },
  { title: "The frost nursery", tag: "TENDER THINGS IN ICE", art: "❄", paragraphs: ["Glass seedlings line a nursery beneath the roots. Each one contains a different remembered voice."], dialogue: "“Choose gently; they are learning to wake.”", choices: chapterTwoRoutes.orchard.encounters[2].choices },
  { title: "The broken sundial", tag: "NOON AT MIDNIGHT", art: "◷", paragraphs: ["A sundial stands under a moonless sky. Its shadow points toward a fruit that has not grown yet."], dialogue: "“Time is another kind of weather.”", choices: chapterTwoRoutes.orchard.encounters[0].choices },
  { title: "The glass beekeeper", tag: "HONEY OF STARS", art: "♧", paragraphs: ["A beekeeper tends crystal hives. The bees return with flecks of starlight caught in their wings."], dialogue: "“They remember every flower they have lost.”", choices: chapterTwoRoutes.orchard.encounters[1].choices },
  { title: "The root cathedral", tag: "BRANCHES BELOW", art: "♜", paragraphs: ["Roots arch overhead like the beams of a chapel. A single fruit hangs where an altar should be."], dialogue: "“It is not yours until you decide what to give.”", choices: chapterTwoRoutes.orchard.encounters[2].choices },
  { title: "The orchard's edge", tag: "THE LAST TREE", art: "♧", paragraphs: ["At the orchard's edge, one ordinary tree grows without glass or frost. Its leaves tremble although there is no wind."], dialogue: "“Some things survive by being forgotten.”", choices: chapterTwoRoutes.orchard.encounters[0].choices }
];

const choirSceneBases = [
  ...chapterTwoRoutes.choir.encounters,
  { title: "The cinder organ", tag: "A BREATH OF EMBERS", art: "♬", paragraphs: ["An organ of black iron breathes warmth into an empty chapel. One key is still glowing."], dialogue: "“Play the note you have been avoiding.”", choices: chapterTwoRoutes.choir.encounters[0].choices },
  { title: "The ember balcony", tag: "ABOVE THE NAVE", art: "♨", paragraphs: ["A balcony overlooks a choir of empty chairs. Their shadows sway together as if listening."], dialogue: "“They know the song. They need a singer.”", choices: chapterTwoRoutes.choir.encounters[1].choices },
  { title: "The reliquary of names", tag: "A NAME IN EVERY BOX", art: "⚿", paragraphs: ["Small boxes are stacked behind black glass. Each one hums with a name no one speaks aloud."], dialogue: "“You may borrow one. You must return it changed.”", choices: chapterTwoRoutes.choir.encounters[2].choices },
  { title: "The soot balcony", tag: "ASHES IN THE AIR", art: "◖", paragraphs: ["Soot gathers on the rail in the shape of a handwritten score. A warm gust erases the final bar."], dialogue: "“Finish it before the room forgets.”", choices: chapterTwoRoutes.choir.encounters[0].choices },
  { title: "The bellows room", tag: "THE CATHEDRAL BREATHES", art: "♨", paragraphs: ["Great bellows pump air through the cathedral walls. With every breath, the stained glass changes color."], dialogue: "“What should the next breath carry?”", choices: chapterTwoRoutes.choir.encounters[1].choices },
  { title: "The cantor's shadow", tag: "A VOICE WITHOUT A BODY", art: "◖", paragraphs: ["A shadow stands alone at the lectern. Its mouth moves, but the sound comes from somewhere behind you."], dialogue: "“Do not turn around until the verse is done.”", choices: chapterTwoRoutes.choir.encounters[2].choices },
  { title: "The last rehearsal room", tag: "ONE MORE MEASURE", art: "♫", paragraphs: ["Music stands fill a narrow room. Every score is blank except for a note written in warm ash."], dialogue: "“This one belongs to you.”", choices: chapterTwoRoutes.choir.encounters[0].choices }
];

const encounterSceneVariations = {
  sunken: [
    { title: "A Ticket for Yesterday", tag: "THE PAST COLLECTS FARE", paragraph: "A paper ticket appears, already stamped for a journey you have not taken. It bears tomorrow's date.", dialogue: "Travel light. The past charges for every bag." },
    { title: "The Unclaimed Shadow", tag: "SOMETHING WALKS ALONE", paragraph: "A shadow detaches from the wall and steps aside, making room for someone who is not there.", dialogue: "Do not follow the one that looks like you." },
    { title: "Rain from an Empty Sky", tag: "A WEATHER OF ITS OWN", paragraph: "A handful of cold rain falls indoors. Each drop leaves a tiny silver footprint on the floor.", dialogue: "The clouds are closer than they look." },
    { title: "A Name in the Bell", tag: "THE SOUND KNOWS YOU", paragraph: "A name rings from the metal, though nobody has touched it. The echo waits for you to answer.", dialogue: "You can keep it, if you can carry it." },
    { title: "The Door Between Heartbeats", tag: "ONE MOMENT WIDE", paragraph: "A door appears only when the room goes quiet. Its handle turns with the rhythm of your pulse.", dialogue: "Hurry. It closes when you remember yourself." }
  ],
  orchard: [
    { title: "A Fruit Opens at Midnight", tag: "A SMALL SKY WAKES", paragraph: "A crystal fruit splits along a seam of blue light. Inside, a tiny constellation rearranges itself into a path.", dialogue: "The stars have been waiting for a witness." },
    { title: "The Frost Turns Back", tag: "WINTER IN REVERSE", paragraph: "Frost retreats from a branch, leaving green leaves in its wake. One leaf falls upward and disappears.", dialogue: "The season is trying to tell you something." },
    { title: "A Star Falls Upward", tag: "THE SKY BELOW", paragraph: "A bright seed drops from the soil and rises through the canopy. Its light follows you like a curious animal.", dialogue: "Do not teach it to be afraid." },
    { title: "The Branches Change Places", tag: "A FOREST REARRANGES", paragraph: "The paths shift while you watch. The tree you left behind now stands ahead, bearing a fruit shaped like a key.", dialogue: "The orchard is learning your footsteps." },
    { title: "A Seed Remembers Fire", tag: "A WARMTH IN WINTER", paragraph: "A blackened seed glows beneath the snow. When you touch it, a summer afternoon returns for a breath.", dialogue: "Some endings are only buried." }
  ],
  choir: [
    { title: "A Note with No Singer", tag: "THE AIR IS LISTENING", paragraph: "A single note rises from the empty nave. Dust trembles on every pew, but no one is there to sing.", dialogue: "Give the silence a word to hold." },
    { title: "The Ash Falls Upward", tag: "THE FIRE REMEMBERS", paragraph: "Ash lifts from the floor and gathers into a shape like a small bird. It beats its wings without making a sound.", dialogue: "It knows the way out. It has forgotten why." },
    { title: "A Voice Behind the Wall", tag: "A VERSE IN STONE", paragraph: "A voice hums behind the black glass. It stops whenever you approach, then resumes from somewhere closer.", dialogue: "You already know the next line." },
    { title: "The Last Page Writes Itself", tag: "INK OF EMBERS", paragraph: "An empty score fills with notes in glowing ash. The final bar stays blank, waiting for your hand.", dialogue: "Finish what the first voice began." },
    { title: "The Bell Rings in Silence", tag: "A SOUNDLESS CHIME", paragraph: "The cathedral bell swings without a sound. Every candle leans toward it, as if listening for a secret.", dialogue: "The quiet is not the same as peace." }
  ]
};

function buildEncounterScenePool(bases, variations) {
  return bases.flatMap((base, baseIndex) => variations.map((variation, variationIndex) => ({
    sceneNumber: baseIndex * variations.length + variationIndex + 1,
    title: `${variation.title} — ${base.title}`,
    tag: `${base.tag} · ${variation.tag}`,
    art: base.art,
    paragraphs: [...base.paragraphs, variation.paragraph],
    dialogue: `“${variation.dialogue}” ${base.dialogue}`,
    choices: base.choices
  })));
}

const chapterOneEncounterPool = buildEncounterScenePool(chapterOneSceneBases, encounterSceneVariations.sunken);
chapterTwoRoutes.orchard.encounters = buildEncounterScenePool(orchardSceneBases, encounterSceneVariations.orchard);
chapterTwoRoutes.choir.encounters = buildEncounterScenePool(choirSceneBases, encounterSceneVariations.choir);

const additionalRouteChoices = [
  { title: "Make a quiet bargain", detail: "Spend 2 shards; if you lack them, lose 1 vitality.", action: "pay" },
  { title: "Tell a story and trust your luck", detail: "A story may find a rare relic; otherwise gain 2 shards.", action: "story" },
  { title: "Take the offered breath", detail: "Recover 1 vitality.", action: "flower" }
];

function buildChapterRoute(blueprint) {
  const { locations, variations, ...route } = blueprint;
  const bases = locations.map(([title, tag, paragraph, dialogue]) => ({
    title,
    tag,
    art: route.glyph,
    paragraphs: [paragraph],
    dialogue: `“${dialogue}”`,
    choices: additionalRouteChoices
  }));
  return { ...route, encounters: buildEncounterScenePool(bases, variations) };
}

const chapterThreeRoutes = {
  clockworkSea: buildChapterRoute({
    name: "The Clockwork Sea",
    heading: "The tide has been wound too tight.",
    description: "A mechanical ocean turns beneath a sky of brass.",
    intro: "You step through the chapter-mark and hear a whole sea ticking beneath your feet. Here, every wave arrives by appointment.",
    mapTag: "THE WOUND TIDE",
    mapTitle: "The Clockwork Sea",
    mapCopy: "Gears turn below the black water.",
    cacheTitle: "A brass tide-cache",
    shrineTitle: "The stillwater dial",
    bossIntro: "Three keepers guard the sea's impossible mechanism: mesh a gear train, bid for the exact pearl weight, then regulate a pressure chamber.",
    glyph: "⚙",
    cacheGlyph: "⚙",
    shrineGlyph: "◷",
    challengeTheme: "generic",
    bosses: [
      { name: "The Tidemaker's Engine", glyph: "⚙", type: "gearchain" },
      { name: "The Pearl Court", glyph: "♙", type: "pearlbid" },
      { name: "The Leviathan Maze", glyph: "♜", type: "pressure" }
    ],
    ending: "The last gear slips free. For the first time, the sea chooses its own direction.",
    locations: [
      ["Clockface Pier", "A TICKING HORIZON", "The pier's boards shift by one minute whenever a wave touches them.", "The tide is early, but the clock insists it is late."],
      ["The Tidal Gears", "A TURNING CURRENT", "Enormous brass teeth mesh beneath the water, carrying small boats in circles.", "Nothing turns alone down here."],
      ["Drowned Lighthouse", "A LANTERN BELOW", "Its lamp shines through the waves and paints a road across the seabed.", "Follow the light before it remembers the shore."],
      ["The Brass Reef", "A SHIPWRECK GARDEN", "Coral grows in perfect spirals around the ribs of a sunken vessel.", "The sea has learned to make clocks from bone."],
      ["Engine Room Nine", "PRESSURE AND STEAM", "A hatch opens onto a dry chamber where the ocean beats against the walls.", "One more turn should hold it."],
      ["The Bell Buoy", "A SOUND UNDERWATER", "A buoy rings below the surface; the sound arrives before the bell moves.", "You heard this yesterday. You have never been here."],
      ["Silt Observatory", "THE DEEP MEASURED", "Brass telescopes point down at a field of stars buried in the mud.", "The map says the sky is underneath us."],
      ["Kelp Archive", "THE SEA KEEPS TIME", "Bundles of kelp are tied with numbered ribbons, each one older than the last.", "Borrow a minute, but return it changed."],
      ["The Tidewheel", "A WHEEL WITHOUT A HAND", "A vast wheel turns as the tide retreats, though no current reaches it.", "The mechanism is waiting for a name."],
      ["Seafloor Station", "A FINAL PLATFORM", "A platform rises from the seabed and stops just short of the surface.", "The next wave will not come from above."]
    ],
    variations: [
      { title: "High Tide at Low Moon", tag: "THE WATER CLIMBS", paragraph: "Water climbs the walls in a perfect square, stopping at the height of your knees.", dialogue: "The moon has been set one notch too low." },
      { title: "The Compass Spins Backward", tag: "NORTH UNMADE", paragraph: "Every compass needle turns toward the place you just left.", dialogue: "Going back is still a direction." },
      { title: "A Current Without Water", tag: "THE INVISIBLE PULL", paragraph: "A steady current pushes through the dry air and carries a trail of bubbles.", dialogue: "Something is swimming through the hour." },
      { title: "The Borrowed Hour", tag: "TIME ON LOAN", paragraph: "A pocket watch offers you an hour, then asks what you will give it to forget.", dialogue: "No loan survives the final bell." },
      { title: "The Last Wave", tag: "A SEA HELD STILL", paragraph: "The ocean freezes in the shape of a curling wave, glittering like cut glass.", dialogue: "Decide what should happen when it falls." }
    ]
  }),
  quietRepublic: buildChapterRoute({
    name: "The Quiet Republic",
    heading: "Every law begins as a whisper.",
    description: "A silent city debates whether anyone is still listening.",
    intro: "Beyond the next chapter-mark, a republic holds its meetings without speaking. The streets are full of arguments that have nowhere to go.",
    mapTag: "THE UNSPOKEN CITY",
    mapTitle: "The Quiet Republic",
    mapCopy: "A city votes in the spaces between words.",
    cacheTitle: "The sealed ballot box",
    shrineTitle: "The listening chamber",
    bossIntro: "Three civic offices remain open: allocate a ballot, find the false census record, then assemble the city's unheard sentence.",
    glyph: "▤",
    cacheGlyph: "▣",
    shrineGlyph: "◌",
    challengeTheme: "generic",
    bosses: [
      { name: "The Unanimous Voice", glyph: "♜", type: "ballot" },
      { name: "The Census Keeper", glyph: "▤", type: "ledger" },
      { name: "The Blank Speaker", glyph: "◐", type: "sentence" }
    ],
    ending: "The republic speaks at last—not in unison, but in a hundred separate voices.",
    locations: [
      ["Mute Square", "A GATHERING WITHOUT WORDS", "Citizens fill the square and trade folded notes beneath a statue with no face.", "The meeting has been called to order."],
      ["The Empty Senate", "SEATS FOR EVERYONE", "Each chair bears a name, though no one remembers who was elected to sit there.", "The empty seats are listening."],
      ["Paper Tower", "A CITY OF PETITIONS", "Petitions climb the tower in long white ribbons and disappear through its roof.", "Someone has asked for the right to ask."],
      ["Bell-less School", "A LESSON IN SILENCE", "Children point to words on a slate, then erase them before the teacher can read.", "The answer is not the same as a voice."],
      ["Census Hall", "WHO IS COUNTED", "An endless ledger records every person who has ever been left out.", "There is still room on the page."],
      ["The Silent Orchard", "FRUIT OF THE DEBATE", "Pale fruit hangs from trees planted in neat rows between the courthouse columns.", "Choose carefully; the trees remember votes."],
      ["Unsent Letter Post", "A MESSAGE WAITING", "Thousands of letters sit sorted by destination, all addressed to the same person.", "You can deliver one without opening it."],
      ["The Listening Wall", "THE CITY'S EAR", "A stone wall bends inward as if it were trying to catch the other side of a conversation.", "It heard you before you arrived."],
      ["Assembly Steps", "A PLACE TO STAND", "The steps are worn smooth by people who climbed them and never took the floor.", "There is no rule against beginning."],
      ["The Unspoken Market", "A TRADE OF SIGNS", "Vendors exchange bright tokens with their hands; every bargain is kept exactly.", "Silence has its own currency."]
    ],
    variations: [
      { title: "A Law with No Words", tag: "THE RULE APPEARS", paragraph: "A fresh rule is carved into the courthouse door, but the letters vanish when read aloud.", dialogue: "Obeying is not the same as agreeing." },
      { title: "A Voice in the Margin", tag: "INK THAT ANSWERS", paragraph: "A small note appears beside your name in the ledger, written in your own hand.", dialogue: "You left this here for yourself." },
      { title: "The Vote of One", tag: "THE COUNT IS CLOSE", paragraph: "A ballot box tips toward you, waiting for a single mark to settle the city.", dialogue: "A choice can be quiet and still be heard." },
      { title: "A Name Deleted Twice", tag: "THE MISSING CITIZEN", paragraph: "Someone's name has been erased from every sign, then carefully written back in the dust.", dialogue: "The city remembers what it was told to forget." },
      { title: "The Quiet Breaks", tag: "A CRACK IN THE HUSH", paragraph: "A laugh escapes from a shuttered room and rolls down the street like a bright marble.", dialogue: "No one is punished for being glad." }
    ]
  })
};

const chapterFourRoutes = {
  paleCircus: buildChapterRoute({
    name: "The Pale Circus",
    heading: "The show has outlived its audience.",
    description: "An empty big top keeps performing for the seats.",
    intro: "The fourth chapter-mark opens beneath a striped tent. The orchestra is tuning, the stands are empty, and your name is already on the program.",
    mapTag: "THE NEVER-ENDING SHOW",
    mapTitle: "The Pale Circus",
    mapCopy: "Every act waits for an audience of one.",
    cacheTitle: "The ringmaster's trunk",
    shrineTitle: "The tent of intermission",
    bossIntro: "Three acts remain: choose safe trapdoors, keep the rhythm, and calculate the acrobat's landing.",
    glyph: "✦",
    cacheGlyph: "✧",
    shrineGlyph: "☼",
    challengeTheme: "generic",
    bosses: [
      { name: "The Ringmaster's Labyrinth", glyph: "♜", type: "trapdoors" },
      { name: "The Three-Headed Audience", glyph: "♛", type: "rhythm" },
      { name: "The Final Acrobat", glyph: "✦", type: "trajectory" }
    ],
    ending: "The tent folds itself into a single white rose. Somewhere, an audience applauds.",
    locations: [
      ["The Ticket Arch", "ADMIT ONE", "A ticket tears itself from a roll and bears the date of tomorrow's show.", "The seat is waiting in the front row."],
      ["The Empty Big Top", "THE LIGHTS ARE UP", "A single spotlight follows you around the ring, even when you stand still.", "The show begins when you look away."],
      ["The Mirror Wagon", "A FACE IN EVERY GLASS", "Mirrors line a painted wagon; one reflection bows while the others watch.", "It is practicing your entrance."],
      ["The Tightrope Walk", "A LINE ABOVE THE DARK", "A rope crosses the tent from nowhere to nowhere, taut as a held breath.", "The fall is part of the act."],
      ["The Paper Menagerie", "ANIMAL BALLOONS", "Paper lions and blue elephants circle the tent on strings that reach the ceiling.", "They are not tied to anything."],
      ["The Prop Master's Den", "EVERYTHING IN ITS PLACE", "A table holds a key, a mask, and a knife, each labeled with a different version of your name.", "Choose the prop that knows you."],
      ["The Painted Tunnel", "THE EXIT ACT", "A painted door at the end of the tunnel opens onto a painted sky.", "The scenery is thinner than it looks."],
      ["The Clown's Dressing Room", "A SMILE LEFT BEHIND", "A cracked mirror wears a red smile; the rest of the room is spotless.", "The joke is almost over."],
      ["The Animal Cage", "A CAGE WITHOUT BARS", "A brass hoop stands upright in the ring. Something inside it paces in a perfect circle.", "It has learned the shape of a door."],
      ["The Last Balcony", "SEAT NUMBER ONE", "One seat hangs above the ring, draped in velvet and dust.", "The curtain will not fall until you do."]
    ],
    variations: [
      { title: "The Unscheduled Act", tag: "A CHANGE OF PROGRAM", paragraph: "The program turns to a blank page and writes your next move before you make it.", dialogue: "Improvisation is the oldest trick." },
      { title: "Applause from Above", tag: "THE RAFTERS ANSWER", paragraph: "The empty seats erupt in applause, one row at a time, moving closer to the ring.", dialogue: "Take your bow while you can." },
      { title: "The Painted Exit", tag: "SCENERY IN MOTION", paragraph: "The painted door swings open and a real breeze carries the smell of rain inside.", dialogue: "The outside is part of the show too." },
      { title: "The Missing Clown", tag: "A PLACE IN THE CAST", paragraph: "A costume waits on a hook, still warm, with a note pinned inside the collar.", dialogue: "You know the line they forgot." },
      { title: "The Final Rehearsal", tag: "EVERYTHING REPEATS", paragraph: "The ring resets itself around you, but one small prop has been moved.", dialogue: "The difference is where the truth hides." }
    ]
  }),
  rootlessKingdom: buildChapterRoute({
    name: "The Rootless Kingdom",
    heading: "The crown has nowhere to grow.",
    description: "A forest kingdom drifts above soil it has forgotten.",
    intro: "At the fourth chapter-mark, a kingdom hangs in the air by its oldest promises. Its gardens are alive; its roots have nowhere to go.",
    mapTag: "THE FLOATING COURT",
    mapTitle: "The Rootless Kingdom",
    mapCopy: "A green kingdom drifts above the earth.",
    cacheTitle: "The crown's seed vault",
    shrineTitle: "The gardener's rest",
    bossIntro: "Three powers contend for the kingdom's future: graft a living path, rank the court's edicts, then track the rootless stag.",
    glyph: "♧",
    cacheGlyph: "❋",
    shrineGlyph: "❋",
    challengeTheme: "generic",
    forceNames: ["CROWN", "BLOOM", "ROOT"],
    forceActions: ["prune", "graft", "plant"],
    bosses: [
      { name: "The Crown Beneath the Bark", glyph: "♛", type: "graft" },
      { name: "The Thorn Chancellor", glyph: "♜", type: "edict" },
      { name: "The Rootless Stag", glyph: "♧", type: "tracking" }
    ],
    ending: "The kingdom touches the earth. Its first new root makes no sound at all.",
    locations: [
      ["The Hanging Gate", "A KINGDOM IN THE AIR", "The gate is held open by ivy, though no wall continues beyond it.", "A guest may enter without belonging."],
      ["The Rootless Orchard", "FRUIT ABOVE THE SOIL", "Trees grow in floating beds, their roots reaching down toward a world they cannot touch.", "The roots are searching for a promise."],
      ["The Court of Leaves", "A GREEN AUDIENCE", "The royal court is assembled from leaves that turn to face whoever speaks.", "The throne has been empty for a season."],
      ["The Seed Vault", "A FUTURE IN A JAR", "Thousands of seeds rest in glass jars, each labeled with a place that no longer exists.", "Some names can be planted again."],
      ["The Moss Bridge", "A SOFT CROSSING", "Moss has woven itself between two drifting islands, one strand at a time.", "Do not ask what holds it."],
      ["The Stag's Garden", "ANTLERS IN THE VINES", "A trail of hoofprints crosses a garden where every flower faces the dark.", "The keeper has already seen you."],
      ["The Fallen Library", "BOOKS TAKE ROOT", "Books grow from the branches, their pages filled with maps of vanished forests.", "The oldest map is still changing."],
      ["The Thorn Court", "A SHARP KINDNESS", "A hedge has grown around the council chamber, leaving one narrow door open.", "A boundary can be an invitation."],
      ["The Orchard Lift", "A BASKET DESCENDS", "A wooden lift hangs from a branch and lowers toward the unseen ground.", "Someone below is pulling the rope."],
      ["The Crown Canopy", "THE HIGHEST BRANCH", "A crown rests in the highest tree, balanced on a twig that should not hold it.", "It is lighter than the choice."]
    ],
    variations: [
      { title: "The Seed That Remembers", tag: "A SMALL GREEN MEMORY", paragraph: "A seed sprouts in your palm and grows a leaf shaped like a familiar doorway.", dialogue: "It remembers where it came from." },
      { title: "A Root Finds Stone", tag: "THE KINGDOM SHIFTS", paragraph: "A root taps against something far below, and the whole kingdom settles a fraction.", dialogue: "There is ground beneath every story." },
      { title: "The Gardener's Bargain", tag: "A TRADE OF SEASONS", paragraph: "A gardener offers you one season in exchange for a name you no longer use.", dialogue: "Nothing grows without making room." },
      { title: "The Empty Throne", tag: "A PLACE TO CHOOSE", paragraph: "The throne turns toward you, though the court insists it has not moved.", dialogue: "A crown is only a promise people share." },
      { title: "The Wind Harvest", tag: "GATHER THE AIR", paragraph: "A field of empty baskets fills with seeds carried on a wind that comes from below.", dialogue: "The earth has not forgotten you." }
    ]
  })
};

const chapterFiveRoutes = {
  lastAurora: buildChapterRoute({
    name: "The Last Aurora",
    heading: "The sky is spending its final colors.",
    description: "A polar night stretches beneath a sky that is nearly dark.",
    intro: "The fifth chapter-mark opens onto a frozen plain. Above it, the last aurora is thinning into ribbons, and every color seems to remember a different ending.",
    mapTag: "THE LAST NIGHT",
    mapTitle: "The Last Aurora",
    mapCopy: "The sky spends its final light.",
    cacheTitle: "The aurora's reliquary",
    shrineTitle: "The warmstone shelter",
    bossIntro: "Three guardians remain: sort the frost readings, climb the stair without overstepping, and set the sun-dog's shadow.",
    glyph: "✧",
    cacheGlyph: "❄",
    shrineGlyph: "♨",
    challengeTheme: "generic",
    bosses: [
      { name: "The Frost Archivist", glyph: "▤", type: "thermosort" },
      { name: "The Northern Stair", glyph: "♜", type: "staircase" },
      { name: "The Last Sun Dog", glyph: "☼", type: "shadowdial" }
    ],
    ending: "The aurora fades, but the horizon keeps one color for you: dawn.",
    locations: [
      ["The Blue Shelf", "ICE ABOVE THE SEA", "A shelf of blue ice reaches over a black ocean whose waves have stopped moving.", "The cold has learned to wait."],
      ["The Lantern Camp", "A SMALL WARM CIRCLE", "A lantern burns inside a ring of snow; no tracks lead toward it.", "Someone saved a place by the fire."],
      ["The Aurora Bridge", "A ROAD OF COLOR", "Green light settles into a bridge across a ravine, trembling with each step.", "Do not look down for the sky."],
      ["The Polar Archive", "A RECORD IN FROST", "Names are etched into the ice wall, and each one glows when spoken.", "The cold keeps what the living misplace."],
      ["The White Observatory", "THE LAST HORIZON", "A brass telescope points toward the darkest band of the sky.", "There is still something to see."],
      ["The Snowglass Field", "REFLECTIONS IN ICE", "The snow has hardened to glass and reflects a summer that never reached this place.", "You can remember warmth without returning."],
      ["The Wind Chapel", "A SONG OF WINTER", "Wind passes through the chapel and leaves one clear note hanging in the rafters.", "It has not finished its song."],
      ["The Long Night Station", "A SIGNAL UNANSWERED", "A beacon flashes across the plain, though every other light has gone out.", "Someone is still looking for a way home."],
      ["The Frozen Stair", "UP INTO THE DARK", "Steps climb from the ice and disappear into the aurora.", "The next one will hold."],
      ["The Dawnline", "THE EDGE OF NIGHT", "A pale line rests on the horizon, too thin to warm anything yet.", "Stand here until it grows."]
    ],
    variations: [
      { title: "A Color Goes Missing", tag: "THE SKY THINS", paragraph: "One ribbon of the aurora vanishes, and its color appears in the snow at your feet.", dialogue: "Carry it only as far as you need." },
      { title: "The Warmth Beneath", tag: "A HEART IN THE ICE", paragraph: "A steady warmth pulses beneath the frozen ground, keeping time with your steps.", dialogue: "The earth is not finished." },
      { title: "The Unfrozen Name", tag: "LET IT BE SPOKEN", paragraph: "A name appears in the frost and refuses to melt until you say it aloud.", dialogue: "Some names are a kind of shelter." },
      { title: "The Sky Turns North", tag: "A COMPASS OF LIGHT", paragraph: "The aurora bends toward a point on the horizon where no landmark stands.", dialogue: "You do not need a map for this." },
      { title: "The First Thaw", tag: "A DROP OF WATER", paragraph: "A single drop falls from the ice and lands on a flower that should not be there.", dialogue: "The ending has begun to change." }
    ]
  }),
  hollowSun: buildChapterRoute({
    name: "The Hollow Sun",
    heading: "Noon has forgotten how to shine.",
    description: "A dim sun hangs over a world built from its shadows.",
    intro: "Past the fifth chapter-mark, the sun is a dark ring with a warm center. Its long shadows have become roads, and every road leads toward the same empty noon.",
    mapTag: "THE DIMMING",
    mapTitle: "The Hollow Sun",
    mapCopy: "Every shadow points toward noon.",
    cacheTitle: "The sunless reliquary",
    shrineTitle: "The ember room",
    bossIntro: "Three aspects of the hollow sun bar the way: balance the furnace flow, time your appeal to the Judge, and align the eclipse orbits.",
    glyph: "◉",
    cacheGlyph: "☼",
    shrineGlyph: "♨",
    challengeTheme: "generic",
    forceNames: ["HEAT", "ASH", "LIGHT"],
    forceActions: ["bank", "turn", "draw"],
    bosses: [
      { name: "The Black Furnace", glyph: "♨", type: "heatflow" },
      { name: "The Noonless Judge", glyph: "♜", type: "verdict" },
      { name: "The Eclipse at Home", glyph: "◉", type: "orbit" }
    ],
    ending: "The hollow sun opens. It is not empty; it has been saving a place for you.",
    locations: [
      ["The Shadow Road", "A PATH WITHOUT SUNLIGHT", "A black road stretches toward the sun, growing brighter wherever no light touches it.", "The shadow knows the way."],
      ["The Noon Market", "A MIDDAY WITH NO CROWD", "Stalls stand beneath a dark sky, selling jars of warmth sealed with wax.", "Every price is paid in daylight."],
      ["The Glass Meridian", "A LINE THROUGH THE WORLD", "A shard of glass divides the horizon; one side is dawn and the other is night.", "Do not cross until you know which side you need."],
      ["The Ember Orchard", "FRUIT OF THE FIRE", "Small red fruits glow on black branches and cast shadows upward.", "The warmth is real, even here."],
      ["The Sunken Sundial", "AN HOUR WITHOUT LIGHT", "A sundial lies half-buried in ash, its shadow pointing to a time that does not exist.", "There is still time to choose."],
      ["The Black Observatory", "LOOKING INWARD", "The telescope is aimed at the sun's dark center, where a faint gold pulse remains.", "Something is looking back."],
      ["The Ashen Reservoir", "WATER THAT HOLDS HEAT", "A reservoir of gray water gives off warmth but reflects no sky.", "Take only what you can carry."],
      ["The Long Shadow Gate", "A DOOR OF DARKNESS", "A gate casts a shadow longer than the world around it.", "The door opens inward."],
      ["The Hearth of Noon", "A FIRE AT ITS PEAK", "A tiny fire burns at the center of the plaza while every wall around it is cold.", "It has kept a place for one more."],
      ["The Hollow Meridian", "THE LAST ALIGNMENT", "The sun's dark ring lines up with a circle carved into the ground.", "Stand in the center and decide."]
    ],
    variations: [
      { title: "A Shadow Stands Alone", tag: "A DARKNESS WITH SHAPE", paragraph: "Your shadow remains still when you move, then points toward a road you have not seen.", dialogue: "It is not leading; it is remembering." },
      { title: "An Ember Refuses", tag: "THE FIRE PERSISTS", paragraph: "A coal glows beneath the ash and will not go out, no matter how gently you cover it.", dialogue: "Some things survive without permission." },
      { title: "The Noon Bell", tag: "A SOUND IN THE DIM", paragraph: "A bell rings at noon, but the sound comes from a place where noon has never been.", dialogue: "The hour is still yours." },
      { title: "A Window in the Sun", tag: "A GOLDEN OPENING", paragraph: "A small window appears in the sun's dark ring, bright with a room you almost recognize.", dialogue: "You may leave the light on." },
      { title: "The Last Warm Stone", tag: "CARRY THE HEARTH", paragraph: "A stone holds the heat of a long-gone summer and fits neatly into your palm.", dialogue: "You can bring warmth with you." }
    ]
  })
};

const lastBellRoute = buildChapterRoute({
  name: "The Last Bell",
  heading: "The last door is listening.",
  description: "A single yellow passage waits beneath an enormous bell.",
  intro: "You have reached the last chapter-mark. The bell hangs over a bright, quiet place; take the time it gives you, because it will not wait forever.",
  mapTag: "THE LAST BELL",
  mapTitle: "The bell's shadow",
  mapCopy: "There is only one way forward, and it is already ringing.",
  cacheTitle: "the bell keeper's cache",
  shrineTitle: "the hush beneath the bell",
  bossIntro: "When the waiting ends, the bell will wake. It has borrowed every trial you have faced.",
  glyph: "🔔",
  cacheGlyph: "✧",
  shrineGlyph: "◌",
  challengeTheme: "final",
  forceNames: ["TONE", "RING", "ECHO"],
  forceActions: ["strike", "tune", "release"],
  bosses: [
    { name: "The Last Bell", glyph: "🔔", type: "final" }
  ],
  ending: "The bell's last note fades. The world is quiet, and this time it is yours.",
  locations: [
    ["The Yellow Threshold", "THE LAST CHAPTER-MARK", "A yellow line crosses the floor beneath a bell too large to fit inside the room.", "You have come all this way. There is no need to hurry yet."],
    ["The Brass Waiting Room", "A PLACE BETWEEN NOTES", "A row of small chairs faces the bell. One of them is warm, as if someone has just stood up.", "You may sit, or you may keep moving."],
    ["The Bell's Shadow", "LIGHT WITHOUT SUN", "The bell casts a long shadow that points toward the only open doorway.", "Every shadow here points to the same place."],
    ["The Quiet Stair", "UP INTO THE RINGING", "A staircase circles the bell's support and vanishes behind its golden curve.", "The sound is closer on every step."],
    ["The Clapper Garden", "METAL AND PETALS", "Small yellow flowers grow around a bronze clapper resting in the grass.", "Even a bell has a heart that can be still."],
    ["The Listening Gallery", "A THOUSAND ECHOES", "The gallery repeats every footstep, but the final echo belongs to someone else.", "It is practicing your voice."],
    ["The Unwound Clock", "TIME HELD OPEN", "A clock has no hands. Its face reflects the bell instead of the room.", "You have a little time left."],
    ["The Gold Passage", "ONE ROAD REMAINS", "A bright corridor runs beneath the bell and ends at a small open arch.", "The way is clear while the bell sleeps."],
    ["The Bell Keeper's Nook", "A STOOL LEFT EMPTY", "A folded coat hangs beside a cup of tea, still warm to the touch.", "Someone kept watch so you would not have to."],
    ["The Final Landing", "THE LAST QUIET PLACE", "The floor trembles once. Dust drifts upward and vanishes into the bell's dark mouth.", "When it rings again, it will be awake."]
  ],
  variations: [
    { title: "A Note in the Gold", tag: "A MESSAGE IN METAL", paragraph: "A thin line of writing appears on the bell, then shines too brightly to read.", dialogue: "The message is for the one who stayed." },
    { title: "The Empty Ring", tag: "SILENCE GATHERS", paragraph: "The bell swings without moving. A circle of silence widens across the floor.", dialogue: "The quiet is counting down." },
    { title: "A Handprint in Dust", tag: "SOMEONE WAS HERE", paragraph: "A small handprint rests on the bell's base, far too low for the keeper to have made.", dialogue: "You are not the first to wait." },
    { title: "The Last Warm Light", tag: "GOLDEN HOUR", paragraph: "A stripe of sunlight crosses the room and stops precisely at your feet.", dialogue: "Keep one small thing for yourself." },
    { title: "The Bell Takes a Breath", tag: "THE AIR MOVES", paragraph: "The room draws in a breath. The bell's bronze surface rises and falls like a sleeping chest.", dialogue: "It is nearly time." }
  ]
});

const chapterRoutes = {
  2: chapterTwoRoutes,
  3: chapterThreeRoutes,
  4: chapterFourRoutes,
  5: chapterFiveRoutes,
  6: { lastBell: lastBellRoute }
};

const uniqueBossMechanics = {
  gearchain: {
    roundName: "GEAR TRAIN",
    title: "Mesh the gear train.",
    description: "Rotate each wheel until its tide mark matches the engine diagram.",
    mistake: "The gear train slips out of phase.",
    failure: "The gears grind to a halt.",
    victory: "The tidewheel turns freely."
  },
  pearlbid: {
    roundName: "PEARL BID",
    title: "Bid the exact weight.",
    description: "Choose pearls whose combined weight matches the court's demand.",
    mistake: "The pearl scales reject your bid.",
    failure: "The court keeps its pearls.",
    victory: "The pearl court accepts your bid."
  },
  pressure: {
    roundName: "PRESSURE",
    title: "Set the pressure valves.",
    description: "Tune all three chambers to the marked pressure before release.",
    mistake: "The pressure chamber vents your answer.",
    failure: "The sea closes over the chamber.",
    victory: "The leviathan's pressure breaks."
  },
  ballot: {
    roundName: "BALLOT",
    title: "Carry the motion.",
    description: "Select exactly the number of citizens needed to pass the motion.",
    mistake: "The ballot count fails to carry.",
    failure: "The assembly adjourns.",
    victory: "The assembly hears every voice."
  },
  ledger: {
    roundName: "LEDGER",
    title: "Find the false entry.",
    description: "Compare each account's deposits, withdrawals, and recorded balance.",
    mistake: "The ledger's false line escapes your count.",
    failure: "The census closes its book.",
    victory: "Every citizen is counted."
  },
  sentence: {
    roundName: "SENTENCE",
    title: "Give silence its sentence.",
    description: "Choose the missing word that gives the city's sentence its meaning.",
    mistake: "The sentence loses its meaning.",
    failure: "The blank speaker keeps the last word.",
    victory: "The city's sentence is heard."
  },
  trapdoors: {
    roundName: "TRAPDOORS",
    title: "Choose the safe doors.",
    description: "Cross four rows of trapdoors by reading the stage-light clues.",
    mistake: "A trapdoor gives way beneath you.",
    failure: "The ringmaster lowers the curtain.",
    victory: "You leave the ring by the right door."
  },
  rhythm: {
    roundName: "RHYTHM",
    title: "Answer the three heads.",
    description: "Strike each shown note while the beat needle crosses its mark.",
    mistake: "The audience falls out of rhythm.",
    failure: "The three heads turn away.",
    victory: "The audience applauds in time."
  },
  trajectory: {
    roundName: "TRAJECTORY",
    title: "Land on the star.",
    description: "Set the launch angle and force to reach the marked distance.",
    mistake: "The acrobat misses the landing mark.",
    failure: "The final act falls short.",
    victory: "The acrobat lands on the star."
  },
  graft: {
    roundName: "GRAFT",
    title: "Join root to crown.",
    description: "Connect root to crown through a continuous branch, avoiding the dead end.",
    mistake: "The graft rejects the branch.",
    failure: "The crown drifts beyond reach.",
    victory: "The kingdom takes root."
  },
  edict: {
    roundName: "EDICT",
    title: "Order the court's edicts.",
    description: "Enact each law only after its required records and hearings are complete.",
    mistake: "The court's order contradicts itself.",
    failure: "The chancellor seals the decree.",
    victory: "The court accepts a living law."
  },
  tracking: {
    roundName: "TRACKING",
    title: "Follow the stag's tracks.",
    description: "Track the silver hoof through every crossing, then choose its trail.",
    mistake: "The stag vanishes into the branches.",
    failure: "The rootless stag escapes.",
    victory: "The stag leads you to solid ground."
  },
  thermosort: {
    roundName: "FROST SORT",
    title: "Sort the frozen readings.",
    description: "Read the ice marks and order the temperatures from coldest to warmest.",
    mistake: "The frost scrambles the readings.",
    failure: "The archivist freezes the record.",
    victory: "The last temperature is remembered."
  },
  staircase: {
    roundName: "STAIR",
    title: "Climb without overstepping.",
    description: "Choose each step size to land exactly on the northern landing.",
    mistake: "The stair slips beneath your foot.",
    failure: "The northern stair disappears.",
    victory: "You reach the stair's last landing."
  },
  shadowdial: {
    roundName: "SHADOW DIAL",
    title: "Set the sun-dog's shadow.",
    description: "Turn the sundial until its shadow points to the marked horizon.",
    mistake: "The sun-dog's shadow points away.",
    failure: "The last ray slips from the dial.",
    victory: "The shadow points toward dawn."
  },
  heatflow: {
    roundName: "HEAT FLOW",
    title: "Balance the furnace flow.",
    description: "Move heat through the furnace's three chambers to match the gauge.",
    mistake: "The furnace spills its stored heat.",
    failure: "The hollow sun cools to ash.",
    victory: "The furnace gives up its light."
  },
  verdict: {
    roundName: "VERDICT",
    title: "Strike inside the golden hour.",
    description: "Deliver your appeal while the moving needle crosses the judge's narrow mark.",
    mistake: "The judge rejects your timing.",
    failure: "The noonless court gives its final ruling.",
    victory: "The judge grants one more hour."
  },
  orbit: {
    roundName: "ORBIT",
    title: "Align the eclipse orbits.",
    description: "Rotate an orbit; gravity carries the neighboring moon with it.",
    mistake: "The eclipse slips out of alignment.",
    failure: "The hollow sun closes its eye.",
    victory: "The eclipse opens into morning."
  }
};

const lastBellMinigames = [
  "pattern", "maze", "memory", "mirror", "balance", "cultivate",
  "pattern", "maze", "memory", "mirror", "balance", "cultivate",
  ...Object.keys(uniqueBossMechanics),
  ...Object.keys(uniqueBossMechanics)
];

const nodeDefinitions = {
  encounter: { name: "Encounter", glyph: "◒", desc: "Someone waits in the dark." },
  cache: { name: "Forgotten cache", glyph: "✧", desc: "A glint beneath the rubble." },
  shrine: { name: "Quiet shrine", glyph: "✳", desc: "A small place to choose." }
};

const encounterOptionFamilies = [
  {
    action: "pay",
    detail: "Spend 2 shards; if you lack them, lose 1 vitality.",
    titles: ["Pay two shards for safe passage", "Offer two shards to the unseen", "Trade two shards to spare your strength", "Settle the old debt in fragments", "Buy the door's silence", "Offer two shards to clear the way"]
  },
  {
    action: "blood",
    detail: "Lose 1 vitality and gain 3 shards.",
    titles: ["Trade a drop of blood for shards", "Pay in vitality, not silver", "Accept the scarred bargain", "Let the dark collect a small wound", "Take three shards at a cost", "Turn pain into a small purse"]
  },
  {
    action: "story",
    detail: "A story may find a rare relic; otherwise gain 2 shards.",
    titles: ["Tell a story the dark has never heard", "Share a name you carried before", "Offer a memory as a small gift", "Invent a kinder ending", "Describe the world above", "Speak to the silence as a friend", "Give the shadows a tale to keep", "Trade a secret for a chance at a relic", "Let an old promise become a tale"]
  },
  {
    action: "reach",
    detail: "Risk a little; a rare charm may be waiting.",
    titles: ["Reach into the cold opening", "Take what the shadows offer", "Slip a hand beneath the veil", "Accept the waiting hand", "Search the dark for a relic"]
  },
  {
    action: "door",
    detail: "Lose 1 vitality to find 2 shards.",
    titles: ["Force a side door and take its toll", "Take the hidden side path", "Cross the dark threshold", "Open the way by hand"]
  },
  {
    action: "flower",
    detail: "Recover 1 vitality.",
    titles: ["Accept a quiet blessing", "Rest beneath the strange bloom", "Take a breath of healing air", "Let the warmth mend you", "Borrow a little light"]
  },
  {
    action: "listen",
    detail: "Wait for a rare relic; otherwise gain 2 shards.",
    titles: ["Wait for the last falling note", "Listen until the silence answers", "Stay for the hidden measure", "Keep still and hear what's left"]
  },
  {
    action: "dance",
    detail: "Gather 2 shards.",
    titles: ["Trade steps with your shadow", "Move with the passing wind", "Tap a rhythm against the stone", "Follow a rhythm no one else can hear"]
  },
  {
    action: "conduct",
    detail: "Lead the voices; a rare relic may answer.",
    titles: ["Set the unseen voices in motion", "Give the room a rhythm to follow", "Raise a hand and lead the dark", "Give the silence its first direction"]
  }
];

const state = {
  screen: "intro",
  chapter: 1,
  route: null,
  health: MAX_HEALTH,
  shards: 0,
  events: 0,
  items: [],
  nodes: [],
  currentNode: null,
  bossStage: 0,
  bossTime: 90,
  bossTimer: null,
  chapterTimer: null,
  chapterTimeRemaining: 0,
  awakeningTimer: null,
  scratchTimeout: null,
  memoryRevealTimer: null,
  uniqueTimer: null,
  puzzle: null,
  maze: null,
  memorySequence: [],
  mirror: null,
  balancePuzzle: null,
  garden: null,
  uniquePuzzle: null,
  memoryIndex: 0,
  memoryShowing: false,
  bossWardCharges: 0,
  bossThreadCharges: 0,
  toastTimeout: null
};

const el = (id) => document.getElementById(id);
const sceneContent = el("scene-content");
const sceneArt = el("scene-art");

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function setArt(glyph, label) {
  const isLastBell = state.chapter === 6 || glyph === "🔔";
  sceneArt.classList.toggle("last-bell-art", isLastBell);
  if (isLastBell) {
    const awake = state.screen === "awakening" || state.screen === "boss";
    sceneArt.innerHTML = `
      <div class="last-bell-shadow${awake ? " awake" : ""}" aria-hidden="true">
        <span class="last-bell-handle"></span>
        <span class="last-bell-rim"></span>
        <span class="last-bell-eye left-eye"><i></i></span>
        <span class="last-bell-eye right-eye"><i></i></span>
        <span class="last-bell-mouth"></span>
        <span class="last-bell-clapper"></span>
      </div>
      <span class="art-label">${label}</span>`;
    return;
  }
  sceneArt.innerHTML = `<span class="art-silhouette"></span><span class="art-orb">${glyph}</span><span class="art-label">${label}</span>`;
}

function formatTimer(seconds) {
  return `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;
}

function setHeader(kicker, progress) {
  el("screen-kicker").textContent = kicker;
  el("story-progress").textContent = state.chapter === 6 && state.chapterTimer !== null
    ? `${formatTimer(state.chapterTimeRemaining)} · BELL TIMER`
    : progress;
}

function chapterRoman(chapter) {
  return ["I", "II", "III", "IV", "V", "VI"][chapter - 1] || "";
}

function getRoute() {
  return chapterRoutes[state.chapter]?.[state.route] || null;
}

function getBossRoundCount(boss = getCurrentBoss()) {
  if (state.chapter === 6) return lastBellMinigames.length;
  if (state.chapter >= 2) return boss.type === "balance" ? 15 : 5;
  if (boss.type === "maze") return 3;
  if (boss.type === "memory") return 3;
  return 12;
}

function getBossTimeLimit() {
  if (state.chapter === 6) return 240;
  return state.chapter >= 2 ? 75 : 90;
}

function getBossPenalty() {
  if (state.chapter === 6) return 0;
  return state.chapter >= 2 ? 15 : 10;
}

function getBossTimeBonus() {
  if (state.chapter === 6) return 0;
  return state.items.reduce((seconds, item) => {
    if (item.name === "Borrowed Minute") return seconds + 15;
    if (item.name === "Pocket Sundial") return seconds + 10;
    return seconds;
  }, 0);
}

function getCurrentBoss() {
  const route = getRoute();
  if (state.chapter === 6) {
    const finalBoss = route.bosses[0];
    return { ...finalBoss, type: lastBellMinigames[state.bossStage % lastBellMinigames.length] };
  }
  const bosses = route ? route.bosses : chapterOneBosses;
  const index = Math.min(Math.max(0, Math.ceil(state.events / EVENTS_PER_BOSS) - 1), bosses.length - 1);
  return bosses[index];
}

function getMazeSize() {
  return state.chapter >= 2 ? 7 : 5;
}

function getMemoryLength() {
  if (state.chapter === 6) return 5 + Math.floor(state.bossStage / 6);
  return (state.chapter >= 2 ? 5 : 4) + state.bossStage;
}

function getBossDescription(boss) {
  const route = getRoute();
  const choir = state.route === "choir";
  if (state.chapter === 6) {
    return `${boss.name} draws on every trial you have faced. You have four minutes, three vitality, and each mistake costs one vitality.`;
  }
  if (uniqueBossMechanics[boss.type]) {
    return `${boss.name} demands ${getBossRoundCount(boss)} trials. ${uniqueBossMechanics[boss.type].description} Mistakes cost ${getBossPenalty()} seconds.`;
  }
  if (boss.type === "mirror") {
    const goal = choir ? "Reflect the final verse through a shifting glass maze of mirrors" : "Guide light from the source to the star through crystal mirrors";
    return `${goal}. Solve ${getBossRoundCount(boss)} new beam layouts in ${getBossTimeLimit()} seconds.`;
  }
  if (boss.type === "balance") {
    const challenge = choir ? "chord equations" : route ? "balance equations" : "weight equations";
    return `${boss.name} demands ${getBossRoundCount(boss)} ${challenge}. Find the missing value before the ${getBossTimeLimit()}-second bell; mistakes cost ${getBossPenalty()} seconds.`;
  }
  if (boss.type === "cultivate") {
    const forces = choir ? "voices" : route?.forceNames ? "forces" : "living forces";
    return `Tune three ${forces} to their targets using limited actions as the constraints change each round. Solve ${getBossRoundCount(boss)} trials before time runs out.`;
  }
  if (boss.type === "maze") {
    const size = getMazeSize();
    return `${boss.name} seals ${getBossRoundCount(boss)} ${size} by ${size} labyrinths. Find the exit in each before the ${getBossTimeLimit()}-second bell.`;
  }
  if (boss.type === "memory") {
    const rounds = getBossRoundCount(boss);
    return `${boss.name} sings ${rounds} phrases. Memorize each sequence, then echo every sigil in order before time runs out.`;
  }
  return route
    ? `${boss.name} demands ${getBossRoundCount(boss)} pattern answers. The sequences are longer, the bell is shorter, and each mistake costs ${getBossPenalty()} seconds.`
    : `${boss.name} guards the archive with ${getBossRoundCount(boss)} sigil patterns. Read each sequence and answer before the bell runs out.`;
}

function applyChapterIdentity() {
  const route = getRoute();
  const chapter = chapterRoman(state.chapter);
  document.body.dataset.chapter = String(state.chapter);
  if (route) document.body.dataset.route = state.route;
  else delete document.body.dataset.route;
  if (state.chapter === 6) document.body.dataset.lastBellPhase = "explore";
  else delete document.body.dataset.lastBellPhase;

  el("chapter-label").textContent = route ? `CHAPTER ${chapter} — ${route.name.toUpperCase()}` : "CHAPTER I — THE SUNKEN CITY";
  el("chapter-heading").textContent = route ? route.heading : "The last light below.";
  el("chapter-description").textContent = route ? route.description : "Every door remembers the ones who came before. Choose carefully.";
  el("topbar-tag").textContent = route ? `CHAPTER ${chapter} · ${route.name.toUpperCase()}` : "A STORY THAT REMEMBERS";
}

function updateMapVisual() {
  const layout = chapterMap;
  const svg = el("route-map-svg");
  if (!layout || !svg) return;
  const route = getRoute();
  const routeLabel = route ? `through ${route.name}` : "through the sunken city";
  const scrollTop = [0, 20, 45, 70, 100, 130][state.chapter - 1] || 0;
  svg.setAttribute("viewBox", `0 ${scrollTop} 280 380`);
  el("map-title").textContent = `Your route ${routeLabel}`;
  el("map-illustration").setAttribute("aria-label", `A winding route ${routeLabel}`);
  el("map-river").setAttribute("d", layout.path);
  el("map-river-soft").setAttribute("d", layout.path);
  el("map-landmarks").innerHTML = layout.points.slice(0, 6).map(([x, y], index) =>
    `<circle cx="${x}" cy="${y}" r="4" class="${index + 1 <= state.chapter ? "chapter-reached" : ""}"/>`
  ).join("");
  const labelPositions = [
    { dx: 12, dy: 14, anchor: "start" },
    { dx: -12, dy: -9, anchor: "end" },
    { dx: 12, dy: 14, anchor: "start" },
    { dx: -12, dy: -9, anchor: "end" },
    { dx: 12, dy: 14, anchor: "start" },
    { dx: 12, dy: 14, anchor: "start" }
  ];
  el("map-chapter-labels").innerHTML = layout.points.slice(0, 6).map(([x, y], index) => {
    const label = labelPositions[index];
    return `<text x="${x + label.dx}" y="${y + label.dy}" text-anchor="${label.anchor}">CHAPTER ${chapterRoman(index + 1)}</text>`;
  }).join("");

  const progress = state.chapter === 6
    ? layout.points.length - 1
    : Math.min(state.chapter - 1 + state.events / MAX_EVENTS, layout.points.length - 1);
  const start = Math.floor(progress);
  const fraction = progress - start;
  const from = layout.points[start];
  const to = layout.points[Math.min(start + 1, layout.points.length - 1)];
  const x = Math.round(from[0] + (to[0] - from[0]) * fraction);
  const y = Math.round(from[1] + (to[1] - from[1]) * fraction);
  [el("map-player"), el("map-glow")].forEach((marker) => {
    marker.setAttribute("cx", String(x));
    marker.setAttribute("cy", String(y));
  });
  const currentLabel = el("map-current-label");
  currentLabel.setAttribute("x", String(x > 180 ? x - 8 : x + 8));
  currentLabel.setAttribute("y", String(y - 5));
  currentLabel.setAttribute("text-anchor", x > 180 ? "end" : "start");
}

function renderStats() {
  const vitalityLimit = state.chapter === 6 && document.body.dataset.lastBellPhase === "boss" ? 3 : MAX_HEALTH;
  el("health-value").textContent = `${state.health} / ${vitalityLimit}`;
  el("health-bar").style.width = `${Math.max(0, state.health / vitalityLimit * 100)}%`;
  el("shards-value").textContent = String(state.shards);
  el("events-value").textContent = state.chapter === 6 ? String(state.events) : `${state.events} / ${MAX_EVENTS}`;
  el("item-count").textContent = `${state.items.length} / ${MAX_ITEMS}`;
  const inventory = el("inventory-list");
  if (!state.items.length) {
    inventory.innerHTML = '<div class="empty-inventory">The pockets are quiet.</div>';
  } else {
    const wardCount = state.items.filter((item) => item.kind === "ward").length;
    inventory.innerHTML = state.items.map((item) => {
      const effect = item.kind === "luck"
        ? `${item.effect} Current total chance: ${Math.round(rareChance() * 100)}%.`
        : item.kind === "ward"
          ? `${item.effect} ${wardCount} free mistake${wardCount === 1 ? "" : "s"} per boss trial.`
          : item.effect;
      return `
      <div class="item-chip" title="${item.effect}">
        <span class="item-glyph" aria-hidden="true">${item.glyph}</span>
        <span><span class="item-name">${item.name}</span><span class="item-effect">${effect}</span></span>
      </div>`;
    }).join("");
  }
  el("map-depth").textContent = String(state.chapter).padStart(2, "0");
  const route = getRoute();
  const bossName = state.chapter === 6
    ? "the Last Bell"
    : route ? route.bosses[Math.min(Math.floor(state.events / EVENTS_PER_BOSS), route.bosses.length - 1)].name : "the Warden";
  el("map-note").innerHTML = state.chapter === 6
    ? `<span>✧</span> ${state.chapterTimeRemaining === 0 ? "The Last Bell is awake." : `The Last Bell wakes in ${formatTimer(state.chapterTimeRemaining)}.`}`
    : state.events >= MAX_EVENTS
      ? `<span>✧</span> The last bell is close.`
      : `<span>✧</span> ${EVENTS_PER_BOSS - (state.events % EVENTS_PER_BOSS)} door${EVENTS_PER_BOSS - (state.events % EVENTS_PER_BOSS) === 1 ? "" : "s"} to ${bossName}.`;
  updateMapVisual();
}

function startRun() {
  stopBossTimer();
  clearScreenScratch();
  state.screen = "map";
  state.chapter = 1;
  state.route = null;
  state.chapterTimeRemaining = 0;
  state.health = MAX_HEALTH;
  state.shards = 0;
  state.events = 0;
  state.items = [];
  applyChapterIdentity();
  renderStats();
  createMap();
}

function createMap() {
  state.screen = "map";
  if (state.chapter === 6 && state.chapterTimer === null && state.chapterTimeRemaining === 90) startChapterTimer();
  state.nodes = shuffle(["encounter", "cache", "shrine"]);
  const route = getRoute();
  el("map-title").textContent = route ? `Your route through ${route.name}` : "Your route through the sunken city";
  el("map-illustration").setAttribute("aria-label", route ? `A winding route through ${route.name}` : "A winding route descending toward a bell");
  const routeNodes = {
    orchard: {
      encounter: { name: "Memory keeper", glyph: "◒", desc: "A voice among the branches." },
      cache: { name: "Seed vault", glyph: "✧", desc: "A glint under the roots." },
      shrine: { name: "Rootwell", glyph: "✳", desc: "The old roots offer rest." }
    },
    choir: {
      encounter: { name: "Choir of one", glyph: "◒", desc: "Someone sings behind the glass." },
      cache: { name: "Cinder reliquary", glyph: "✧", desc: "Something sealed in warm ash." },
      shrine: { name: "Hush chapel", glyph: "✳", desc: "A moment between the verses." }
    },
    lastBell: {
      encounter: { name: "An echo of the bell", glyph: "◒", desc: "A familiar trial waits in the golden light." },
      cache: { name: "Bell keeper's cache", glyph: "✧", desc: "A small gift rests in the bell's shadow." },
      shrine: { name: "Hush beneath the bell", glyph: "◌", desc: "A little quiet before the final ring." }
    }
  };
  const nodeCopy = route ? routeNodes[state.route] || {
    encounter: { name: "Wandering figure", glyph: route.glyph, desc: `A stranger from ${route.name}.` },
    cache: { name: route.cacheTitle, glyph: route.cacheGlyph || "✧", desc: "A hidden glimmer waits here." },
    shrine: { name: route.shrineTitle, glyph: route.shrineGlyph || "✳", desc: "A quiet place offers a choice." }
  } : nodeDefinitions;
  const routeGlyph = route ? route.glyph || (state.route === "orchard" ? "♧" : "♫") : "⌖";
  const progress = state.chapter === 6
    ? "THE BELL IS WAITING"
    : `EVENT ${String(state.events + 1).padStart(2, "0")} / ${MAX_EVENTS}`;
  setHeader(route ? `${route.name.toUpperCase()} · CHOOSE A PATH` : "CHOOSE YOUR NEXT DOOR", progress);
  setArt(routeGlyph, route ? route.mapTag : "THREE DOORS, THREE FATES");
  sceneContent.innerHTML = `
    <span class="scene-tag">${route ? route.mapTag : "THE CITY OPENS A PATH"}</span>
    <h2>${route ? route.mapTitle : "Where will you go?"}</h2>
    <div class="scene-copy"><p>${route ? route.mapCopy : "The map shifts when you look away. Three places hold their shape for just a moment."}</p></div>
    <div class="node-grid" aria-label="Choose one of three routes">
      ${state.nodes.map((type, index) => {
        const node = nodeCopy[type];
        return `<button type="button" class="node-card" data-type="${type}" data-node="${type}">
          <span class="node-glyph" aria-hidden="true">${node.glyph}</span>
          <span class="node-name">${node.name}</span>
          <span class="node-desc">${node.desc}</span>
          <span class="choice-index">${String(index + 1).padStart(2, "0")}</span>
        </button>`;
      }).join("")}
    </div>`;
  sceneContent.querySelectorAll("[data-node]").forEach((button) => {
    button.addEventListener("click", () => enterNode(button.dataset.node));
  });
  renderStats();
}

function enterNode(type) {
  if (state.screen !== "map" || !state.nodes.includes(type)) return;
  state.events += 1;
  state.currentNode = type;
  renderStats();
  if (type === "encounter") renderEncounter();
  if (type === "cache") resolveCache();
  if (type === "shrine") renderShrine();
}

function getEncounterOptionPool(encounter) {
  const sceneChoices = encounter.choices;
  const generatedChoices = encounterOptionFamilies.flatMap((family) =>
    family.titles.map((title) => ({ action: family.action, title, detail: family.detail }))
  );
  return [...sceneChoices, ...generatedChoices];
}

function getEncounterChoices(encounter) {
  const byAction = new Map();
  getEncounterOptionPool(encounter).forEach((choice) => {
    if (!byAction.has(choice.action)) byAction.set(choice.action, []);
    byAction.get(choice.action).push(choice);
  });
  return shuffle([...byAction.keys()]).slice(0, 3).map((action) => randomFrom(byAction.get(action)));
}

function renderEncounter() {
  state.screen = "encounter";
  const route = getRoute();
  const scenePool = route ? route.encounters : chapterOneEncounterPool;
  const encounter = randomFrom(scenePool);
  const choices = getEncounterChoices(encounter);
  setHeader(route ? `${route.name.toUpperCase()} · A NEW VOICE` : "A STRANGER IN THE DARK", `EVENT ${String(state.events).padStart(2, "0")}`);
  setArt(encounter.art, encounter.tag);
  sceneContent.innerHTML = `
    <span class="scene-tag">${encounter.tag}</span>
    <h2>${encounter.title}</h2>
    <div class="scene-copy">
      ${encounter.paragraphs.map((line) => `<p>${line}</p>`).join("")}
      <p class="dialogue">${encounter.dialogue}</p>
    </div>
    <p class="choice-pool-note">ENCOUNTER ${String(encounter.sceneNumber).padStart(2, "0")} / 50 · CHOOSE A RESPONSE</p>
    <div class="choice-list">
      ${choices.map((choice, index) => `<button class="choice-button" type="button" data-action="${choice.action}">
        <span class="choice-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="choice-main">${choice.title}</span><span class="choice-detail">${choice.detail}</span>
      </button>`).join("")}
    </div>`;
  sceneContent.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => resolveEncounter(button.dataset.action));
  });
}

function resolveEncounter(action) {
  if (state.screen !== "encounter") return;
  const route = getRoute();
  const chapterText = (first, orchard, choir) => !route ? first : state.route === "orchard" ? orchard : state.route === "choir" ? choir : first;
  const outcome = {
    pay: () => {
      if (state.shards >= 2) { state.shards -= 2; return chapterText("The price is accepted. A way opens through the dark.", "The bargain settles into the roots. A way opens through the glass.", "The offering vanishes into the ash. A quiet passage opens."); }
      state.health = Math.max(0, state.health - 1);
      return chapterText("You have no shards. The price is taken from your vitality instead.", "You have no shards. A thorn draws the price from your vitality.", "You have no shards. The choir takes a little breath instead.");
    },
    blood: () => { state.health = Math.max(0, state.health - 1); state.shards += 3; return chapterText("A drop of blood buys three bright shards.", "A thorn takes one drop; three pale shards appear among the roots.", "The black glass takes a drop of red. Three cinders glow in your palm."); },
    story: () => tryReward(chapterText("Your story stirs the dark. Something may answer.", "The branches rustle at your story. Something may fall from the canopy.", "The choir learns your verse. Something may answer from the nave.")),
    reach: () => tryReward(chapterText("You reach into the dark. Something precious may be waiting.", "You reach beneath the roots. Something precious may be waiting.", "You reach through the black glass. Something precious may be waiting.")),
    door: () => { state.health = Math.max(0, state.health - 1); state.shards += 2; return chapterText("The rough passage costs a little vitality. Two shards mark the way.", "The thorn path costs a little vitality. Two shards glimmer among the roots.", "The cinder passage burns your palm. Two warm shards mark the way."); },
    flower: () => { state.health = Math.min(MAX_HEALTH, state.health + 1); return chapterText("A small kindness mends a little of what the dark has taken.", "A glass blossom opens. Its cool light mends a little of what the dark has taken.", "A candle catches at the altar. Its warmth mends a little of what the dark has taken."); },
    listen: () => tryReward(chapterText("You wait in the silence. A relic may drift into your hands.", "You wait for the last chime. A relic may drift into your hands.", "You wait for the missing measure. Something may answer from the silence.")),
    dance: () => { state.shards += 2; return chapterText("Your steps shake two bright shards loose.", "You dance beneath the crystal leaves. Two bright shards shake loose.", "Your rhythm finds the rail. Two bright cinders shake loose and turn to shards."); },
    conduct: () => tryReward(chapterText("The unseen voices follow your lead. A hidden gift may appear.", "The branches ring in answer. A hidden gift may appear.", "The choir follows your lead. A hidden gift may appear."))
  }[action];
  if (!outcome) return;
  const message = outcome();
  renderStats();
  if (state.health <= 0) return endRun(false, "The city closes its eyes.");
  renderResult("THE MOMENT PASSES", message, action === "story" || action === "reach" || action === "listen" || action === "conduct");
}

function tryReward(successMessage) {
  if (state.items.length < MAX_ITEMS && Math.random() < rareChance()) {
    const item = awardItem();
    return item ? `${successMessage} You found the ${item.name}.` : `${successMessage} The gift was already in your pack.`;
  }
  state.shards += 2;
  return `${successMessage} It leaves two shards behind.`;
}

function resolveCache() {
  state.screen = "result";
  const route = getRoute();
  const cacheNoun = route?.cacheTitle.replace(/^(a|an|the)\s+/i, "").replace(/[.!?]+$/, "").toLowerCase();
  const rare = Math.random() < rareChance();
  let message;
  let reward;
  if (rare && state.items.length < MAX_ITEMS) {
    const item = awardItem();
    if (item) {
      reward = `${item.glyph} ${item.name}`;
      message = route
        ? `Inside the ${cacheNoun}, a ${item.name} waits. ${item.effect}`
        : `Inside the dust-caked box, a ${item.name} waits. ${item.effect}`;
    } else {
      state.shards += 3;
      reward = "3 shards";
      message = "The cache holds only familiar trinkets. Three shards will do.";
    }
  } else {
    const shards = 2 + Math.floor(Math.random() * 3);
    state.shards += shards;
    reward = `${shards} shards`;
    message = route
      ? `You search the ${cacheNoun} and gather ${shards} glimmering shards.`
      : "You lift the lid. A handful of pale shards glimmer in the dark.";
  }
  renderStats();
  setHeader(route ? `${route.name.toUpperCase()} · A CACHE` : "A CACHE, LEFT BEHIND", `EVENT ${String(state.events).padStart(2, "0")}`);
  setArt(route ? route.cacheGlyph || "✧" : "✧", route ? route.cacheTitle.toUpperCase() : "DUST AND OLD SILVER");
  renderResult(route ? route.cacheTitle.toUpperCase() : "A LITTLE LUCK", message, true, reward);
}

function renderShrine() {
  state.screen = "shrine";
  const route = getRoute();
  const offeringBlocked = state.items.length >= MAX_ITEMS;
  const shrineDetails = {
    orchard: { tag: "THE WATER HOLDS A STAR", glyph: "❋", copy: "A well has grown around the roots of a crystal tree. Its water holds the reflection of a much kinder place.", dialogue: "“Even winter gives something back.”" },
    choir: { tag: "THE ASH SETTLES", glyph: "♩", copy: "A hush chapel sits between two ringing halls. Even the ash seems to settle more gently here.", dialogue: "“Rest here until the last note fades.”" }
  };
  const shrine = route
    ? shrineDetails[state.route] || {
      tag: "A PAUSE IN THE ROAD",
      glyph: route.shrineGlyph || "✳",
      copy: `A quiet shelter stands within ${route.name}. For a moment, nothing asks you to hurry.`,
      dialogue: "“Rest is also a way forward.”"
    }
    : { tag: "THE STONE IS WARM", glyph: "✳", copy: "A little shrine has been built into the old brickwork. Someone left a bowl of rainwater and a space for a name.", dialogue: "“Nothing given is ever truly lost.”" };
  setHeader(route ? `${route.name.toUpperCase()} · A PAUSE` : "A MOMENT OF QUIET", `EVENT ${String(state.events).padStart(2, "0")}`);
  setArt(shrine.glyph, route ? route.shrineTitle.toUpperCase() : "A SHRINE TO THE FORGOTTEN");
  sceneContent.innerHTML = `
    <span class="scene-tag">${shrine.tag}</span>
    <h2>${route ? route.shrineTitle : "What will you leave here?"}</h2>
    <div class="scene-copy"><p>${shrine.copy}</p><p class="dialogue">${shrine.dialogue}</p></div>
    <div class="choice-list">
      <button class="choice-button" type="button" data-shrine="rest"><span class="choice-index">01</span><span class="choice-main">Rest beside the water</span><span class="choice-detail">Recover 2 vitality. The shrine asks for nothing.</span></button>
      <button class="choice-button" type="button" data-shrine="offer" ${offeringBlocked ? "disabled" : ""}><span class="choice-index">02</span><span class="choice-main">Leave 2 shards as an offering</span><span class="choice-detail">${offeringBlocked ? "Your pack is full; choose another blessing." : "A blessing may improve your next finds."}</span></button>
      <button class="choice-button" type="button" data-shrine="vow"><span class="choice-index">03</span><span class="choice-main">Make a vow to the deep</span><span class="choice-detail">Gain 3 shards, but lose 1 vitality.</span></button>
    </div>`;
  sceneContent.querySelectorAll("[data-shrine]").forEach((button) => {
    button.addEventListener("click", () => resolveShrine(button.dataset.shrine));
  });
}

function resolveShrine(choice) {
  if (state.screen !== "shrine") return;
  const route = getRoute();
  let message;
  if (choice === "rest") {
    const before = state.health;
    state.health = Math.min(MAX_HEALTH, state.health + 2);
    message = before === state.health
      ? "You rest in the stillness, already whole."
      : route ? state.route === "orchard" ? "The well-water is cold and clear. You leave with a little more strength." : state.route === "choir" ? "The hush chapel steadies your breath. You leave with a little more strength." : `The shelter in ${route.name} steadies your breath. You leave with a little more strength.`
      : "The rainwater is cool. You leave with a little more strength.";
  } else if (choice === "offer") {
    if (state.shards >= 2) {
      state.shards -= 2;
      message = route
        ? state.route === "orchard" ? "The offering sinks into the roots. The next cache seems to shine a little brighter." : state.route === "choir" ? "The offering fades into the ash. The next cache seems to shine a little brighter." : `Your offering settles into ${route.name}. The next cache seems to shine a little brighter.`
        : "The offering vanishes into the stone. The next cache seems to shine a little brighter.";
      state.items.push({ name: "Shrine's Favor", glyph: "✧", effect: "Adds 20% to rare map reward odds.", kind: "luck" });
    } else {
      state.health = Math.min(MAX_HEALTH, state.health + 1);
      message = "You have no shards to give. The shrine accepts a quiet moment instead; you recover 1 vitality.";
    }
  } else {
    state.health = Math.max(0, state.health - 1);
    state.shards += 3;
    message = route
      ? state.route === "orchard" ? "The vow leaves your lips like frost. Three shards appear in the hollow root." : state.route === "choir" ? "The vow leaves your lips like smoke. Three cinders settle into the empty bowl." : `Your vow echoes through ${route.name}. Three shards appear.`
      : "The vow leaves your lips like smoke. Three shards appear in the empty bowl.";
  }
  renderStats();
  if (state.health <= 0) return endRun(false, "The vow was heavier than you thought.");
  renderResult("THE SHRINE REMEMBERS", message);
}

function rareChance() {
  const bonus = state.items.reduce((total, item) => {
    if (item.kind !== "luck") return total;
    return total + (item.name === "Shrine's Favor" ? .2 : .17);
  }, 0);
  return Math.min(.72, .18 + bonus);
}

function awardItem() {
  if (state.items.length >= MAX_ITEMS) return null;
  const available = itemCatalog.filter((item) => !state.items.some((owned) => owned.name === item.name));
  if (!available.length) return null;
  const item = randomFrom(available);
  state.items.push(item);
  renderStats();
  return item;
}

function renderResult(tag, message, showReward = false, reward = "") {
  state.screen = "result";
  const displayMessage = showReward ? `<div class="result-note">✧ &nbsp;${reward || "A rare glimmer in the dark"}</div>` : "";
  setHeader(tag, `EVENT ${String(state.events).padStart(2, "0")} / ${MAX_EVENTS}`);
  setArt(showReward ? "✧" : "⌁", "THE STORY MOVES ON");
  sceneContent.innerHTML = `
    <span class="scene-tag">${tag}</span>
    <h2>${showReward ? "Something stays with you." : "The path goes on."}</h2>
    <div class="scene-copy"><p>${message}</p></div>
    ${displayMessage}
    <div class="action-row"><button type="button" class="primary-button" id="continue-button">CONTINUE DOWN &nbsp; →</button></div>`;
  el("continue-button").addEventListener("click", continueRun);
}

function showNextChapterChoices() {
  const nextChapter = state.chapter + 1;
  const routes = chapterRoutes[nextChapter];
  if (!routes) return endRun(true, getRoute()?.ending || "The last bell opens onto a quiet dawn.");
  const chapter = chapterRoman(nextChapter);
  const isFinalDoor = nextChapter === 6;
  state.screen = "chapter-select";
  setHeader(`CHAPTER ${chapterRoman(state.chapter)} COMPLETE`, `CHAPTER ${chapter} AWAITS`);
  setArt(isFinalDoor ? "🔔" : "✦", isFinalDoor ? "ONE LAST DOOR" : `TWO PATHS THROUGH CHAPTER ${chapter}`);
  sceneContent.innerHTML = `
    <span class="scene-tag">CHAPTER ${chapterRoman(state.chapter)} IS COMPLETE</span>
    <h2>${isFinalDoor ? "One last door." : "Which story comes next?"}</h2>
    <div class="scene-copy"><p>${isFinalDoor ? "No more paths branch away. The Last Bell is all that remains; your vitality and keepsakes will travel with you." : "The next chapter has two new paths. Your vitality and keepsakes travel with you; each path brings fifty encounters and three distinct boss trials."}</p></div>
    <div class="chapter-choice-grid${isFinalDoor ? " single-chapter-choice" : ""}">${Object.entries(routes).map(([routeKey, route], index) => `
      <button type="button" class="chapter-choice route-choice-${index + 1}" data-route-choice="${routeKey}">
        <span class="chapter-choice-mark${isFinalDoor ? " last-bell-mark" : ""}" aria-hidden="true">${isFinalDoor ? "" : route.glyph}</span>
        <span class="chapter-choice-label">${isFinalDoor ? "CHAPTER VI · THE LAST DOOR" : `CHAPTER ${chapter} · PATH ${index + 1}`}</span>
        <span class="chapter-choice-title">${route.name}</span>
        <span class="chapter-choice-copy">${route.description}</span>
        <span class="chapter-choice-boss">${isFinalDoor ? "THE FINAL BELL" : `FIRST KEEPER · ${route.bosses[0].name.toUpperCase()}`}</span>
      </button>`).join("")}
    </div>`;
  sceneContent.querySelectorAll("[data-route-choice]").forEach((button) => {
    button.addEventListener("click", () => beginChapter(nextChapter, button.dataset.routeChoice));
  });
}

function beginChapter(chapter, routeKey) {
  if (state.screen !== "chapter-select" || chapter !== state.chapter + 1 || !chapterRoutes[chapter]?.[routeKey]) return;
  state.chapter = chapter;
  state.route = routeKey;
  state.events = 0;
  state.chapterTimeRemaining = chapter === 6 ? 90 : 0;
  applyChapterIdentity();
  renderStats();
  state.screen = "chapter-intro";
  const route = getRoute();
  const chapterLabel = chapterRoman(chapter);
  setHeader(`CHAPTER ${chapterLabel} · ${route.name.toUpperCase()}`, chapter === 6 ? "90 SECONDS BEFORE THE BELL" : "50 SCENES · 30 EVENTS");
  setArt(route.glyph, route.name.toUpperCase());
  sceneContent.innerHTML = `
    <span class="scene-tag">${route.name.toUpperCase()}</span>
    <h2>${route.heading}</h2>
    <div class="scene-copy"><p>${route.intro}</p><p>${route.bossIntro}</p></div>
    <div class="action-row"><button type="button" class="primary-button" id="enter-chapter-button">ENTER CHAPTER ${chapterLabel} &nbsp; →</button></div>`;
  el("enter-chapter-button").addEventListener("click", createMap);
}

function continueRun() {
  if (state.screen !== "result") return;
  if (state.events % 3 === 0 && state.events > 0 && state.items.some((item) => item.kind === "heal")) {
    state.health = Math.min(MAX_HEALTH, state.health + 1);
    showToast("Your Moss Locket restores 1 vitality.");
  }
  renderStats();
  if (state.chapter === 6) return createMap();
  if (state.events % EVENTS_PER_BOSS === 0) {
    startBoss();
  } else {
    createMap();
  }
}

function startChapterTimer() {
  state.chapterTimer = window.setInterval(tickChapterTimer, 1000);
  el("story-progress").textContent = `${formatTimer(state.chapterTimeRemaining)} · BELL TIMER`;
}

function tickChapterTimer() {
  if (state.chapter !== 6 || state.chapterTimer === null) return;
  state.chapterTimeRemaining = Math.max(0, state.chapterTimeRemaining - 1);
  el("story-progress").textContent = `${formatTimer(state.chapterTimeRemaining)} · BELL TIMER`;
  renderStats();
  if (state.chapterTimeRemaining > 0) return;
  window.clearInterval(state.chapterTimer);
  state.chapterTimer = null;
  awakenLastBell();
}

function awakenLastBell() {
  state.screen = "awakening";
  document.body.dataset.lastBellPhase = "awakening";
  setHeader("THE LAST BELL WAKES", "THE QUIET IS OVER");
  setArt("🔔", "IT HAS SEEN YOU");
  sceneContent.innerHTML = `
    <span class="scene-tag">THE BELL OPENS ITS EYES</span>
    <h2>The last note is a warning.</h2>
    <div class="scene-copy"><p>The bell grows a face. Its arms tear through the quiet and reach for the sides of the world.</p></div>`;
  state.awakeningTimer = window.setTimeout(() => {
    state.awakeningTimer = null;
    startBoss();
  }, 1800);
}

function makePuzzle() {
  const patterns = [
    { values: [0, 1, 2, 0], hint: "A three-beat tide. What comes after the fourth note?", answer: 1 },
    { values: [0, 2, 0, 2], hint: "The lock swings between two gates. Which one comes next?", answer: 0 },
    { values: [0, 1, 2, 3], hint: "Four sigils in order. The pattern loops back to its beginning.", answer: 0 },
    { values: [1, 3, 1, 3], hint: "Two lights trade places, back and forth. What follows?", answer: 1 },
    { values: [2, 3, 0, 1], hint: "The sigils advance one place around the circle each beat.", answer: 2 },
    { values: [3, 1, 3, 1], hint: "The same two sigils alternate. Which one should sound now?", answer: 0 }
  ];
  return randomFrom(patterns);
}

function makeMirrorPuzzle() {
  const size = 5 + Math.floor(state.bossStage / 2);
  const turnRow = size - 3;
  const turnCol = size - 2;
  const mirrors = [[0, 1], [turnRow, 1], [turnRow, turnCol], [0, turnCol]];
  const beamCells = new Set();
  for (let col = 0; col < size; col++) beamCells.add(`0,${col}`);
  for (let row = 1; row <= turnRow; row++) {
    beamCells.add(`${row},1`);
    beamCells.add(`${row},${turnCol}`);
  }
  for (let col = 1; col <= turnCol; col++) beamCells.add(`${turnRow},${col}`);
  const decoys = shuffle(Array.from({ length: size * size }, (_, index) => [Math.floor(index / size), index % size])
    .filter(([row, col]) => !beamCells.has(`${row},${col}`))).slice(0, state.bossStage);
  mirrors.push(...decoys);
  const solution = [1, 1, 0, 0, ...decoys.map(() => Math.floor(Math.random() * 2))];
  const orientations = solution.map(() => Math.floor(Math.random() * 2));
  if (orientations.every((orientation, index) => orientation === solution[index])) orientations[0] = 1 - orientations[0];
  return { size, mirrors, orientations, solution, beam: [], solved: false };
}

function traceMirrorBeam(mirror) {
  const turn = {
    "/": [1, 0, 3, 2],
    "\\": [3, 2, 1, 0]
  };
  const path = [];
  const visited = new Set();
  let row = 0;
  let col = -1;
  let direction = 1;

  for (let step = 0; step < mirror.size * mirror.size * 4; step++) {
    row += MAZE_DIRECTIONS[direction].row;
    col += MAZE_DIRECTIONS[direction].col;
    if (row < 0 || row >= mirror.size || col < 0 || col >= mirror.size) {
      return { path, solved: row === 0 && col === mirror.size && direction === 1 };
    }

    path.push(`${row},${col}`);
    const key = `${row},${col},${direction}`;
    if (visited.has(key)) return { path, solved: false };
    visited.add(key);

    const mirrorIndex = mirror.mirrors.findIndex(([mirrorRow, mirrorCol]) => mirrorRow === row && mirrorCol === col);
    if (mirrorIndex !== -1) {
      const orientation = mirror.orientations[mirrorIndex] === 0 ? "/" : "\\";
      direction = turn[orientation][direction];
    }
  }
  return { path, solved: false };
}

function makeBalancePuzzle() {
  const leftA = 5 + Math.floor(Math.random() * 16);
  const leftB = 5 + Math.floor(Math.random() * 16);
  const total = leftA + leftB;
  const minAnswer = Math.max(1, total - 28);
  const maxAnswer = Math.min(24, total - 4);
  const answer = minAnswer + Math.floor(Math.random() * (maxAnswer - minAnswer + 1));
  const rightA = total - answer;
  const choices = shuffle([
    answer,
    ...shuffle(Array.from({ length: 24 }, (_, index) => index + 1).filter((value) => value !== answer)).slice(0, 5)
  ]);
  return { leftA, leftB, rightA, answer, choices };
}

function makeCultivationPuzzle() {
  const route = getRoute();
  const choir = state.route === "choir";
  const constraint = state.bossStage % 3;
  const labels = choir
    ? ["BASS", "TREBLE", "ECHO"]
    : route?.forceNames || ["WATER", "LIGHT", "ROOT"];
  const rules = choir
    ? [
      { name: "UNISON", description: "Each voice pulls another out of tune.", actions: [{ name: "Lower bass", delta: [2, -1, 0] }, { name: "Lift treble", delta: [-1, 2, 0] }, { name: "Blend echo", delta: [0, -1, 2] }] },
      { name: "CRESCENDO", description: "The echo now answers the bass.", actions: [{ name: "Strike bass", delta: [2, 0, 1] }, { name: "Raise treble", delta: [-1, 2, -1] }, { name: "Release echo", delta: [0, 1, 2] }] },
      { name: "REST", description: "Silence shifts the weight of every note.", actions: [{ name: "Deepen bass", delta: [2, 1, -1] }, { name: "Hold treble", delta: [-1, 2, 1] }, { name: "Return echo", delta: [0, -1, 2] }] }
    ]
    : !route?.forceNames
      ? [
      { name: "FROSTLINE", description: "Every bloom draws water from the light.", actions: [{ name: "Call rain", delta: [2, -1, 0] }, { name: "Turn to sun", delta: [-1, 2, 0] }, { name: "Feed the roots", delta: [0, -1, 2] }] },
      { name: "STARFALL", description: "Falling stars feed both leaf and root.", actions: [{ name: "Catch the rain", delta: [1, 0, 1] }, { name: "Open the petals", delta: [-1, 2, -1] }, { name: "Bury starlight", delta: [0, 1, 2] }] },
      { name: "ROOTBOUND", description: "The roots drink from the light above.", actions: [{ name: "Flood the roots", delta: [2, 0, -1] }, { name: "Turn the leaves", delta: [-1, 1, 1] }, { name: "Feed the soil", delta: [0, -1, 2] }] }
      ]
      : [
        { name: "ALIGN", description: "Each force changes the balance of the other two.", actions: [{ name: `${route.forceActions[0]} ${labels[0].toLowerCase()}`, delta: [2, -1, 0] }, { name: `${route.forceActions[1]} ${labels[1].toLowerCase()}`, delta: [-1, 2, 0] }, { name: `${route.forceActions[2]} ${labels[2].toLowerCase()}`, delta: [0, -1, 2] }] },
        { name: "EXCHANGE", description: "A change in one force can feed or weaken another.", actions: [{ name: `${route.forceActions[1]} ${labels[0].toLowerCase()}`, delta: [1, 0, 1] }, { name: `${route.forceActions[2]} ${labels[1].toLowerCase()}`, delta: [-1, 2, -1] }, { name: `${route.forceActions[0]} ${labels[2].toLowerCase()}`, delta: [0, 1, 2] }] },
        { name: "RETURN", description: "Every force must settle before the trial can end.", actions: [{ name: `${route.forceActions[2]} ${labels[0].toLowerCase()}`, delta: [2, 0, -1] }, { name: `${route.forceActions[0]} ${labels[1].toLowerCase()}`, delta: [-1, 1, 1] }, { name: `${route.forceActions[1]} ${labels[2].toLowerCase()}`, delta: [0, -1, 2] }] }
      ];
  const rule = rules[constraint];
  const start = [8, 8, 8];
  const counts = Array.from({ length: 3 }, () => 1 + Math.floor(Math.random() * 3));
  const target = [...start];
  rule.actions.forEach((action, actionIndex) => {
    action.delta.forEach((change, valueIndex) => {
      target[valueIndex] += change * counts[actionIndex];
    });
  });
  return { values: [...start], target, labels, movesLeft: counts.reduce((total, count) => total + count, 0), rule };
}

function makeUniquePuzzle(type) {
  const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  if (type === "gearchain") {
    const target = Array.from({ length: 4 }, () => randomInt(0, 3));
    const current = target.map((value) => (value + randomInt(1, 3)) % 4);
    return { current, target };
  }
  if (type === "pearlbid") {
    const values = Array.from({ length: 6 }, () => randomInt(1, 8));
    return { values, target: values[0] + values[1], selected: [] };
  }
  if (type === "pressure") {
    const current = Array.from({ length: 3 }, () => randomInt(1, 5));
    return { current, target: current.map((value) => Math.max(0, Math.min(6, value + randomInt(-2, 2)))) };
  }
  if (type === "ballot") {
    const ballots = ["YES", "YES", "YES", "NO", "NO", "ABSTAIN"];
    return { ballots: shuffle(ballots), target: randomInt(2, 3), selected: [] };
  }
  if (type === "ledger") {
    const falseIndex = randomInt(0, 3);
    const rows = Array.from({ length: 4 }, (_, index) => {
      const deposits = randomInt(12, 38);
      const withdrawals = randomInt(2, 10);
      const actual = deposits - withdrawals;
      return { deposits, withdrawals, balance: actual + (index === falseIndex ? randomFrom([-2, 2]) : 0) };
    });
    return { rows, answer: falseIndex };
  }
  if (type === "sentence") {
    const prompts = [
      { before: "A city must hear", after: "voice.", choices: ["every", "quiet", "paper", "first"], answer: "every" },
      { before: "Silence cannot erase", after: "name.", choices: ["a", "loud", "stone", "their"], answer: "a" },
      { before: "Every law begins with", after: "to one another.", choices: ["listening", "running", "winter", "silver"], answer: "listening" }
    ];
    const prompt = randomFrom(prompts);
    return { ...prompt, choices: shuffle(prompt.choices) };
  }
  if (type === "trapdoors") {
    const lanterns = Array.from({ length: 4 }, () => randomInt(0, 2));
    return { lanterns, safe: lanterns.map((index) => (index + 1) % 3), row: 0 };
  }
  if (type === "rhythm") {
    return { beats: Array.from({ length: 5 }, () => randomInt(0, 3)), next: 0, phase: 0, targetStart: 45, targetEnd: 55 };
  }
  if (type === "trajectory") {
    const angle = randomFrom([20, 30, 40, 50, 60]);
    const force = randomInt(2, 5);
    return { angle: 20, force: 2, target: angle / 10 * force };
  }
  if (type === "graft") {
    return { edges: Array.from({ length: 6 }, () => false) };
  }
  if (type === "edict") {
    const clauses = [
      { id: "record", text: "Record every citizen's name.", requires: [] },
      { id: "hear", text: "Hear each petition.", requires: [] },
      { id: "weigh", text: "Weigh each claim against the record.", requires: ["record"] },
      { id: "publish", text: "Publish the law for all to read.", requires: ["hear", "weigh"] }
    ];
    return { clauses: shuffle(clauses), selected: [] };
  }
  if (type === "tracking") {
    const swaps = Array.from({ length: 5 }, () => {
      const first = randomInt(0, 2);
      let second = randomInt(0, 1);
      if (second >= first) second += 1;
      return [first, second];
    });
    let target = 0;
    swaps.forEach(([first, second]) => {
      if (target === first) target = second;
      else if (target === second) target = first;
    });
    return { swaps, target };
  }
  if (type === "thermosort") {
    return { values: shuffle([-9, -4, 2, 7]), answer: [-9, -4, 2, 7], next: 0 };
  }
  if (type === "staircase") return { position: 0, target: randomInt(9, 14) };
  if (type === "shadowdial") {
    const target = randomInt(0, 7);
    return { angle: (target + randomInt(1, 7)) % 8, target };
  }
  if (type === "heatflow") {
    const current = [3, 3, 3];
    const target = [...current];
    const actions = [];
    while (actions.length < 4) {
      const action = randomFrom(target.map((value, index) => value > 0 ? index : -1).filter((index) => index >= 0));
      const from = action;
      const to = (action + 1) % 3;
      target[from] -= 1;
      target[to] += 1;
      actions.push(action);
    }
    return { current, target, movesLeft: actions.length };
  }
  if (type === "verdict") return { phase: randomInt(0, 99), targetStart: 45, targetEnd: 55 };
  if (type === "orbit") {
    const target = Array.from({ length: 3 }, () => randomInt(0, 3));
    const current = [...target];
    for (let turn = 0; turn < 4; turn++) {
      const index = randomInt(0, 2);
      current[index] = (current[index] + 3) % 4;
      if (index < 2) current[index + 1] = (current[index + 1] + 3) % 4;
    }
    if (current.every((phase, index) => phase === target[index])) {
      current[0] = (current[0] + 3) % 4;
      current[1] = (current[1] + 3) % 4;
    }
    return { current, target };
  }
  return null;
}

function renderUniquePuzzle(type) {
  const puzzle = state.uniquePuzzle;
  const symbols = ["✦", "◐", "⌁", "⌘"];
  const button = (label, action, index = "", value = "", disabled = false) =>
    `<button type="button" class="unique-button" data-unique-action="${action}" data-unique-index="${index}" data-unique-value="${value}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const progress = (text) => `<p class="unique-progress">${text}</p>`;
  let board = "";

  if (type === "gearchain") {
    board = `<div class="unique-wheel-row"><div><span>ENGINE MARKS</span><div class="unique-wheels">${puzzle.target.map((value) => `<span>${symbols[value]}</span>`).join("")}</div></div><div><span>TURN THE WHEELS</span><div class="unique-wheels">${puzzle.current.map((value, index) => button(symbols[value], "rotate", index)).join("")}</div></div></div>`;
  } else if (type === "pearlbid") {
    board = `${progress(`COURT DEMANDS ${puzzle.target} WEIGHT · SELECTED ${puzzle.selected.reduce((sum, index) => sum + puzzle.values[index], 0)}`)}<div class="unique-options">${puzzle.values.map((value, index) => button(`Pearl ${index + 1}<b>${value}</b>`, "pearl", index).replace('class="unique-button"', `class="unique-button${puzzle.selected.includes(index) ? " selected" : ""}"`)).join("")}</div>${button("SUBMIT BID", "submit-pearl")}`;
  } else if (type === "pressure") {
    board = `<div class="unique-options">${puzzle.current.map((value, index) => `<div class="unique-control"><span>CHAMBER ${index + 1} · TARGET ${puzzle.target[index]}</span><div>${button("−", "pressure", index, "-1")}<b>${value}</b>${button("+", "pressure", index, "+1")}</div></div>`).join("")}</div>${button("RELEASE PRESSURE", "submit-pressure")}`;
  } else if (type === "ballot") {
    const yesVotes = puzzle.selected.filter((index) => puzzle.ballots[index] === "YES").length;
    board = `${progress(`SELECT ${puzzle.target} YES VOTES · ${puzzle.selected.length} BALLOTS / ${yesVotes} YES SELECTED`)}<div class="unique-options">${puzzle.ballots.map((vote, index) => button(`BALLOT ${index + 1}<b>${vote}</b>`, "ballot", index).replace('class="unique-button"', `class="unique-button${puzzle.selected.includes(index) ? " selected" : ""}"`)).join("")}</div>${button("COUNT THE BALLOTS", "submit-ballot")}`;
  } else if (type === "ledger") {
    board = `<div class="unique-ledger"><div><b>ENTRY</b><b>DEPOSIT</b><b>WITHDRAW</b><b>RECORDED</b></div>${puzzle.rows.map((row, index) => `<button type="button" class="unique-ledger-row" data-unique-action="ledger" data-unique-index="${index}"><span>${String.fromCharCode(65 + index)}</span><span>${row.deposits}</span><span>${row.withdrawals}</span><span>${row.balance}</span></button>`).join("")}</div>`;
  } else if (type === "sentence") {
    board = `<div class="unique-sentence">${puzzle.before} <strong>_____</strong> ${puzzle.after}</div><div class="unique-options">${puzzle.choices.map((word) => button(word, "sentence", "", word)).join("")}</div>`;
  } else if (type === "trapdoors") {
    board = `${progress(`ROW ${puzzle.row + 1} / ${puzzle.safe.length} · CHOOSE ONE DOOR CLOCKWISE FROM THE SPOTLIGHT`)}<div class="unique-trapdoor-grid">${puzzle.lanterns.map((lantern, row) => `<div><span>ROW ${row + 1} · ${["○", "△", "□"][lantern]} LIT</span>${["○", "△", "□"].map((shape, index) => button(shape, "trapdoor", index, row, row !== puzzle.row)).join("")}</div>`).join("")}</div>`;
  } else if (type === "rhythm") {
    board = `${progress(`BEAT ${puzzle.next + 1} / ${puzzle.beats.length} · TAP THE SHOWN NOTE ON THE MARK`)}<div class="unique-sequence rhythm-pattern">${puzzle.beats.map((beat) => `<span>${["♩", "♪", "♫", "♬"][beat]}</span>`).join("")}</div><div class="verdict-track"><span class="verdict-zone" style="left:${puzzle.targetStart}%;width:${puzzle.targetEnd - puzzle.targetStart}%"></span><span class="verdict-needle" id="unique-meter-needle" style="left:${puzzle.phase}%"></span></div><div class="unique-options">${["♩", "♪", "♫", "♬"].map((note, index) => button(note, "rhythm", index)).join("")}</div>`;
  } else if (type === "trajectory") {
    const range = puzzle.angle / 10 * puzzle.force;
    board = `${progress(`TARGET LANDING DISTANCE: ${puzzle.target} · CURRENT ARC: ${range}`)}<div class="unique-options"><div class="unique-control"><span>ANGLE · ${puzzle.angle}°</span><div>${button("−10°", "aim-angle", "", "-10", puzzle.angle <= 10)}${button("+10°", "aim-angle", "", "10", puzzle.angle >= 80)}</div></div><div class="unique-control"><span>FORCE · ${puzzle.force}</span><div>${button("−", "aim-force", "", "-1", puzzle.force <= 1)}${button("+", "aim-force", "", "1", puzzle.force >= 6)}</div></div></div>${button("LAUNCH", "launch")}`;
  } else if (type === "graft") {
    const edgeLabels = ["ROOT ↗ LEFT", "ROOT ↘ RIGHT", "LEFT ↘ JOIN", "RIGHT ↗ JOIN", "JOIN → TRUNK", "TRUNK → CROWN"];
    board = `<div class="unique-graft-map">${edgeLabels.map((label, index) => button(`${puzzle.edges[index] ? "●" : "○"} ${label}`, "graft", index).replace('class="unique-button"', `class="unique-button${puzzle.edges[index] ? " selected" : ""}"`)).join("")}</div>`;
  } else if (type === "edict") {
    board = `${progress(`ENACTED · ${puzzle.selected.length} / ${puzzle.clauses.length} · FOLLOW EACH CLAUSE'S PREREQUISITES`)}<div class="unique-sequence">${puzzle.clauses.map((clause) => button(`${clause.text}<small>${clause.requires.length ? `Requires: ${clause.requires.join(" + ")}` : "No prerequisite"}</small>`, "edict", "", clause.id, puzzle.selected.includes(clause.id))).join("")}</div>`;
  } else if (type === "tracking") {
    board = `${progress(`THE SILVER HOOF STARTS LEFT · TRACK EACH SWAP: ${puzzle.swaps.map(([a, b]) => `${a + 1}↔${b + 1}`).join(" · ")}`)}<div class="unique-options">${["LEFT", "CENTER", "RIGHT"].map((cup, index) => button(`${cup}<b>${["◒", "◓", "◑"][index]}</b>`, "tracking", index)).join("")}</div>`;
  } else if (type === "thermosort") {
    board = `${progress(`CLICK FROM COLDEST TO WARMEST · ${puzzle.next} / ${puzzle.answer.length}`)}<div class="unique-sequence">${puzzle.values.map((value) => button(`${value}°`, "thermosort", "", value)).join("")}</div>`;
  } else if (type === "staircase") {
    board = `${progress(`CURRENT STEP ${puzzle.position} · LANDING ${puzzle.target}`)}<div class="unique-options">${[1, 2, 3].map((step) => button(`CLIMB ${step}`, "stair", "", step, puzzle.position + step > puzzle.target)).join("")}</div>`;
  } else if (type === "shadowdial") {
    board = `${progress(`TURN THE SHADOW TO ${["N", "NE", "E", "SE", "S", "SW", "W", "NW"][puzzle.target]}`)}<div class="unique-dial"><span>${["N", "NE", "E", "SE", "S", "SW", "W", "NW"][puzzle.angle]}</span><div>${button("↺", "shadow", "", "-1")}${button("↻", "shadow", "", "1")}</div></div>${button("CAST THE SHADOW", "cast-shadow")}`;
  } else if (type === "heatflow") {
    board = `${progress(`TARGET · HEAT ${puzzle.target[0]} / ASH ${puzzle.target[1]} / LIGHT ${puzzle.target[2]} · ${puzzle.movesLeft} MOVES`)}<div class="unique-options">${["VENT", "REFINE", "KINDLE"].map((action, index) => button(action, "heat", index, "", puzzle.current[index] <= 0)).join("")}</div><div class="unique-status">HEAT ${puzzle.current[0]} · ASH ${puzzle.current[1]} · LIGHT ${puzzle.current[2]}</div>`;
  } else if (type === "verdict") {
    board = `<div class="verdict-track"><span class="verdict-zone" style="left:${puzzle.targetStart}%;width:${puzzle.targetEnd - puzzle.targetStart}%"></span><span class="verdict-needle" id="verdict-needle" style="left:${puzzle.phase}%"></span></div>${button("DELIVER YOUR APPEAL", "strike-verdict")}`;
  } else if (type === "orbit") {
    board = `${progress("A TURN PULLS THE NEXT MOON FORWARD")}<div class="unique-wheel-row">${puzzle.current.map((phase, index) => `<div><span>ORBIT ${index + 1} · TARGET ${puzzle.target[index]}</span>${button(["☾", "◔", "◑", "◕"][phase], "orbit", index)}</div>`).join("")}</div>`;
  }

  return `<div class="unique-challenge"><p class="puzzle-hint">${uniqueBossMechanics[type].description}</p>${board}</div>`;
}

function uniqueMistake(type) {
  applyBossMistake(uniqueBossMechanics[type].mistake);
  if (state.screen !== "boss") return;
  state.uniquePuzzle = makeUniquePuzzle(type);
  renderBoss();
}

function handleUniqueAction(action, index, value) {
  const type = getCurrentBoss().type;
  const puzzle = state.uniquePuzzle;
  const number = Number(value);
  const succeed = () => advanceBossRound();
  const mismatch = () => uniqueMistake(type);

  if (action === "rotate") {
    puzzle.current[index] = (puzzle.current[index] + 1) % 4;
    if (puzzle.current.every((phase, cell) => phase === puzzle.target[cell])) succeed();
    else renderBoss();
  } else if (action === "orbit") {
    puzzle.current[index] = (puzzle.current[index] + 1) % 4;
    if (index < 2) puzzle.current[index + 1] = (puzzle.current[index + 1] + 1) % 4;
    if (puzzle.current.every((phase, cell) => phase === puzzle.target[cell])) succeed();
    else renderBoss();
  } else if (action === "pearl" || action === "ballot") {
    const selected = puzzle.selected;
    puzzle.selected = selected.includes(index) ? selected.filter((item) => item !== index) : [...selected, index];
    renderBoss();
  } else if (action === "submit-pearl") {
    const total = puzzle.selected.reduce((sum, selected) => sum + puzzle.values[selected], 0);
    if (total === puzzle.target) succeed();
    else mismatch();
  } else if (action === "pressure") {
    puzzle.current[index] = Math.max(0, Math.min(6, puzzle.current[index] + number));
    renderBoss();
  } else if (action === "submit-pressure") {
    if (puzzle.current.every((pressure, chamber) => pressure === puzzle.target[chamber])) succeed();
    else mismatch();
  } else if (action === "submit-ballot") {
    const yesVotes = puzzle.selected.filter((selected) => puzzle.ballots[selected] === "YES").length;
    if (yesVotes === puzzle.target && puzzle.selected.length === puzzle.target) succeed();
    else mismatch();
  } else if (action === "ledger") {
    if (index === puzzle.rows.findIndex((row) => row.deposits - row.withdrawals !== row.balance)) succeed();
    else mismatch();
  } else if (action === "sentence") {
    if (value === puzzle.answer) succeed();
    else mismatch();
  } else if (action === "edict") {
    const clause = puzzle.clauses.find((item) => item.id === value);
    if (!clause || !clause.requires.every((requirement) => puzzle.selected.includes(requirement))) return mismatch();
    puzzle.selected.push(clause.id);
    if (puzzle.selected.length === puzzle.clauses.length) succeed();
    else renderBoss();
  } else if (action === "thermosort") {
    if (Number(value) !== puzzle.answer[puzzle.next]) return mismatch();
    puzzle.next += 1;
    if (puzzle.next >= puzzle.values.length) succeed();
    else renderBoss();
  } else if (action === "rhythm") {
    const onBeat = puzzle.phase >= puzzle.targetStart && puzzle.phase <= puzzle.targetEnd;
    if (index !== puzzle.beats[puzzle.next] || !onBeat) return mismatch();
    puzzle.next += 1;
    if (puzzle.next >= puzzle.beats.length) succeed();
    else {
      puzzle.phase = 0;
      renderBoss();
    }
  } else if (action === "trapdoor") {
    if (index !== puzzle.safe[Number(value)]) return mismatch();
    puzzle.row += 1;
    if (puzzle.row >= puzzle.safe.length) succeed();
    else renderBoss();
  } else if (action === "aim-angle") {
    puzzle.angle = Math.max(10, Math.min(90, puzzle.angle + number));
    renderBoss();
  } else if (action === "aim-force") {
    puzzle.force = Math.max(1, Math.min(6, puzzle.force + number));
    renderBoss();
  } else if (action === "launch") {
    if (puzzle.angle / 10 * puzzle.force === puzzle.target) succeed();
    else mismatch();
  } else if (action === "graft") {
    puzzle.edges[index] = !puzzle.edges[index];
    const leftPath = puzzle.edges[0] && puzzle.edges[2];
    const rightPath = puzzle.edges[1] && puzzle.edges[3];
    const selectedEdges = puzzle.edges.filter(Boolean).length;
    if ((leftPath !== rightPath) && puzzle.edges[4] && puzzle.edges[5] && selectedEdges === 4) succeed();
    else renderBoss();
  } else if (action === "tracking") {
    if (index === puzzle.target) succeed();
    else mismatch();
  } else if (action === "stair") {
    puzzle.position += number;
    if (puzzle.position === puzzle.target) succeed();
    else renderBoss();
  } else if (action === "shadow") {
    puzzle.angle = (puzzle.angle + number + 8) % 8;
    renderBoss();
  } else if (action === "cast-shadow") {
    if (puzzle.angle === puzzle.target) succeed();
    else mismatch();
  } else if (action === "heat") {
    const from = index;
    const to = (index + 1) % 3;
    if (puzzle.current[from] > 0) {
      puzzle.current[from] -= 1;
      puzzle.current[to] += 1;
      puzzle.movesLeft -= 1;
    }
    if (puzzle.current.every((level, chamber) => level === puzzle.target[chamber])) succeed();
    else if (puzzle.movesLeft <= 0) mismatch();
    else renderBoss();
  } else if (action === "strike-verdict") {
    if (puzzle.phase >= puzzle.targetStart && puzzle.phase <= puzzle.targetEnd) succeed();
    else mismatch();
  }
}

function makeMaze(size) {
  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => ({
    visited: false,
    walls: { top: true, right: true, bottom: true, left: true }
  })));
  const stack = [[0, 0]];
  grid[0][0].visited = true;

  while (stack.length) {
    const [row, col] = stack[stack.length - 1];
    const neighbors = shuffle(MAZE_DIRECTIONS).filter((direction) => {
      const nextRow = row + direction.row;
      const nextCol = col + direction.col;
      return nextRow >= 0 && nextRow < size && nextCol >= 0 && nextCol < size && !grid[nextRow][nextCol].visited;
    });
    if (!neighbors.length) {
      stack.pop();
      continue;
    }

    const direction = neighbors[0];
    const nextRow = row + direction.row;
    const nextCol = col + direction.col;
    grid[row][col].walls[direction.wall] = false;
    grid[nextRow][nextCol].walls[direction.opposite] = false;
    grid[nextRow][nextCol].visited = true;
    stack.push([nextRow, nextCol]);
  }

  grid.forEach((row) => row.forEach((cell) => delete cell.visited));
  return { size, grid, row: 0, col: 0 };
}

function setupBossRound() {
  const boss = getCurrentBoss();
  if (boss.type === "pattern") state.puzzle = makePuzzle();
  if (boss.type === "maze") state.maze = makeMaze(getMazeSize());
  if (boss.type === "memory") {
    state.memorySequence = Array.from({ length: getMemoryLength() }, () => Math.floor(Math.random() * RUNE_GLYPHS.length));
    state.memoryIndex = 0;
    state.memoryShowing = true;
  }
  if (boss.type === "mirror") {
    state.mirror = makeMirrorPuzzle();
    const beam = traceMirrorBeam(state.mirror);
    state.mirror.beam = beam.path;
    state.mirror.solved = beam.solved;
  }
  if (boss.type === "balance") state.balancePuzzle = makeBalancePuzzle();
  if (boss.type === "cultivate") state.garden = makeCultivationPuzzle();
  if (uniqueBossMechanics[boss.type]) state.uniquePuzzle = makeUniquePuzzle(boss.type);
}

function startBoss() {
  stopBossTimer();
  state.screen = "boss";
  state.bossStage = 0;
  if (state.chapter === 6) {
    state.health = 3;
    document.body.dataset.lastBellPhase = "boss";
  }
  const boss = getCurrentBoss();
  state.bossTime = getBossTimeLimit() + getBossTimeBonus();
  state.bossWardCharges = state.chapter === 6 ? 0 : state.items.filter((item) => item.kind === "ward").length;
  state.bossThreadCharges = state.chapter === 6 ? 0 : state.items.filter((item) => item.kind === "thread").length;
  setupBossRound();
  setHeader(`BOSS TRIAL · ${boss.name.toUpperCase()}`, `${formatTimer(state.bossTime)} REMAINING`);
  setArt(boss.glyph, boss.name.toUpperCase());
  renderStats();
  renderBoss();
  state.bossTimer = window.setInterval(tickBoss, 1000);
}

function renderBoss() {
  if (state.screen !== "boss") return;
  const boss = getCurrentBoss();
  const roundCount = getBossRoundCount(boss);
  const roundName = uniqueBossMechanics[boss.type]?.roundName || ({
    pattern: "SIGIL",
    maze: "MAZE",
    memory: "ECHO",
    mirror: "BEAM",
    balance: state.route === "choir" ? "CHORD" : "WEIGHT",
    cultivate: state.route === "choir" ? "MEASURE" : "GROWTH"
  }[boss.type] || "TRIAL");
  const seconds = Math.max(0, state.bossTime);
  const percent = Math.max(0, seconds / (getBossTimeLimit() + getBossTimeBonus()) * 100);
  let challenge;

  if (boss.type === "pattern") {
    const sequence = state.puzzle.values.map((value) => `<span class="rune" aria-label="${RUNE_NAMES[value]}">${RUNE_GLYPHS[value]}</span>`).join('<span class="sequence-separator">·</span>');
    challenge = `
      <div class="puzzle-sequence" aria-label="Sigil pattern: ${state.puzzle.values.map((value) => RUNE_NAMES[value]).join(", ")}">${sequence}<span class="sequence-separator">·</span><span class="rune rune-blank" aria-label="Missing sigil">?</span></div>
      <p class="puzzle-hint">${state.puzzle.hint}</p>
      <div class="answer-grid" aria-label="Choose the next sigil">
        ${RUNE_GLYPHS.map((glyph, index) => `<button type="button" class="answer-button" data-answer="${index}" aria-label="Answer ${RUNE_NAMES[index]}">${glyph}</button>`).join("")}
      </div>`;
  } else if (boss.type === "maze") {
    const maze = state.maze;
    const currentCell = maze.grid[maze.row][maze.col];
    const cells = maze.grid.map((row, rowIndex) => row.map((cell, colIndex) => {
      const isPlayer = rowIndex === maze.row && colIndex === maze.col;
      const isExit = rowIndex === maze.size - 1 && colIndex === maze.size - 1;
      const canMove = MAZE_DIRECTIONS.some((direction) =>
        !currentCell.walls[direction.wall] &&
        rowIndex === maze.row + direction.row &&
        colIndex === maze.col + direction.col
      );
      const border = ["top", "right", "bottom", "left"].map((wall) =>
        `border-${wall}:${cell.walls[wall] ? "2px solid rgba(205, 211, 190, .62)" : "2px solid transparent"}`
      ).join(";");
      const label = isPlayer ? "You are here" : isExit ? "Exit" : `Row ${rowIndex + 1}, column ${colIndex + 1}`;
      const glyph = isPlayer ? "◆" : isExit ? "◇" : "";
      return `<button type="button" class="maze-cell${isPlayer ? " maze-player" : ""}${isExit ? " maze-exit" : ""}" data-maze-move="${rowIndex},${colIndex}" aria-label="${label}" style="${border}" ${isPlayer || (!canMove && state.chapter !== 6) ? "disabled" : ""}>${glyph}</button>`;
    }).join("")).join("");
    challenge = `
      <p class="puzzle-hint">CHAMBER ${state.bossStage + 1} / ${roundCount} · TRACE the open corridors from ◆ to ◇.</p>
      <div class="maze-board" style="--maze-size:${maze.size}" aria-label="${maze.size} by ${maze.size} maze">${cells}</div>
      <div class="maze-legend"><span>◆ YOU</span><span>◇ EXIT</span><span>Follow the open walls</span></div>`;
  } else if (boss.type === "memory") {
    const sequence = state.memorySequence.map((value) => `<span class="rune">${RUNE_GLYPHS[value]}</span>`).join('<span class="sequence-separator">·</span>');
    const shown = state.memoryShowing ? sequence : state.memorySequence.map(() => '<span class="rune rune-blank">·</span>').join('<span class="sequence-separator">·</span>');
    challenge = `
      <p class="puzzle-hint">ECHO ${state.bossStage + 1} / ${roundCount} · Memorize the sigils, then repeat them in order.</p>
      <div class="puzzle-sequence memory-sequence" id="memory-display" aria-label="${state.memoryShowing ? `Memorize: ${state.memorySequence.map((value) => RUNE_NAMES[value]).join(", ")}` : "The sequence is hidden"}">${shown}</div>
      <p class="memory-progress" id="memory-progress">${state.memoryShowing ? "MEMORIZE THE SEQUENCE" : `SIGIL 1 / ${state.memorySequence.length}`}</p>
      <div class="memory-input" id="memory-input"></div>
      <div class="answer-grid" aria-label="Repeat the sigil sequence">
        ${RUNE_GLYPHS.map((glyph, index) => `<button type="button" class="answer-button" data-memory-answer="${index}" aria-label="Repeat ${RUNE_NAMES[index]}" ${state.memoryShowing ? "disabled" : ""}>${glyph}</button>`).join("")}
      </div>`;
  } else if (boss.type === "mirror") {
    const beam = new Set(state.mirror.beam);
    const mirrorAt = (row, col) => state.mirror.mirrors.findIndex(([mirrorRow, mirrorCol]) => mirrorRow === row && mirrorCol === col);
    const cells = Array.from({ length: state.mirror.size }, (_, row) => Array.from({ length: state.mirror.size }, (_, col) => {
      const index = mirrorAt(row, col);
      const isSource = row === 0 && col === 0;
      const isTarget = row === 0 && col === state.mirror.size - 1;
      const onBeam = beam.has(`${row},${col}`);
      const glyph = index !== -1 ? (state.mirror.orientations[index] === 0 ? "/" : "\\") : isSource ? "›" : isTarget ? "✦" : onBeam ? "·" : "";
      const classes = ["mirror-cell", index !== -1 ? "mirror-tile" : "", onBeam ? "beam-lit" : "", isSource ? "mirror-source" : "", isTarget ? "mirror-target" : ""].filter(Boolean).join(" ");
      if (index !== -1) return `<button type="button" class="${classes}" data-mirror="${index}" aria-label="Mirror ${index + 1}, orientation ${glyph}; rotate it">${glyph}</button>`;
      return `<span class="${classes}" aria-label="${isSource ? "Light source" : isTarget ? "Star target" : onBeam ? "Light beam" : "Empty glass"}">${glyph}</span>`;
    }).join("")).join("");
    challenge = `
      <p class="puzzle-hint">${state.route === "choir" ? "VERSE" : "BEAM"} ${state.bossStage + 1} / ${roundCount} · Rotate mirrors to send the light from the source to the star.</p>
      <div class="mirror-labels"><span>LIGHT SOURCE</span><span>STAR TARGET</span></div>
      <div class="mirror-board" style="--mirror-size:${state.mirror.size}" aria-label="Mirror alignment board">${cells}</div>
      <div class="maze-legend"><span>Click a mirror to rotate it</span><span>Lit cells show the beam path</span></div>`;
  } else if (boss.type === "balance") {
    const puzzle = state.balancePuzzle;
    const choir = state.route === "choir";
    challenge = `
      <p class="puzzle-hint">${choir ? "CHORD" : "WEIGHT"} ${state.bossStage + 1} / ${roundCount} · ${choir ? "Both voices must resolve together. Find the missing note." : "Both pans are level. Find the missing weight."}</p>
      <div class="balance-equation" aria-label="${puzzle.leftA} plus ${puzzle.leftB} equals ${puzzle.rightA} plus a missing value">
        <div class="balance-pan"><span>${choir ? "FIRST VOICE" : "LEFT PAN"}</span><strong>${puzzle.leftA} + ${puzzle.leftB} = ${puzzle.leftA + puzzle.leftB}</strong></div>
        <div class="balance-scale" aria-hidden="true">${choir ? "♫" : "⚖"}</div>
        <div class="balance-pan"><span>${choir ? "ANSWERING VOICE" : "RIGHT PAN"}</span><strong>${puzzle.rightA} + <em>?</em></strong></div>
      </div>
      <div class="answer-grid weight-grid" aria-label="Choose the missing weight">
        ${puzzle.choices.map((weight) => `<button type="button" class="answer-button weight-button" data-balance-answer="${weight}" aria-label="Weight ${weight}">${weight}</button>`).join("")}
      </div>`;
  } else if (boss.type === "cultivate") {
    const garden = state.garden;
    const choir = state.route === "choir";
    const labels = garden.labels;
    const meters = labels.map((label, index) => {
      const value = garden.values[index];
      const target = garden.target[index];
      const fill = Math.max(0, Math.min(100, value / Math.max(target, 1) * 100));
      return `<div class="growth-meter"><div class="growth-meter-label"><span>${label}</span><strong>${value} / ${target}</strong></div><div class="growth-track"><span style="width:${fill}%"></span></div></div>`;
    }).join("");
    const actions = garden.rule.actions.map((action, index) => {
      const detail = action.delta
        .map((change, index) => change === 0 ? "" : `${change > 0 ? "+" : ""}${change} ${labels[index].toLowerCase()}`)
        .filter(Boolean)
        .join(", ");
      return `<button type="button" class="choice-button growth-action" data-garden-action="${index}"><span class="choice-main">${action.name}</span><span class="choice-detail">${detail}</span></button>`;
    }).join("");
    challenge = `
      <p class="puzzle-hint">${choir ? "MEASURE" : "GROWTH"} ${state.bossStage + 1} / ${roundCount} · ${garden.rule.name}: ${garden.rule.description}</p>
      <p class="growth-moves">Reach all three targets in ${garden.movesLeft} actions.</p>
      <div class="growth-meters">${meters}</div>
      <div class="growth-actions">${actions}</div>`;
  } else {
    challenge = renderUniquePuzzle(boss.type);
  }

  sceneContent.innerHTML = `
    <span class="scene-tag">${boss.name.toUpperCase()}</span>
    <h2>${{
      pattern: "Solve the sigil sequence.",
      maze: "Find the way through.",
      memory: "Listen. Remember. Repeat.",
      mirror: "Turn the light.",
      balance: state.route === "choir" ? "Resolve the chord." : "Set the scales level.",
      cultivate: state.route === "choir" ? "Tune the voices." : getRoute()?.forceNames ? "Align the three forces." : "Tend the impossible garden."
    }[boss.type] || uniqueBossMechanics[boss.type]?.title || "Face the trial."}</h2>
    <div class="scene-copy"><p>${getBossDescription(boss)}</p></div>
    <div class="boss-card">
      <div class="boss-head"><span>${roundName} ${state.bossStage + 1} / ${roundCount}</span><span>TIME REMAINING</span></div>
      <div class="boss-timer" id="boss-timer">${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}</div>
      <div class="boss-track"><span id="boss-track-fill" style="width:${percent}%"></span></div>
    </div>
    ${challenge}`;
  sceneContent.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => answerPuzzle(Number(button.dataset.answer)));
  });
  sceneContent.querySelectorAll("[data-maze-move]").forEach((button) => {
    button.addEventListener("click", () => {
      const [row, col] = button.dataset.mazeMove.split(",").map(Number);
      moveMaze(row, col);
    });
  });
  sceneContent.querySelectorAll("[data-memory-answer]").forEach((button) => {
    button.addEventListener("click", () => answerMemory(Number(button.dataset.memoryAnswer)));
  });
  sceneContent.querySelectorAll("[data-mirror]").forEach((button) => {
    button.addEventListener("click", () => rotateMirror(Number(button.dataset.mirror)));
  });
  sceneContent.querySelectorAll("[data-balance-answer]").forEach((button) => {
    button.addEventListener("click", () => answerBalance(Number(button.dataset.balanceAnswer)));
  });
  sceneContent.querySelectorAll("[data-garden-action]").forEach((button) => {
    button.addEventListener("click", () => tendGarden(Number(button.dataset.gardenAction)));
  });
  sceneContent.querySelectorAll("[data-unique-action]").forEach((button) => {
    button.addEventListener("click", () => handleUniqueAction(
      button.dataset.uniqueAction,
      Number(button.dataset.uniqueIndex),
      button.dataset.uniqueValue
    ));
  });

  if (boss.type === "memory" && state.memoryShowing) {
    window.clearTimeout(state.memoryRevealTimer);
    const revealMs = state.chapter >= 2 ? 1100 : 1500;
    state.memoryRevealTimer = window.setTimeout(() => {
      if (state.screen !== "boss" || !state.memoryShowing) return;
      state.memoryShowing = false;
      const display = el("memory-display");
      if (display) {
        display.setAttribute("aria-label", "The sequence is hidden");
        display.innerHTML = state.memorySequence.map(() => '<span class="rune rune-blank">·</span>').join('<span class="sequence-separator">·</span>');
      }
      const progress = el("memory-progress");
      if (progress) progress.textContent = `SIGIL 1 / ${state.memorySequence.length}`;
      sceneContent.querySelectorAll("[data-memory-answer]").forEach((button) => { button.disabled = false; });
    }, revealMs);
  }
  const timingTrial = boss.type === "verdict" || boss.type === "rhythm";
  if (timingTrial && state.uniqueTimer === null) {
    state.uniqueTimer = window.setInterval(() => {
      const currentType = getCurrentBoss().type;
      if (state.screen !== "boss" || (currentType !== "verdict" && currentType !== "rhythm")) {
        window.clearInterval(state.uniqueTimer);
        state.uniqueTimer = null;
        return;
      }
      state.uniquePuzzle.phase = (state.uniquePuzzle.phase + (currentType === "rhythm" ? 5 : 5)) % 100;
      const needle = el(currentType === "rhythm" ? "unique-meter-needle" : "verdict-needle");
      if (needle) needle.style.left = `${state.uniquePuzzle.phase}%`;
    }, 100);
  } else if (!timingTrial && state.uniqueTimer !== null) {
    window.clearInterval(state.uniqueTimer);
    state.uniqueTimer = null;
  }
}

function scratchScreen() {
  const side = Math.random() < .5 ? "left" : "right";
  const scratch = el("screen-scratch");
  document.body.dataset.scratch = side;
  scratch.dataset.side = side;
  scratch.classList.remove("active");
  void scratch.offsetWidth;
  scratch.classList.add("active");
  window.clearTimeout(state.scratchTimeout);
  state.scratchTimeout = window.setTimeout(() => {
    scratch.classList.remove("active");
    delete document.body.dataset.scratch;
    delete scratch.dataset.side;
    state.scratchTimeout = null;
  }, 850);
}

function clearScreenScratch() {
  window.clearTimeout(state.scratchTimeout);
  state.scratchTimeout = null;
  el("screen-scratch").classList.remove("active");
  delete el("screen-scratch").dataset.side;
  delete document.body.dataset.scratch;
}

function applyBossMistake(message) {
  if (state.chapter === 6) {
    state.health = Math.max(0, state.health - 1);
    scratchScreen();
    renderStats();
    showToast(`${message} The bell's arm scratches the screen. 1 vitality lost.`);
    if (state.health <= 0) failBoss();
    return false;
  }
  if (state.bossWardCharges > 0) {
    state.bossWardCharges -= 1;
    const remaining = state.bossWardCharges;
    showToast(`Your ward catches the mistake. ${remaining} ward charge${remaining === 1 ? " remains." : "s remain."}`);
    return true;
  }
  if (state.bossThreadCharges > 0) {
    state.bossThreadCharges -= 1;
    showToast("The Red Thread gives you one free mistake.");
    return true;
  }
  const penalty = getBossPenalty();
  state.bossTime = Math.max(0, state.bossTime - penalty);
  showToast(`${message} ${penalty} seconds lost.`);
  if (state.bossTime <= 0) failBoss();
  return false;
}

function moveMaze(row, col) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "maze") return;
  const maze = state.maze;
  const direction = MAZE_DIRECTIONS.find((candidate) =>
    row === maze.row + candidate.row && col === maze.col + candidate.col
  );
  if (!direction || maze.grid[maze.row][maze.col].walls[direction.wall]) {
    if (state.chapter === 6) {
      applyBossMistake("The bell's arm strikes the maze.");
      if (state.screen === "boss") renderBoss();
    }
    return;
  }
  maze.row = row;
  maze.col = col;
  if (row === maze.size - 1 && col === maze.size - 1) return advanceBossRound();
  renderBoss();
}

function rotateMirror(index) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "mirror") return;
  if (!Number.isInteger(index) || index < 0 || index >= state.mirror.orientations.length) return;
  const wasCorrect = state.mirror.orientations[index] === state.mirror.solution[index];
  state.mirror.orientations[index] = 1 - state.mirror.orientations[index];
  if (state.chapter === 6 && wasCorrect) {
    applyBossMistake("The mirror flashes the wrong way.");
    if (state.screen !== "boss") return;
  }
  const beam = traceMirrorBeam(state.mirror);
  state.mirror.beam = beam.path;
  state.mirror.solved = beam.solved;
  if (beam.solved) return advanceBossRound();
  renderBoss();
}

function answerBalance(answer) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "balance") return;
  if (answer !== state.balancePuzzle.answer) {
    const mistake = state.route === "choir" ? "The chord breaks apart." : "The scales tilt out of balance.";
    if (!applyBossMistake(mistake)) {
      if (state.screen !== "boss") return;
    }
    return renderBoss();
  }
  advanceBossRound();
}

function tendGarden(actionIndex) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "cultivate") return;
  const action = state.garden.rule.actions[actionIndex];
  if (!action) return;
  state.garden.values = state.garden.values.map((value, index) => Math.max(0, value + action.delta[index]));
  state.garden.movesLeft -= 1;
  if (state.garden.values.every((value, index) => value === state.garden.target[index])) return advanceBossRound();
  if (state.garden.movesLeft <= 0) {
    if (!applyBossMistake("The growth misses its measure.")) {
      if (state.screen !== "boss") return;
    }
    state.garden = makeCultivationPuzzle();
  }
  renderBoss();
}

function answerMemory(answer) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "memory" || state.memoryShowing) return;
  if (answer !== state.memorySequence[state.memoryIndex]) {
    if (!applyBossMistake("The echo slips away.")) {
      if (state.screen !== "boss") return;
    }
    state.memoryIndex = 0;
    state.memoryShowing = true;
    return renderBoss();
  }
  state.memoryIndex += 1;
  const progress = el("memory-progress");
  const input = el("memory-input");
  if (progress) progress.textContent = state.memoryIndex === state.memorySequence.length
    ? "ECHO COMPLETE"
    : `SIGIL ${state.memoryIndex + 1} / ${state.memorySequence.length}`;
  if (input) input.textContent = state.memorySequence.slice(0, state.memoryIndex).map((value) => RUNE_GLYPHS[value]).join(" ");
  if (state.memoryIndex >= state.memorySequence.length) advanceBossRound();
}

function advanceBossRound() {
  state.bossStage += 1;
  if (state.bossStage >= getBossRoundCount()) return clearBoss();
  setupBossRound();
  renderBoss();
}

function tickBoss() {
  if (state.screen !== "boss") return stopBossTimer();
  state.bossTime -= 1;
  const timer = el("boss-timer");
  const track = el("boss-track-fill");
  if (timer) timer.textContent = `${String(Math.floor(Math.max(0, state.bossTime) / 60)).padStart(2, "0")}:${String(Math.max(0, state.bossTime) % 60).padStart(2, "0")}`;
  if (track) track.style.width = `${Math.max(0, state.bossTime / (getBossTimeLimit() + getBossTimeBonus()) * 100)}%`;
  if (state.bossTime <= 0) failBoss();
}

function answerPuzzle(answer) {
  if (state.screen !== "boss" || getCurrentBoss().type !== "pattern") return;
  if (answer !== state.puzzle.answer) {
    if (!applyBossMistake("The lock rejects that sigil.")) {
      if (state.screen !== "boss") return;
    }
    return renderBoss();
  }
  advanceBossRound();
}

function failBoss() {
  stopBossTimer();
  if (state.chapter === 6) {
    return endRun(false, state.health <= 0
      ? "The Last Bell's scratch takes your final vitality."
      : "The four-minute trial ends before the Last Bell falls.");
  }
  state.screen = "boss-result";
  state.health = Math.max(0, state.health - 2);
  renderStats();
  const boss = getCurrentBoss();
  if (state.health <= 0) return endRun(false, `${boss.name} takes the last of your light.`);
  setHeader("BOSS TRIAL · FAILED", `${boss.name.toUpperCase()} REMAINS`);
  setArt(boss.glyph, boss.name.toUpperCase());
  const failureTitles = {
    pattern: "The last sigil goes dark.",
    maze: "The gates close again.",
    memory: "The final note fades.",
    mirror: "The beam slips into shadow.",
    balance: state.route === "choir" ? "The chord falls apart." : "The scales fall out of tune.",
    cultivate: "The last growth withers."
  };
  const failureTitle = uniqueBossMechanics[boss.type]?.failure || failureTitles[boss.type] || "The trial is lost.";
  sceneContent.innerHTML = `
    <span class="scene-tag">TIME'S UP</span><h2>${failureTitle}</h2>
    <div class="scene-copy"><p>${boss.name} turns away. The path opens, but its toll leaves you shaken. You lose 2 vitality.</p></div>
    <div class="action-row"><button type="button" class="primary-button" id="boss-continue">FIND ANOTHER WAY &nbsp; →</button></div>`;
  el("boss-continue").addEventListener("click", () => {
    if (state.events >= MAX_EVENTS) endRun(false, "The last door closes before you can reach it.");
    else createMap();
  });
}

function clearBoss() {
  stopBossTimer();
  state.screen = "boss-result";
  state.shards += 5;
  const item = state.items.length < MAX_ITEMS && Math.random() < .72 ? awardItem() : null;
  renderStats();
  if (state.chapter === 6) return endRun(true, getRoute().ending);
  if (state.events >= MAX_EVENTS) {
    if (state.chapter < 6) return showNextChapterChoices();
    return endRun(true, getRoute().ending);
  }
  const boss = getCurrentBoss();
  setHeader("BOSS TRIAL · COMPLETE", `${boss.name.toUpperCase()} YIELDS`);
  setArt("✹", `${boss.name.toUpperCase()} DEFEATED`);
  const rewardText = item ? `Five shards and the ${item.name} are yours.` : `Five shards are yours. ${boss.name} leaves the path open.`;
  const victoryTitles = {
    pattern: "The pattern breaks.",
    maze: "The exit opens.",
    memory: "The last echo fades.",
    mirror: "The star catches the light.",
    balance: state.route === "choir" ? "The voices resolve together." : "The pans settle level.",
    cultivate: state.route === "choir" ? "The voices find their chord." : getRoute()?.forceNames ? "The forces align." : "The impossible flower opens."
  };
  const victoryTitle = uniqueBossMechanics[boss.type]?.victory || victoryTitles[boss.type] || "The trial is complete.";
  sceneContent.innerHTML = `
    <span class="scene-tag">${boss.name.toUpperCase()} DEFEATED</span><h2>${victoryTitle}</h2>
    <div class="scene-copy"><p>${rewardText} Beyond it, the map folds itself into a new shape.</p></div>
    <div class="result-note">✧ &nbsp;${boss.name.toUpperCase()}'S CACHE · +5 SHARDS</div>
    <div class="action-row"><button type="button" class="primary-button" id="boss-continue">DESCEND FURTHER &nbsp; →</button></div>`;
  el("boss-continue").addEventListener("click", createMap);
}

function stopBossTimer() {
  if (state.bossTimer !== null) {
    window.clearInterval(state.bossTimer);
    state.bossTimer = null;
  }
  if (state.chapterTimer !== null) {
    window.clearInterval(state.chapterTimer);
    state.chapterTimer = null;
  }
  window.clearTimeout(state.awakeningTimer);
  state.awakeningTimer = null;
  window.clearTimeout(state.memoryRevealTimer);
  state.memoryRevealTimer = null;
  if (state.uniqueTimer !== null) {
    window.clearInterval(state.uniqueTimer);
    state.uniqueTimer = null;
  }
}

function endRun(won, message) {
  stopBossTimer();
  state.screen = "ending";
  const overlay = document.createElement("div");
  overlay.className = "screen-overlay";
  overlay.innerHTML = `
    <div class="end-card">
      <span class="scene-tag">${won ? "THE CITY REMEMBERS" : "THE DESCENT ENDS"}</span>
      <h2>${won ? "A new morning." : "Lost to the deep."}</h2>
      <p>${message}</p>
      <p>You made it through ${state.events} event${state.events === 1 ? "" : "s"} and carried ${state.shards} shard${state.shards === 1 ? "" : "s"}.</p>
      <button type="button" class="primary-button" id="restart-button">BEGIN AGAIN &nbsp; ↺</button>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector("#restart-button").addEventListener("click", () => {
    overlay.remove();
    startRun();
  });
}

function showToast(message) {
  const toast = el("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(state.toastTimeout);
  state.toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

setHeader("A NEW DESCENT", "THE SUNKEN CITY");
setArt("✳", "THE CITY BELOW");
sceneContent.innerHTML = `
  <span class="scene-tag">A STORY THAT REMEMBERS</span>
  <h2>Every door asks<br>something of you.</h2>
  <div class="scene-copy">
    <p>Three paths appear at every turn: a stranger with a choice, a forgotten cache, or a quiet shrine. What you carry changes what the dark gives back.</p>
    <p>Chapters I–V last 30 events, with a boss every ten. Choose two routes after Chapters I–IV; after Chapter V, one final door opens to Chapter VI.</p>
  </div>
  <div class="action-row"><button type="button" class="primary-button" id="begin-button">BEGIN THE DESCENT &nbsp; →</button></div>`;
el("begin-button").addEventListener("click", startRun);
renderStats();
