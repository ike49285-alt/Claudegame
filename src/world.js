/* =====================================================================
   THE CITY. Built-in districts, places, items and events, in the same format
   the game maker uses. Editing one in the maker saves a copy under the same id,
   which then replaces the one here.
   ===================================================================== */
/* Where the built-in districts sit on the map: [column, row]. The sea is below row 3. */
const MAP_POS = {
  uni1: [1, -1],
  pines1: [0, 0], hill1: [1, 0], glass1: [2, 0],
  flats1: [0, 1], park1: [1, 1], old1: [2, 1],
  rail1: [0, 2], home: [1, 2], lantern1: [2, 2],
  mill1: [0, 3], docks1: [1, 3], tide1: [2, 3]
};
const BUS = { cost: 2, hours: 0.25, from: 5, to: 24 }, WALK_HOURS = 1 / 3;

const WORLD = {
  areas: [
    { id: 'home', name: 'The Grates', scene: 'city', links: ['park1', 'rail1', 'lantern1', 'docks1'], cans: 100, rob: 20, bus: true, text: 'The district is six blocks of pawn shops, shuttered fronts and steam grates.' },
    { id: 'park1', name: 'Harrow Park', scene: 'park', links: ['hill1', 'flats1', 'old1'], cans: 100, rob: 15, fountain: true, bus: true, text: 'Old trees, older benches, and a path worn into the grass by people with nowhere to be.', actions: [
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
      { label: 'Strip copper from the dead lines', trait: 'stealth', when: 'late', text: 'It takes two hours and most of the skin on your knuckles.', fx: { item: 'wire1', count: 1, hours: 2, energy: -8, hygiene: -6, heat: 6 }, risk: 35, badText: 'A flashlight swings your way. You drop everything and run.', badFx: { hours: 1, energy: -18 }, daily: true }] },
    { id: 'lantern1', name: 'Lantern Row', scene: 'neon', links: ['tide1'], cans: 120, rob: 28, bus: true, text: 'Bars, card rooms and kitchens with their back doors open. It only wakes up after dark.' },
    { id: 'mill1', name: 'Millside', scene: 'factory', links: ['docks1'], cans: 90, rob: 15, bus: true, text: 'Half the chimneys still smoke. The air tastes like pennies.' },
    { id: 'docks1', name: 'The Docks', scene: 'water', links: ['tide1'], cans: 90, rob: 20, bus: true, text: 'Cranes, gulls, and stacks of crates taller than houses.', actions: [
      { label: 'Line up to unload crates', trait: 'phys', when: 'morning', text: 'Four hours of lifting. The gloves earn their keep.', fx: { money: 30, hours: 4, energy: -16, hygiene: -10, phys: 2 }, risk: 35, badText: 'They pick the men they know.', badFx: { hours: 1 }, min: { stat: 'energy', n: 50 }, has: 'gloves1', daily: true }] },
    { id: 'tide1', name: 'Tidewall', scene: 'beach', links: [], cans: 110, rob: 10, bus: true, text: 'A long concrete seawall, grey sand, and wind that goes straight through your jacket.', actions: [
      { label: 'Comb the tideline', trait: 'smarts', text: 'Something glints in the wrack. An old coin, worn almost smooth.', fx: { item: 'coin1', count: 1, hours: 1.5 }, risk: 65, badText: 'Rope, bottles, one shoe.', badFx: { hours: 1.5 }, daily: true },
      { label: 'Use the cold beach shower', text: 'It hurts, but you smell like a person again.', fx: { hygiene: 30, energy: -6, hours: 0.5, desire: -25 }, daily: true }] }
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
    { id: 'tee1', name: 'Plain T-shirt', text: 'Grey, mostly.', value: 1, slot: 'upper' },
    { id: 'shirt1', name: 'Pressed shirt', text: 'All the buttons, even.', value: 12, slot: 'upper', looks: 8, allure: 2, cut: 'm' },
    { id: 'black1', name: 'Fitted black top', text: 'Made for a room with low light.', value: 14, slot: 'upper', looks: 7, allure: 15 },
    { id: 'jeans1', name: 'Worn jeans', text: 'One good knee.', value: 1, slot: 'lower' },
    { id: 'cargo1', name: 'Cargo trousers', text: 'Tough cloth, too many pockets.', value: 14, slot: 'lower', allure: -3, guard: 3 },
    { id: 'tight1', name: 'Tight trousers', text: 'Hard to run in, hard to miss.', value: 16, slot: 'lower', looks: 6, allure: 12 },
    { id: 'shoes1', name: 'Old sneakers', text: 'Glue is holding the left one.', value: 1, slot: 'shoes' },
    { id: 'heavy1', name: 'Heavy boots', text: 'Laced to the shin.', value: 25, slot: 'shoes', looks: 2, guard: 3 },
    { id: 'shine1', name: 'Polished shoes', text: 'You can see the streetlights in them.', value: 20, slot: 'shoes', looks: 7, allure: 3, cut: 'm' },
    { id: 'vest1', name: 'Cotton undershirt', text: 'Soft from too many washes.', value: 1, slot: 'underupper' },
    { id: 'pants1', name: 'Plain underwear', text: 'Clean, mostly.', value: 1, slot: 'underlower' },
    { id: 'socks1', name: 'Wool socks', text: 'Darned at both heels.', value: 1, slot: 'legs' },
    { id: 'beanie1', name: 'Wool beanie', text: 'Pulled low, it hides half of you.', value: 5, slot: 'hat', looks: -1, allure: -5 },
    { id: 'cap1', name: 'Flat cap', text: 'Somebody\'s grandfather had good taste.', value: 8, slot: 'hat', looks: 3, cut: 'm' },
    { id: 'shades1', name: 'Dark glasses', text: 'Nobody can tell where you\'re looking.', value: 9, slot: 'glasses', looks: 4, allure: -3 },
    { id: 'specs1', name: 'Wire glasses', text: 'Plain lenses. You look like you read contracts.', value: 6, slot: 'glasses', looks: 2, allure: -1 },
    { id: 'crop1', name: 'Cropped top', text: 'Half a shirt, all of the price.', value: 13, slot: 'upper', looks: 5, allure: 13, short: true, cut: 'f' },
    { id: 'dress1', name: 'Slip dress', text: 'Dark green, cut to move.', value: 24, slot: 'upper', looks: 10, allure: 12, short: true, full: true, cut: 'f' },
    { id: 'skirt1', name: 'Short skirt', text: 'Not made for this weather.', value: 14, slot: 'lower', looks: 5, allure: 14, short: true, cut: 'f' },
    { id: 'shorts1', name: 'Work shorts', text: 'More pocket than short.', value: 7, slot: 'lower', allure: 3, short: true },
    { id: 'tights1', name: 'Black tights', text: 'One ladder, up the back.', value: 6, slot: 'legs', looks: 3, allure: 6, cut: 'f' },
    { id: 'lacetop1', name: 'Lace underlayer', text: 'For you, or for somebody who has earned it.', value: 15, slot: 'underupper', looks: 5, allure: 14, cut: 'f' },
    { id: 'laceund1', name: 'Lace underwear', text: 'Impractical in every way that matters.', value: 12, slot: 'underlower', looks: 4, allure: 14, cut: 'f' },
    { id: 'softbra1', name: 'Soft bra', text: 'Plain, comfortable, and nobody\'s business.', value: 9, slot: 'underupper', looks: 1, allure: 4, cut: 'f' },
    { id: 'blouse1', name: 'Silk blouse', text: 'A bow at the neck, if you want one.', value: 18, slot: 'upper', looks: 8, allure: 6, cut: 'f' },
    { id: 'pleat1', name: 'Pleated skirt', text: 'It swings a half-second after you do.', value: 15, slot: 'lower', looks: 7, allure: 6, short: true, cut: 'f' },
    { id: 'mary1', name: 'Strapped shoes', text: 'A small heel and a smaller buckle.', value: 16, slot: 'shoes', looks: 5, allure: 5, cut: 'f' },
    { id: 'wig1', name: 'Long wig', text: 'Real hair, brushed every day by somebody who cared.', value: 28, slot: 'hat', looks: 7, allure: 7, cut: 'f' },
    { id: 'bind1', name: 'Binder', text: 'Firm, breathable, and made by somebody who wears one.', value: 16, slot: 'underupper', looks: 2, cut: 'm' },
    { id: 'boxer1', name: 'Boxer shorts', text: 'Striped, roomy, and very pleased with themselves.', value: 6, slot: 'underlower', cut: 'm' },
    { id: 'waist1', name: 'Shirt and waistcoat', text: 'Sleeves rolled, four buttons, one pocket for a watch.', value: 22, slot: 'upper', looks: 9, allure: 5, cut: 'm' },
    { id: 'suit1', name: 'Tailored jacket', text: 'Cut square across the shoulders. You stand differently in it.', value: 34, slot: 'outer', looks: 10, allure: 5, cut: 'm' },
    { id: 'slacks1', name: 'Pressed trousers', text: 'A crease you could cut bread with.', value: 17, slot: 'lower', looks: 7, allure: 2, cut: 'm' },
    { id: 'pad1', name: 'Padded vest', text: 'Goes under a shirt and takes the worst of a punch.', value: 18, slot: 'underupper', guard: 4 },
    { id: 'cup1', name: 'Hard cup', text: 'Boxers swear by it. Then they swear anyway.', value: 8, slot: 'genitals', guard: 3 },
    { id: 'marker1', name: 'Permanent marker', text: 'Permanent for about two showers.', value: 2 },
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
      { label: 'Buy a flat cap', text: 'It suits you. That\'s annoying.', fx: { money: -8, item: 'cap1', count: 1 } },
      { label: 'Buy wire glasses', text: 'The mirror takes you more seriously.', fx: { money: -6, item: 'specs1', count: 1 } },
      { label: 'Buy work shorts', text: 'One careful owner.', fx: { money: -7, item: 'shorts1', count: 1 } },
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
      { label: 'Buy a drink and listen', trait: 'charm', text: 'You learn more than you paid for.', fx: { money: -4, thirst: 10, hours: 1, stress: -6 } },
      { label: 'Flirt with somebody who keeps looking over', trait: 'looks', risk: 60, text: 'You leave together, laughing about something neither of you will remember. The rest is nobody else\'s business.', fx: { hours: 3, desire: -85, stress: -15, energy: -8, moment: 'together' }, badText: 'You talk for an hour and part as friends.', badFx: { hours: 1, desire: 8, stress: -2 }, min: { stat: 'hygiene', n: 50 }, daily: true }] },
    { id: 'half1', area: 'old1', name: 'Half Measures', color: 'teal', when: 'day', text: 'A narrow shop with a wide mirror. Everything comes in every size, and a card in the window says: We never ask who it\'s for.', actions: [
      { label: 'Buy a silk blouse', text: 'The clerk ties the bow, unties it, and lets you decide.', fx: { money: -18, item: 'blouse1', count: 1 } },
      { label: 'Buy a pleated skirt', text: '"Spin," says the clerk. You spin.', fx: { money: -15, item: 'pleat1', count: 1 } },
      { label: 'Buy strapped shoes', text: 'They have your size. They have everybody\'s size.', fx: { money: -16, item: 'mary1', count: 1 } },
      { label: 'Buy a soft bra', text: 'The clerk measures you without a flicker. "Everyone gets it wrong the first time."', fx: { money: -9, item: 'softbra1', count: 1 } },
      { label: 'Buy a long wig', text: 'It comes with its own brush, and instructions.', fx: { money: -28, item: 'wig1', count: 1 } },
      { label: 'Buy a binder', text: '"Eight hours at most," says the clerk, "and never to sleep in. Promise me."', fx: { money: -16, item: 'bind1', count: 1 } },
      { label: 'Buy boxer shorts', text: 'The clerk doesn\'t ask who they\'re for. The answer\'s you.', fx: { money: -6, item: 'boxer1', count: 1 } },
      { label: 'Buy a shirt and waistcoat', text: 'You catch yourself in the mirror, and do the last button very slowly.', fx: { money: -22, item: 'waist1', count: 1 } },
      { label: 'Buy pressed trousers', text: '"Now you want the jacket," says the clerk. You do.', fx: { money: -17, item: 'slacks1', count: 1 } },
      { label: 'Buy a tailored jacket', text: 'The clerk brushes the shoulders. "There you are," they say.', fx: { money: -34, item: 'suit1', count: 1 } }] },
    { id: 'velv1', area: 'lantern1', name: 'Velvet Rail', color: 'violet', when: 'evening', text: 'Clothes for people who want to be looked at. Adults only, like the rest of the row.', actions: [
      { label: 'Buy dark glasses', text: 'The clerk disappears a little.', fx: { money: -9, item: 'shades1', count: 1 } },
      { label: 'Buy a slip dress', text: 'The clerk nods, twice.', fx: { money: -24, item: 'dress1', count: 1 } },
      { label: 'Buy a short skirt', text: 'You check the length again outside.', fx: { money: -14, item: 'skirt1', count: 1 } },
      { label: 'Buy black tights', text: 'They come in a very small bag.', fx: { money: -6, item: 'tights1', count: 1 } },
      { label: 'Buy lace underwear', text: 'Wrapped in tissue, like a secret.', fx: { money: -12, item: 'laceund1', count: 1 } },
      { label: 'Buy a lace underlayer', text: 'Wrapped in more tissue.', fx: { money: -15, item: 'lacetop1', count: 1 } },
      { label: 'Buy a fitted black top', text: 'The clerk nods, once.', fx: { money: -14, item: 'black1', count: 1 } },
      { label: 'Buy tight trousers', text: 'You practice sitting down.', fx: { money: -16, item: 'tight1', count: 1 } },
      { label: 'Buy a leather jacket', text: 'It creaks when you move.', fx: { money: -45, item: 'leath1', count: 1 } }] },
    { id: 'dice1', area: 'lantern1', name: 'Dice alley', color: 'violet', when: 'night', text: 'Six men crouched around a flattened box. The bills are real.', actions: [
      { label: 'Throw for ten dollars', trait: 'smarts', text: 'The dice love you tonight.', fx: { money: 10, hours: 0.5 }, risk: 55, badText: 'Snake eyes. Somebody laughs.', badFx: { money: -10, hours: 0.5 }, min: { stat: 'money', n: 10 } }] },
    { id: 'scrap1', area: 'mill1', name: 'Scrapyard', color: 'grey', when: 'day', buys: 75, text: 'A magnet crane, a dog on a chain, a man with a scale. He pays better than Sal.', actions: [
      { label: 'Sort scrap', trait: 'handy', text: 'Steel here, brass there, cuts everywhere.', fx: { money: 9, hours: 3, energy: -8, hygiene: -12 }, daily: true }] },
    { id: 'surpl1', area: 'mill1', name: 'Army surplus', color: 'green', when: 'day', text: 'Racks of canvas and wool that smell like a basement.', actions: [
      { label: 'Buy a wool beanie', text: 'Warm ears at last.', fx: { money: -5, item: 'beanie1', count: 1 } },
      { label: 'Buy a padded vest', text: 'It makes you stand straighter.', fx: { money: -18, item: 'pad1', count: 1 } },
      { label: 'Buy a hard cup', text: 'He sells it to you without a word.', fx: { money: -8, item: 'cup1', count: 1 } },
      { label: 'Buy a permanent marker', text: 'It squeaks.', fx: { money: -2, item: 'marker1', count: 1 } },
      { label: 'Buy a short crowbar', text: '"Gardening," you say. He nods.', fx: { money: -12, item: 'crow1', count: 1 } },
      { label: 'Buy work gloves', text: 'Stiff, but they\'ll soften.', fx: { money: -15, item: 'gloves1', count: 1 } },
      { label: 'Buy heavy boots', text: 'They weigh about what you do.', fx: { money: -25, item: 'heavy1', count: 1 } },
      { label: 'Buy a wool blanket', text: 'You roll it under your arm.', fx: { money: -12, item: 'blank1', count: 1 } },
      { label: 'Buy a folding cart', text: 'Now you can carry a real load.', fx: { money: -28, item: 'cart1', count: 1 } }] },
    { id: 'fish1', area: 'docks1', name: 'Fish market', color: 'teal', when: 'morning', text: 'Ice, knives, shouting. The gulls are doing better than you are.', actions: [
      { label: 'Buy fried scraps', text: 'Hot, salty, mostly batter.', fx: { money: -3, hunger: 24, thirst: -5, phys: -1 } },
      { label: 'Hose down the stalls', trait: 'handy', text: 'They pay you in cash and fish.', fx: { money: 6, hunger: 12, hours: 2, energy: -6, hygiene: -6 }, daily: true }] }
  ],
  events: [
    { id: 'lock1', name: 'Broken lock', place: 'Room', cond: { k: 'nohalls' }, chance: 4, text: 'The lock on your door comes off in your hand.', choices: [
      { label: 'Buy a new one', text: 'It clicks shut like it means it.', fx: { money: -15, stress: -2 } },
      { label: 'Fix it yourself', trait: 'handy', risk: 60, text: 'One bent screw and a lot of language.', fx: { hours: 1 }, badText: 'You wedge a chair under the handle and lie there listening.', badFx: { hours: 1, stress: 10 } }] },
    { id: 'neigh1', name: 'Next door', place: 'Room', cond: { k: 'nohalls' }, chance: 6, text: 'The woman next door is on the landing with her coat on over her nightdress. "I\'m twenty short," she says. "He\'s coming up tomorrow. I hate to ask."', choices: [
      { label: 'Give her twenty dollars', text: 'She cries, and then she\'s furious with herself for crying.', fx: { money: -20, stress: -8, who: 'varga1', like: 2 } },
      { label: 'Say you don\'t have it', text: '"No," she says. "Nobody does."', fx: { stress: 4 } }] },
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
    { id: 'collect1', name: 'The collector', area: 'none', wants: 'money', hp: 50, str: 9, skill: 25, text: '"Crane says hello," says a man you have never met. "He also says it\'s late."' },
    { id: 'driver1', name: 'The driver', area: 'none', wants: 'hurt', hp: 52, str: 9, skill: 28, cash: 15, text: 'He used to do this for a living, and then he found out you can do it for a salary.' },
    { id: 'spar1', name: 'Your partner', area: 'none', wants: 'spar', hp: 40, str: 7, skill: 25, text: 'A woman with taped hands bounces on her toes across the ring. "Easy pace. Mostly."' }
  ],
  people: [
    { id: 'varga1', name: 'Mr. Varga', about: 'Your landlord, if you have one. Keeps other people\'s keys and his own opinions.', start: 0 },
    { id: 'nessa1', name: 'Nessa', about: 'Works the desk at the Old Town library. Burn scar on one wrist, and no patience for liars.', start: 0 },
    { id: 'crane1', name: 'Crane', about: 'Owns half of Lantern Row and lends money to the rest of it.', start: -5 }
  ],
  stories: [
    { id: 'redcase1', name: 'The red suitcase', place: 'outside', when: 'late', chance: 30, scenes: [
      { id: 'open', name: 'The suitcase', text: 'A woman comes out of an alley fast, sees you, and pushes a small red suitcase into your arms. "Old Town library. Ask for Nessa. Don\'t open it." She\'s gone before you can answer.\nTwo streets over, a long grey car is driving very slowly.', choices: [
        { label: 'Hide until the car passes', trait: 'stealth', risk: 40, text: 'You lie flat behind a skip with the case under you. The headlights slide over the wall and move on.', next: 'alone', badText: 'The case scrapes the brick. The headlights stop.', badNext: 'car' },
        { label: 'Wave the car down', next: 'car' },
        { label: 'Put it on the ground and walk away', text: 'You don\'t look back. Behind you, a car door opens and closes.', mark: 'left the suitcase', next: 'poster' }] },
      { id: 'alone', name: 'Alone with it', text: 'You find a stairwell with a working bulb. The case weighs almost nothing. The zip isn\'t locked.', choices: [
        { label: 'Open it', mark: 'opened the suitcase', next: 'inside' },
        { label: 'Leave it shut', text: 'You were asked for one thing.', next: 'library' }] },
      { id: 'inside', name: 'What is in it', text: 'Three account books in tiny handwriting. Names, dates, amounts, and beside some of the names a small neat cross. Tucked into the last one is an envelope with sixty dollars.', choices: [
        { label: 'Take the money', fx: { money: 60 }, mark: 'took the envelope', next: 'library' },
        { label: 'Put everything back how it was', next: 'library' },
        { label: 'Look for your own street in the names', trait: 'smarts', risk: 45, text: 'The corner market is in here. So is the soup kitchen. Everybody is paying somebody called Crane.', mark: 'read the books', next: 'library', badText: 'It\'s all initials. It means nothing to you.' }] },
      { id: 'car', name: 'The grey car', text: 'The back window comes down. The man inside is eating pistachios out of a paper bag. "That\'s mine," he says pleasantly. "People call me Crane. What do they call you?"', choices: [
        { label: 'Hand it over', text: 'He passes you a folded bill without looking at it.', fx: { money: 30, who: 'crane1', like: 10 }, mark: 'gave Crane the suitcase', next: 'poster' },
        { label: 'Ask for more', trait: 'charm', risk: 50, text: 'He laughs, a real one. "I like that." The next bill is bigger.', fx: { money: 70, who: 'crane1', like: 15 }, mark: 'gave Crane the suitcase', next: 'poster', badText: 'The smile stays where it is. The driver gets out.', badFx: { who: 'crane1', like: -10 }, badNext: 'driver' },
        { label: 'Run', trait: 'phys', risk: 45, text: 'Over a fence, through a yard, over another. The case bangs against your knee the whole way.', fx: { energy: -12 }, mark: 'ran from Crane', next: 'alone', badText: 'The driver is faster than he looks.', badFx: { energy: -12 }, badNext: 'driver' }] },
      { id: 'driver', name: 'The driver', text: 'The driver takes his jacket off and folds it over the bonnet. "Last chance," says Crane, picking a shell off his tie.', choices: [
        { label: 'Fight him', fx: { foe: 'driver1' }, next: 'alone', onWin: 'alone', onLose: 'poster', onFlee: 'alone' },
        { label: 'Give them the case', text: 'No money this time.', mark: 'gave Crane the suitcase', next: 'poster' }] },

      { id: 'library', name: 'Nessa', place: 'libra1', when: 'day', clue: 'Take the red suitcase to Nessa at the library in Old Town, in the daytime.', text: 'The librarian has a burn scar on one wrist. She looks at the suitcase before she looks at you, and turns the sign on the desk around to say Back In Five Minutes.', extras: [
        { if: { k: 'mark', a: 'opened the suitcase' }, text: 'She runs a thumb along the zip. "You looked."' },
        { if: { k: 'mark', a: 'took the envelope' }, text: 'She opens the last book, and then she looks at the place where an envelope isn\'t.' },
        { if: { k: 'mark', a: 'ran from Crane' }, text: '"There\'s a man asking about somebody who jumps fences," she says. "Tell me that isn\'t you."' }], choices: [
        { label: 'Hand it over', show: { k: 'nomark', a: 'opened the suitcase' }, text: '"You really didn\'t open it," she says, and something in her shoulders comes down.', fx: { who: 'nessa1', like: 20 }, mark: 'kept your word to Nessa', next: 'offer' },
        { label: 'Admit you opened it', show: { k: 'mark', a: 'opened the suitcase' }, text: '"Well. You came anyway."', fx: { who: 'nessa1', like: 10 }, next: 'offer' },
        { label: 'Say it was like that when you got it', show: { k: 'mark', a: 'opened the suitcase' }, trait: 'charm', risk: 55, text: 'She holds your eye for a long second and decides to believe you.', fx: { who: 'nessa1', like: 5 }, mark: 'lied to Nessa', next: 'offer', badText: '"No, it wasn\'t."', badFx: { who: 'nessa1', like: -20 }, badNext: 'shown_out' },
        { label: 'Ask what it\'s worth to her', text: 'She counts out twenty-five dollars in ones and fives. It\'s clearly her own.', fx: { money: 25, who: 'nessa1', like: -8 }, mark: 'made Nessa pay', next: 'offer' }] },
      { id: 'shown_out', name: 'Shown the door', text: '"Leave the case. Leave the building." She doesn\'t raise her voice, because it\'s a library.', choices: [
        { label: 'Go', next: 'poster' },
        { label: 'Tell her you\'re sorry', text: 'She\'s already walking away. Then she stops. "Tomorrow," she says, not turning round. "If you mean it."', next: 'second_try' }] },
      { id: 'second_try', name: 'If you mean it', place: 'libra1', when: 'day', wait: 1, clue: 'Nessa said to come back to the library if you meant it.', text: 'She has saved you a chair. That\'s all she\'s saved you. "Start with what was in the envelope."', choices: [
        { label: 'Pay the sixty dollars back', show: { k: 'mark', a: 'took the envelope' }, text: 'She counts it, and then she pushes the tea across the table.', fx: { money: -60, thirst: 20, who: 'nessa1', like: 25 }, mark: 'paid Nessa back', next: 'offer' },
        { label: 'Tell her everything', text: 'It takes ten minutes. She doesn\'t write any of it down.', fx: { who: 'nessa1', like: 15 }, next: 'offer' }] },
      { id: 'offer', name: 'What Nessa wants', text: '"These are Crane\'s books. Every debt on Lantern Row, and what he did to the ones who couldn\'t pay." She turns her scarred wrist over on the desk. "They\'re half the proof. The other half is in his office, and the key lives in his coat. He knows my face. Nobody looks at yours."', extras: [
        { if: { k: 'mark', a: 'read the books' }, text: 'You think of the corner market. You think of the soup kitchen, and who has been paying for the soup.' }], choices: [
        { label: 'Say yes', fx: { who: 'nessa1', like: 5 }, next: 'bar' },
        { label: 'Say it isn\'t your fight', text: '"No," she says. "It never is." She goes back to her desk.', fx: { who: 'nessa1', like: -5 }, next: 'poster' }] },

      { id: 'bar', name: 'Crane\'s table', place: 'bar1', when: 'late', wait: 1, clue: 'Crane drinks at The Lantern after dark. The key to his office is in his coat.', text: 'Crane has the corner table, the good chair, and a paper bag of pistachios. His coat hangs on a hook behind him.', extras: [
        { if: { k: 'mark', a: 'ran from Crane' }, text: 'His driver is at the bar, and he\'s looking at your shoes like he\'s seen them go over a fence.' }], choices: [
        { label: 'Go for the coat', trait: 'stealth', risk: 60, text: 'You brush past like any drunk. The key is small, and still warm.', next: 'key', badText: 'A hand closes on your collar.', badNext: 'caught' },
        { label: 'Sit down across from him', trait: 'charm', risk: 45, text: 'He pushes the bag of pistachios to the middle of the table.', fx: { who: 'crane1', like: 5 }, next: 'table', badText: '"I don\'t remember a second chair," he says, and nods to somebody behind you.', badNext: 'caught' },
        { label: 'Tell him what Nessa is planning', next: 'sell_out' }] },
      { id: 'table', name: 'Pistachios', text: '"Somebody has my books," Crane says. "I\'d pay a hundred and twenty for a name. I\'d pay it tonight." He says it the way other people say it might rain.', choices: [
        { label: 'Give him Nessa\'s name', next: 'sell_out' },
        { label: 'Give him a name that isn\'t hers', trait: 'smarts', risk: 45, text: 'He believes you enough to get up and make a call. His coat stays on the hook.', mark: 'sent Crane the wrong way', next: 'key', badText: '"Funny," he says. "He\'s my cousin."', badNext: 'caught' },
        { label: 'Say you don\'t know anything', text: '"Shame." The hand on your shoulder isn\'t his.', next: 'caught' }] },
      { id: 'caught', name: 'The back room', text: 'The back room of The Lantern has a drain in the floor and one chair. The driver shuts the door behind you.', choices: [
        { label: 'Fight', fx: { foe: 'driver1' }, next: 'dumped', onWin: 'key_won', onLose: 'dumped', onFlee: 'dumped' },
        { label: 'Say Nessa\'s name', text: 'It comes out very easily.', next: 'sell_out' },
        { label: 'Say nothing', text: 'It\'s a long hour.', fx: { hours: 1, energy: -25 }, mark: 'kept quiet for Nessa', next: 'dumped' }] },
      { id: 'dumped', name: 'Behind the bar', text: 'You\'re sitting against the bins behind The Lantern. Somebody crouches down and holds a wet cloth to your face. It\'s Nessa. She must have been waiting out here the whole time.', extras: [
        { if: { k: 'mark', a: 'kept quiet for Nessa' }, text: '"You didn\'t tell them," she says. She keeps saying it.' }], choices: [
        { label: 'Say you\'ll try again', fx: { who: 'nessa1', like: 10 }, next: 'bar' },
        { label: 'Say you\'re done', text: '"You\'re allowed to be," she says, and helps you up.', next: 'quiet_end' }] },
      { id: 'key_won', name: 'His keys', text: 'The driver is breathing, and not much else. There\'s a ring of keys on his belt, and one of them is small and brass and doesn\'t belong with the others.', choices: [
        { label: 'Take it and go out the window', next: 'key' }] },
      { id: 'key', name: 'The key', text: 'Crane\'s office is up one flight of stairs. Nessa is at the library until six. You\'re standing on the pavement with a key that opens something everyone on this street is afraid of.', choices: [
        { label: 'Take the papers to Nessa', text: 'You\'re in and out in four minutes. One drawer, one folder, and your heart going the whole time.', fx: { hours: 0.5 }, next: 'headline' },
        { label: 'Empty the cash box instead', text: 'The folder is right there in the drawer. So is the cash box. You only have so many hands.', fx: { money: 160 }, mark: 'robbed Crane', next: 'both_ways' },
        { label: 'Burn the lot, papers and debts together', show: { k: 'mark', a: 'read the books' }, text: 'It takes one match. Every name on the street goes up the chimney, crosses and all.', mark: 'burned the debts', next: 'ashes_good' }] },

      { id: 'sell_out', name: 'A name', text: 'Crane folds six twenties into your hand and closes your fingers over them. "There. That didn\'t hurt anybody," he says.', choices: [
        { label: 'Take the money', fx: { money: 120, who: 'crane1', like: 25 }, mark: 'sold out Nessa', next: 'smoke' },
        { label: 'Run to warn her', trait: 'phys', risk: 40, text: 'You leave the money on the table and don\'t stop until you see the library steps. She\'s already got her coat on by the time you finish the sentence.', fx: { energy: -15, who: 'nessa1', like: 5 }, mark: 'warned Nessa', next: 'gone', badText: 'You run the whole way. The windows are already lit up orange.', badFx: { energy: -20 }, badNext: 'smoke' }] },
      { id: 'smoke', name: 'Smoke', place: 'old1', when: 'any', wait: 1, clue: 'Something happened in Old Town.', ending: 'Crane\'s money', text: 'The library is open again, but one wall is black to the roof, and there\'s a stranger at the desk. "The last one left in a hurry," he says. "Or that\'s what they\'re telling us."', extras: [
        { if: { k: 'mark', a: 'sold out Nessa' }, text: 'You still have one of the twenties. It smells of pistachios.' }], choices: [] },
      { id: 'gone', name: 'Postcard', place: 'libra1', when: 'day', wait: 3, clue: 'Nessa got out. She may send word to the library.', ending: 'She got away', text: 'There\'s a postcard in the returns box with no name on it, just a picture of a different sea. "Still nobody looks at you," it says. "Use it."', choices: [] },
      { id: 'headline', name: 'Paper beats muscle', place: 'libra1', when: 'day', wait: 2, clue: 'Nessa has the papers. Give her two days, then go to the library.', ending: 'Paper beats muscle', text: 'Nessa has the newspaper open on the desk, upside down so you can read it. CRANE HELD, LANTERN ROW BOOKS SEIZED. She\'s smiling in a way that looks out of practice.', extras: [
        { if: { k: 'mark', a: 'kept your word to Nessa' }, text: '"You never opened it," she says. "I tell people that and they don\'t believe me."' },
        { if: { k: 'mark', a: 'took the envelope' }, text: '"You owe the library sixty dollars," she adds. "I\'m calling it a late fee."' }], choices: [
        { label: 'Take the coat she\'s been keeping for you', text: 'It was in lost property for two years. It fits like it was waiting.', fx: { item: 'wool1', count: 1, who: 'nessa1', like: 25 }, mark: 'brought down Crane', next: '' }] },
      { id: 'both_ways', name: 'Two people looking for you', place: 'outside', when: 'late', wait: 2, clue: 'You robbed Crane. He\'ll work it out.', text: 'The grey car pulls up beside you. This time nobody is eating anything.', choices: [
        { label: 'Give the money back', text: 'He counts it on the bonnet. "And that\'s the end of you and Lantern Row," he says, and it\'s almost kind.', fx: { money: -160 }, next: 'quiet_end' },
        { label: 'Stand your ground', fx: { foe: 'driver1' }, next: 'took_cut', onWin: 'took_cut', onLose: 'quiet_end', onFlee: 'took_cut' }] },
      { id: 'took_cut', name: 'Your cut', ending: 'You took your cut', text: 'Word gets around. Nobody on the row asks you for anything, and nobody saves you a chair. When you pass the library, the sign on the desk says Back In Five Minutes. It says it every time.', choices: [] },
      { id: 'ashes_good', name: 'Nobody owes anybody', place: 'outside', when: 'day', wait: 1, clue: 'The debts are gone. See what the city looks like without them.', ending: 'Nobody owes anybody', text: 'The market has its radio on. Somebody has chalked a crossed-out bird on the wall of The Lantern. There was no trial and there won\'t be one, and Crane is still out there. But he has nothing written down, and everyone knows it.', extras: [
        { if: { k: 'bond', a: 'nessa1', dir: 'above', n: 15 }, text: 'Nessa finds you by the fountain. "I needed those," she says. Then, after a while: "They needed it more."' }], choices: [] },
      { id: 'poster', name: 'The poster', place: 'outside', when: 'day', wait: 3, clue: 'You keep thinking about the woman with the suitcase.', text: 'There\'s a new poster on the lamp posts. MISSING, and under it the woman from the alley, laughing at somebody outside the frame.', extras: [
        { if: { k: 'mark', a: 'gave Crane the suitcase' }, text: 'You know who saw her last. You took his money.' },
        { if: { k: 'mark', a: 'left the suitcase' }, text: 'You remember a car door, opening and closing.' }], choices: [
        { label: 'Take one to the library', show: { k: 'noseen', a: 'redcase1:library' }, text: 'You don\'t have the case any more. You do have a name she gave you.', fx: { hours: 0.5, who: 'nessa1', like: 5 }, next: 'late_help' },
        { label: 'Go back to Nessa and say yes', show: { k: 'seen', a: 'redcase1:library' }, text: 'She doesn\'t say she knew you would. She just starts talking, fast and low, about a coat and a key.', fx: { hours: 0.5, who: 'nessa1', like: 10 }, next: 'bar' },
        { label: 'Keep walking', next: 'quiet_end' }] },
      { id: 'late_help', name: 'Too late, or almost', text: '"She\'s my sister," says the woman at the library desk. She has a burn scar on one wrist, and she isn\'t crying, in a way that takes up the whole room. "You\'re the first person who came. Tell me what you saw."', choices: [
        { label: 'Tell her about the grey car', text: 'She writes down every word. Then she tells you whose car it is, and what\'s in his office, and where he keeps the key.', fx: { who: 'nessa1', like: 15 }, mark: 'told Nessa about the car', next: 'bar' },
        { label: 'Tell her you didn\'t see anything', text: 'She looks at you long enough to know.', fx: { who: 'nessa1', like: -15 }, next: 'quiet_end' }] },
      { id: 'quiet_end', name: 'Nothing changes', ending: 'Nothing changes', text: 'The grey car goes past most nights. It never slows down for you now. You aren\'t sure that\'s better.', choices: [] }
    ] }
  ]
};
