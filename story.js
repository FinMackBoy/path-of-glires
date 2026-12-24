/* The Path of Glires: the story as plain data. game.js reads it.

   Page     { pic, h, p: [paragraphs] }  or  { diary: "date", p: [...] }
   Choice   t = text, k = skill, d = target, who = first | last | main | a hero, tag = kind of ground,
            play = a skill moment, win / lose (rolled) or go (just happens), need = item, only = leader
   Effect f all / who = fatigue, food, rope, day = days lost, get / lose = items, set = remember */

const HEROES = {
  adrien: {
    name: "Adrien", full: "Adrien le Gruyère", role: "Duellist and trickster",
    skill: { nimble: 6, strong: 0, wits: 4, heart: 3 },
    line: "Wizard school dropout, thief, and then the most famous duellist in the Regnum. He likes pulling strings. He left court in a hurry and under a cloud, and he changes the subject beautifully when you ask.",
    power: "Mage Hand", powerText: "Once per camp: roll two dice and keep the better.",
    perk: "Light fingers: the first mouse on the rope loses less strength breaking trail."
  },
  beaumont: {
    name: "Beaumont", full: "Ser Beaumont de Bries", role: "Paladin and bard",
    skill: { nimble: 0, strong: 3, wits: 2, heart: 6 },
    line: "Monty to his friends. One of the nine knights of the Order du Ciel, past fifty, and all his life he did what the Bishop told him. Something he did long ago sits on him like a second suit of armour. Lately he has begun to ask questions.",
    power: "Lay on Hands", powerText: "Once per camp: take 5 fatigue from any one mouse.",
    perk: "Campfire songs: everyone sleeps better at every camp."
  },
  tete: {
    name: "Tête", full: "General Tête de l’Accrocheur", role: "Battle master",
    skill: { nimble: 2, strong: 6, wits: 3, heart: 2 },
    line: "A general who came up through the ranks and never forgot a name in them. Ask him about his soldiers and he will talk all night. Ask him where he was born and he will find a buckle that needs checking.",
    power: "Superiority die", powerText: "Once per camp: after a failed roll, add a d8.",
    perk: "Quartermaster: the three of you can carry 4 more."
  }
};

const SKILLS = { nimble: "Nimble", strong: "Strong", wits: "Wits", heart: "Heart" };

const TIRED = ["Fresh", "Stiff", "Footsore", "Aching", "Chilled", "Shaking", "Crawling", "Nearly done", "Done"];

/* w = weight. where = the camps that have it on the blanket. */
const ITEMS = {
  tent:     { n: "Tent", w: 4, d: "Better sleep everywhere. Above the snow, a bad night without it.", where: ["gate", "village"] },
  stove:    { n: "Stove", w: 2, d: "Hot supper and melted snow. Better sleep above the snow.", where: ["gate", "village"] },
  spare:    { n: "Spare rope", w: 3, d: "Replaces your rope when the last strand goes.", where: ["gate", "village"] },
  lantern:  { n: "Lantern", w: 1, d: "+2 to finding the way in the dark.", where: ["gate", "village"] },
  pitons:   { n: "Pitons", w: 2, d: "+2 on rock.", where: ["village"] },
  crampons: { n: "Crampons", w: 3, d: "+2 on ice.", where: ["village"] },
  shield:   { n: "Shield", w: 2, d: "Can take one bad fall for you. Then it is gone.", where: ["gate", "village"] },
  lute:     { n: "Lute", w: 2, d: "Beaumont’s. Better evenings. Some mice would trade a lot for it.", where: ["gate"] },
  goggles:  { n: "Bone goggles", w: 1, d: "+1 on ice, and the snow cannot blind you." },
  horn:     { n: "Cow horn", w: 1, d: "Loud. Extremely loud." },
  honey:    { n: "Pot of honey", w: 1, d: "Somebody up here has a sweet tooth." },
  iron:     { n: "Iron potion", w: 0, d: "Smells of nails. Makes paws stick to old iron." },
  red:      { n: "Red potion", w: 0, d: "Drink at camp: one mouse loses 4 fatigue." },
  dice:     { n: "Dice of Fate", w: 0, d: "Once: take a failed roll back and roll again." },
  helm:     { n: "Helm of Honour", w: 0, d: "+2 for whoever is last on the rope." },
  adored:   { n: "The Adored", w: 0, d: "A necklace. +3 on Heart." }
};

const by = (S, o) => o[S.hero] || o.other || "";
const has = (S, i) => S.items.includes(i);

/* ------------------------------------------------------------------ prologue */

const PROLOGUE = [
  { pic: "kingdoms", h: "A thousand years of war", p: [
    "There are two kingdoms in the world, and they have been fighting for as long as anyone has written things down.",
    "In the Regnum, blue flags fly over gothic towers. They love knights, cheese, and a good tournament. In Casehold the flag is red, the walls are square, and even the king peels potatoes. To the south there is only the sea. To the north there are only the mountains, and everybody knows the mountains are where the world ends.",
    "So the two kingdoms sit in the same small valley and fight over it. Nobody ever wins." ] },
  { pic: "horns", h: "The gods like a battle", p: [
    "High in the foothills stands the Abbey, and in its courtyard stand the listening horns: great brass trumpets pointing at the sky. Put your ear to one and you can hear the gods.",
    "They cheer. They boo. When there has been no battle for a while they grow restless, and the old books say what happens then. Floods. Fire. Monsters.",
    "So the monks listen, the beacon is lit, and the armies march. It has gone on like that for a thousand years." ] },
  { pic: "diary", h: "The king who walked away", p: [
    "One mouse wondered about it. Glires the Seventh gave up his crown and became a monk. Then he gave up being a monk, and walked into the mountains with a notebook.",
    "He came back blind and half dead, talking about a crack in the sky and a world beyond ours. They called him mad. Then they called him a prophet, which is what you call a madman once he has been dead long enough.",
    "“When we again wander through the darkness, and crack the sky, we will learn the truth of the gods and unite the people.” That was a thousand years ago. Almost to the day." ] },
  { pic: "maze", h: "Something wet and furry", p: [
    "The Church kept his last diary in a labyrinth under the cathedral, and kept a mousotaur in the labyrinth. That tells you how much they wanted it read.",
    "Three mice went in and got it anyway. A knight, a general and a duellist, sent out by three different masters to spy on one another. Somewhere between the Abbey and the maze they stopped spying and became friends. None of them would put it like that." ] },
  { pic: "augustine", h: "Twenty days", p: [
    "Here is what they know. The Bishop is hiring soldiers and dressing them as church guards. In twenty days he will take the castle, and the streets of Augustine will be full of mice killing their neighbours. He will say the gods want it.",
    "Here is what they have. A diary, a king’s own map, and one idea: if somebody could find out what the gods really are, and come back and say so, nobody would follow the Bishop anywhere.",
    "Glires found out. His path starts at the north gate." ] }
];

/* ------------------------------------------------------------------ the climb */

const NODES = {

  gate: {
    place: "Augustine", alt: 180, pic: "augustine", camp: true, start: true, days: 0,
    pages: [
      { pic: "augustine", h: "The north gate", p: S => [
        "Midnight. The bells of the cathedral are ringing, and they are not ringing the hour. Somebody has found an empty shelf in the archive.",
        by(S, {
          adrien: "You have left this city in a hurry before. You had better boots this time, and worse company. No. Better company. You keep that to yourself.",
          beaumont: "You prayed in that cathedral every day for thirty years. You look back at it once. It looks smaller than you remember, and much richer.",
          tete: "You have told your officers what you can, which is not enough. “Be ready,” you said. They did not ask for what. They are good mice."
        }),
        "There are church guards at the gate, stamping their feet. Behind them the road goes north."
      ] }
    ],
    choices: [
      { t: "Walk up in good cloaks, as if you own the road", k: "heart", d: 15,
        win: { x: "“Pilgrims,” you say, “for the Abbey.” The guard looks at a famous duellist, a famous knight and a famous general in three terrible hats. “Bless you, brothers,” he says, and opens the gate. One of them asks for a prayer and gives you a loaf for it.", f: { food: 1 } },
        lose: { x: "“Pilgrims,” you say. “With a lance?” says the guard. You are a mile up the road before the shouting stops, and Beaumont has not run a mile since he was a squire.", f: { all: 1 } } },
      { t: "Over the wall by the tanneries, one at a time", k: "nimble", d: 15,
        win: { x: "Barrel, drainpipe, gutter, wall. You let the others up on the rope and down on the other side, and the only witness is a cat asleep on a chimney. You all walk very quietly until you are past the cat." },
        lose: { x: "The gutter holds the first mouse, and the second. It does not hold plate armour. You land in what tanneries keep behind them, and nobody walks next to anybody until the river.", f: { who: 1, all: 1 } } },
      { t: "Pay a bargeman at the docks and lie under the turnips", go: { x: "He asks no questions, because you pay him not to. You lie on your back between the turnips for half a night and watch the spires slide by upside down. It costs you some supper and all of your dignity.", f: { food: -1, all: -1 } } }
    ],
    routes: [
      { to: "basil", t: "The road through Basil", hint: "Warm bread and church guards. The Academy tower is on the way.", ask: "Your leader’s Heart, and Adrien’s paws" },
      { to: "wood", t: "The river wood", hint: "Nobody about. Damp, quiet, and good for a night’s sleep.", ask: "Front: Wits" }
    ]
  },

  basil: {
    place: "Basil", alt: 240, pic: "road", days: 1,
    pages: [
      { h: "The Bishop and his chums", p: S => [
        "Basil is one street, a church, and a bakery. On the church door hangs a fresh poster: Beaumont, painted in gold leaf, with light coming out of his helmet. SENT BY THE GODS, it says. The Bishop’s painters have been busy.",
        by(S, {
          beaumont: "You look at it for some time. They have given you a better chin.",
          other: "Beaumont looks at it for some time. “They have given me a better chin,” he says."
        }) + " Then, from somewhere, he has a pencil.",
        "Up on its hill behind the village stands the Academy, two hundred metres of black basalt with a gargoyle every ten. Adrien studied there until he got bored. He is looking at it the way other mice look at a pantry."
      ] }
    ],
    choices: [
      { t: "Adrien goes over the Academy wall", who: "adrien", k: "nimble", d: 17,
        win: { x: "He waits until the gargoyles look the other way. Twenty minutes later he is back, in robes that do not fit, clinking. “Borrowed,” he says. One bottle is red and one tastes of nails.", f: { get: ["iron", "red"] } },
        lose: { x: "A gargoyle opens one blue eye. He comes back down faster than he went up, slightly on fire, holding a single red bottle and saying it was the only one he wanted.", f: { who: 2, get: ["red"] } } },
      { t: "Leave a poem on the church door", k: "heart", d: 14,
        win: { x: "“The Bishop and his chums, the Regnum’s biggest bums.” It is not his best work, but it scans. By the time you have bought bread, half the street has it by heart, and the baker will not take your money.", f: { food: 2, all: -1 } },
        lose: { x: "The verger comes out while you are looking for a rhyme for “cathedral”. There is some running. There is not a rhyme.", f: { all: 1 } } },
      { t: "Buy bread, keep your hoods up, keep walking", go: { x: "Four loaves, a cheese, and not a word to anyone. By evening the road has turned into a track, and the track has started to go up.", f: { food: 1 } } }
    ],
    next: "abbey"
  },

  wood: {
    place: "The river wood", alt: 220, pic: "wood", days: 1,
    pages: [
      { h: "North of the Gamoneu", p: S => [
        "You wake up with the sun shining lightly through the leaves. It is the first morning in a month that nobody has told you where to stand.",
        "The river talks to itself. " + by(S, {
          adrien: "You are not awake on purpose. Tête has taken your blanket away and folded it.",
          beaumont: "Adrien is still asleep. Tête takes his blanket away and folds it. Adrien stays asleep, out of principle.",
          tete: "Adrien is not awake. You take his blanket away and fold it. He stays asleep, out of principle."
        }),
        "You spread the map on a stump. It is a beautiful thing, and it is a thousand years out of date. There used to be a path through these trees."
      ] }
    ],
    choices: [
      { t: "Find the old king’s path", k: "wits", d: 15, tag: "dark",
        win: { x: "There: a line of trees younger than the rest, straight as a ruler. You walk where he walked, on a thousand years of leaves, and come out below the Abbey hours before you expected to.", f: { all: -1 } },
        lose: { x: "There: a line of trees younger than the rest, straight as a ruler. It goes to a bog. Somebody else’s boot is still in it.", f: { all: 1 } } },
      { t: "Fish the river before you go", k: "wits", d: 14,
        win: { x: "Three trout and a very surprised eel. You smoke them over green wood, and for a day your packs smell like a feast.", f: { food: 2 } },
        lose: { x: "You catch a boot. It is the left one. You feel that somewhere in this wood there is a mouse with a sad story.", f: {} } },
      { t: "Sleep in. You will not get another chance", go: { x: "You wake at noon with leaves on your face. It is the best decision anyone has made in weeks.", f: { all: -2 } } }
    ],
    next: "abbey"
  },

  abbey: {
    place: "Below the Abbey", alt: 900, pic: "abbey", camp: true, days: 0,
    pages: [
      { h: "Under the beacon", p: S => [
        "The Abbey sits on the first ridge with its back to the mountains, as if it did not trust them. On the highest tower is the beacon, an iron basket as big as a house. When that burns, the armies march. Tonight it is dark.",
        "You camp in the trees below, without a fire. The listening horns are quiet. " + by(S, {
          adrien: "You have heard the gods through those horns, clear as anything. It did not sound like heaven. It sounded like a card game.",
          beaumont: "Tête heard only whispers in those horns. You fell over. Adrien heard voices, plain as day, and has never quite said what they were talking about.",
          tete: "You put your ear to one of those horns once, and heard a sort of murmur. Adrien heard voices. He went very quiet afterwards, and he is never quiet."
        })
      ] },
      { diary: "December 7th", p: [
        "It has now been ten years at the abbey. The snow outside is quiet, the sky is dark, and everything feels the same.",
        "I think I am losing trust in our gods. It is not a question of belief. I have heard them speak. I should say I no longer believe they want what is best for us. Are the gods not speaking to the priests of Casehold the same? What do they want from us?",
        "These questions haunt me. It is hard to sleep. — Glires"
      ] },
      { h: "The last building on the map", p: S => [
        "After this there are no more roads. For most mice in the Regnum there is no more world. A patrol goes by with lanterns, and you hear the word “diary”, and then the word “reward”."
      ] }
    ],
    choices: [
      { t: "Slip past the walls while the patrol is at the far side", k: "nimble", d: 17, tag: "dark",
        win: { x: "Shadow, buttress, shadow. A monk leans out of a window to look at the stars, sees three mice on tiptoe, and thinks about it. Then he very slowly closes the shutters. You will never know his name." },
        lose: { x: "A bucket. There is always a bucket. You spend the next two hours lying in a frozen ditch while lanterns go up and down.", f: { all: 1, who: 2 } } },
      { t: "Knock at the kitchen door and ask for soup", k: "heart", d: 17,
        win: { x: "The cook is a round monk with flour on his ears. He looks at the three most wanted mice in the kingdom. “You’ll want bread with that,” he says.", f: { food: 2, all: -1 } },
        lose: { x: "The cook is a round monk with flour on his ears and a very loud voice. You do get the soup. Most of it is thrown.", f: { who: 1, all: 2 } } },
      { t: "Go wide, over the shoulder of the hill", go: { x: "It is three hours longer and all of it is brambles. But nobody sees you, and from the top you look down on the Abbey roof. You have never seen it from above. Hardly anyone has.", f: { all: 1 } } }
    ],
    routes: [
      { to: "gorge", t: "West, up the gorge", hint: "Short and narrow. The bridges are older than you are.", ask: "Front: Nimble. Back: Nimble" },
      { to: "valley", t: "East, round by the long valley", hint: "One day longer. Open, green, and easy to get lost in.", ask: "Front: Wits. Back: Strong" }
    ]
  },

  gorge: {
    place: "The gorge", alt: 1150, pic: "gorge", days: 1,
    pages: [
      { h: "A bridge, mostly", p: S => [
        "The gorge starts as wide as a market square. By noon you could touch both sides of it. The river has gone somewhere far down, where you can hear it but not see it.",
        "Then the path runs out, and there is a bridge. It is made of rope, moss, and planks, and there are fewer planks than there used to be. Somebody has hung a bell on it. You cannot think of a good reason why."
      ] },
      { diary: "January 19th", p: [
        "This week I trudged through the snow past the beacon for the first time, slipping quietly away. After an hour of wandering I crossed a high ridge. I realised it was the first time in my life I couldn’t see the valley.",
        "It was so quiet. — Glires"
      ] }
    ],
    choices: [
      { t: "One at a time, on the rope, light feet", k: "nimble", d: 16,
        win: { x: "The first one over ties off the rope, the rest is only walking. The bell does not ring once. Halfway across you look down, and wish you had not, and also would not have missed it." },
        lose: { x: "A plank goes. It takes a long time to reach the bottom. You are hanging by your elbows with your boots in the air, and the rope is sawing on the edge.", f: { who: 3, rope: -1 } } },
      { t: "Send the packs over first, then the heaviest last", who: "last", k: "nimble", d: 14,
        win: { x: "The packs go over on a loop of rope like washing on a line. The last mouse crosses with nothing in his paws and his eyes shut, humming.", f: { all: -1 } },
        lose: { x: "The line sags, a strap goes, and two days of supper turn over and over into the dark. Nobody says anything. Tête takes his hat off.", f: { food: -2 } } },
      { t: "Climb down, wade, climb up", k: "strong", d: 16, tag: "rock",
        win: { x: "Down one side, through water that makes your teeth ring, up the other. It is honest work, and at the top you lie in the sun and steam." },
        lose: { x: "The river is stronger than it sounded. You come out a long way below where you went in, and the bread is not bread any more.", f: { who: 1, all: 1, food: -1 } } }
    ],
    next: "village"
  },

  valley: {
    place: "The long valley", alt: 1100, pic: "valley", days: 2,
    pages: [
      { h: "Follow the cairns", p: S => [
        "The long way round is so pretty that you are suspicious of it. Grass up to your chin. Butterflies. Snow peaks at the far end, like a painted cloth.",
        "Little towers of stone mark the way, one after another, each in sight of the last. " + by(S, {
          adrien: "Beaumont salutes every one. By the fifth you are doing it too.",
          beaumont: "You salute every one. By the fifth, Adrien is doing it too.",
          tete: "Beaumont salutes every one. By the fifth, so does Adrien. You do not. You nod."
        }),
        "On the second afternoon the goats have been at them. There are stones everywhere, and one very guilty-looking goat."
      ] },
      { diary: "January 19th", p: [
        "Why do we never take this beautiful world we have as the treasure it is? Upon my return I tried to ask some of the braver mice if they had ventured further into the mountains. None had done so.",
        "I already feel a yearning for the peace I felt. — Glires"
      ] }
    ],
    choices: [
      { t: "Work out where the next cairn must have stood", k: "wits", d: 16,
        win: { x: "Not where the ground is easy. Where you could see it from the last one. You find the flat stone under the grass, and rebuild it, for whoever comes next." },
        lose: { x: "You find a cairn. You find another. You find the first one again. It turns out that goats also make piles of stones, and that they do it for fun.", f: { who: 1, all: 1, food: -1 } } },
      { t: "Straight through the bog. How deep can it be?", k: "strong", d: 17, who: "last",
        win: { x: "Deep. But the last mouse on the rope is a tree with ears, and he hauls the other two out like carrots. You have saved half a day and ruined three pairs of trousers.", f: { all: -1 } },
        lose: { x: "Very deep. By the time everyone is out, everyone is black to the whiskers, and Adrien has gone back in twice for his hat.", f: { who: 1, all: 2 } } },
      { t: "Follow the guilty goat", go: { x: "Goats go up, and you are going up. It takes you over three walls and a waterfall and does not once look round. At the top it eats some of your bread, as a fee.", f: { all: 1, food: -1 } } }
    ],
    next: "village"
  },

  village: {
    place: "The wild mouse village", alt: 1400, pic: "village", camp: true, days: 0, warm: true,
    pages: [
      { h: "Sixty mice nobody counted", p: S => [
        "In Augustine they frighten children with the wild mice. They are thieves, heretics, deserters. It is all true. They ran away from the war, and they have been up here ever since, growing beans.",
        "You fought beside them once, in the caves, when Casehold had them in chains. They have not forgotten it. They have not forgotten little Sprout either, who did not come out. There is a cup set out for him at supper.",
        "Nibs throws a pine cone at your head. It is how he says hello."
      ] },
      { diary: "April 2nd", p: [
        "The wild mice came as a surprise. They are kind, thoughtful, and better companions than any mouse has ever known. Stormy has lived here her whole life. Rook escaped here from Casehold, a soldier. He had tears in his eyes as he described seeing his best friends struck down in another of our endless wars.",
        "The wild mice hear the gods too, but they reject them. — Glires"
      ] },
      { h: "Honest", p: S => [
        by(S, {
          adrien: "By the fire you put your cup down. “I was sent to spy on you,” you say. “Both of you. The Count wanted you at each other’s throats.” It is harder than the mousotaur. “I am not used to having friends.”",
          other: "By the fire Adrien puts his cup down. “I was sent to spy on you,” he says. “Both of you. The Count wanted you at each other’s throats.” He looks at his boots. “I am not used to having friends.”"
        }),
        by(S, {
          tete: "“It is never too late for honest,” you say. You think about your own cup, and what is in it, and you say nothing else. Not tonight.",
          other: "“It is never too late for honest,” says Tête. Then he studies the fire for a while, as if there were something else he might have said."
        }),
        by(S, {
          beaumont: "You reach across and fill Adrien’s cup. You know something about following the wrong mouse. You very nearly tell them how much.",
          other: "Beaumont reaches over and fills the cup again. “I know something about following the wrong mouse,” he says, and does not go on."
        })
      ] },
      { h: "What Gnash lays on the blanket", p: S => [
        "Gnash was a monk for forty years. He listened to the horns until he heard them cheer for a death, and then he walked out of the door.",
        "“Glires found something up there,” he says. “I looked for it half my life. You have his map, so you have no excuse.” He puts down iron pitons, boot spikes, rope. “Take what you need. Every ounce is supper for later or weight for now.”"
      ] }
    ],
    choices: [
      { t: "Trade stories for supplies", k: "heart", d: 15,
        win: { x: "You tell them about the maze, and you do the mousotaur’s voice. Children scream with joy. In the morning there are three parcels of food by your boots, and no one will say who left them.", f: { food: 3, all: -1 } },
        lose: { x: "You tell them about the maze, and you do the mousotaur’s voice. A baby begins to cry and cannot be stopped. They give you some beans, quite firmly.", f: { food: 1 } } },
      { t: "Practise ropework with Barley", go: { x: "Up the village rock and down it, up it and down it. “Pad the edges,” says Barley. “Rope forgives nothing sharp.” He gives yours a new core and a coat of wax.", f: { rope: 1, food: 1 } } },
      { t: "Dance until the fiddler falls over", go: { x: "Nobody in Augustine has ever seen a general do that. Nobody in Augustine is ever going to hear about it.", f: { all: -3, food: 1 } } }
    ],
    routes: [
      { to: "high", t: "The high path", hint: "Goatherds’ way. Grey stone, few cairns, less climbing.", ask: "Front: Wits. Back: Strong" },
      { to: "stream", t: "The stream path", hint: "Everyone goes this way to fish. Steep, and it smells of rain.", ask: "Front: Strong. Back: Nimble" }
    ]
  },

  high: {
    place: "The high path", alt: 2200, pic: "high", days: 1,
    pages: [
      { h: "Loose change", p: S => [
        "The path is one mouse wide and made of stones the size of buns. Every one of them is thinking about leaving. On your left the slope goes up into cloud. On your right it goes down into a different cloud.",
        by(S, {
          beaumont: "You left Roachinante in the village paddock with a rotten apple and your lance. She has never looked happier. You miss her more than the lance.",
          other: "Beaumont left his cockroach, Roachinante, in the village paddock with a rotten apple. He mentions her about once an hour."
        }),
        "Then somebody sneezes, and the whole hillside clears its throat."
      ] }
    ],
    choices: [
      { t: "Run with it. Surf the stones", k: "nimble", d: 18,
        win: { x: "You are not falling if you do it on purpose. All three of you arrive at the bottom in a cloud of dust, upright, astonished, and forty minutes early.", f: { all: -1 } },
        lose: { x: "You surf beautifully for about a second. Then you are part of the hillside, and so is some of the luggage.", f: { who: 3, food: -1 } } },
      { t: "Dig in, and hold the rope", k: "strong", d: 16, tag: "rock",
        win: { x: "The last mouse sits down, digs his heels in, and becomes a piece of mountain. The stones go by on both sides like a river round a post." },
        lose: { x: "He holds. The rope holds. But the rope is lying across a stone with an edge on it, and you hear it complain.", f: { rope: -1, who: 2 } } },
      { t: "Read the slope and find the solid line", k: "wits", d: 17,
        win: { x: "Lichen. Stones that move do not grow lichen. You go from orange patch to orange patch, like a child crossing a floor without touching the lava." },
        lose: { x: "Lichen, you say. Stones that move do not grow it. It turns out that some of them are just very slow movers.", f: { who: 1, all: 1 } } }
    ],
    next: "lake"
  },

  stream: {
    place: "The stream path", alt: 2100, pic: "stream", days: 1,
    pages: [
      { h: "It starts to rain", p: S => [
        "The rain finds you within the hour. By noon the stream has stopped being next to the path and started being the path.",
        "“Do gods pee?” says Adrien, out of nowhere.",
        "“Don’t you know,” says Beaumont, “when it rains?”",
        by(S, { tete: "You manage not to laugh for nearly a full second.", other: "Tête does not laugh for nearly a full second." }),
        "Then the bank above you begins, quite slowly, to come down."
      ] }
    ],
    choices: [
      { t: "Push through before it lands", k: "strong", who: "first", d: 17,
        win: { x: "Head down, straight up the middle, dragging the others like a barge. The mud comes down behind you with a noise like a very big kiss." },
        lose: { x: "You are nearly through. Then you are thirty feet lower and facing the other way, with mud in places armour was never meant to have it.", f: { who: 3, all: 1 } } },
      { t: "Get everyone up a tree", k: "nimble", who: "last", d: 16,
        win: { x: "Two of you go up like squirrels. The last one jumps at the exact moment the ground goes, and hangs there by one paw, looking pleased." },
        lose: { x: "Two of you go up like squirrels. The last one goes past underneath, waving, with a pack that is no longer closed.", f: { who: 2, food: -2 } } },
      { t: "Wait under the overhang until it stops", go: { x: "It stops the next morning. You play cards, eat, and learn that Beaumont cheats for the greater good.", f: { day: 1, all: -1 } } }
    ],
    next: "lake"
  },

  lake: {
    place: "The lake", alt: 2600, pic: "lake", camp: true, days: 0,
    pages: [
      { pic: "lake", h: "Seven hundred metres of cold water", p: S => [
        "The valley opens and there it is, in a bowl between three ridges, under the black tooth of Rook Peak. In the evening sun it goes a turquoise so bright that it looks lit from below.",
        "You camp under a rock ledge. " + by(S, {
          adrien: "You jump in. Nobody asked you to. It is magnificent, and you cannot feel your tail until Tuesday.",
          beaumont: "Adrien jumps in. Nobody asked him to. He comes out blue and shaking and laughing, and you write it down in your journal with the date.",
          tete: "Adrien jumps in, for no military reason whatever. You are still thinking about it at bedtime."
        }),
        "On the shingle lie three small fishing boats, upside down. Across the water, where the cliffs close in, the map has a tiny drawing of a crown."
      ] },
      { diary: "June 29th", p: [
        "I have contrived a plan. I will take a vow of silence. The abbot will be glad of my silence. My real plan is to use the three months to explore the mountains farther than ever.",
        "I feel at peace for the first time in my life. I am ready for the real adventure. — Glires"
      ] }
    ],
    choices: [
      { t: "Set lines for the night", k: "wits", d: 16,
        win: { x: "Five char, silver and fat. You fry them with wild garlic on a flat stone, and nobody speaks for ten minutes, which is a compliment.", f: { food: 2 } },
        lose: { x: "The lake gives you nothing. You feel it is making a point about the swimming.", f: {} } },
      { t: "Beaumont plays, the others sing", need: "lute", go: { x: "Sound goes a long way over water. When he stops, somebody on the far side claps, twice. You never find out who.", f: { all: -2 } } },
      { t: "Bury some food here for the way home", go: { x: "Tête marks the place with a cross of stones, and a note for bears. You all stand a little straighter. It is good to have planned on coming back.", f: { food: -1, all: -1, set: { cache: 1 } } } }
    ],
    routes: [
      { to: "crossing", t: "Row across to the narrow valley", hint: "Glires’s own way. Water first, then a chimney of rock.", ask: "Front: Nimble. Back: Strong" },
      { to: "goats", t: "Walk round to the left ridge", hint: "No boats. A long steep valley, goats above, dark before the top.", ask: "Front: Wits. Back: Strong" }
    ]
  },

  crossing: {
    place: "On the lake", alt: 2600, pic: "lake", snow: true, days: 0,
    pages: [
      { h: "Three mice in a boat", p: S => [
        "In the morning you cannot see the lake at all. It is snowing sideways. The boats are wearing hats.",
        by(S, {
          tete: "“In. Out. In,” you say. “Adrien, that is not rowing. That is waving.” You have a crew again. It is a small one. You would not swap it.",
          other: "“In. Out. In,” says Tête. “Adrien, that is not rowing. That is waving.”"
        }),
        "Somewhere ahead is the far shore. Somewhere rather nearer, by the sound of it, is a rock."
      ] }
    ],
    choices: [
      { t: "Row straight into it", k: "strong", d: 19, play: "row",
        win: { x: "Three hours, six blisters, and one short argument about which way is north. Then the far shore bumps gently against the bow, as if it had been waiting.", f: {} },
        lose: { x: "The wind takes the bow and spins you like a leaf in a bucket. You reach the far side by accident, soaked to the fur.", f: { who: 1, all: 2 } } },
      { t: "Steer by the sound of the waterfalls", k: "wits", d: 19, play: "row",
        win: { x: "You close your eyes, since they are no use, and turn your ears instead. The big fall to the left, the thin one ahead. You land a stone’s throw from the path and pretend you expected to.", f: { all: -1 } },
        lose: { x: "Every waterfall in a snowstorm sounds like the same waterfall. You row a long, thoughtful circle before you find the shore.", f: { who: 1, all: 1, food: -1 } } }
    ],
    next: "chimney"
  },

  chimney: {
    place: "Glires’s chimney", alt: 3300, pic: "chimney", days: 1,
    pages: [
      { h: "A small crown and a G", p: S => [
        "The valley closes until there is nowhere to go but up: a cleft in the cliff, narrow as a church pew and as tall as a church. Old iron pitons climb it in a line, furred with rust.",
        "You rub one with your thumb. Under the rust there is a stamp, a small crown and the letter G. He hammered this in himself. The mad king, the one in all the statues. He stood exactly here, with cold paws, and thought: well, up, then.",
        "The rope comes out. Somebody has to go first."
      ] }
    ],
    choices: [
      { t: "Lead it on fingertips, clipping his old iron", k: "nimble", d: 20, tag: "rock", play: "climb",
        win: { x: "Paw, paw, tail for balance. Halfway up you notice that you are enjoying yourself. The top arrives almost too soon.", f: { all: -1 } },
        lose: { x: "A hold comes off in your paw. The rope catches you, but it catches over the sharp lip, and you hear it complain.", f: { rope: -1, who: 3 } } },
      { t: "Wedge back and boots, and shove", k: "strong", who: "first", d: 18, tag: "rock", play: "climb",
        win: { x: "It is not climbing so much as arguing with the walls. You win the argument, one shoulder at a time." },
        lose: { x: "You stick. It takes twenty minutes, some goose fat, and the last of your dignity to get you out of the top.", f: { who: 3, all: 1 } } },
      { t: "Drink the iron potion", need: "iron", go: { x: "It tastes of nails. Then your paws begin to hum, and the old pitons hum back. You go up the chimney like a brooch up a lodestone and drop the rope to the others.", f: { lose: ["iron"], all: -2 } } }
    ],
    next: "rook"
  },

  goats: {
    place: "The left ridge", alt: 3300, pic: "goats", days: 1,
    pages: [
      { h: "Watched by professionals", p: S => [
        "The valley goes up, and up, and has no plans to stop. High on the wall stand the goats, chewing, like a jury.",
        "One of them moves a hoof. A stone the size of a cheese goes past your ear and carries on down for quite some time. The goats look at each other. Another one moves a hoof."
      ] },
      { h: "A blue light", p: S => [
        "By the time you are out of range it is dark. And there, a hundred paces ahead, somebody is carrying a little blue lantern. It bobs. It waits for you. It bobs on.",
        "Every child in Augustine knows the rhyme: follow the blue light home. " + by(S, {
          adrien: "You also know who usually writes rhymes like that, and why.",
          beaumont: "It is a kind light. You would so like it to be a kind light.",
          tete: "You know every lantern the army has ever issued. That is not one of them."
        })
      ] }
    ],
    choices: [
      { t: "Trust the map, not the light", k: "wits", d: 17, tag: "dark",
        win: { x: "You turn your back on it, which is harder than it sounds. Behind you the light burns brighter, then sulks, then goes out. You hear a stone fall from where it was standing. It falls a long way.", f: { all: -1 } },
        lose: { x: "You turn your back on it, and walk with great confidence into a dead end. The light has the manners not to laugh.", f: { who: 1, all: 2 } } },
      { t: "Throw a stone at it", k: "strong", d: 16,
        win: { x: "A soft pop, a smell of old eggs, and the light is gone. You feel your way up by starlight. Up on the wall, you would swear, the goats are impressed." },
        lose: { x: "It dodges. Then it comes over to see who did that. You spend a bad half hour running about in the dark, slapping at a cold blue thing that likes the taste of you.", f: { who: 3, all: 1 } } },
      { t: "Stop here and wait for morning", go: { x: "You sit back to back on a ledge under all the blankets you own. The light hangs about until dawn, looking hurt.", f: { day: 1 } } }
    ],
    next: "rook"
  },

  rook: {
    place: "Rook Peak", alt: 4000, pic: "rook", camp: true, days: 0, warm: true,
    pages: [
      { h: "Everyone you have ever known", p: S => [
        "From the top of Rook Peak you can cover the city of Augustine with one paw. Everyone you have ever known is under there, and so is every battle you were ever told about. It does not look like enough room.",
        "You turn round. There is a deep basin, and in it a green coin of meadow. Then snow. Then Stormy’s Peak, the highest thing there is. And on its shoulder, a black, sharp piece of sky. The clouds go round it.",
        "Nobody says it. He was not mad."
      ] },
      { diary: "October 3rd", p: [
        "I made it to what I am calling the penultimate ridge. There is just one more range of mountains, the highest of all. I can see nothing beyond it.",
        "And the most curious thing. On the side of the peak there is a bit of sky that is nothing like I’ve ever seen. Almost like a crack. Clouds avoid it, yet it does not seem like part of the mountain either.",
        "I will leave with the first sunlight. I will explore to the ends of the world and never return. — Glires"
      ] },
      { h: "Supper with Gabriel", p: S => [
        "And here, where nobody lives, is a stone hut with a lit window. Three bowls are already on the table.",
        "“There you are,” says the cook. He has freckles, a scout’s neckerchief, and the most cheerful face you have ever seen above four thousand metres. “I’m Gabriel. Do you like fondue?”",
        "He teaches you a knot. He asks small questions about the climb and listens to every answer. Afterwards he puts three things on the table. “One of these is yours,” he says. “I forget which.”"
      ] }
    ],
    choices: [
      { t: "Take the dice", go: { x: "Two old dice, warm, as if someone had just put them down. “They only work once,” says Gabriel. “Most things do.” He packs you honey oatcakes for a week, tied up with string.", f: { get: ["dice"], food: 3 } } },
      { t: "Take the helmet", go: { x: "It is dented and too big, and it fits. “That belonged to somebody who never let go,” says Gabriel. He packs you honey oatcakes for a week, tied up with string.", f: { get: ["helm"], food: 3 } } },
      { t: "Take the necklace", go: { x: "A plain silver chain. When you put it on, the fire leans towards you a little. “Careful with that,” says Gabriel, “people will want to help.” He packs you honey oatcakes for a week, tied up with string.", f: { get: ["adored"], food: 3 } } }
    ],
    routes: [
      { to: "meadow", t: "Down to the green meadow", hint: "One day longer. Smoke down there, so somebody is cooking.", ask: "A day’s walk, then your leader’s Heart" },
      { to: "blackridge", t: "Along the last ridge", hint: "Straight at the mountain. Nowhere to hide from the wind.", ask: "Front: Strong. Back: Strong" }
    ]
  },

  meadow: {
    place: "The meadow", alt: 3400, pic: "meadow", camp: true, days: 1,
    pages: [
      { h: "Stormy, forty-seventh of her name", p: S => [
        "Six hundred metres of shale go down to the only green thing in the world. There is a pond, there are tents, and there is a tribe: Granite, Heather, Edelweiss, Goat, and their chief, a mouse with snow-white eyebrows.",
        "“Stormy,” she says. “Forty-seventh of her name.” The first Stormy loved a king who came up here with a notebook. They still tell it at supper, and they tell it better than the cathedral does.",
        "“He said the mountains were his first love,” says Stormy. “She said she could live with second.”"
      ] },
      { h: "Goat drives a bargain", p: S => has(S, "lute") ? [
        "Goat, meanwhile, has seen the lute. Goat has never wanted anything so much. Goat puts down a pot of honey. Then a pair of snow goggles carved from bone. Then, after a pause, a cow horn.",
        by(S, { beaumont: "It is your lute. Everyone looks at you.", other: "Beaumont holds the lute a little tighter and looks at you." })
      ] : [
        "Goat, meanwhile, is going through your packs, quite openly, like a customs officer. Goat holds things up to the light. Goat has honey, bone goggles and a cow horn, and Goat is open to offers."
      ] }
    ],
    choices: [
      { t: "Trade the lute for all of it", need: "lute", go: { x: "Goat plays one chord. It is the wrong chord. Goat weeps with joy. You leave with honey, goggles, and a horn that sounds like a cow with a grievance.", f: { lose: ["lute"], get: ["honey", "goggles", "horn"], food: 2 } } },
      { t: "Haggle", k: "heart", d: 18,
        win: { x: "You swap a day of music lessons, or in the end of any lessons at all, for the honey and the goggles. By sunset Goat can count to twelve and is unbearable about it.", f: { get: ["honey", "goggles"], food: 2 } },
        lose: { x: "Goat considers your offer and is insulted. It takes Stormy an hour to mend things. You do get the honey, because she is sorry for you.", f: { get: ["honey"], food: 1 } } },
      { t: "Sit by the pond and do nothing at all", go: { x: "The pond has stars in it. Someone puts a blanket round you. You sleep like stones, and in the morning there is a pot of honey by your boots, with no note.", f: { all: -3, get: ["honey"], food: 1 } } },
      { t: "Stay. He would have", end: "stay" }
    ],
    routes: [ { to: "base", t: "Up into the snow", hint: "The green stops here. Everything after this is ice.", ask: "The camp above the snowline" } ]
  },

  blackridge: {
    place: "The last ridge", alt: 4400, pic: "blackridge", days: 1,
    pages: [
      { h: "Nothing between you and the wind", p: S => [
        "The ridge is black rock with a white edge, and it goes on all day. On one side is the world. On the other side is nothing you have a word for.",
        "The sun comes up like a slap. " + (has(S, "goggles") ? "You squint." : "Everything is white. You tie your scarf over your eyes and look at the mountain through the weave."),
        "Then the wind arrives. It has come a long way, and it wants your hat."
      ] }
    ],
    choices: [
      { t: "Lean into it and break trail", k: "strong", who: "first", d: 18, tag: "ice",
        win: { x: "One step. One step. One step. You stop counting at two thousand. When you look up, the mountain has got bigger, and it is not because you are tired.", f: {} },
        lose: { x: "One step. One step. No step. The other two have to dig you out of a drift that you have been walking on the spot in.", f: { who: 3, all: 1 } } },
      { t: "Rope up short and crawl", k: "strong", who: "last", d: 17, tag: "ice",
        win: { x: "Three mice on their stomachs, nose to tail, all day. It will not be on the statue. Nothing blows away." },
        lose: { x: "A gust gets under the last pack and opens it like a letter. You watch your suppers fly off, in formation, towards the sea.", f: { food: -2, who: 2 } } },
      { t: "Dig a hole and sit it out", go: { x: "It is blue inside, and almost warm. Beaumont teaches you both a hymn. Adrien teaches you both some other words for it.", f: { day: 1, all: -1 } } }
    ],
    next: "base"
  },

  base: {
    place: "Base camp", alt: 4800, pic: "camp", camp: true, snow: true, days: 1, daysFrom: { blackridge: 0 },
    pages: [
      { h: "Voices", p: S => [
        "Your camp stands on a rock with nothing round it but dark. It is too cold to talk, so naturally you talk.",
        "Then you all hear it. No horns, no abbey, no monk with a slate to write it down. Voices, up in the sky, enormous and easy, the way people talk in the next room. They are talking about three small mice, and how far they have come from the valley.",
        "They are talking about you."
      ] },
      { h: "In the next room", p: S => [
        by(S, {
          adrien: "You believe in them now. That is the odd part. You believe in them completely, and you have never been so angry with anyone.",
          beaumont: "All your life you have felt watched over. Tonight, for the first time, you only feel watched.",
          tete: "You never had much use for gods. They were flags and ceilings. This is too large, and it knows where your tent is."
        }),
        "Far below, on its ridge, the Abbey is a grain of light. The beacon is still dark. You count the days again. You all do it, on your fingers, under the blankets, where you think the others cannot see."
      ] }
    ],
    choices: [
      { t: "Stand up and shout back", k: "heart", d: 17,
        win: { x: "You tell the sky exactly what you think of it. The voices do not stop. But something in your chest catches light, and the warmth goes right down to your boots.", f: { all: -2 } },
        lose: { x: "The wind takes your words before you have finished them. The voices do not so much as pause. You sit up in the cold a long while afterwards.", f: { who: 2 } } },
      { t: "Keep watch, and listen to the ice instead", k: "wits", d: 17,
        win: { x: "Under the voices there is another sound. A drumming, far off, that stops whenever the wind does. Something lives on the frozen falls. By dawn you know its rhythm.", f: { set: { heard: 1 } } },
        lose: { x: "You listen so hard that you hear everything, and learn nothing. Dawn finds you with frost on your eyelashes.", f: { who: 2 } } },
      { t: "Stuff your ears with wool and sleep", go: { x: "You fall asleep to the muffled opinions of the heavens. They are still talking in the morning. It is astonishing what you can get used to.", f: { all: -1 } } },
      { t: "Change the words to an old hymn", only: "beaumont", need: "lute", go: { x: "You play the oldest one you know, and halfway through you begin to change it. You will have to ask forgiveness for some of the rhymes, if you can find anyone to ask. The others hum along. Nobody feels cold.", f: { all: -3 } } }
    ],
    routes: [ { to: "glacier", t: "Out onto the ice", hint: "A glacier, then a frozen waterfall. The first mouse finds the holes.", ask: "Front: Wits. Back: Strong" } ]
  },

  glacier: {
    place: "The glacier", alt: 5000, pic: "glacier", snow: true, days: 1,
    pages: [
      { h: "Blue all the way down", p: S => [
        "The glacier at dawn is blue. Blue in the cracks, blue in the shadows, blue under your feet where the wind has scoured it down to old ice. Long lines run across it like the seams of a quilt. Some of them are only shadows. Some of them are not.",
        "Above it all the shard is close enough now to see its edges. They are perfectly straight.",
        "The rule is simple, and Gnash made you say it back to him: long rope, no slack, and if the mouse in front disappears, sit down."
      ] }
    ],
    choices: [
      { t: "Probe every step with a stick", k: "wits", who: "first", d: 18, tag: "ice",
        win: { x: "Tap. Tap. Tap. Tup. You draw a line in the snow with the stick, and three mice step politely over a hole you could lose the cathedral in." },
        lose: { x: "Tap. Tap. Tap. Then there is no snow, no stick, and a great deal of blue. The rope stops you. Far below, you hear the stick arrive.", f: { who: 3, rope: -1 } } },
      { t: "Walk fast, and trust the mouse at the back", k: "strong", who: "last", d: 18, tag: "ice",
        win: { x: "It goes, of course. One moment there are three of you and the next there are two and a hat. But the last mouse is already sitting down. He does not even spill his tea.", f: { all: -1 } },
        lose: { x: "The last mouse sits down, and slides, and slides, and stops with his boots over the edge. It takes an hour to pull everybody back into the world.", f: { all: 1, who: 2, rope: -1 } } },
      { t: "Go all the way round", go: { x: "Safe, white, and endless. The day goes and you are still walking. The snow turns pink, then grey, and you sleep where you stop.", f: { day: 1, all: 1 } } }
    ],
    next: "bridge"
  },

  bridge: {
    place: "The frozen waterfall", alt: 5200, pic: "bridge", snow: true, days: 0,
    pages: [
      { h: "The frost weasel", p: S => [
        "There is one way over the gorge. A waterfall froze here in the middle of falling, and it has hung there ever since, a white bridge with blue shadows in it and a very long way down on either side.",
        (S.set.heard ? "You know that drumming. It stops when you stop." : "Something drums on the ice, and stops when you stop.") + " Then the far end of the bridge stands up.",
        "It is long and thin, with ribs like a basket and frost on its fur, and it is looking at your packs. It is not wicked. It is just very, very hungry."
      ] }
    ],
    bonus: S => S.set.heard ? 3 : 0, bonusText: "you know its rhythm",
    choices: [
      { t: "Dance round it while the others cross", k: "nimble", who: "first", d: 20, tag: "ice", play: "run",
        win: { x: "It lunges left and you are right. It lunges right and you are behind it, giving it advice. You follow the others over at a run, with its teeth closing on the place where your tail has just been." },
        lose: { x: "It lunges left. So, unfortunately, do you. The others haul you the last ten metres on your stomach, with the rope sawing on the ice.", f: { who: 3, rope: -1 } } },
      { t: "Hold the line until it gives up", k: "strong", who: "last", d: 20, tag: "ice", play: "run",
        win: { x: "You stand there like a door that will not open. It bites, it claws, it breathes winter in your face, and at last it decides there must be easier dinners." },
        lose: { x: "It gets its teeth into the rope and drags all three of you towards the edge. By the time it lets go you have lost skin, breath, and a good length of hemp.", f: { who: 2, all: 1, rope: -1 } } },
      { t: "Throw it some supper", needFood: 2, go: { x: "An oatcake lands on the ice. The weasel looks at it. It looks at you. You throw another. It lies down with both of them between its paws, like a dog on a hearth, and lets three mice walk past on tiptoe.", f: { food: -2 } } },
      { t: "Blow the cow horn", need: "horn", k: "heart", d: 13,
        win: { x: S => "The note is indescribable. Snow slides off distant mountains. The weasel leaves, at speed, with its ears flat. " + by(S, {
          beaumont: "“Let it go,” you say. There is a silence. “Let it go,” you say again, more quietly, pleased with yourself.",
          other: "“Let it go,” says Beaumont. There is a silence. “Let it go,” he says again, more quietly, pleased with himself." }) , f: { all: -1 } },
        lose: { x: "The horn has frozen. It makes a small wet noise. The weasel is not impressed, and says so with its claws.", f: { all: 1, who: 2 } } },
      { t: "Know your enemy: watch it before you move", only: "tete", who: "tete", k: "wits", d: 16,
        win: { x: "It favours the left forepaw. It guards that hollow in the ice. There are kits in there. You lead the others round by the right-hand edge, slowly, weapons down. She watches you the whole way, and lets you go.", f: { all: -1 } },
        lose: { x: "You take one heartbeat too long over it. She does not.", f: { who: 3 } } }
    ],
    next: "foot"
  },

  foot: {
    place: "Foot of the Whispering Shards", alt: 5500, pic: "camp", camp: true, snow: true, days: 0,
    pages: [
      { h: "What the wind says", p: S => [
        "Above the camp stands a cliff of splintered rock, three rope-lengths high, and when the wind finds it, it whispers. It does not say words. It only sounds as if it is about to.",
        by(S, {
          adrien: "You have been a pawn on a great many boards. Not one of them was this high. You find that you do not mind so much, if you may choose the other pieces.",
          beaumont: "You used to know what happens when a knight dies: he becomes a star. You look up at them now, very sharp and very close, and you wonder what you would say to the ones you knew.",
          tete: "You think of your soldiers, asleep in rows. You think of a street you do not talk about. Then you check the knots."
        }),
        "You cannot hear each other at more than an arm’s length, so Adrien teaches you hand signs, the sort thieves use. Tête learns “stop”. Beaumont learns one that he should not have been taught."
      ] }
    ],
    choices: [
      { t: "Study the line while there is light", k: "wits", who: "first", d: 17,
        win: { x: "There: a seam of darker stone, a ledge, a chimney, a ledge. And, just where you would have put one, a rusty dot. You would bet your tail there is a crown on it.", f: { set: { line: 1 } } },
        lose: { x: "You stare at it until it is dark. It looks like a cliff.", f: {} } },
      { t: "Dry the rope by the fire, inch by inch", go: { x: "Somebody holds one end, somebody holds the other, and somebody tells the story of the turnips again. By bedtime it is supple as a snake.", f: { rope: 1 } } },
      { t: "Say the thing you have not said", go: { x: S => by(S, {
          adrien: "“There was somebody,” you say. “At court. It would have been bad for them, so I left.” That is all. Nobody asks. Tête puts another blanket on you, and it is his.",
          beaumont: "“I did a thing once,” you say to the dark. “I thought I was being faithful.” Nobody asks what. Nobody says it was all right. Somebody takes hold of your paw.",
          tete: "“There is a thing my officers do not know about me,” you say. You wait for them to ask. “There is always a thing the officers do not know,” says Adrien. “Go to sleep, General.”"
        }), f: { all: -2 } } }
    ],
    routes: [ { to: "shards", t: "Start climbing at two in the morning", hint: "Three pitches of bad rock in the dark, before the sun loosens it.", ask: "Front: Nimble. Back: Strong" } ]
  },

  shards: {
    place: "The Whispering Shards", alt: 5700, pic: "night", snow: true, days: 1,
    pages: [
      { h: "Two in the morning", p: S => [
        "The stars look pinned on. Your breath freezes to your whiskers. By torchlight the rock is the colour of rust, and all of it is cracked.",
        "Paw over paw, one pitch, two pitches. The last one leans out over everything. The gale has got hold of the rope and is playing it like a string."
      ] },
      { h: "One piton", p: S => [
        "All three of you hang on the same line, and the same line hangs on one piton.",
        "You feel it before you see it. A small, gritty movement. The piton is coming out.",
        S.rope <= 1 ? "And the rope is down to its last good strand. You can see it turning." : "The rope is holding. For now it is the only thing that is."
      ] }
    ],
    bonus: S => S.set.line ? 2 : 0, bonusText: "you studied the line",
    choices: [
      { t: "Climb past it and hammer in another", k: "nimble", who: "first", d: 21, tag: "rock", play: "climb",
        win: { x: "One paw, one boot, one breath, and a piton in your teeth. Three blows and it rings true. You leave the old one where it is, in the middle of the face, for whoever comes next.", f: {} },
        lose: { x: "The hammer slips and goes down into the dark. You never hear it land. You finish the pitch with your bare paws, on a rope you no longer look at.", f: { who: 3, all: 1, rope: -1 } } },
      { t: "Hold everyone until they find their feet", k: "strong", who: "last", d: 21, tag: "rock", play: "climb",
        win: { x: "You are not strong enough for this. You do it anyway. One of them finds a ledge, then the other, and the weight goes off your arms like a door swinging open." },
        lose: { x: "You hold for as long as you can, and then a moment longer. You all slide, and bounce, and stop. The rope has paid for it, and so have you.", f: { who: 3, all: 1, rope: -1 } } },
      { t: "Cut the food bags loose", needFood: 2, go: { x: "Straps, knife, gone. Your suppers turn over and over in the starlight. The line goes slack and the piton stays put. You climb the rest with empty stomachs and light shoulders.", f: { food: -9, all: 1 } } },
      { t: "Set the unseen hand on the piton, and climb", only: "adrien", who: "adrien", k: "wits", d: 17,
        win: { x: "Nobody has ever asked a Mage Hand to hold three mice. It cannot. But it can hold one small piece of iron still, for as long as you do not think about anything else at all. You think about nothing else at all.", f: { all: -1 } },
        lose: { x: "You think about something else. Only for an instant.", f: { all: 1, who: 3 } } }
    ],
    routes: [
      { to: "edge", t: "The razor’s edge", hint: "Two feet wide, and straight to the shard.", ask: "Front: Nimble. Back: Strong" },
      { to: "cave", t: "The candle stubs", hint: "To the left, out of the wind, somebody has left a candle in a niche. And another.", ask: "Slower. Nobody falls off a staircase" }
    ]
  },

  edge: {
    place: "The razor’s edge", alt: 5850, pic: "edge", snow: true, days: 0,
    pages: [
      { h: "Two feet wide", p: S => [
        "Black rock and blue ice, straight as a blade, with a drop on both sides that has weather in it.",
        by(S, {
          adrien: "You have walked along a good many rooftops at night. Never one with nobody asleep underneath.",
          beaumont: "You left your lance behind a long way down. You did not know, until now, that you used to lean on it.",
          tete: "You go through the order of march. First, middle, last. There is no plan in the world with fewer moving parts."
        }),
        "At the far end is the shard. It does not catch the sun."
      ] }
    ],
    choices: [
      { t: "Walk it, upright and quick", k: "nimble", who: "first", d: 21, tag: "ice", play: "edge",
        win: { x: "You do not look left. You do not look right. You look at the place where you are about to put your foot, two hundred times, and then there is rock on both sides of you and you may breathe.", f: { set: { edge: 1 } } },
        lose: { x: "The gust comes from nowhere. For one moment you are off the mountain altogether, and there is only the rope, going tight across the ice.", f: { who: 3, all: 1, rope: -1, set: { edge: 1 } } } },
      { t: "Straddle it, and shuffle like a child on a log", k: "strong", who: "last", d: 19, tag: "ice", play: "edge",
        win: { x: "It is slow. It is cold in places you do not wish to describe. It is not how they will carve it on the statue. It works.", f: { set: { edge: 1 } } },
        lose: { x: "Halfway along, your legs stop taking orders. The others talk you across, one paw’s width at a time.", f: { who: 4, set: { edge: 1 } } } }
    ],
    next: "crack"
  },

  cave: {
    place: "Tallow’s cave", alt: 5850, pic: "cave", days: 0,
    pages: [
      { h: "Steps for bigger feet", p: S => [
        "The steps are very old and very neat, and they were cut for feet a good deal larger than yours. A candle, a hundred paces, a candle. Always on the side away from the wind.",
        "Then the wind stops. There is a cave, and it is warm, and it smells of smoke and candle fat and long years. Every wall is covered in charcoal, drawings over drawings, and in the corner of the oldest is a small crown with a G."
      ] },
      { h: "The Old One", p: S => [
        "An old rat is sitting in a blanket of knotted fur. “Come in, come in. Mind the, the. The thing you step on. Floor.” He rubs his nose. “Tallow. I do not get visitors. I am out of practice at words.”",
        "On the wall behind him three small mice climb a slope, roped together. They have been drawn again and again. None of the faces is finished.",
        "He sniffs. He tries very hard to look as if he had not."
      ] }
    ],
    choices: [
      { t: "Give him the honey", need: "honey", go: { x: "He holds the pot in both paws. He eats one lick of it with his eyes shut, and for a while he is not old. Then he tucks his own blanket round the three of you and will not hear a word about it. When you wake he has drawn on the wall again. This time the faces are finished.", f: { all: -3, lose: ["honey"], set: { gave: 1 } } } },
      { t: "Share what is left in the packs", needFood: 1, go: { x: "It is not much of a supper for four. He eats his share crumb by crumb and tells you about the ledges, and the drawings, and how quiet it is. Nobody mentions the morning.", f: { food: -1, all: -2, set: { gave: 1 } } } },
      { t: "Ask him about the drawings", k: "wits", who: "main", d: 16,
        win: { x: "“The first were here before me. Glires. I have been reading his paw for a long time.” He touches the three climbers. “He could not remember the faces. Only that there were always three.” He looks from one of you to the next, and quickly away.", f: { all: -1, set: { faces: 1 } } },
        lose: { x: "He begins to answer. You watch the word leave him; he reaches after it, and it is gone. “I am sorry,” he says. You wish that you had not asked.", f: {} } }
    ],
    next: "crack"
  },

  crack: {
    place: "The Crack", alt: 5900, pic: "crack", snow: true, days: 0,
    pages: [
      { h: "The end of the map", p: S => [
        "From the valley it was a black shard in the sky. From the glacier it was a splinter. Now you are standing in front of it, and it is a gap, tall and thin and dark, and its sides are not stone. They are wood. Old, dark, splintered wood, at the top of the highest mountain in the world.",
        "Air comes out of it. It is warm.",
        "Glires’s map stops here. There is a small crown in the corner, and after that there is only paper."
      ] },
      { h: "Always three", p: S => [
        by(S, {
          adrien: "Your whole life has been other people’s games. You look at the gap, and it looks like a move that nobody has thought of. Tête is counting heads. Beaumont is shivering, and furious, and has not taken a single step back.",
          beaumont: "You are wet, and weak, and shaking, and there is a grim, bright anger in you where the hymns used to be. You are afraid. You notice that it makes no difference to your feet.",
          tete: "You are worn out. You are worried about the Bishop, and the barracks, and the days. And under all of that, to your great annoyance, you are excited."
        }),
        S.days >= 6 ? "Below you, very small, the beacon is dark. There is still time." : "Below you, very small, there are lights on the Abbey road. A lot of them. You may already be too late to stop it. You are not too late to know why."
      ] }
    ],
    choices: [
      { t: "Go first, alone", end: "first" },
      { t: "Tie in, all three, and go together", end: "together" },
      { t: "Turn round. Somebody has to tell the valley", end: "home" }
    ]
  }
};

/* ------------------------------------------------------------------ falling back, and the ends */

const BACK = {
  tired: { pic: "drift", h: "Asleep in the snow", x: S => by(S, S.down === "adrien" ? {
      adrien: "You sit down for a moment. Only a moment. Then Tête puts you over his shoulder like a rolled tent, and Beaumont walks behind, holding your hat.",
      other: "Adrien sits down for a moment. Only a moment. Tête puts him over his shoulder like a rolled tent, and Beaumont walks behind, holding the hat." }
    : S.down === "beaumont" ? {
      beaumont: "“Up, Monty,” someone is saying, a long way off. Then Tête has your shoulders, and Adrien has your boots, and they are arguing about your armour.",
      other: "Beaumont sits down and starts to tell you a story with no middle. Tête takes his shoulders, Adrien takes his boots, and the two of them argue about the armour all the way down." }
    : {
      tete: "It takes the two of them an hour to move you ten metres. Adrien swears at you in three languages. Beaumont prays, to nobody in particular.",
      other: "Tête stops. He does not fall, he just stops, like a clock. It takes two mice an hour to move him ten metres, and there is a good deal of swearing." }) },
  rope: { pic: "drift", h: "The last strand", x: S => "It does not snap, in the end. It sighs. Then there is no weight on your paws at all. You fall for long enough to think of several things you meant to say, and arrive in a snowdrift the size of a chapel. Nobody is dead. Everybody is upside down." }
};

const ENDINGS = {
  first: { title: "One small mouse", pic: "crack", p: S => [
    "“Wait here,” you say, and they both start to argue, so you go before they have finished.",
    "The wood is smooth where it isn’t splinters. It closes round your shoulders. Behind you someone is calling your name, and you find you can tell from the voice exactly how the face looks.",
    "You put your paw out into the dark, and lean."
  ] },
  together: { title: "Always three", pic: "crack", p: S => [
    by(S, {
      adrien: "Tête ties the knots. You check them. Beaumont checks them again and pretends that he is not.",
      beaumont: "Tête ties the knots. Adrien checks them. You check them again, and pretend that you are not.",
      tete: "You tie the knots. Adrien checks them. Beaumont checks them again and pretends that he is not."
    }) + " It is the knot that Gabriel taught you.",
    S.set.gave ? "Far down the steps a candle has been set in the mouth of a cave. Someone is standing beside it, wrapped in a blanket, waving with the wrong paw." :
      "You look back once. The whole world is down there: a lake like a dropped coin, a thread of smoke, a smudge that is home.",
    "“Together, then,” somebody says. It does not matter who. The rope goes tight, and then all three of you take one step."
  ] },
  home: { title: "The long way down", pic: "edge", p: S => [
    "It is the hardest thing you have done on this mountain, and you do it with your back to it.",
    S.days >= 6 ? "Six days down, and you have them. You have the diary and the map. You have seen what is at the end of it, and nobody can say now that Glires was mad. In the valley a Bishop is counting days, and so are you." :
      "It is six days to the valley and you do not have six. You will come home to a city with its gates shut. But you have the diary and the map, and you know something the Bishop does not. Wars have been stopped with less.",
    (S.set.cache ? "By the lake there is a cross of stones, and under it is supper. " : "") + "At the first bend you look round. It is still there. You go down to fetch some more rope, and rather more friends."
  ] },
  stay: { title: "Second love", pic: "meadow", p: S => [
    "You put your pack down by the pond to see how it feels. It feels like putting down a good deal more than a pack.",
    "Nobody makes a speech. Stormy moves up on the bench. Goat gives you a bowl, and takes it back, and gives you a better one. By the first snow you have a hut, a bean row and a mountain name.",
    "On clear evenings the three of you sit outside and look at the black shard on the shoulder of the peak. One night, far to the south, a small red light comes on, and does not go out. Nobody says anything. In the morning your boots are by the door, all three pairs, in a row."
  ] },
  beacon: { title: "The beacon", pic: "beacon", p: S => [
    by(S, {
      tete: "It is you who sees it. You do not say anything. You only stop, and face south, and take off your hat.",
      other: "It is Tête who sees it. He does not say anything. He only stops, and faces south, and takes off his hat." }),
    "Far below, on its ridge, the beacon is burning. Twenty days. The Bishop has kept his word, for once.",
    "You know what it looks like down there tonight. You turn round, all three of you, and start to run. Behind you the crack in the sky waits, as it has waited for a thousand years. It is very good at it."
  ] }
};

if (typeof module !== "undefined") module.exports = { HEROES, SKILLS, TIRED, ITEMS, PROLOGUE, NODES, BACK, ENDINGS };
