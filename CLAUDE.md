# City Survival

A text survival game that runs as one self-contained HTML page. No framework, no dependencies. The player is an adult, and so is every character.

## Commands
- `node build.js` builds `index.html` from `src/`. Always run it after a change. Never edit `index.html` by hand.
- `node test/run-balance.js` simulates fights, attack odds and physique over time. Run it after changing any numbers.

## Files
- `src/rules.twee`: the first district in Twine format, with needs, clock, money, cans, labor hall and sleep. Every tunable number is in `setup.cfg` at the top.
- `src/world.js`: the built-in districts, places, items, opponents and events, as plain data. Add content here.
- `src/events.js`: record formats (`CLEAN`), playing events, the map, items, saving, god mode, and the in-game maker.
- `src/body.js`: attractiveness, allure, physique, skills, clothes and turn-by-turn fights.
- `src/template.html`: layout, styles, scenery drawings, and the click handler that moves the player around.

## Rules that are easy to break
- `render()` saves before a passage runs. To redraw, call `refresh()`, or a passage like Collapse happens twice.
- Every record goes through `CLEAN`. A new field needs a default there, or older saves break.
- Escape player-written text with `esc()` before it goes into HTML.
- "Street" means the street of the district the player is in.
- Built-in ids are permanent: the player's edits are saved under the same id.

## Design
- Collecting cans must not cover the cost of living at first. Better work has a barrier: gear, hygiene, skill or time.
- Brawling and the other skills never go down. Physique does.
- It is played on a phone: check everything at 390px wide. Keep colors muted, and use no flashing or animation.
