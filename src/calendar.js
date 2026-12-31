/* =====================================================================
   THE CALENDAR: twelve months of 30 days, and five holidays that sit between months and belong to none of them. 365 days.
   Day 1 of a run is Monday, September 1. Weeks never stop, so dates move by a day each year, as real ones do.
   absDay() counts days from a January 1 before the run. v.skyShift moves the whole calendar, in whole weeks (dev mode).
   ===================================================================== */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const YEAR = []; for (let m = 1; m <= 12; m++) { for (let d = 1; d <= 30; d++) YEAR.push({ m, d }); for (const k in HOLIDAYS) if (HOLIDAYS[k].after === m) YEAR.push({ m, d: 31, feast: k }); }
const doyOf = (m, d) => YEAR.findIndex(x => x.m === m && x.d === d), RUN_START = doyOf(9, 1);
const absDay = (minutes = State.variables.minutes) => Math.floor(minutes / 1440) + RUN_START + (State.variables.skyShift || 0);
const mod = (a, n) => ((a % n) + n) % n, dateAt = a => ({ ...YEAR[mod(a, 365)], year: Math.floor(a / 365) }), weekdayAt = a => mod(a - RUN_START, 7);
const holidayAt = a => YEAR[mod(a, 365)].feast || '', holiday = () => holidayAt(absDay());
const dateText = (a = absDay()) => { const x = dateAt(a); return x.feast ? HOLIDAYS[x.feast].name : `${MONTHS[x.m - 1]} ${x.d}`; };
const shortDate = a => { const x = dateAt(a); return x.feast ? HOLIDAYS[x.feast].name : `${MONTHS[x.m - 1].slice(0, 3)} ${x.d}`; };
{ const problem = setup.laborProblem; setup.laborProblem = (...a) => holiday() && !god() ? `The shutter's down, with a paper flower on it. Nobody works on ${HOLIDAYS[holiday()].name}.` : problem(...a); }
