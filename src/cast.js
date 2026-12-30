/* =====================================================================
   THE CAST. Every person here is an adult and original to this game.
   A person: { id, name, age, pro, about, start, romance, jealous, look, hello: { cold, neutral, warm, close }, chat: [], facts: [{ n, text }], loves, hates, week: [{ when, days, place }] }
   week: the first line that matches the time and day is where they are.   facts: things they tell you once they like you at least n.
   ===================================================================== */
const PRONOUNS = { she: ['She / her', 'she', 'her', 'her'], he: ['He / him', 'he', 'him', 'his'], they: ['They / them', 'they', 'them', 'their'] };
const DAYS = { all: 'Every day', week: 'Weekdays', end: 'Weekends' };
const SKIN = { s1: ['Very pale', '#e6c9b4'], s2: ['Light', '#d3a98c'], s3: ['Olive', '#b98a68'], s4: ['Brown', '#93674a'], s5: ['Deep brown', '#6b4735'], s6: ['Very dark', '#4a3229'] };
const HAIR = { black: ['Black', '#231d24'], brown: ['Brown', '#55392c'], red: ['Red', '#8f4a34'], blond: ['Blond', '#b99a66'], grey: ['Grey', '#8d8a90'], white: ['White', '#c9c4c4'], teal: ['Dyed teal', '#4f8189'], plum: ['Dyed plum', '#7a4a6b'] };
const STYLES = { short: 'Short', long: 'Long', tied: 'Tied up', curls: 'Curly', shaved: 'Shaved' };
const BUILDS = { slight: ['Slight', .86], average: ['Average', 1], broad: ['Broad', 1.2], heavy: ['Heavy', 1.36] };
const COATS = { night: '#2f3646', rust: '#7d4a3a', moss: '#56634a', wine: '#6a3a48', slate: '#4e5a66', sand: '#97825f', plum: '#574461', ink: '#23202b' };

WORLD.people = [
  { id: 'nessa1', name: 'Nessa', age: 36, pro: 'she', start: 0, romance: true, jealous: true, look: { skin: 's4', hair: 'black', style: 'tied', build: 'average', coat: 'moss' },
    about: `Works the desk at the Old Town library. Burn scar on one wrist, and no patience for liars.`,
    hello: { cold: `She stamps a return slip harder than it needs.`, neutral: `"If you're here to sleep, the chair by the radiator doesn't squeak."`, warm: `She slides a book across the desk without looking up. "You'll like the second half."`, close: `She turns the desk sign to Back In Five Minutes before you've said a word.` },
    chat: [`She tells you which patrons fold corners, and what she thinks should happen to them.`, `You argue about whether a sad ending counts as a trick. Neither of you gives in.`, `She has a list of every overdue book since the flood. She knows most of the people by their handwriting.`, `She asks what you'd read if you had one week and no worries, and she waits for a real answer.`],
    facts: [{ n: 12, text: `The library was meant to close eight years ago. She lost the letter. She keeps losing it.` }, { n: 30, text: `The scar is from the night somebody set fire to the reading room. She went back in for the card catalogue.` }, { n: 50, text: `She has a sister who leaves town a lot, and always comes back with somebody else's trouble.` }],
    loves: ['coffee2', 'paper1'], hates: ['pipe1'], week: [{ when: 'day', days: 'all', place: 'libra1' }, { when: 'evening', days: 'all', place: 'chapel1' }] },
  { id: 'varga1', name: 'Mr. Varga', age: 67, pro: 'he', start: 0, look: { skin: 's2', hair: 'grey', style: 'short', build: 'heavy', coat: 'sand' },
    about: `Your landlord, if you have one. Keeps other people's keys and his own opinions.`,
    hello: { cold: `He turns the television up. It has no sound.`, neutral: `"Yes, yes," he says, to nothing you said.`, warm: `He moves a box of keys so you can sit down.`, close: `There's already a second glass of tea on the desk.` },
    chat: [`He explains, at length, what is wrong with the new kind of light bulb.`, `He tells you which tenants paid in coins, in fish, and once in accordion lessons.`, `He asks if your window sticks. He's been meaning to fix it for eleven years.`],
    facts: [{ n: 15, text: `He was a tenant here first. The last owner lost the building to him over a card table, and never asked for it back.` }, { n: 40, text: `He leaves one room empty on purpose. It was his daughter's, and she still has the key.` }],
    loves: ['tea1', 'fishpie1'], hates: ['wire1'], week: [{ when: 'day', days: 'all', place: 'Landlord' }] },
  { id: 'crane1', name: 'Crane', age: 52, pro: 'he', start: -5, look: { skin: 's2', hair: 'grey', style: 'short', build: 'broad', coat: 'ink' },
    about: `Owns half of Lantern Row and lends money to the rest of it.`,
    hello: { cold: `He looks at you the way you'd look at weather.`, neutral: `"Sit or don't," he says.`, warm: `He pushes the pistachios an inch toward you.`, close: `"There's my favorite," he says, and the room gets quieter.` },
    chat: [`He tells you a funny story about a man who couldn't pay. It takes you a minute to notice it isn't funny.`, `He asks what you need. He never asks what you want.`, `He folds a napkin into a small bird while he talks, and leaves it by your hand.`],
    facts: [{ n: 20, text: `He grew up in the Grates, over the laundromat. He bought the building so he could board up the window.` }], loves: ['coin1'], hates: ['soap1'], week: [{ when: 'late', days: 'all', place: 'Lender' }] },
  { id: 'bea1', name: 'Bea Lindqvist', age: 63, pro: 'she', start: 8, look: { skin: 's1', hair: 'white', style: 'tied', build: 'heavy', coat: 'rust' },
    about: `Has run the soup kitchen for nineteen years on donations, stubbornness and onions.`,
    hello: { cold: `She fills your bowl and doesn't fill the silence.`, neutral: `"Eat first, talk second."`, warm: `She has saved you the end of the loaf, because you once said you liked it.`, close: `She hands you an apron. From Bea, that's a hug.` },
    chat: [`She lets you peel carrots while she talks. She talks for a lot of carrots.`, `She knows everyone's name in the line, and the names of the people they miss.`, `She tells you the soup recipe. It changes halfway through, twice.`],
    facts: [{ n: 18, text: `She used to be an accountant for a bank. She says soup is more honest, and the hours are better.` }, { n: 38, text: `Someone has been taking a cut from the kitchen every month. She pays it so the doors stay open.` }],
    loves: ['blank1', 'fishpie1'], hates: ['whist1'], week: [{ when: 'day', days: 'all', place: 'Soup Kitchen' }, { when: 'evening', days: 'all', place: 'chapel1' }] },
  { id: 'dom1', name: 'Dominic Ferro', age: 39, pro: 'he', start: 0, romance: true, look: { skin: 's3', hair: 'black', style: 'shaved', build: 'broad', coat: 'wine' },
    about: `Coaches at the Iron Room. Was going to be somebody, and is at peace with it on most days.`,
    hello: { cold: `He wipes down the ropes and lets you stand there.`, neutral: `"Shoes off the mat."`, warm: `He throws you a towel before you ask. "You're standing better."`, close: `His whole face changes when you come down the stairs, and then he remembers to look busy.` },
    chat: [`He shows you how to stand so nobody can move you. It takes an hour, and you're still thinking about your left foot.`, `He tells you about the fight he lost on purpose. He tells it like it's about somebody else.`, `He cooks rice in a kettle and swears it's better this way. It isn't.`],
    facts: [{ n: 15, text: `He can't hear much on his left side. He'll never say so, but he always sits with his right ear toward you.` }, { n: 40, text: `He sends half his pay to the man he hurt in his last real fight. They've never spoken about it.` }],
    loves: ['sand1', 'glovewrap1'], hates: ['pistach1'], week: [{ when: 'day', days: 'all', place: 'gym1' }, { when: 'evening', days: 'end', place: 'bar1' }, { when: 'evening', days: 'week', place: 'park1' }] },
  { id: 'cass1', name: 'Cass Whitlow', age: 29, pro: 'they', start: 0, romance: true, look: { skin: 's2', hair: 'teal', style: 'curls', build: 'slight', coat: 'plum' },
    about: `The artist at Ink. Draws all the time, including on receipts, tables and people.`,
    hello: { cold: `They keep the needle running.`, neutral: `"Sit anywhere that isn't wet."`, warm: `They've drawn you on the back of an invoice. It's a good likeness, and a kind one.`, close: `They tuck a pencil behind your ear instead of their own.` },
    chat: [`They guess the story behind every tattoo that walks past the window. They're right more than they should be.`, `They let you pick the music. This turns out to be a test.`, `They ask if they can draw your hands. It's harder than it sounds to hold still.`],
    facts: [{ n: 15, text: `Their first tattoo was on their own knee, upside down. They won't fix it.` }, { n: 35, text: `They had a business partner once, and a book with nine years of drawings in it. Now they have neither.` }],
    loves: ['marker1', 'paper1'], hates: ['pipe1'], week: [{ when: 'afternoon', days: 'all', place: 'Parlor' }, { when: 'evening', days: 'all', place: 'Parlor' }, { when: 'morning', days: 'end', place: 'tide1' }] },
  { id: 'priya1', name: 'Priya Solane', age: 31, pro: 'she', start: 0, romance: true, jealous: true, look: { skin: 's4', hair: 'black', style: 'long', build: 'average', coat: 'slate' },
    about: `Runs the line at the Grandview Grill. Swears in three languages and cooks in five.`,
    hello: { cold: `"Behind," she says, which means move.`, neutral: `"Hungry or working? Pick one."`, warm: `She puts a spoon in your mouth before hello. "More salt?"`, close: `She leans on your shoulder for exactly three seconds. From her, that's a holiday.` },
    chat: [`She describes the restaurant she'd open. By the end you could find the light switches.`, `She rates every dish you've ever eaten from your description alone. You didn't know you'd been so unlucky.`, `She smokes half a cigarette and gives a full account of the evening's idiots.`],
    facts: [{ n: 14, text: `She can't taste anything sour. She's never told the owner, and she's never got a dish wrong.` }, { n: 38, text: `She has the lease papers for a corner shop in Eastflats in her locker. She's had them for two years, unsigned.` }],
    loves: ['fishpie1', 'coffee2'], hates: ['sand1'], week: [{ when: 'evening', days: 'all', place: 'grill1' }, { when: 'morning', days: 'all', place: 'fish1' }, { when: 'night', days: 'end', place: 'bar1' }] },
  { id: 'tobin1', name: 'Tobin Achterberg', age: 58, pro: 'he', start: 4, look: { skin: 's5', hair: 'grey', style: 'curls', build: 'slight', coat: 'night' },
    about: `Night watchman at the railyard. Plays chess against himself, and says he's losing.`,
    hello: { cold: `He shines the flashlight just beside your eyes, to be polite.`, neutral: `"Didn't see you," he says, looking straight at you.`, warm: `He shifts along the bucket to make room by the fire.`, close: `He's already set up the board. You're white.` },
    chat: [`He names the trains by their sound, long after there's nothing to hear.`, `He beats you in fourteen moves and spends an hour showing you why.`, `He says nothing for most of an hour, and it's good company.`],
    facts: [{ n: 16, text: `He drove the last passenger train out of here. He took it slowly. It was forty minutes late, and nobody complained.` }, { n: 36, text: `Something comes to the fence on track nine every night, and he leaves it half his supper. He's not telling the company.` }],
    loves: ['tea1', 'blank1'], hates: ['wire1'], week: [{ when: 'late', days: 'all', place: 'rail1' }, { when: 'afternoon', days: 'all', place: 'chess1' }] },
  { id: 'ilse1', name: 'Ilse Marrow', age: 45, pro: 'she', start: -4, romance: true, look: { skin: 's1', hair: 'red', style: 'tied', build: 'broad', coat: 'slate' },
    about: `Runs the fish market with a hook in her belt and a voice that carries across water.`,
    hello: { cold: `"Buying?" It isn't really a question.`, neutral: `"Mind the ice."`, warm: `She throws you a fish without warning, and laughs when you catch it.`, close: `She wipes her hands before she touches your arm. She doesn't do that for anyone.` },
    chat: [`She teaches you to tell a fresh fish by the eye. You'll never enjoy a cheap dinner again.`, `She tells you which captains are honest. It's a short story.`, `She sings while she works, badly and without shame.`],
    facts: [{ n: 16, text: `She was at sea for eleven years. She came ashore for one weekend.` }, { n: 40, text: `She still keeps a packed bag under the counter. She says it's habit.` }],
    loves: ['skate1', 'coin1'], hates: ['tea1'], week: [{ when: 'morning', days: 'all', place: 'fish1' }, { when: 'evening', days: 'all', place: 'bar1' }, { when: 'afternoon', days: 'end', place: 'tide1' }] },
  { id: 'rook1', name: 'Rook', age: 27, pro: 'he', start: 0, romance: true, look: { skin: 's5', hair: 'plum', style: 'short', build: 'slight', coat: 'rust' },
    about: `Always has something to sell, somewhere to be, and a reason he isn't there.`,
    hello: { cold: `He's gone around the corner before you finish waving.`, neutral: `"You didn't get this from me," he says, before giving you anything.`, warm: `He returns something of yours you hadn't noticed was missing. "See? Friends."`, close: `He stops looking over his shoulder while he's talking to you. You wonder if he knows.` },
    chat: [`He shows you how to walk through a door like you own it. It's all in the elbows.`, `He tells you three stories about where he's from. They're all different, and all good.`, `He knows the back way into everywhere, and why you shouldn't use most of them.`],
    facts: [{ n: 14, text: `He's never stolen from anyone who couldn't afford it. He keeps a list, to be sure.` }, { n: 40, text: `Rook isn't his name. He tells you the real one, quickly, and then changes the subject.` }],
    loves: ['shades1', 'coin1'], hates: ['whist1'], week: [{ when: 'night', days: 'all', place: 'Street' }, { when: 'evening', days: 'all', place: 'bar1' }, { when: 'afternoon', days: 'all', place: 'pawn1' }] }
];
WORLD.items.push(
  { id: 'coffee2', name: 'Good coffee', text: `Paper cup, proper beans, still hot.`, value: 3, use: true, fx: { energy: 10, thirst: 5 } },
  { id: 'tea1', name: 'Tin of black tea', text: `A dented tin with a ship on the lid.`, value: 5 },
  { id: 'paper1', name: 'Blank notebook', text: `Thick paper, sewn, not glued.`, value: 6 },
  { id: 'fishpie1', name: 'Hot fish pie', text: `Wrapped in newspaper. It smells like somebody's kitchen.`, value: 6, use: true, fx: { hunger: 40, phys: .5 } },
  { id: 'glovewrap1', name: 'Hand wraps', text: `Red cotton, never used.`, value: 7, perk: 'fight' },
  { id: 'pistach1', name: 'Bag of pistachios', text: `You know who eats these.`, value: 4, use: true, fx: { hunger: 10 } });
{
  const shop = (id, a) => WORLD.places.find(p => p.id === id).actions.push(...a), buy = (label, text, money, item) => ({ label, text, fx: { money: -money, item, count: 1 } });
  shop('libra1', [buy('Buy a notebook from the book sale table', `All proceeds go to the roof.`, 6, 'paper1')]);
  shop('fish1', [buy('Buy a hot fish pie to go', `It warms your whole pocket.`, 6, 'fishpie1')]);
  shop('plaza1', [buy('Buy a good coffee from the cart', `They ask your name and spell it wrong.`, 3, 'coffee2')]);
  shop('pawn1', [buy('Buy a tin of tea', `Sal says it's older than he is.`, 5, 'tea1')]);
  shop('gym1', [buy('Buy hand wraps', `They come with advice.`, 7, 'glovewrap1')]);
  shop('bar1', [buy('Buy a bag of pistachios', `The barman glances at the corner table.`, 4, 'pistach1')]);
}
WORLD.foes.push(
  { id: 'ring1', name: 'The other fighter', area: 'none', wants: 'hurt', hp: 50, str: 9, skill: 32, cash: 0, text: `Younger than you were told, and just as scared. Then the bell goes.` },
  { id: 'cut1', name: 'The bagman', area: 'none', wants: 'money', hp: 48, str: 9, skill: 22, cash: 14, text: `He comes for the kitchen's money on the same day every month. He has never had to take his hands out of his pockets.` });

const memory = (k, a) => ({ k, a });
WORLD.stories.push(
  { id: 'lastround1', name: 'Last Round', place: 'dom1', when: 'any', chance: 100, cond: { k: 'bond', a: 'dom1', dir: 'above', n: 15 }, scenes: [
    { id: 'ask', name: 'The offer', text: `Dominic shuts the gym door and stands with his back against it. "Man came by. There's a fight on Friday, cash. They want somebody new, and they want them to go down in the second." He says the number. It's a lot. "I told him no. Then I thought it isn't mine to say no for you."`, choices: [
      { label: `Take the fight and the fix`, text: `He nods slowly, like somebody hearing a doctor.`, mark: 'agreed to lose the fight', next: 'camp' },
      { label: `Take the fight, but fight it for real`, text: `"Then they'll be angry," he says. He's smiling, though.`, mark: 'planned to fight for real', fx: { who: 'dom1', like: 6 }, next: 'camp' },
      { label: `Ask why this scares him`, text: `He sits down on the ring steps.`, fx: { who: 'dom1', like: 5 }, next: 'why' }] },
    { id: 'why', name: 'Why', text: `"Because I took that deal once," he says. "I went down in the second. The other man thought it was real, so he kept going, and I got up angry. They carried him out." He looks at his hands. "Nobody fixed that part."`, choices: [
      { label: `Turn the fight down, and ask who runs it`, text: `He gives you a name and an address on Lantern Row, and he looks lighter for it.`, mark: 'asked who fixes the fights', next: 'office' },
      { label: `Say you'll fight, and you'll do it clean`, text: `"Then we start now," he says, and throws you the gloves.`, mark: 'planned to fight for real', fx: { who: 'dom1', like: 8 }, next: 'camp' }] },
    { id: 'camp', name: 'Three days', text: `You run the seawall in the dark. You learn to breathe out when it hurts. Dominic counts, and never once tells you it'll be fine.`, choices: [
      { label: `Work on hitting harder`, fx: { phys: 3, energy: -20, hours: 4 }, trait: 'brawl', next: 'night' },
      { label: `Work on not getting hit`, fx: { energy: -14, hours: 4 }, trait: 'brawl', mark: 'learned to slip punches', next: 'night' }] },
    { id: 'night', name: 'Friday', place: 'lantern1', when: 'late', wait: 2, clue: `The fight is on Lantern Row after dark, two days after you said yes.`, text: `A cellar under a card room, a bare ring, sixty people who smell of money and rain. A man in a good shirt holds up two fingers at you across the ropes. Second round.`, extras: [
      { if: memory('mark', 'learned to slip punches'), text: `Your feet already know what to do. That's new.` }], choices: [
      { label: `Go down in the second`, show: memory('mark', 'agreed to lose the fight'), text: `The canvas is colder than you expected. Somebody counts. You could get up. You don't.`, fx: { money: 90, energy: -20, stress: 15, who: 'dom1', like: -5 }, next: 'bought' },
      { label: `Fight`, fx: { foe: 'ring1' }, next: 'lost', onWin: 'won', onLose: 'lost', onFlee: 'walked' }] },
    { id: 'won', name: 'Won', text: `The noise takes a second to arrive. The man in the good shirt isn't clapping. Dominic has your arm in the air and he's shouting something, and then he sees who's coming down the stairs. "Back door," he says. "Now."`, choices: [
      { label: `Run with him`, trait: 'phys', risk: 35, text: `Four streets, one fence, and then the two of you are laughing too hard to stand.`, fx: { stress: -10, who: 'dom1', like: 15 }, mark: 'won the fixed fight', next: 'after_win', badText: `They catch your sleeve on the fence. You leave them the sleeve, and some skin.`, badFx: { energy: -20, who: 'dom1', like: 12 } },
      { label: `Stay and ask for your money`, trait: 'charm', risk: 60, text: `Something about your face makes the man laugh. He pays you half, and calls it a compliment.`, fx: { money: 60 }, mark: 'won the fixed fight', next: 'after_win', badText: `He explains, with a hand flat on your chest, that there is no money.`, badFx: { stress: 12 } }] },
    { id: 'lost', name: 'Lost for real', text: `You come back to the light a piece at a time. Dominic's face is in the middle of it. "You didn't go down," he says. "You got knocked down. There's a difference, and everybody in here saw it."`, choices: [
      { label: `Ask if it was enough`, text: `"It was more than I did," he says.`, fx: { who: 'dom1', like: 12 }, next: 'after_loss' }] },
    { id: 'walked', name: 'Over the ropes', ending: `Walked out of the ring`, text: `You go through the ropes in the first round, and out through the kitchen. Nobody chases somebody who isn't worth anything. On Monday Dominic has left the gym door open for you, and he doesn't bring it up.`, choices: [] },
    { id: 'bought', name: 'What it cost', place: 'gym1', when: 'day', wait: 1, clue: `Dominic hasn't said anything since the fight. He'll be at the Iron Room.`, text: `He's sweeping. "They want you again," he says. "They always want you again. That's how it works."`, choices: [
      { label: `Give the money to the other fighter`, text: `Dominic drives you there. You put the envelope through the door and walk back without talking. Halfway home, he takes your hand and gives it one hard squeeze.`, fx: { money: -90, stress: -20, who: 'dom1', like: 20 }, mark: 'gave back the fight money', next: 'clean' },
      { label: `Tell them yes`, text: `He leans the broom against the wall, very carefully.`, fx: { money: 40, who: 'dom1', like: -20 }, next: 'theirs' }] },
    { id: 'theirs', name: 'Theirs', ending: `Bought and paid for`, text: `There's always another Friday. The money's good. The door of the Iron Room stays open to anyone, so you can't say he shut you out. He just doesn't look up.`, choices: [] },
    { id: 'clean', name: 'Clean', ending: `Nothing owed`, text: `He has hung something by the ring: an old photograph of two young men with their gloves up, grinning. "That's him," he says. "I wrote to him. He wrote back."`, choices: [] },
    { id: 'after_win', name: 'The belt', place: 'gym1', when: 'day', wait: 1, clue: `Dominic wants to see you at the Iron Room.`, ending: `The real thing`, text: `He's made you a belt out of a weight strap and a jar lid. "There's no title," he says. "There's no record. You know, and I know." He's been up all night. You can tell, because he's cleaned the windows.`, choices: [] },
    { id: 'after_loss', name: 'Standing up', ending: `Got up again`, text: `He walks you home on your good side, so he can hear you. "Same time tomorrow," he says at the corner. It isn't a question, and it's the nicest thing anybody has said to you all year.`, choices: [] },
    { id: 'office', name: 'The man in the good shirt', place: 'lantern1', when: 'evening', clue: `The man who fixes the fights keeps an office on Lantern Row. He's there in the evening.`, text: `It's a small room with a safe, a fan, and a wall of photographs of people falling down. "You're the no," he says. "We don't get many."`, choices: [
      { label: `Lift the betting book while he talks`, trait: 'stealth', risk: 50, text: `He's proud of the photographs. He turns around to point at one.`, mark: 'took the betting book', next: 'book', badText: `He catches your wrist without looking. "That one," he says, "is a yes."`, badNext: 'forced' },
      { label: `Tell him to leave Dominic alone`, trait: 'charm', risk: 45, text: `He thinks about it for longer than you'd like. "He was good, you know," he says at last. "Fine."`, fx: { who: 'dom1', like: 10 }, next: 'left_alone', badText: `"Or you fight in his place," he says. "I like that better."`, badNext: 'forced' }] },
    { id: 'forced', name: 'Friday, then', text: `There are two men on the stairs you didn't hear come up. "Friday," he says. "Second round. Bring your own towel."`, choices: [
      { label: `Go and tell Dominic`, text: `He doesn't say he told you so. He picks up the gloves.`, mark: 'agreed to lose the fight', next: 'camp' }] },
    { id: 'left_alone', name: 'Left alone', ending: `Left alone`, text: `Nobody comes by the gym that week, or the next. Dominic stops sitting where he can see the door.`, choices: [] },
    { id: 'book', name: 'The book', text: `Nine years of fights, who won, and who was told to lose. Dominic's name is on page four. So is the other man's. Under the other man's name, somebody has written: not told.`, choices: [
      { label: `Give it to Dominic`, text: `He reads page four standing up. Then he sits on the floor.`, fx: { who: 'dom1', like: 25 }, next: 'clean' },
      { label: `Sell it back`, text: `He pays without haggling, which tells you what it was worth.`, fx: { money: 140, who: 'dom1', like: -10 }, next: 'theirs' }] }] },

  { id: 'ledger1', name: `The Kitchen's Share`, place: 'bea1', when: 'any', chance: 100, cond: { k: 'bond', a: 'bea1', dir: 'above', n: 20 }, scenes: [
    { id: 'short', name: 'Two pots', text: `There used to be four pots on the stove. Today there are two. Bea sees you counting. "The price went up," she says. "Not the price of onions."`, extras: [
      { if: memory('mark', 'burned the debts'), text: `"I thought it was over when his papers burned," she says. "Somebody else remembers the numbers."` },
      { if: memory('mark', 'brought down Crane'), text: `"They took the big one away," she says. "It turns out there's always a next one."` }], choices: [
      { label: `Offer to pay this month's share`, text: `She holds the money for a long moment before she puts it in the tin.`, fx: { money: -40, who: 'bea1', like: 12 }, mark: 'paid the kitchen share', next: 'payday' },
      { label: `Ask who collects it`, text: `"A young man with no manners," she says. "First thing in the morning. He never eats."`, next: 'payday' },
      { label: `Ask to see her books`, trait: 'smarts', risk: 35, text: `She was a bank accountant. The books are beautiful. And there, in the margin, is something she's been too tired to see: the share is paid to an account with a name on it.`, mark: 'found the name in the books', next: 'name', badText: `You look at the columns until they swim. She pats your hand.`, badNext: 'payday' }] },
    { id: 'name', name: 'A name', text: `The name belongs to a man who sits on the committee that decides which kitchens get money from the city. "He comes to our Christmas dinner," says Bea. She sits down. "He says grace."`, choices: [
      { label: `Confront him in public`, next: 'committee' },
      { label: `Send it to somebody who prints things`, text: `The woman at the paper asks you to spell it twice.`, mark: 'sent the books to the paper', next: 'print' },
      { label: `Use it to make him pay`, text: `Bea hears the idea and goes on peeling. "You do what you like," she says, "but not in here."`, fx: { who: 'bea1', like: -12 }, mark: 'blackmailed the committee man', next: 'squeeze' }] },
    { id: 'payday', name: 'Collection day', place: 'Soup Kitchen', when: 'morning', wait: 1, clue: `The collector comes to the soup kitchen in the morning.`, text: `He's leaning on the counter, eating sugar out of the bowl with a wet finger. "Morning, Gran," he says. Bea reaches for the tin.`, choices: [
      { label: `Stand between them`, fx: { foe: 'cut1' }, next: 'beaten', onWin: 'chased', onLose: 'beaten', onFlee: 'beaten' },
      { label: `Offer him soup`, trait: 'charm', risk: 45, text: `He laughs. Then he smells it. He has two bowls, and he cries a bit during the second, and he tells you a name.`, mark: 'fed the bagman', next: 'fed', badText: `He tips the bowl out on the floor, slowly, and takes the tin.`, badNext: 'beaten' },
      { label: `Follow him when he leaves`, trait: 'stealth', risk: 40, text: `Across the park, up the hill, to a house with a very clean door.`, mark: 'followed the bagman', next: 'name', badText: `He's waiting for you around the second corner.`, badNext: 'beaten' }] },
    { id: 'chased', name: 'He runs', text: `He goes out through the queue, and the queue doesn't get out of his way. Forty people with trays. Somebody starts clapping. In the scuffle he's dropped a card with an address on it.`, choices: [
      { label: `Look up the address`, next: 'name' },
      { label: `Let it be enough`, text: `Bea locks the tin in the drawer. "He'll send somebody bigger," she says. "But not today."`, next: 'watch' }] },
    { id: 'fed', name: 'Seconds', text: `He's nineteen dollars short on his own rent, and he's worked for this man since he was let out of the army. "He's on the committee," he says, wiping his face. "He says grace here."`, choices: [
      { label: `Ask him to say that out loud, to people`, text: `He looks at Bea. Bea fills his bowl again. "All right," he says.`, fx: { who: 'bea1', like: 10 }, mark: 'the bagman will talk', next: 'committee' },
      { label: `Ask him to just stop coming`, text: `He does. It costs him. He turns up a week later in an apron.`, fx: { who: 'bea1', like: 12 }, next: 'watch' }] },
    { id: 'beaten', name: 'The tin is empty', text: `The tin is empty and the floor is wet. Bea hands you a mop, and takes one herself. Neither of you says anything until the floor's done. "One pot tomorrow," she says.`, choices: [
      { label: `Promise you'll find out who's behind it`, text: `"Then look at the paper," she says. "It's always in the paper." She gives you nineteen years of account books.`, next: 'name' },
      { label: `Ask the people in the line for help`, text: `You stand on a chair. You've never stood on a chair before.`, trait: 'charm', next: 'watch' }] },
    { id: 'committee', name: 'The committee', place: 'glass1', when: 'day', wait: 1, clue: `The kitchen committee meets on Glass Row in the daytime.`, text: `A long table, a jug of water, eleven good coats. He's in the middle. "Is there any other business?" he asks, and he sees Bea behind you, and he keeps smiling a second too long.`, extras: [
      { if: memory('mark', 'the bagman will talk'), text: `The young man from the kitchen has come in too. He's wearing a borrowed tie.` }], choices: [
      { label: `Let the young man speak`, show: memory('mark', 'the bagman will talk'), text: `It takes him two minutes. Nobody touches the water.`, next: 'four_pots' },
      { label: `Read the numbers out loud`, trait: 'charm', risk: 40, text: `You read them the way Bea would, plain, with the dates. By the third year, nobody's looking at you. They're all looking at him.`, next: 'four_pots', badText: `He calls you a troubled person, very kindly, and somebody walks you to the lift.`, badNext: 'print' }] },
    { id: 'print', name: 'In the paper', place: 'Soup Kitchen', when: 'day', wait: 2, clue: `Bea will hear what comes of it first. Give it two days.`, ending: `Page six`, text: `It's on page six, under an advertisement for coats. It's small. But the first envelope came through the door this morning, and there have been eleven since. Bea has them lined up by size. "Page six," she says. "Imagine if it had been page one."`, choices: [] },
    { id: 'squeeze', name: 'Your cut', place: 'hill1', when: 'day', wait: 1, clue: `The committee man lives on Cooper Hill. He'll be home in the daytime.`, text: `He pays you on his doorstep, in an envelope with a crest on it. "You understand," he says, "that this has to come from somewhere."`, choices: [
      { label: `Take it`, text: `You do understand. That's the trouble.`, fx: { money: 120, stress: 15 }, next: 'one_pot' },
      { label: `Make him sign the kitchen's money over instead`, trait: 'smarts', risk: 40, text: `His hand shakes, but the signature's good.`, fx: { who: 'bea1', like: 20 }, next: 'four_pots', badText: `He calls your bluff, and you find out you were bluffing.`, badNext: 'one_pot' }] },
    { id: 'one_pot', name: 'One pot', ending: `One pot`, text: `There's one pot on the stove. Bea still fills your bowl. She fills it exactly as full as everyone else's.`, choices: [] },
    { id: 'four_pots', name: 'Four pots', place: 'Soup Kitchen', when: 'day', wait: 2, clue: `Go and see the soup kitchen in a couple of days.`, ending: `Four pots`, text: `You can smell it from the corner. Four pots, and a fifth on a camping stove, because she got carried away. Somebody has painted the door. Bea puts a bowl in front of you, and then sits down, which she never does.`, choices: [
      { label: `Eat`, text: `More pepper than last time.`, fx: { hunger: 60, thirst: 25, stress: -25, who: 'bea1', like: 15 }, mark: 'saved the soup kitchen', next: '' }] },
    { id: 'watch', name: 'Taking turns', ending: `The line holds`, text: `There's a list by the door now, with names and hours. Two people from the line sit by the counter every morning, in shifts, with their arms folded. It isn't justice. It's a rota. But the tin stays full.`, choices: [] }] },

  { id: 'flash1', name: 'Nine Years of Drawings', place: 'cass1', when: 'any', chance: 100, cond: { k: 'bond', a: 'cass1', dir: 'above', n: 20 }, scenes: [
    { id: 'arm', name: 'The arm', text: `A customer rolls up their sleeve to show off a fresh tattoo. A moth, wings half open. Cass goes completely still. When the customer's gone they say, "I drew that. I drew it the night my dad died. It's in a book I haven't seen for two years."`, choices: [
      { label: `Ask who has the book`, text: `"Wren," they say. "We shared this place. Then we didn't."`, next: 'wren' },
      { label: `Ask what the moth means`, text: `They tell you. It takes a while. You don't say anything clever, and they notice that.`, fx: { who: 'cass1', like: 12 }, mark: 'asked about the moth', next: 'wren' }] },
    { id: 'wren', name: 'The other shop', text: `Wren has a shop on Glass Row now, with a white floor and a waiting list. "They sell my drawings," says Cass, "and they don't even get the wings right."`, choices: [
      { label: `Go in and look around`, next: 'gallery' },
      { label: `Offer to steal it back`, text: `They laugh, and then they see you're serious, and then they draw you a floor plan on a napkin.`, mark: 'planned to steal the book', next: 'break_in' },
      { label: `Tell them to draw new ones`, text: `They look at you for a while. "That's either the worst thing anyone's said to me," they say, "or the best."`, next: 'new_book' }] },
    { id: 'gallery', name: 'White floor', place: 'glass1', when: 'day', clue: `Wren's shop is on Glass Row, open in the daytime.`, text: `The book is in a glass case, open at the moth. Wren is thinner than you imagined, and more tired. "Did Cass send you?" they ask. "Are they all right?"`, extras: [
      { if: memory('mark', 'asked about the moth'), text: `You know whose moth that is, and what night it was. It looks wrong under the lights.` }], choices: [
      { label: `Tell the truth about the moth`, trait: 'charm', risk: 35, text: `Wren didn't know. You watch them not have known.`, mark: 'Wren knows about the moth', next: 'wren_sorry', badText: `Wren's face closes. "They could have come themselves," they say.`, badNext: 'break_in' },
      { label: `Ask Wren's side of it`, text: `It's about a loan, and a winter, and a letter nobody answered. It's a different story, and it isn't a lie.`, mark: `heard Wren's side`, next: 'wren_sorry' },
      { label: `Say Cass is doing brilliantly`, text: `Wren nods. "Good," they say, and seem to mean it, and it doesn't help anybody.`, next: 'break_in' }] },
    { id: 'wren_sorry', name: 'The case', text: `Wren unlocks the case and doesn't take the book out. "Half of it's mine," they say. "I know which half. I don't think they do." They press their thumb on the glass. "Would they see me?"`, choices: [
      { label: `Say yes, and hope`, next: 'meeting' },
      { label: `Ask for the book first`, trait: 'charm', risk: 50, text: `Wren wraps it in a clean towel, like something that was sleeping.`, mark: 'got the book from Wren', next: 'return', badText: `"No," says Wren. "I'm not doing this through a messenger."`, badNext: 'meeting' }] },
    { id: 'break_in', name: 'After hours', place: 'glass1', when: 'late', clue: `The shop on Glass Row will be empty after dark.`, text: `The napkin is a good map. There's one window that never latched properly. Cass knows because Cass is the one who broke it.`, choices: [
      { label: `Go through the window`, trait: 'stealth', risk: 45, text: `In, across the white floor in your socks, out. The case wasn't even locked.`, mark: 'stole the book', next: 'return', badText: `The floor's so clean it squeaks. The lights come on, and it's Wren, in a coat over pajamas.`, badNext: 'caught_in' },
      { label: `Stand there a while, and go home`, text: `You tell Cass you couldn't do it. They don't look disappointed. They look relieved, and then surprised at themselves.`, next: 'new_book' }] },
    { id: 'caught_in', name: 'Pajamas', text: `"I'm not going to call anyone," says Wren. "I live upstairs. I sleep about as well as you'd think." They look at the napkin in your hand, and they know the drawing on it at once. "They still do their windows like that," they say.`, choices: [
      { label: `Ask them to come and see Cass`, next: 'meeting' },
      { label: `Grab the book and run`, trait: 'phys', risk: 30, text: `You don't look back, so you don't see whether they tried to stop you.`, mark: 'stole the book', next: 'return', badText: `You make it to the door. The book doesn't. Pages go everywhere, white on white.`, badNext: 'torn' }] },
    { id: 'meeting', name: 'Two chairs', place: 'Parlor', when: 'evening', wait: 1, clue: `Wren is coming to the parlor on Lantern Row tomorrow evening.`, text: `There are two chairs, and nobody's sitting in them. Cass has their arms folded. Wren's holding the book like a tray. Both of them look at you.`, choices: [
      { label: `Make them both draw the moth`, text: `It takes twenty minutes. Cass gets the wings right. Wren gets the light right. They lay the two pages on top of each other against the lamp, and nobody says anything for a while.`, fx: { who: 'cass1', like: 20 }, next: 'both' },
      { label: `Leave them to it`, text: `You wait outside. There's shouting. Then there isn't. Then, eventually, there's laughing, the exhausted kind.`, fx: { who: 'cass1', like: 12 }, next: 'halves' }] },
    { id: 'return', name: 'The book comes home', text: `Cass turns the pages with one finger. Nine years. Then they stop. "This one isn't mine," they say. They turn another. "Neither is this." They go back to the start and turn more slowly.`, extras: [
      { if: memory('mark', `heard Wren's side`), text: `You already knew. You watch them work it out.` }], choices: [
      { label: `Say Wren told you half of it is theirs`, show: memory('mark', 'got the book from Wren'), text: `They shut the book. They're quiet for a long time. "I've been so angry," they say, "that I forgot I liked them."`, fx: { who: 'cass1', like: 12 }, next: 'halves' },
      { label: `Tell them to keep all of it`, text: `They do. The book goes on a high shelf. You notice, after a while, that they never take it down.`, fx: { who: 'cass1', like: 8 }, next: 'shelf' },
      { label: `Suggest they send back the other half`, text: `They cut the pages out with a scalpel, very straight, and pack them between boards.`, fx: { who: 'cass1', like: 15 }, next: 'halves' }] },
    { id: 'torn', name: 'Loose pages', ending: `Loose pages`, text: `You save eleven. Cass pins them up around the shop without a word. In the spring a parcel comes with no name on it, and forty more pages inside, ironed flat. They pin those up too.`, choices: [] },
    { id: 'shelf', name: 'The high shelf', ending: `The high shelf`, text: `The white shop on Glass Row changes its window. The parlor stays the same. It's a good place, and Cass is good company, and once in a while you catch them looking at the shelf the way you'd look at a phone.`, choices: [] },
    { id: 'halves', name: 'Two halves', ending: `Two halves`, text: `There are two books now, thinner. Sometimes a customer comes in with a card from the shop on Glass Row, and written on the back is just: this one needs your hands. Cass keeps the cards.`, choices: [] },
    { id: 'both', name: 'Two hands', ending: `Two hands`, text: `The new sign goes up in the summer, and it has two names on it. The moth is in the window. The wings are right, and so is the light. Under it, very small, there's a third thing in the corner that nobody mentions. It's a streetlamp. It's you.`, choices: [
      { label: `Look at it for a while`, fx: { stress: -20, who: 'cass1', like: 10 }, mark: 'the parlor has two names', next: '' }] },
    { id: 'new_book', name: 'Page one', place: 'Parlor', when: 'evening', wait: 2, clue: `Cass is trying something. Visit the parlor in the evening, in a couple of days.`, ending: `Page one`, text: `They've bought a new book. The first page has a date on it, and a drawing of a hand. It takes you a second to see that it's yours. "I needed something I couldn't have copied," they say.`, choices: [
      { label: `Turn to page two`, text: `It's empty. They hand you the pencil.`, fx: { stress: -15, who: 'cass1', like: 22 }, next: '' }] }] },

  { id: 'tracknine1', name: 'Track Nine', place: 'tobin1', when: 'late', chance: 100, cond: { k: 'bond', a: 'tobin1', dir: 'above', n: 20 }, scenes: [
    { id: 'fence', name: 'The fence', text: `Tobin tears his sandwich in half and holds up a finger for quiet. Something moves beyond the fence on track nine. Two eyes, low down, and then two more, much smaller.`, choices: [
      { label: `Go closer, slowly`, trait: 'stealth', risk: 35, text: `She lets you get within an arm's length. She's a big grey dog, with a rope burn around her neck and four pups under a boxcar.`, mark: 'the grey dog trusts you', next: 'pups', badText: `A sleeper creaks. She's gone, and one of the pups cries for her.`, badNext: 'scared' },
      { label: `Leave your own food by the wire`, text: `You back away. She waits until you've sat down, and then she eats with her eyes on you.`, fx: { hunger: -8 }, mark: 'the grey dog trusts you', next: 'pups' },
      { label: `Ask Tobin why he hasn't told anyone`, text: `"Because they'd send a van," he says.`, next: 'pups' }] },
    { id: 'scared', name: 'She runs', text: `You sit out half the night with Tobin and don't talk. At four she comes back, and stands between you and the boxcar, and decides something.`, choices: [
      { label: `Stay until morning`, fx: { hours: 3, energy: -10, who: 'tobin1', like: 10 }, mark: 'the grey dog trusts you', next: 'pups' },
      { label: `Go home`, next: 'pups' }] },
    { id: 'pups', name: 'The notice', text: `Tobin takes a folded paper out of his hat. The company's clearing track nine on Thursday. Boxcars, scrap, everything. "I've written them three letters," he says. "They've written me one."`, choices: [
      { label: `Move the dogs somewhere safe before then`, next: 'move' },
      { label: `Slow the clearing down`, text: `Tobin looks at the signal box, and then at the sky, whistling. "Couldn't possibly tell you where the switch is," he says, and tells you.`, mark: 'jammed the switch', next: 'switch' },
      { label: `Write a fourth letter, a better one`, trait: 'charm', risk: 55, text: `You write it by firelight. Tobin reads it twice and wipes his glasses.`, mark: 'wrote the fourth letter', next: 'letter', badText: `It comes out angry. You send it anyway.`, badNext: 'thursday' }] },
    { id: 'move', name: 'Four pups and a cart', place: 'rail1', when: 'late', wait: 1, clue: `Move the dogs from the railyard after dark, before Thursday.`, text: `Four pups, one mother, and one chance at it before the morning shift.`, extras: [
      { if: memory('mark', 'the grey dog trusts you'), text: `She walks right up to you and puts her head against your knee, once, like a signature.` }], choices: [
      { label: `Carry the pups and trust her to follow`, show: memory('mark', 'the grey dog trusts you'), text: `She does. All the way across the city, ten steps behind you, stopping at every curb.`, fx: { hours: 2, energy: -12 }, next: 'where' },
      { label: `Use a blanket to carry them all`, trait: 'handy', risk: 45, text: `It takes three knots and a lot of faith.`, fx: { hours: 2, energy: -14 }, next: 'where', badText: `She thinks you're taking them. You have the teeth marks to prove it. In the end, Tobin has to do it, singing.`, badFx: { hours: 3, energy: -20 } }] },
    { id: 'where', name: 'Where to', text: `It's nearly light, and you're holding four warm, wriggling animals and no plan at all.`, choices: [
      { label: `Take them to the woods past the Pines`, text: `The mother stands at the tree line and smells the whole morning.`, next: 'woods' },
      { label: `Take them to the soup kitchen`, text: `Bea opens the back door, looks at you, looks down, and says several words you didn't think she knew.`, fx: { who: 'bea1', like: 3 }, next: 'kitchen' },
      { label: `Take them home to Tobin's`, text: `"I've only the one room," he says. He's already moving the furniture.`, fx: { who: 'tobin1', like: 15 }, next: 'tobins' }] },
    { id: 'switch', name: 'The switch', trait: '', text: `The switch box is older than you are. One pin in the wrong place and nothing will move on track nine for a week.`, choices: [
      { label: `Pull the pin`, trait: 'handy', risk: 40, text: `It comes out with a small, satisfied click.`, next: 'week', badText: `It snaps, and every signal in the yard goes red at once. It's beautiful, for the eight seconds before the phone starts ringing.`, badNext: 'red' },
      { label: `Think better of it`, next: 'move' }] },
    { id: 'week', name: 'A week', place: 'rail1', when: 'late', wait: 3, clue: `You've bought the dogs a week. See Tobin at the railyard.`, text: `Men with clipboards come and scratch their heads and go. By the time it's fixed, the pups are walking. Tobin's been taking them for trips along the fence, five in a row, like a very small train.`, choices: [
      { label: `Move them now they're stronger`, next: 'where' }] },
    { id: 'red', name: 'All the signals', ending: `All the signals red`, text: `They let Tobin go, of course. He tells you himself, by the fence, with his hat in his hands and a grey dog leaning on his leg. "Thirty-one years," he says. "And do you know, I was only ever here for the company." He scratches her ears. "Turns out I've still got it."`, choices: [] },
    { id: 'letter', name: 'The answer', place: 'rail1', when: 'late', wait: 3, clue: `The company should have answered the letter by now. Ask Tobin.`, ending: `The fourth letter`, text: `It's one line long. Track nine is to be retained as an operational animal sanctuary, at no cost to the company, under the supervision of the night watchman. Tobin has had it framed. He's also, you notice, had a very small hat made.`, choices: [
      { label: `Ask who the hat is for`, text: `He points at the smallest pup. "Assistant," he says.`, fx: { stress: -20, who: 'tobin1', like: 20 }, next: '' }] },
    { id: 'thursday', name: 'Thursday', place: 'rail1', when: 'morning', wait: 2, clue: `They're clearing track nine on Thursday morning. Two days.`, text: `The machine's already running. The foreman has your letter in his pocket. "This you?" he shouts. "Bit rude." He looks at the boxcar, and at Tobin standing in front of it with his arms out. He looks at his watch.`, choices: [
      { label: `Stand next to Tobin`, text: `It turns out it's very hard to drive a machine at two people who won't move. "Tea break," says the foreman, at last. "One hour. I didn't see anything."`, fx: { who: 'tobin1', like: 15 }, next: 'where' },
      { label: `Get under the boxcar and grab them`, trait: 'phys', risk: 40, text: `Four pups down your jacket, and a mother dog screaming at you until she understands.`, next: 'where', badText: `You get three. She gets the last one herself, and she's away across the tracks with it, and she doesn't look back.`, badNext: 'three' }] },
    { id: 'three', name: 'Three', ending: `Three out of four`, text: `Tobin keeps the three. He still tears his sandwich in half every night. Some nights it's gone in the morning. "Foxes," he says, and looks at the fence, and doesn't believe it for a second.`, choices: [] },
    { id: 'woods', name: 'Tree line', ending: `Gone to the trees`, text: `She goes in without hurrying, four shapes tumbling after her. You walk home alone. Weeks later, foraging, you find a rabbit laid out neatly in the middle of the path. There's nobody to thank, so you thank the trees.`, choices: [] },
    { id: 'kitchen', name: 'Health inspector', ending: `Kitchen dogs`, text: `They aren't allowed in the kitchen. They're never in the kitchen. If a health inspector comes, there are forty people in that line who'll swear there has never been a dog. The smallest one is asleep in the bread basket.`, choices: [] },
    { id: 'tobins', name: 'One room', ending: `Five in one room`, text: `He's named them after stations. The big grey one's called Terminus, because that's where they all get off. He plays chess against her now. "She's losing," he says, "but she's a good loser."`, choices: [] }] });
