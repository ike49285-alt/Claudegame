/* =====================================================================
   THE PLAYER'S BODY, SKILLS AND CLOTHES
   ===================================================================== */
const START_WEAR = { outer: 'jack1', upper: 'tee1', lower: 'jeans1', underupper: 'vest1', underlower: 'pants1', legs: 'socks1', shoes: 'shoes1' };
const limit = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const phys = () => State.variables.phys ?? 30, hurt = () => State.variables.hurt || 0;
const skill = k => State.variables.skills?.[k] || 0;
/* Attractiveness is how good you look. Allure is how much you stand out. Both are worked out fresh each time. */
const looks = () => { const v = State.variables; return Math.round(limit(14 + v.hygiene * .28 + v.energy * .1 + v.hunger * .06 + phys() * .16 - hurt() * .15 + outfit('looks') + skinScore('looks') + (quality('face') ? 8 : 0) - (wet() >= 60 ? 6 : 0) - sideLooks())); };
const allure = () => { const h = setup.hourOfDay(); return Math.round(limit(4 + looks() * .35 + (h >= 18 || h < 5 ? 10 : 0) + outfit('allure') + skinScore('allure') + (quality('loud') ? 10 : 0))); };
function statOf(k) {
  if (k === 'day') return setup.day();
  if (k === 'looks') return looks();
  if (k === 'allure') return allure();
  if (k === 'phys') return Math.round(phys());
  if (k === 'heat') return heatIn(areaNow());
  if (k === 'rep') return rep();
  if (k === 'stress') return stress();
  if (k === 'desire') return desire();
  return own(SKILLS, k) ? Math.floor(skill(k)) : k === 'money' ? State.variables.money : Math.round(State.variables[k]);
}
function train(n) { const v = State.variables, p = phys(); v.phys = limit(p + (n > 0 ? n * (1 - p / 130) : n), 5); }
/* Skills only ever go up, and slow down as they grow. */
let learn = (k, n) => {
  const v = State.variables, was = skill(k), now = limit(was + n * (1 - was / 115));
  v.skills = { ...v.skills, [k]: now };
  if (Math.floor(now / 10) > Math.floor(was / 10)) setup.say(`${SKILLS[k]} is now ${Math.floor(now / 10) * 10}.`);
};
const helped = c => c.risk ? limit(c.risk * (c.trait === 'stealth' && skyHides() ? .85 : 1) * sideRisk(c.trait) * (c.trait ? 1 - .6 * statOf(c.trait) / 100 : 1) * strain(), 0, c.risk >= 100 ? 100 : 95) : 0;
const tips = (c, cash) => cash > 0 && (c.trait === 'looks' || c.trait === 'allure') ? Math.round(cash * (1 + statOf(c.trait) / 200)) : cash;

/* ---------- how living changes your body ---------- */
{
  const add = setup.add, pass = setup.pass, cans = setup.collectCans, labor = setup.dayLabor, recover = setup.recover;
  setup.add = (k, n) => add(k, k === 'energy' && n < 0 ? n * (1 - phys() / 400) : n);          // fit people tire more slowly
  setup.pass = (hours, asleep) => {
    const ok = pass(hours, asleep), v = State.variables;
    v.hurt = Math.max(0, hurt() - hours * (asleep ? 4 : 1.5));
    if (!god()) train(-hours * (.045 + (v.hunger < 25 ? .25 : 0) + (v.thirst < 15 ? .1 : 0) + (v.energy < 20 && !asleep ? .2 : 0)));
    return ok;
  };
  setup.collectCans = () => { cans(); train(.5); learn('smarts', .3); };
  setup.dayLabor = short => { const before = State.variables.shifts; labor(short); if (State.variables.shifts > before) { train(short ? 1.4 : 2.6); learn('handy', short ? .6 : 1); } };
  setup.pickChance = base => limit(base + (looks() - 50) * .2 + phys() * .25, 20, 95);
  setup.recover = () => { recover(); State.variables.hurt = 0; for (const k of ['fight', 'meet', 'close', 'after']) delete State.variables[k]; delete State.variables.pend; delete State.variables.afterFight; delete State.variables.tale; };
  const meal = setup.buyMeal, bin = setup.dumpster, soup = setup.soupKitchen;
  setup.buyMeal = () => { meal(); train(-.7); };                                               // junk food
  setup.dumpster = () => { bin(); train(-.5); };
  setup.soupKitchen = () => { const h = State.variables.hunger; soup(); if (State.variables.hunger > h) train(.5); };
  setup.buyGoodMeal = () => { setup.earn(-9); setup.add('hunger', 48); setup.add('thirst', 8); train(.6); setup.say('Rice, greens, an actual piece of chicken. You feel it doing you good.'); };
}

/* ---------- clothes ---------- */
const clothesNote = x => [['looks', 'attractiveness'], ['allure', 'allure'], ['guard', 'protection'], ['warm', 'warmth'], ['dry', 'rainproof']].filter(([k]) => x[k]).map(([k, w]) => `${x[k] > 0 ? '+' : ''}${x[k]} ${w}`).join(', ');
function drawYou() {
  $('you').hidden = !!testing && place !== 'Fight';
  $('ycount').textContent = `You: attractiveness ${looks()}, allure ${allure()}, physique ${Math.round(phys())}${hurt() >= 1 ? `, hurt ${Math.round(hurt())}` : ''}`;
  const [bare, loud] = bareLine(); $('bare').textContent = bare; if (loud && onStreet(place) && !testing) $('bare').innerHTML = `${esc(bare)}<button data-cover>Cover up</button>`; $('bare').hidden = !bare || !!testing || place === 'Create' || place === 'Start'; $('bare').className = loud ? 'loud' : '';
  const bar = (name, n, note) => `<section><div><span>${name}</span><span>${Math.floor(n)}</span></div><i><b style="width:${n}%"></b></i>${note ? `<span class="soft">${note}</span>` : ''}</section>`;
  $('ylist').innerHTML = `<div class="who big">${dollPic(myDoll(), 'full', 'You, as you look now')}<div class="bars wide">${bar('Attractiveness', looks(), 'Helps you get what you want. Comes from being clean, rested, fed, fit and well dressed.')}${bar('Allure', allure(), 'Gets you noticed. Better tips, more trouble.')}${bar('Physique', phys(), 'Grows with hard work and real food. Drops with hunger, junk food, exhaustion and sitting around.')}</div></div>
  <button data-editme>${State.variables.me ? `${esc(me().name || 'Your character')}: change how you look` : 'Create your character'}</button>
  <button data-desire>Arousal: ${State.variables.noDesire ? 'off' : 'on'}</button>
  <button data-kinks>What you're into: ${kinksOn().length || 'nothing set'}</button><button data-rough>The rough side of the city: ${roughOn() ? 'on' : 'off'}</button><button data-boldok>Going out undressed: ${State.variables.boldOK ? 'on' : 'off'}</button><button data-trade>Sex work: ${tradeOn() ? 'on' : 'off'}</button><button data-lockon>Chastity: ${lockOn() ? 'on' : 'off'}</button>
  <h2>Skills</h2><div class="bars">${Object.keys(SKILLS).map(k => bar(SKILLS[k], skill(k))).join('')}</div>
  <h2>Wearing</h2><p class="soft">Warmth ${warmth()}${god() ? '' : `, comfortable down to about ${Math.round(SKY.comfort - SKY.ease - SKY.perWarm * warmth())}°F when it's dry`}.</p>${Object.keys(SLOTS).filter(k => k && worn(k)).map(k => { const x = worn(k); return `<div class="ev"><strong>${SLOTS[k]}: ${esc(x.name)}</strong><span class="soft">${[tearWord(tearOf(x.id)), clothesNote(x), slotShows(k) ? '' : 'covered'].filter(Boolean).join(', ')}</span>${canTakeOff(k) && place !== 'Fight' && place !== 'Collapse' && !testing ? `<button data-off="${k}">Take it off</button>` : ''}</div>`; }).join('')}<p class="soft">Nothing on: ${Object.keys(SLOTS).filter(k => k && !worn(k)).map(k => SLOTS[k].toLowerCase()).join(', ') || 'you\'re wearing something everywhere'}.</p>
  ${lockNote()}${drawSkin()}`;
}
