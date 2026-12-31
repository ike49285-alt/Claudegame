# Haven City Stories

A text survival game that runs as one self-contained HTML page. No framework, no dependencies. The player is an adult, and so is every character.

## Commands
- `node build.js` builds `index.html` from `src/`. Always run it after a change. Never edit `index.html` by hand.
- `node test/stories.js` checks every built-in story for dead ends, unreachable scenes and unnamed endings, and plays each one 6,000 times. Run it after touching a story.
- `node test/life.js` plays eight weeks of rent. Run it after changing pay, prices or rent.
- `node test/crime.js` plays a month of each crime at three skill levels. Run it after changing risks, loot or police.
- `node test/night.js` plays a month of dancing and sex work. Run it after changing pay, tips or risk.
- `node test/meet.js` plays every stranger both ways and thousands of intimate encounters, and checks for broken text and dead ends. Run it after changing `strangers.js`, `moves.js` or `meet.js`.
- `node test/bold.js` plays every dare at several levels of boldness, and every way of being spotted. Run it after changing `bold.js`.
- `node test/dark.js` ignores, works off and switches off a debt to Crane, and checks what each rough memory takes. Run it after changing `dark.js` or `rough.js`.
- `node test/weather.js` checks a year of weather and nights out in each season. Run it after changing `weather.js` or `skydata.js`.
- `node test/uni.js` plays whole degrees one day at a time, only through the buttons on screen, for different kinds of student (careful play should almost never collapse), checks the calendar, and follows the student loan for twenty years. Run it after changing `uni.js`, `courses.js`, `calendar.js`, `tuition.js`, or anything about pay.
- `node test/run-balance.js` simulates fights, attack odds and physique over time. Run it after changing any numbers.

## Files
- `src/rules.twee`: the first district in Twine format, with needs, clock, money, cans, labor hall and sleep. Every tunable number is in `setup.cfg` at the top.
- `src/world.js`: the built-in districts, places, items, opponents and events, as plain data. Add content here.
- `src/events.js`: record formats (`CLEAN`), playing events, the map, items, saving, god mode, and the in-game maker.
- `src/body.js`: attractiveness, allure, physique, skills and clothes.
- `src/fight.js`: turn-by-turn fights: positions, nerve, torn clothes and mending, and what happens to somebody who has stopped fighting (`After`).
- `src/meet.js`: the other two kinds of encounter: talking to strangers (`Meet`) and being close (`Close`). What can turn into what is at the top.
- `src/strangers.js`: the strangers (three meetings each), extra opponents, and extra street events. Plain data.
- `src/moves.js`: what the player can do while being close. Editable in the maker; the player's own are kept on their device only (`LOCAL` in `events.js`).
- `src/stories.js`: branching stories: conditions, memories, waiting scenes, the journal, and the story editor. The format is at the top.
- `src/life.js`: rent and the room, stress, arousal, borrowing, and private moments. Numbers are in `LIFE` at the top.
- `src/skin.js`: the ten clothing slots and what covers what, tattoos, body writing, and the tattoo parlor.
- `src/dev.js`: dev mode. When you add a stat, a place with its own passage, or a kind of encounter, add it here too.
- `src/cast.js`: the main characters (schedules, voices, secrets, gifts) and their stories, plus the looks people can have. All original.
- `src/people.js`: who is where, talking, gifts, dating and breakups.
- `src/me.js`: the player's character, the creator, and `{name}` and `{they}` in text.
- `src/doll.js`: the paper dolls: one adult figure for everybody, with each garment drawn from the body's measurements. `DRAWN` says how each item looks and `LOOKS` dresses strangers and opponents. When you add clothing, add it to `DRAWN`; when you add a stranger or an opponent, add a look.
- `src/crime.js`: shoplifting, pickpocketing, cons, robbery, break-ins, police attention, arrest, jail, and Rook's fence. Numbers are in `CRIME`.
- `src/dance.js`: dancing, minute by minute, at Marigold House, on the bar at The Lantern and on the street; what happens during a set (`TURNS`), private dances, and the dressing room (`v.wardrobe`, `v.outfits`). Numbers are in `DANCE`.
- `src/night.js`: Marigold House, sex work, chastity, and the clinic. Numbers are in `NIGHT`.
- `src/kinks.js`: what the player and other people are into, talking about it, trying it together (`PLAY`), crossdressing, makeup, and the makeover game (`ORDERS`). The list itself is `KINKS` in `src/events.js`.
- `src/bold.js`: going out undressed: the Boldness skill, being spotted (`SIGHTS`) and dares (`DARES`). Numbers are in `BOLD`.
- `src/rough.js` and `src/dark.js`: the rough side: being taken, blackmailed and betrayed, and what Crane does about late debts. Stories are in the first, rules in the second. Struggling, the agreed kink, is in `dark.js` too.
- `src/skydata.js` and `src/weather.js`: warmth and rainproofing for each garment, the outfitter, weather events, and the rules: sky, seasons, getting wet, cold and hot, clothes wearing down, and the forecast. The sky is worked out from the clock and `v.skySeed`, never stored.
- `src/calendar.js`: dates. Twelve 30-day months, and five holidays that sit between months. Day 1 is Monday, September 1.
- `src/campus.js`: Haven City University, where a run begins: people, stories and events.
- `src/courses.js`: the course catalog (`MAJORS`, `CORE`, `ELECTIVES`) and the holidays. Plain data. Course ids come from their order, so only ever add to the end of a list.
- `src/uni.js`: terms, the timetable, registration, studying, exams, grades, the degree, and halls. A room in halls is `v.home` with `dorm: true`.
- `src/tuition.js`: what it costs: the bill, textbooks, the student loan and paying it back. Numbers are in `BILL`.
- `src/squeeze.js`: the jobs board: plasma, sleep studies, drug trials, Zipp, the warehouse, essays, the internship, Moonwater; and the receipt at the end (`v.toll` keeps count). Numbers are in `SQUEEZE`.
- `src/lecture.js`: sitting in class in 20-minute steps, things that happen in class (`CLASS_TURNS`), absences, delinquency, the dean of students, and being seen where you shouldn't be. Numbers are in `DELIN`.
- `src/strike.js`: the tuition strike story.
- `src/template.html`: layout, styles, scenery drawings, and the click handler that moves the player around.

- `android/`: the Android app, a WebView around `index.html`. `app-page.js` adds an updater that downloads `index.html` from `main`, so **anything pushed to `main` reaches the player's phone**: only push there when the tests pass. The app falls back to its built-in copy if an update doesn't start. A new APK is only needed when `android/` changes. `debug.keystore` is a public test key: don't use it for a store release, and don't replace it, or updates won't install over older builds.

## Rules that are easy to break
- `render()` saves before a passage runs. To redraw, call `refresh()`, or a passage like Collapse happens twice.
- Every record goes through `CLEAN`. A new field needs a default there, or older saves break.
- Escape player-written text with `esc()` before it goes into HTML.
- "Street" means the street of the district the player is in.
- The game is Haven City Stories and the city is Haven City. It used to be called City Survival, and that name has to stay in three places: the storage keys (or saves are lost), the Android package name, and the comment under `<title>` (or apps already installed refuse every update).
- Built-in ids are permanent: the player's edits are saved under the same id.

## Design
- Stories come first. Choices should lead to different scenes and matter later, not all rejoin at the same spot. Use memories (`mark`) so later scenes react.
- Collecting cans must not cover the cost of living at first. Better work has a barrier: gear, hygiene, skill or time.
- Rent is flat: about $110 a week, and a few dollars more once a year at most. Pressure comes from bad luck, never from climbing rent. There is always a way out of debt.
- Intimate scenes are between consenting adults and fade to black. The `alone` and `together` moments are blank slots that an event or story can fill.
- Sex work and chastity are always chosen: the player can say no, stop, or switch either off, and giving a partner the key is an act of trust, so they can say no when asked for it. The only sure way to get it back in the story is a breakup, which leaves them at -50 or lower. The player can work while locked, and the keyholder's `keymood` decides how they take it. The switch under "You" is a setting for the person playing: keep it. Never add forced versions. Nothing explicit goes in this repo.
- Encounters can shift: talk to fight, fight to talk, talk to a drink, a drink to being close. A fight never leads to anything intimate, being close never turns into a fight, and clothes get torn but never come off in a fight. In `Close`, "Stop here" is always on screen and costs nothing, and if the other person asks to slow down, the player can't push past it. The player's own moves can be explicit, so they must never be sent online or put in this repo.
- In text about somebody else, verbs follow the name ("Cass laughs") or the pronoun ("they laugh"), so use the helpers.
- The rough side is things done to the character that they didn't choose. It's never sexual: not what happens, not what's threatened, not what's hinted at, and it has no private-moment slots. The player can switch it off, and there's always a way out that doesn't need money. Struggling is separate: two people agree to it on screen first, limits are respected, the word is always on screen, and it always works.
- Kinks are off until the player turns them on, and anything that's off never comes up. Both people have to have said yes, a stop word or "not today" always works and never costs anything, and a mismatch is a kind conversation. Forcefem is a game two people agreed to: keep the agreement and the way out on screen. No real coercion, no age play.
- Going out undressed is off until the player switches it on. Covering up always works, for free, at any moment. Nobody touches or follows the player, and no fight starts while they're undressed. People who mind are allowed to mind: backing off from them is the good answer.
- Dancing has no set length: every move takes one minute, tips land as it goes, and dry up (`stale`) when the player stays on too long. The player sets the limit. Refusing a request, a private dance or a touch never costs them, and nobody lays a hand on them.
- Crime pays a beginner badly and an expert well, and it always carries a real risk. Every arrest has a way out that doesn't need money.
- The city is populated entirely by adults, and all of them are men or trans women. No children exist anywhere in this world: never mention any, or anybody growing up or being born in the city. Women here are written as women, without comment. The player picks their own character freely.
- Everyone is 18 or older. The code enforces it for the player and for anyone made in the maker: keep it that way.
- Paper dolls are never bare: with nothing on they wear an outfit of leaves that covers what underwear would, the pose stays neutral, and only coats, hats, glasses and shoes come off in scenes.
- A degree is 120 credits and takes about four years, like a real one. Don't shorten it.
- Daily survival is the name of the game. Every day is lived: never add a way to skip days or weeks, or anything that feeds, waters or rests the player for free along the way. That goes for classes too: the player walks to each one, it starts at its time, and it goes by in 20-minute steps (focus, socialize, daydream).
- Tuition is predatory on purpose, about 80 hours a week of labor hall pay for a term's bill, and the joke is always on the lenders and never on the people who owe. Loans are capped (`BILL.cap`), so every term leaves a gap, and the gap is what pushes the player toward bad deals. Halls are the cheapest bed in the city, and only while enrolled: that's the bait. The income plan, and folding what's left into the loan, are the ways out that don't need money. Student debt never leads to violence: that's Crane.
- Exploitation is the theme, and it's economic: jobs, lenders, landlords, apps. Sex work and dancing are never on the jobs board as an answer to a debt, are never the only way to make the gap, and nobody ever offers to trade grades, rent, a job or a debt for sex.
- Skipping has to be tempting and has to cost. Delinquency goes noticed, warned, on report, hearing, suspended; it costs grades, scholarships and loans, and it never costs anybody their safety. Every step has a way back down that doesn't need money, and a suspension can be undone at the bursar's. It's about paperwork, money and lenders, for grown adults: no detention, nothing schoolish.
- The university is a place for grown adults who came to it late, with jobs and histories. Never write it as a school, never write a student as young, and nobody who grades the player can be romanced.
- Weather makes choices matter and never kills a beginner: starting clothes are safe in autumn, there's always a free warm place on a freezing night, and nothing flashes when it's drawn (no lightning).
- Learn from other games' systems if it helps, but all code and text here is our own.
- Every character, name, story and drawing is original to this game. Don't bring in anyone else's.
- Brawling and the other skills never go down. Physique does.
- It is played on a phone: check everything at 390px wide. Keep colors muted, and use no flashing or animation.
