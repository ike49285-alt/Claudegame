/* =====================================================================
   CLOTHING LAYERS, TATTOOS AND BODY WRITING
   v.wear = { slot: item id }.  v.skin = [{ part, kind: 'tattoo' | 'writing', text, design, fresh, at }], one of each kind per part.
   Something underneath only counts, and only shows, when nothing covers it.
   ===================================================================== */
const PART_WORDS = { face: 'face', neck: 'neck', chest: 'chest', back: 'back', arms: 'arm', hands: 'hand', belly: 'belly', hips: 'hip', butt: 'backside', groin: 'groin', thighs: 'thigh', calves: 'lower leg', feet: 'foot' };
const DESIGNS = { swallow: ['A swallow in flight', 45, 3, 3], moon: ['A thin moon', 30, 2, 2], thorns: ['A band of thorns', 60, 2, 7], moth: ['A large moth', 80, 4, 6], lamp: ['A lit streetlamp', 55, 4, 3], wave: ['Three small waves', 35, 2, 2], words: ['Your own words', 40, 0, 3] };
const FRESH = ['', 'almost gone', 'smudged', 'fresh'], REMOVE_COST = 120;

function wear() {
  const v = State.variables; if (!v.wear) return START_WEAR;
  if ('top' in v.wear || 'bottom' in v.wear || 'feet' in v.wear) { const { top, bottom, feet, ...rest } = v.wear; v.wear = { ...START_WEAR, ...(v.wear.outer ? {} : { outer: undefined }), ...rest, ...(top && { upper: top }), ...(bottom && { lower: bottom }), ...(feet && { shoes: feet }) }; }      // saves from before there were ten slots
  return v.wear;
}
const worn = slot => all.items[wear()[slot]];
const wearing = id => Object.values(wear()).includes(id);
const topOn = () => !!worn('upper'), bottomOn = () => !!(worn('lower') || worn('upper')?.full);
const legsBare = () => worn('lower') ? worn('lower').short : worn('upper')?.full ? worn('upper').short : true;
/* Can other people see what is in this slot? */
function slotShows(slot) {
  if (slot === 'underupper') return !topOn();
  if (slot === 'underlower') return !bottomOn();
  if (slot === 'genitals') return !bottomOn() && !worn('underlower');
  if (slot === 'legs') return !!legsBare();
  return true;
}
function partShows(part) {
  switch (part) {
    case 'chest': case 'back': return !topOn() && !worn('underupper');
    case 'belly': return !worn('upper') ? !worn('outer') || !topOn() : !!(worn('upper').short && !worn('upper').full && !worn('outer'));
    case 'arms': return !worn('outer');
    case 'hips': case 'butt': case 'groin': return !bottomOn() && !worn('underlower');
    case 'thighs': case 'calves': return !!legsBare() && !worn('legs');
    case 'feet': return !worn('shoes') && !worn('legs');
  }
  return true;                                          // face, neck and hands
}
const outfit = k => Object.keys(SLOTS).reduce((n, s) => { const x = s && worn(s); return x && (k === 'guard' || slotShows(s)) ? n + (x[k] || 0) - (k === 'looks' ? tearCost(x.id) : 0) : n; }, 0) + makeupScore(k);

/* ---------- skin ---------- */
const skin = () => State.variables.skin || [];
const markOn = (part, kind) => skin().find(m => m.part === part && (!kind || m.kind === kind));
const markText = m => m.kind === 'tattoo' && m.design && m.design !== 'words' ? DESIGNS[m.design][0].toLowerCase() : `"${m.text}"`;
function addMark(part, kind, text, design = 'words') { const v = State.variables; v.skin = [...skin().filter(m => !(m.part === part && m.kind === kind)), { part, kind, text: str(text, 60), design, fresh: 3, at: v.minutes }]; }
function removeMark(part, kind) { State.variables.skin = skin().filter(m => !(m.part === part && m.kind === kind)); }
function washSkin(n) {
  if (!skin().some(m => m.kind === 'writing')) return;
  const was = skin().length;
  State.variables.skin = skin().map(m => m.kind === 'writing' ? { ...m, fresh: m.fresh - n } : m).filter(m => m.fresh > 0);
  setup.say(skin().length < was ? 'The writing comes off.' : 'The writing fades, but it doesn\'t all come off.');
}
/* Visible marks change how you come across. */
function skinScore(k) {
  return skin().filter(m => partShows(m.part)).reduce((n, m) => n + (m.kind === 'writing' ? (k === 'looks' ? -m.fresh * 1.5 : m.fresh) : k === 'looks' ? (m.part === 'face' ? -3 : DESIGNS[m.design]?.[2] || 0) : DESIGNS[m.design]?.[3] || 3), 0);
}
{
  const add = setup.add, hostel = setup.sleepHostel, pass = setup.pass;
  setup.add = (k, n) => { add(k, n); if (k === 'hygiene' && n >= 25) washSkin(n >= 60 ? 2 : 1); };
  setup.sleepHostel = h => { hostel(h); if (!State.variables.collapsed) washSkin(2); };
  setup.pass = (h, asleep) => {
    const ok = pass(h, asleep), v = State.variables;
    if (skin().some(m => m.kind === 'writing')) v.skin = skin().map(m => m.kind === 'writing' && v.minutes > m.at + 2880 ? { ...m, fresh: m.fresh - 1, at: v.minutes } : m).filter(m => m.fresh > 0);
    return ok;
  };
}

/* ---------- getting dressed ---------- */
let wearItem = id => {
  const v = State.variables, x = all.items[id]; if (!x?.slot || !carrying(id)) return;
  const on = { ...wear() }, off = s => { if (on[s] && all.items[on[s]]) giveItem(on[s], 1); delete on[s]; };
  giveItem(id, -1); off(x.slot); if (x.slot === 'upper' && x.full) off('lower'); if (x.slot === 'lower' && all.items[on.upper]?.full) off('upper');
  on[x.slot] = id; v.wear = on;
};
let canTakeOff = slot => !(slot === 'genitals' && holder()) && (['Room', 'Dressing'].includes(place) || (slot === 'genitals' && lockItem()) || ['hat', 'glasses', 'outer', 'legs', 'shoes'].includes(slot));
let takeOff = slot => { if (!canTakeOff(slot)) return; const v = State.variables, on = { ...wear() }; if (all.items[on[slot]]) giveItem(on[slot], 1); delete on[slot]; v.wear = on; };
/* One plain line about what's missing, and whether it matters. Shown near the top of the screen. */
function bareLine() {
  const top = topOn(), low = bottomOn(), under = !!worn('underlower'), chest = !!worn('underupper'), room = ['Room', 'Dressing'].includes(place), out = room ? State.variables.boldOK ? skill('bold') >= needBold(exposure() || 1) || god() ? ' You\'ll go out like this.' : ' You\'re not bold enough to go out like this yet, but you can try.' : ' You\'ll put something on before you go out.' : '';
  if (!top && !low) return [(under || chest ? under ? 'You\'re in your underwear.' : 'You\'ve got nothing on from the waist down.' : 'You\'re naked.') + out, 1];
  if (!low) return [(under ? 'You\'ve got no trousers or skirt on, just underwear.' : 'You\'ve got nothing on from the waist down.') + out, 1];
  if (!top) return [(chest ? 'You\'ve got no top on over your underlayer.' : 'You\'ve got no top on.') + out, 1];
  if (onlyCoat()) return ['There\'s nothing under your coat.', 0];
  const small = [!under && 'no underwear', !worn('shoes') && 'no shoes'].filter(Boolean); return small.length ? [`Dressed, but ${small.join(' and ')}.`, 0] : ['', 0];
}
/* Nobody walks out undressed: put on whatever is at hand before going outside. */
function getDressed(quiet) {
  const v = State.variables;
  for (const [slot, spare, need] of [['upper', 'tee1', () => !topOn()], ['lower', 'jeans1', () => !bottomOn()]]) {
    if (!need()) continue;
    const fits = id => all.items[id]?.slot === slot, stash = v.home?.stash || {};
    let id = bagList().find(fits);
    if (!id && (id = Object.keys(stash).find(fits))) { stash[id]--; if (!stash[id]) delete stash[id]; giveItem(id, 1); }
    if (!id && (id = Object.keys(v.wardrobe || {}).find(fits))) { hang(id, -1); giveItem(id, 1); }
    if (!id) { id = spare; giveItem(id, 1); }
    wearItem(id); if (!quiet) setup.say(`You put on ${all.items[id].name.toLowerCase()} before you go out.`);
  }
}
function drawSkin() {
  const list = skin(), pen = carrying('marker1') && !['Fight', 'Collapse'].includes(place) && !testing;
  return `<h2>On your skin</h2>${list.length ? '' : '<span class="soft">Nothing.</span>'}${list.map(m => `<div class="ev"><strong>${PARTS[m.part]}: ${esc(markText(m))}</strong><span class="soft">${m.kind === 'tattoo' ? 'Tattoo' : `Writing, ${FRESH[m.fresh]}`}. ${partShows(m.part) ? 'People can see it.' : 'Your clothes cover it.'}</span></div>`).join('')}
  ${pen ? `<label for="wpart">Write on yourself</label><select id="wpart">${opts(PARTS, 'arms')}</select><label for="wtext">What it says</label><input id="wtext" maxlength="60" autocomplete="off"><button data-write>Write it</button>` : ''}`;
}

/* ---------- the tattoo parlor ---------- */
PASSAGES.Parlor = () => {
  const v = State.variables, out = '\n' + link('Back to the street', 'Street', () => setup.walk());
  if (!setup.isOpen('parlor')) return 'The needle is off. A card in the window says noon to midnight, adults only.' + out;
  const pickd = v.inkPart in PARTS ? v.inkPart : 'arms', has = markOn(pickd, 'tattoo');
  let o = 'Ink and green soap. The artist checks you\'re old enough, washes both hands, and points at the chair. "Where?"\n<h2>Where</h2>\n<div class="moves">' + Object.keys(PARTS).map(p => link(PARTS[p] + (markOn(p, 'tattoo') ? ' (inked)' : ''), 'Parlor', () => { v.inkPart = p; }, p === pickd ? 'main' : '')).join('') + '</div>\n';
  if (has) {
    o += `Your ${PART_WORDS[pickd]} already has ${esc(markText(has))}.\n`;
    return o + (v.money >= REMOVE_COST ? link(`Have it lasered off ($${REMOVE_COST}, 1 hr)`, 'Parlor', () => { setup.earn(-REMOVE_COST); if (!setup.pass(1)) return; removeMark(pickd, 'tattoo'); addStress(4); setup.say('It smells like burnt hair. By the end there\'s only a pale patch.'); }) : `Lasering it off costs $${REMOVE_COST}.`) + out;
  }
  o += '<h2>What</h2>\n<div><label for="inktext">For your own words, write them here</label><input id="inktext" maxlength="60" autocomplete="off" placeholder="Up to 60 letters"></div>\n';
  for (const k in DESIGNS) {
    const [name, cost] = DESIGNS[k];
    o += v.money >= cost ? link(`${name} ($${cost}, 2 hr)`, 'Parlor', () => {
      const words = str($('inktext')?.value, 60); if (k === 'words' && !words) { setup.say('"Words, then," says the artist, waiting. Write them in the box first.'); return; }
      setup.earn(-cost); if (!setup.pass(2)) return; addMark(pickd, 'tattoo', words, k); v.hurt = limit(hurt() + 4); addStress(-4); setup.say(`Two hours, and it's yours for good. Your ${PART_WORDS[pickd]} hums.`);
    }) + '\n' : `${name}: $${cost}.\n`;
  }
  return o + out;
};
