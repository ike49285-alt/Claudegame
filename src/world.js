/* =====================================================================
   THE CITY. Built-in districts, places, items and events, in the same format
   the game maker uses. Editing one in the maker saves a copy under the same id,
   which then replaces the one here.
   ===================================================================== */
/* Where the built-in districts sit on the map: [column, row]. The sea is below row 3. */
const MAP_POS = {
  pines1: [0, 0], hill1: [1, 0], glass1: [2, 0],
  flats1: [0, 1], park1: [1, 1], old1: [2, 1],
  rail1: [0, 2], home: [1, 2], lantern1: [2, 2],
  mill1: [0, 3], docks1: [1, 3], tide1: [2, 3]
};
const BUS = { cost: 2, hours: 0.25, from: 5, to: 24 }, WALK_HOURS = 1 / 3;

const WORLD = {
  areas: [
    { id: 'home', name: 'The Grates', scene: 'city', links: ['park1', 'rail1', 'lantern1', 'docks1'], cans: 100, rob: 20, bus: true, text: 'The district is six blocks of pawn shops, shuttered fronts and steam grates.' },
    { id: 'park1', name: 'Harrow Park', scene: 'park', links: ['hill1', 'flats1', 'old1'], cans: 100, rob: 15, fountain: true, bus: true, text: 'Bare trees, wet benches, and a path worn into the grass by people with nowhere to be.', actions: [
      { label: 'Check under the benches', trait: 'smarts', text: 'Loose change and a transit token somebody will miss.', fx: { money: 3, hours: 0.5 }, risk: 50, badText: 'Wrappers and wet leaves.', badFx: { hours: 0.5 }, daily: true },
      { label: 'Nap on a bench', text: 'You doze with one arm through your jacket strap.', fx: { energy: 16, hours: 2 }, sleep: true },
      { label: 'Do pull-ups on the climbing frame', text: 'You quit when your arms do.', fx: { hours: 1, energy: -10, hygiene: -5, phys: 2 }, daily: true }] },
    { id: 'old1', name: 'Old Town', scene: 'city', links: ['glass1', 'lantern1'], cans: 90, rob: 12, bus: true, text: 'Crooked brick, narrow lanes, and shop windows that haven\'t changed in thirty years.' },
    { id: 'glass1', name: 'Glass Row', scene: 'downtown', links: ['hill1'], cans: 115, rob: 4, bus: true, text: 'Towers of blue glass. Everyone walks fast and nobody looks at you for long.' },
    { id: 'hill1', name: 'Cooper Hill', scene: 'rich', links: ['pines1'], cans: 125, rob: 3, bus: true, text: 'Clipped hedges and quiet driveways. The recycling is good here, and so are the cameras.', actions: [
      { label: 'Knock on doors for yard work', trait: 'looks', when: 'day', text: 'A woman hands you a rake and pays you what she said she would.', fx: { money: 18, hours: 3, energy: -8, hygiene: -8, phys: 1 }, risk: 50, badText: 'Door after door closes on you.', badFx: { hours: 1 }, min: { stat: 'hygiene', n: 65 }, daily: true }] },
    { id: 'flats1', name: 'Eastflats', scene: 'towers', links: ['pines1', 'rail1'], cans: 110, rob: 18, bus: true, text: 'Concrete towers with washing on every balcony. Somebody is always cooking something.' },
    { id: 'pines1', name: 'The Pines', scene: 'woods', links: [], cans: 40, rob: 4, text: 'The road gives out and the trees begin. It\'s quiet enough to hear yourself think.', actions: [
      { label: 'Forage for berries and nuts', trait: 'smarts', when: 'day', text: 'Slow work, but it\'s something.', fx: { hunger: 18, thirst: 5, hours: 2, energy: -4 }, risk: 25, badText: 'You eat the wrong handful and regret it.', badFx: { hunger: -8, thirst: -12, hours: 2 }, daily: true }] },
    { id: 'rail1', name: 'Railyard', scene: 'rails', links: ['mill1'], cans: 80, rob: 22, text: 'Rusting boxcars on dead track, and a fence with more holes than wire.', actions: [
      { label: 'Strip copper from the dead lines', trait: 'stealth', when: 'late', text: 'It takes two hours and most of the skin on your knuckles.', fx: { item: 'wire1', count: 1, hours: 2, energy: -8, hygiene: -6 }, risk: 35, badText: 'A flashlight swings your way. You drop everything and run.', badFx: { hours: 1, energy: -18 }, daily: true }] },
    { id: 'lantern1', name: 'Lantern Row', scene: 'neon', links: ['tide1'], cans: 120, rob: 28, bus: true, text: 'Bars, card rooms and kitchens with their back doors open. It only wakes up after dark.' },
    { id: 'mill1', name: 'Millside', scene: 'factory', links: ['docks1'], cans: 90, rob: 15, bus: true, text: 'Half the chimneys still smoke. The air tastes like pennies.' },
    { id: 'docks1', name: 'The Docks', scene: 'water', links: ['tide1'], cans: 90, rob: 20, bus: true, text: 'Cranes, gulls, and stacks of crates taller than houses.', actions: [
      { label: 'Line up to unload crates', trait: 'phys', when: 'morning', text: 'Four hours of lifting. The gloves earn their keep.', fx: { money: 30, hours: 4, energy: -16, hygiene: -10, phys: 2 }, risk: 35, badText: 'They pick the men they know.', badFx: { hours: 1 }, min: { stat: 'energy', n: 50 }, has: 'gloves1', daily: true }] },
    { id: 'tide1', name: 'Tidewall', scene: 'beach', links: [], cans: 110, rob: 10, bus: true, text: 'A long concrete seawall, grey sand, and wind that goes straight through your jacket.', actions: [
      { label: 'Comb the tideline', trait: 'smarts', text: 'Something glints in the wrack. An old coin, worn almost smooth.', fx: { item: 'coin1', count: 1, hours: 1.5 }, risk: 65, badText: 'Rope, bottles, one shoe.', badFx: { hours: 1.5 }, daily: true },
      { label: 'Use the cold beach shower', text: 'It hurts, but you smell like a person again.', fx: { hygiene: 30, energy: -6, hours: 0.5 }, daily: true }] }
  ],
  items: [
    { id: 'water1', name: 'Water bottle', text: 'Sealed. Good for later.', value: 1, use: true, fx: { thirst: 40 } },
    { id: 'sand1', name: 'Sandwich', text: 'Egg, wrapped in plastic.', value: 4, use: true, fx: { hunger: 28 } },
    { id: 'soap1', name: 'Bar of soap', text: 'Good for one wash in any sink.', value: 2, use: true, fx: { hygiene: 25, hours: 0.25 } },
    { id: 'blank1', name: 'Wool blanket', text: 'Scratchy and warm.', value: 12, perk: 'sleep' },
    { id: 'cart1', name: 'Folding cart', text: 'One wheel squeaks.', value: 28, perk: 'cans' },
    { id: 'whist1', name: 'Loud whistle', text: 'People leave you alone when you use it.', value: 9, perk: 'safe' },
    { id: 'skate1', name: 'Old skateboard', text: 'Chipped, but it rolls.', value: 32, perk: 'walk' },
    { id: 'gloves1', name: 'Work gloves', text: 'Leather palms. The docks won\'t take you without them.', value: 15 },
    { id: 'pipe1', name: 'Length of pipe', text: 'Heavier than it looks.', value: 6, perk: 'fight' },
    { id: 'jack1', name: 'Thin jacket', text: 'The one you came with.', value: 2, slot: 'outer', guard: 1 },
    { id: 'hood1', name: 'Dark hoodie', text: 'Nobody looks twice.', value: 10, slot: 'outer', looks: -3, allure: -12 },
    { id: 'wool1', name: 'Long wool coat', text: 'You look like you have somewhere to be.', value: 30, slot: 'outer', looks: 8, allure: -4, guard: 3 },
    { id: 'leath1', name: 'Leather jacket', text: 'Heavy, scuffed, and it fits.', value: 45, slot: 'outer', looks: 8, allure: 8, guard: 8 },
    { id: 'tee1', name: 'Plain T-shirt', text: 'Grey, mostly.', value: 1, slot: 'top' },
    { id: 'shirt1', name: 'Pressed shirt', text: 'All the buttons, even.', value: 12, slot: 'top', looks: 8, allure: 2 },
    { id: 'black1', name: 'Fitted black top', text: 'Made for a room with low light.', value: 14, slot: 'top', looks: 7, allure: 15 },
    { id: 'jeans1', name: 'Worn jeans', text: 'One good knee.', value: 1, slot: 'bottom' },
    { id: 'cargo1', name: 'Cargo trousers', text: 'Tough cloth, too many pockets.', value: 14, slot: 'bottom', allure: -3, guard: 3 },
    { id: 'tight1', name: 'Tight trousers', text: 'Hard to run in, hard to miss.', value: 16, slot: 'bottom', looks: 6, allure: 12 },
    { id: 'shoes1', name: 'Old sneakers', text: 'Glue is holding the left one.', value: 1, slot: 'feet' },
    { id: 'heavy1', name: 'Heavy boots', text: 'Laced to the shin.', value: 25, slot: 'feet', looks: 2, guard: 3 },
    { id: 'shine1', name: 'Polished shoes', text: 'You can see the streetlights in them.', value: 20, slot: 'feet', looks: 7, allure: 3 },
    { id: 'wire1', name: 'Copper wire', text: 'A heavy coil. Somebody pays for this.', value: 16 },
    { id: 'coin1', name: 'Old coin', text: 'You can still make out a ship on one side.', value: 14 }
  ],
  places: [
    { id: 'chess1', area: 'park1', name: 'Chess tables', color: 'green', when: 'afternoon', text: 'Stone tables, plastic pieces, and a man in three coats waiting for a game.', actions: [
      { label: 'Play for three dollars', trait: 'smarts', text: 'He tips his king and pays up.', fx: { money: 3, hours: 1 }, risk: 55, badText: 'He has you in eleven moves.', badFx: { money: -3, hours: 1 }, min: { stat: 'money', n: 3 } }] },
    { id: 'pawn1', area: 'old1', name: 'Sal\'s Pawn', color: 'gold', when: 'day', buys: 50, text: 'Guitars, watches, wedding rings. Sal pays half of what a thing is worth and doesn\'t argue.', actions: [
      { label: 'Buy a loud whistle', text: 'It hangs off your zipper.', fx: { money: -9, item: 'whist1', count: 1 } },
      { label: 'Buy an old skateboard', text: 'Sal shrugs. "No returns."', fx: { money: -32, item: 'skate1', count: 1 } }] },
    { id: 'thrift1', area: 'old1', name: 'Second Chance Thrift', color: 'orange', when: 'day', buys: 40, text: 'Racks sorted by color, a cracked mirror, and a cat asleep on the scarves.', actions: [
      { label: 'Buy a dark hoodie', text: 'It smells of somebody else\'s detergent.', fx: { money: -10, item: 'hood1', count: 1 } },
      { label: 'Buy a pressed shirt', text: 'The mirror is kinder than you expected.', fx: { money: -12, item: 'shirt1', count: 1 } },
      { label: 'Buy cargo trousers', text: 'They\'ll outlast you.', fx: { money: -14, item: 'cargo1', count: 1 } },
      { label: 'Buy polished shoes', text: 'Half a size small. Worth it.', fx: { money: -20, item: 'shine1', count: 1 } },
      { label: 'Buy a long wool coat', text: 'You stand up straighter.', fx: { money: -30, item: 'wool1', count: 1 } }] },
    { id: 'libra1', area: 'old1', name: 'Library', color: 'teal', when: 'day', text: 'Warm, dry, and nobody asks you to buy anything.', actions: [
      { label: 'Rest in a reading chair', text: 'You read the same page six times and feel better for it.', fx: { hours: 2, energy: 16 } }] },
    { id: 'chapel1', area: 'old1', name: 'Bell chapel', color: 'violet', when: 'evening', text: 'Folding chairs, an urn of tea, a plate of biscuits.', actions: [
      { label: 'Have tea and biscuits', text: 'Nobody asks your name unless you offer it.', fx: { hunger: 14, thirst: 22, hours: 0.5 }, daily: true }] },
    { id: 'grill1', area: 'glass1', name: 'Grandview Grill', color: 'red', when: 'evening', text: 'White tablecloths out front. Around the back, steam and shouting.', actions: [
      { label: 'Wash dishes', trait: 'handy', text: 'Your hands wrinkle and your back aches, but they pay on the spot.', fx: { money: 28, hours: 4, energy: -8, hunger: 15 }, risk: 20, badText: 'They already have someone tonight.', badFx: { hours: 0.5 }, min: { stat: 'hygiene', n: 70 }, daily: true }] },
    { id: 'plaza1', area: 'glass1', name: 'Tower plaza', color: 'grey', when: 'day', text: 'A woman with a clipboard and a box of flyers is looking for warm bodies. Clean ones.', actions: [
      { label: 'Hand out flyers', trait: 'looks', text: 'Four hours of being walked around.', fx: { money: 14, hours: 4 }, min: { stat: 'hygiene', n: 65 }, daily: true }] },
    { id: 'cot1', area: 'flats1', name: 'Spare cot', color: 'orange', when: 'late', text: 'A widow on the ninth floor rents out a cot in her hallway. Ten dollars, no questions, tea in the morning.', actions: [
      { label: 'Sleep on the cot', text: 'You wake up to the kettle.', fx: { money: -10, hours: 8, energy: 88, thirst: 15 }, sleep: true, min: { stat: 'thirst', n: 49 } }] },
    { id: 'gym1', area: 'flats1', name: 'Iron Room', color: 'red', when: 'day', text: 'A basement gym with one bulb, chalk on everything, and a ring made of rope and hope.', actions: [
      { label: 'Lift', text: 'You leave shaking.', fx: { money: -3, hours: 1.5, energy: -14, hygiene: -10, phys: 3 }, daily: true },
      { label: 'Get in the ring', text: 'Somebody throws you a pair of gloves.', fx: { hours: 0.5, energy: -5, foe: 'spar1' }, trait: 'brawl', daily: true }] },
    { id: 'wash1', area: 'flats1', name: 'Tower laundry', color: 'teal', when: 'any', text: 'A basement sink, six machines, one working light.', actions: [
      { label: 'Wash up at the sink', trait: 'stealth', text: 'You\'re done before anyone comes down.', fx: { hygiene: 35, hours: 0.5 }, risk: 35, badText: 'The super walks you out by the elbow.', badFx: { hours: 0.25 }, daily: true }] },
    { id: 'bar1', area: 'lantern1', name: 'The Lantern', color: 'red', when: 'late', text: 'Low ceiling, sticky floor, a jukebox stuck on one side of one record. Adults only, and the man on the door checks.', actions: [
      { label: 'Collect glasses for the owner', trait: 'allure', text: 'Three hours of dodging elbows.', fx: { money: 16, hours: 3, energy: -6, thirst: 15 }, min: { stat: 'hygiene', n: 45 }, daily: true },
      { label: 'Buy a drink and listen', trait: 'charm', text: 'You learn more than you paid for.', fx: { money: -4, thirst: 10, hours: 1 } }] },
    { id: 'velv1', area: 'lantern1', name: 'Velvet Rail', color: 'violet', when: 'evening', text: 'Clothes for people who want to be looked at. Adults only, like the rest of the row.', actions: [
      { label: 'Buy a fitted black top', text: 'The clerk nods, once.', fx: { money: -14, item: 'black1', count: 1 } },
      { label: 'Buy tight trousers', text: 'You practice sitting down.', fx: { money: -16, item: 'tight1', count: 1 } },
      { label: 'Buy a leather jacket', text: 'It creaks when you move.', fx: { money: -45, item: 'leath1', count: 1 } }] },
    { id: 'dice1', area: 'lantern1', name: 'Dice alley', color: 'violet', when: 'night', text: 'Six men crouched around a flattened box. The bills are real.', actions: [
      { label: 'Throw for ten dollars', trait: 'smarts', text: 'The dice love you tonight.', fx: { money: 10, hours: 0.5 }, risk: 55, badText: 'Snake eyes. Somebody laughs.', badFx: { money: -10, hours: 0.5 }, min: { stat: 'money', n: 10 } }] },
    { id: 'scrap1', area: 'mill1', name: 'Scrapyard', color: 'grey', when: 'day', buys: 75, text: 'A magnet crane, a dog on a chain, a man with a scale. He pays better than Sal.', actions: [
      { label: 'Sort scrap', trait: 'handy', text: 'Steel here, brass there, cuts everywhere.', fx: { money: 9, hours: 3, energy: -8, hygiene: -12 }, daily: true }] },
    { id: 'surpl1', area: 'mill1', name: 'Army surplus', color: 'green', when: 'day', text: 'Racks of canvas and wool that smell like a basement.', actions: [
      { label: 'Buy work gloves', text: 'Stiff, but they\'ll soften.', fx: { money: -15, item: 'gloves1', count: 1 } },
      { label: 'Buy heavy boots', text: 'They weigh about what you do.', fx: { money: -25, item: 'heavy1', count: 1 } },
      { label: 'Buy a wool blanket', text: 'You roll it under your arm.', fx: { money: -12, item: 'blank1', count: 1 } },
      { label: 'Buy a folding cart', text: 'Now you can carry a real load.', fx: { money: -28, item: 'cart1', count: 1 } }] },
    { id: 'fish1', area: 'docks1', name: 'Fish market', color: 'teal', when: 'morning', text: 'Ice, knives, shouting. The gulls are doing better than you are.', actions: [
      { label: 'Buy fried scraps', text: 'Hot, salty, mostly batter.', fx: { money: -3, hunger: 24, thirst: -5, phys: -1 } },
      { label: 'Hose down the stalls', trait: 'handy', text: 'They pay you in cash and fish.', fx: { money: 6, hunger: 12, hours: 2, energy: -6, hygiene: -6 }, daily: true }] }
  ],
  events: [
    { id: 'patrol1', name: 'Hill patrol', place: 'hill1', chance: 20, text: 'A white security car rolls up beside you and the window comes down. "You live around here?"', choices: [
      { label: 'Say you\'re just passing through', text: 'He follows you at walking speed to the bottom of the hill.', fx: { hours: 0.5 } },
      { label: 'Keep walking', trait: 'charm', text: 'He gets bored.', risk: 50, badText: 'He makes you empty your pockets on the hood, slowly.', badFx: { hours: 1.5, energy: -5 } }] },
    { id: 'stray1', name: 'Stray dog', place: 'outside', chance: 4, text: 'A brown dog with one torn ear falls in beside you like you\'d agreed on it.', choices: [
      { label: 'Share your sandwich', text: 'It eats, leans on your leg for a while, and trots off. You feel lighter.', fx: { item: 'sand1', count: -1, energy: 12 } },
      { label: 'Let it walk with you', text: 'Six blocks later it finds somewhere better to be.' }] },
    { id: 'crate1', name: 'Broken crate', place: 'docks1', chance: 12, text: 'A crate has split open behind the customs shed. Nobody is looking.', choices: [
      { label: 'Take what you can carry', trait: 'stealth', text: 'Two bottles and a sandwich from somebody\'s lunch.', fx: { item: 'water1', count: 2, hours: 0.25 }, risk: 30, badText: '"Hey!" You leave with nothing but a stitch in your side.', badFx: { energy: -10 } },
      { label: 'Leave it', text: 'Not today.' }] },
    { id: 'rain1', name: 'Cold rain', place: 'outside', when: 'late', chance: 7, text: 'The rain comes in sideways.', choices: [
      { label: 'Wait it out under an awning', text: 'It takes an hour. You watch the gutters run.', fx: { hours: 1 } },
      { label: 'Push through it', text: 'You\'re soaked to the skin.', fx: { energy: -8, hygiene: 5 } },
      { label: 'Wrap up in your blanket', text: 'Wet wool still keeps you warm.', has: 'blank1' }] },
    { id: 'guard1', name: 'Yard watchman', place: 'rail1', when: 'night', chance: 18, text: 'An old watchman sits on an upturned bucket by a barrel fire. "I didn\'t see you, you didn\'t see me."', choices: [
      { label: 'Warm your hands', text: 'He doesn\'t talk, and it\'s the best hour of your week.', fx: { hours: 1, energy: 12 } },
      { label: 'Move on', text: 'The fire shrinks behind you.' }] }
  ],
  foes: [
    { id: 'mugger1', name: 'The mugger', area: 'any', when: 'late', wants: 'money', hp: 40, str: 8, skill: 15, cash: 6, text: 'Someone steps out of a doorway with one hand in a pocket. "You know what this is."' },
    { id: 'steps1', name: 'The stranger', area: 'any', when: 'late', wants: 'hurt', hp: 42, str: 8, skill: 10, cash: 4, text: 'The same footsteps for three blocks now. When you stop, they stop. Then they don\'t.' },
    { id: 'tough1', name: 'The corner tough', area: 'home', when: 'any', wants: 'money', hp: 45, str: 9, skill: 25, cash: 9, text: '"This is a toll street now," says the one leaning on the mailbox, and stands up.' },
    { id: 'drunk1', name: 'The drunk', area: 'lantern1', when: 'late', wants: 'hurt', hp: 46, str: 9, skill: 3, cash: 12, text: 'He\'s decided you\'re the one who spilled his drink. You weren\'t even inside.' },
    { id: 'yard1', name: 'The yard guard', area: 'rail1', when: 'any', wants: 'hurt', hp: 50, str: 10, skill: 30, text: 'A flashlight, a baton, and somebody who has been bored all shift.' },
    { id: 'dock1', name: 'The dockhand', area: 'docks1', when: 'any', wants: 'money', hp: 56, str: 11, skill: 18, cash: 10, text: '"You took my spot on the line this morning." You\'ve never seen this person before.' },
    { id: 'spar1', name: 'Your partner', area: 'none', wants: 'spar', hp: 40, str: 7, skill: 25, text: 'A woman with taped hands bounces on her toes across the ring. "Easy pace. Mostly."' }
  ],
  people: []
};
