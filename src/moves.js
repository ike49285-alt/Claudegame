/* =====================================================================
   MOVES: what the player can do in an intimate encounter, one minute or so at a time. Plain data, and editable in the maker.
   text: one line each, picked at random. {who} {he} {him} {his} are the other person ({Who} {He} at the start of a sentence), {s} and {es} go on verbs: "{He} laugh{s}".
   phase: start, middle (warmer) or late. mood: slow, playful, sure or close. heat and ease: what it adds. kink: only shows if the player has it on. free: hidden while they're locked.
   These are deliberately not explicit. The player can rewrite any of them, or add more, on their own device.
   ===================================================================== */
WORLD.moves = [
  { id: 'kiss1', name: 'Kiss them', phase: 'start', mood: 'close', heat: 9, ease: 2, text: `{He} taste{s} of coffee, and lean{s} into it.\nIt starts as a small one. It doesn't stay a small one.\n{Who} make{s} a sound like somebody putting down something heavy.` },
  { id: 'hold1', name: 'Just hold them for a while', phase: 'start', mood: 'slow', heat: 4, ease: 9, text: `You can feel {his} shoulders come down, one and then the other.\nNeither of you says anything. The street goes by outside without you.\n{Who} breathe{s} out, all the way, for what might be the first time today.` },
  { id: 'nearly1', name: 'Nearly kiss them', phase: 'start', mood: 'playful', heat: 8, ease: 1, text: `You stop an inch away. {Who} wait{s}. You wait longer.\n"That's cruel," say{s} {who}, smiling, with {his} eyes still shut.` },
  { id: 'collar1', name: 'Pull them in by the collar', phase: 'start', mood: 'sure', heat: 10, ease: -1, text: `{He} come{s} very willingly for somebody being pulled.\n"Oh," say{s} {who}. "Hello."` },
  { id: 'nice1', name: 'Tell them something you like about them', phase: 'start', mood: 'close', heat: 5, ease: 7, text: `You say it plainly. {Who} look{s} at the floor, and then at you, and {his} ears go red.\n"Say that again," say{s} {who}, "but slower."` },
  { id: 'laugh1', name: 'Make them laugh', phase: 'start', mood: 'playful', heat: 5, ease: 6, text: `It's a terrible joke. {He} {has} to sit down.\n{Who} laugh{s} into your neck, and do{es}n't move away afterwards.` },
  { id: 'hands1', name: 'Take their hands', phase: 'start', mood: 'slow', heat: 5, ease: 6, text: `You turn {his} hands over and look at them, as if there was no hurry anywhere in the city.\nYou kiss one knuckle, and then the next one.` },
  { id: 'neck1', name: 'Kiss their neck', phase: 'middle', mood: 'slow', heat: 9, ease: 2, text: `You take the long way from {his} jaw to {his} collar.\n{Who} tip{s} {his} head back, and forget{s} what {he} {was} going to say.` },
  { id: 'wall1', name: 'Back them up against the wall', phase: 'middle', mood: 'sure', heat: 11, ease: -1, text: `A picture falls off its hook. Neither of you picks it up.\n{Who} grin{s}. "I was wondering when you'd do that."` },
  { id: 'bed1', name: 'Fall onto the bed together', phase: 'middle', mood: 'playful', heat: 9, ease: 3, text: `The bed says something rude about it. You both lie there, laughing at the ceiling.\nYou miss, slightly. It takes some rearranging.` },
  { id: 'whisper1', name: 'Whisper something', phase: 'middle', mood: 'close', heat: 9, ease: 3, text: `You say it so quietly that {he} {has} to stay very close to hear. That was the idea.\n{Who} go{es} still, and then hold{s} on tighter.` },
  { id: 'led1', name: 'Let them lead', phase: 'middle', mood: 'sure', heat: 9, ease: 4, kink: 'yield', text: `{Who} take{s} you by the chin, gently. "Stay there," {he} say{s}. You stay there.\nIt's a relief, how little you have to decide.` },
  { id: 'lead1', name: 'Tell them what to do', phase: 'middle', mood: 'sure', heat: 10, ease: 2, kink: 'charge', text: `"Hands behind your back," you say, and {he} do{es} it before you've finished.\nYou take your time deciding what's next. {Who} watch{es} you decide.` },
  { id: 'wait1', name: 'Make them ask for it', phase: 'middle', mood: 'playful', heat: 10, ease: 1, kink: 'tease', text: `"Please," say{s} {who}, eventually. You pretend you didn't hear.\nYou stop, and raise an eyebrow, and {he} groan{s} into the pillow.` },
  { id: 'good1', name: 'Tell them how good they are', phase: 'middle', mood: 'close', heat: 8, ease: 6, kink: 'praise', text: `You don't leave anything out. By the end of it {who} {is} hiding {his} face.\n"You can't just say things like that," say{s} {who}. You say another one.` },
  { id: 'closer1', name: 'Closer', phase: 'late', mood: 'close', heat: 9, ease: 2, text: `There isn't any closer. You find some anyway.\n{Who} say{s} your name as if {he} {is} checking it's still you.` },
  { id: 'slower1', name: 'Slower', phase: 'late', mood: 'slow', heat: 7, ease: 6, text: `You take all the hurry out of it. {Who} notice{s}. {He} hold{s} {his} breath.\nEverything narrows down to the lamp, and the rain, and the two of you.` },
  { id: 'dont1', name: 'Don\'t stop', phase: 'late', mood: 'sure', heat: 11, ease: 0, text: `You don't stop.\nSomewhere a neighbour turns a radio up. Good for them.` },
  { id: 'smile1', name: 'Catch their eye, and smile', phase: 'late', mood: 'playful', heat: 7, ease: 5, text: `{Who} smile{s} back, a bit out of breath, and for a second you're both just ridiculous and happy.\n"What?" say{s} {who}. "Nothing," you say. "You."` }
];
