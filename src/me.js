/* =====================================================================
   THE PLAYER'S CHARACTER.   v.me = { name, age, pro, body, height, skin, hair, style, build, from, traits: [] }
   Text anywhere can use {name}, {they}, {them}, {their}, or {They}, {Them}, {Their} at the start of a sentence.
   ===================================================================== */
const FROM = {
  nobody: ['Nobody special', `You just got off the bus.`, {}],
  cook: ['Line cook', `The restaurant closed and took your last month's pay with it.`, { skills: { handy: 15 } }],
  soldier: ['Soldier', `You came home, and it wasn't there any more.`, { skills: { brawl: 18 }, phys: 45, stress: 30 }],
  clerk: ['Shop clerk', `You can smile through anything. You're tired of it.`, { skills: { charm: 16 } }],
  porter: ['Night porter', `You've seen how people act when they think nobody's there.`, { skills: { smarts: 16 } }],
  thief: ['Thief', `You're not proud of it. You're good at it, though.`, { skills: { stealth: 20 }, looks: 0 }],
  office: ['Office worker', `Eleven years, one cardboard box, and a little saved.`, { money: 70, phys: 20 }]
};
const TRAITLIST = {
  face: ['Good face', 'Attractiveness +8', 1], tough: ['Tough', '10 more health in fights', 1], quick: ['Quick learner', 'Skills grow a quarter faster', 1], stomach: ['Iron stomach', 'Bad food never makes you sick', 1], calm: ['Even temper', 'Stress builds more slowly', 1],
  nerves: ['Bad nerves', 'Stress builds faster', -1], eater: ['Always hungry', 'Hunger drops faster', -1], loud: ['Hard to miss', 'Allure +10, for better and worse', -1], frail: ['Slow to heal', 'Injuries last twice as long', -1], debt: ['Old debt', 'You start owing Crane $120', -1]
};
const BODIES = { '': 'Rather not say', penis: 'Penis', vulva: 'Vulva', both: 'Both' }, HEIGHTS = { small: 'Short', mid: 'Average', tall: 'Tall' };
const ME = { name: '', age: 25, pro: 'they', body: '', height: 'mid', skin: 's3', hair: 'brown', style: 'short', build: 'average', from: 'nobody', traits: [] };
let meDraft = null;
const me = () => ({ ...ME, ...State.variables.me });
const quality = k => me().traits.includes(k);
const fill = t => t.replace(/\{(name|they|them|their)\}/gi, (all_, k) => { const m = me(), low = k.toLowerCase(), w = low === 'name' ? esc(m.name || 'you') : PRONOUNS[m.pro][{ they: 1, them: 2, their: 3 }[low]]; return k[0] === low[0] ? w : w[0].toUpperCase() + w.slice(1); });
{
  const learnBase = learn, stressBase = addStress, pass = setup.pass, dump = setup.dumpster;
  learn = (k, n) => learnBase(k, quality('quick') ? n * 1.25 : n);
  addStress = n => stressBase(n > 0 ? n * (quality('nerves') ? 1.3 : quality('calm') ? .7 : 1) : n);
  setup.pass = (h, asleep) => { if (quality('eater') && !god()) setup.add('hunger', -h * .8); if (quality('frail')) State.variables.hurt = hurt() + h * (asleep ? 2 : .75) * (hurt() ? 1 : 0); return pass(h, asleep); };
  setup.dumpster = () => { dump(); if (quality('stomach')) State.variables.sickUntil = 0; };
}
/* One simple figure, used for the player and everyone they talk to. */
function figure(x, L, o = {}) {
  const skinC = SKIN[L.skin]?.[1] || SKIN.s3[1], hairC = HAIR[L.hair]?.[1] || HAIR.brown[1], wide = (BUILDS[L.build] || BUILDS.average)[1], tall = { small: .93, mid: 1, tall: 1.07 }[L.height] || 1, s = (o.scale || 1) * tall, coat = o.coat || COATS[L.coat] || COATS.night;
  const hair = { short: '<path d="M331 190q-1-13 11-13t11 13q-4-6-11-6t-11 6z"/>', long: '<path d="M330 208q-4-31 12-31t12 31l-5-1q3-20-7-21-10 1-7 21z"/>', tied: '<path d="M331 190q-1-13 11-13t11 13q-4-6-11-6t-11 6z"/><circle cx="350" cy="177" r="5"/>', curls: '<circle cx="333" cy="185" r="5"/><circle cx="337" cy="179" r="5.5"/><circle cx="344" cy="177" r="5.5"/><circle cx="350" cy="181" r="5"/><circle cx="352" cy="187" r="4"/>', shaved: '<path d="M333 186q2-8 9-8t9 8q-4-3-9-3t-9 3z" opacity=".55"/>' }[L.style] || '';
  return `<g transform="translate(${x} 262) scale(${(o.flip ? -1 : 1) * s} ${s})"><g transform="translate(-342 -262)"><g transform="translate(342 0) scale(${wide} 1) translate(-342 0)"><path d="M333 238h18l-1 24h-7l-1-20-2 20h-7z" fill="${o.legs || '#1c1a24'}"/><path d="M328 204q14-8 28 0l4 38h-36z" fill="${coat}"/><path d="M342 200l14 4 4 38h-9z" fill="#000" opacity=".16"/><path d="M325 238l-2 8 6 1 1-9z" fill="${skinC}"/></g><rect x="338" y="196" width="8" height="7" fill="${skinC}"/><circle cx="342" cy="190" r="10" fill="${skinC}"/>${L.style === 'long' ? '' : ''}<g fill="${hairC}">${hair}</g></g></g>`;
}
/* The player's coat and trousers follow what they're wearing. */
const CLOTH = { hood1: '#23262e', wool1: '#5b4c40', leath1: '#2a1f22', tee1: '#6c6a70', shirt1: '#a9adb5', black1: '#1d1b22', crop1: '#8a5560', dress1: '#35564a', pad1: '#575b52', cargo1: '#4d5140', skirt1: '#5a3a4a', shorts1: '#74684f', tight1: '#19181f', blouse1: '#b8a9a4', pleat1: '#3b3f55', waist1: '#3a3630', suit1: '#2c303a' };
const meFigure = (x, o) => figure(x, me(), { coat: CLOTH[worn('outer')?.id] || (worn('outer') ? COATS.night : CLOTH[worn('upper')?.id] || '#6c6a70'), legs: CLOTH[worn('lower')?.id] || (worn('upper')?.full ? CLOTH[worn('upper').id] : '') || '#2b2f3d', ...o });

/* ---------- the creator ---------- */
const picks = (k, label, o) => `<label for="m-${k}">${label}</label><select id="m-${k}" data-me="${k}">${opts(o, meDraft[k])}</select>`;
const preview = () => `<svg viewBox="0 0 120 130" aria-hidden="true"><rect width="120" height="130" rx="10" fill="#4d4056"/><rect y="112" width="120" height="18" fill="#24202a"/><g transform="translate(0 -246) scale(1.4)">${figure(43, meDraft, { scale: 1 })}</g></svg>`;
PASSAGES.Create = () => {
  const v = State.variables, first = !v.me; meDraft = meDraft || { ...me(), traits: [...me().traits] };
  const trait = k => `<label class="tick"><input type="checkbox" id="m-t-${k}" data-metrait="${k}"${meDraft.traits.includes(k) ? ' checked' : ''}><span>${TRAITLIST[k][0]}<br><span class="soft">${TRAITLIST[k][1]}</span></span></label>`;
  let o = `<h2>${first ? 'Who are you?' : 'Your character'}</h2>\n<div class="creator"><div id="mefig">${preview()}</div><div><label for="m-name">Name</label><input id="m-name" data-me="name" maxlength="24" autocomplete="off" value="${esc(meDraft.name)}"><label for="m-age">Age (18 or older)</label><input id="m-age" data-me="age" type="number" inputmode="numeric" min="18" max="90" value="${meDraft.age}"></div></div>\n<div class="two"><div>${picks('pro', 'Pronouns', PRONOUNS)}</div><div>${picks('height', 'Height', HEIGHTS)}</div><div>${picks('build', 'Build', BUILDS)}</div><div>${picks('skin', 'Skin', SKIN)}</div><div>${picks('hair', 'Hair color', HAIR)}</div><div>${picks('style', 'Hair', STYLES)}</div></div>\n<div>${picks('body', 'Anatomy (only used by scenes you write)', BODIES)}</div>\n`;
  if (first) o += `<div>${picks('from', 'What were you before the bus?', FROM)}<p class="soft" id="mefrom">${FROM[meDraft.from][1]}</p></div>\n<h2>Strengths and flaws</h2>\nPick up to two strengths. Each one needs a flaw to go with it.\n<div class="two">${Object.keys(TRAITLIST).filter(k => TRAITLIST[k][2] > 0).map(trait).join('')}</div>\n<h2>Flaws</h2>\n<div class="two">${Object.keys(TRAITLIST).filter(k => TRAITLIST[k][2] < 0).map(trait).join('')}</div>\n<div id="meerr" role="alert"></div>\n`;
  return o + link(first ? 'Begin' : 'Save', 'Create', () => {
    const m = meDraft, good = m.traits.filter(k => TRAITLIST[k][2] > 0).length, bad = m.traits.length - good;
    if (good > 2 || good > bad) { v.msg = good > 2 ? 'Two strengths at most.' : 'Each strength needs a flaw to go with it.'; return; }
    v.me = { ...m, name: str(m.name, 24), age: Math.round(num(m.age, 18, 90)) }; meDraft = null;
    if (!first) { place = v.meBack && placeOk(v.meBack) ? v.meBack : streetOf(areaNow()); delete v.meBack; return; }
    const b = FROM[m.from][2]; v.skills = { ...v.skills }; for (const k in b.skills || {}) v.skills[k] = Math.max(skill(k), b.skills[k]);
    if (b.phys && !(v.minutes > 480)) v.phys = b.phys; if (b.money && v.minutes <= 480) v.money = b.money; if (b.stress) v.stress = Math.max(v.stress ?? 15, b.stress);
    if (m.traits.includes('debt') && !v.loan && !crimeBossGone()) v.loan = { owed: 120, cap: 250, dueAt: v.minutes + LIFE.week * 2 };
    place = v.minutes > 480 ? (v.meBack && placeOk(v.meBack) ? v.meBack : streetOf(areaNow())) : 'Start'; delete v.meBack;
  }, 'main');
};
$('story').addEventListener('input', e => {
  const k = e.target.dataset.me, t = e.target.dataset.metrait; if (!meDraft || (!k && !t)) return;
  if (t) meDraft.traits = e.target.checked ? [...meDraft.traits, t] : meDraft.traits.filter(x => x !== t); else meDraft[k] = e.target.value;
  $('mefig').innerHTML = preview(); if (k === 'from') $('mefrom').textContent = FROM[meDraft.from][1];
});
