/* A debt to Crane left alone for 30 days, worked off with no money, and switched off. Also every memory that takes something. */
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = "const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};function link(){return ''}\n";
const body = String.raw`
let bad = 0; const oops = m => { bad++; console.log('PROBLEM', m); };
const reset = o => { State.variables = {}; PASSAGES.StoryInit(); Object.assign(State.variables, { money: 200, energy: 90, hunger: 90, thirst: 90, hygiene: 70, minutes: 1440 * 3 + 720 }, o); };
const owe = () => { State.variables.loan = { owed: 120, cap: 250, dueAt: State.variables.minutes }; };
const live = (n, each) => { const v = State.variables; for (let i = 0; i < n * 4; i++) { v.energy = v.hunger = v.thirst = 90; v.stress = 0; setup.pass(6); if (each) each(i / 4); if (!v.loan) return i / 4; } return n; };
reset(); owe(); let said = []; live(30, () => { if (State.variables.msg) said.push(State.variables.msg); State.variables.msg = ''; }); let l = State.variables.loan;
if (l.hit !== 3) oops('Crane stopped at step ' + l.hit); if (l.owed > l.cap) oops('debt above its cap'); if (!/Crane/.test(setup.laborProblem())) oops('the labor hall still takes you'); console.log('ignored for 30 days: owes', l.owed, 'of at most', l.cap); console.log(said.join('\n').slice(0, 700));
reset({ rough: false }); owe(); live(30); if (State.variables.loan.hit) oops('Crane escalated while it was off'); if (holds({ k: 'owes', a: '', n: 4 }) || holds({ k: 'rough', a: '', n: 1 })) oops('rough stories can start while off');
let took = 0; for (let i = 0; i < 300; i++) { reset({ money: 0 }); owe(); live(6); took += live(40, () => { let f; badJob((t, g) => { f = g; return ''; }); if (f) f(); State.variables.hurt = 0; }); } console.log('worked off with no money, days:', (took / 300).toFixed(1));  if (took / 300 > 12) oops('the way out takes too long');
for (const k of Object.keys(MARK_FX)) for (const withLoan of [0, 1]) { reset({ marks: { 'told Joss everything': 1, 'signed for Joss': 1 }, jossTook: 40 }); if (withLoan) owe(); MARK_FX[k](State.variables); const v = State.variables; if (v.money < 0 || Number.isNaN(v.money) || Number.isNaN(v.loan?.owed) || /undefined|NaN/.test(v.msg || '')) oops(k + ' breaks something'); if (!Object.values(all.stories).some(s => s.scenes.some(x => x.choices.some(c => c.mark === k)))) oops('no story uses: ' + k); }
console.log(bad ? bad + ' problems' : 'The rough side is fine');
`;
(0, eval)(stub + x + body + '\n}');
