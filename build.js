// Turns src/rules.twee into plain JS and drops it into the page template.
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/src/rules.twee', 'utf8');
const P = {};
for (const part of src.split(/^:: /m).slice(1)) { const nl = part.indexOf('\n'); P[part.slice(0, nl).replace(/\s*\[.*\]$/, '').trim()] = part.slice(nl + 1).trim(); }
const q = JSON.stringify;
const ex = s => s.replace(/\$([a-z]\w*)/gi, 'State.variables.$1').replace(/\bgte\b/g, '>=').replace(/\blte\b/g, '<=').replace(/\bgt\b/g, '>').replace(/\blt\b/g, '<').replace(/\bnot /g, '!').replace(/ to /g, ' = ');
function compile(t) {
  const re = /<<(.*?)>>|\[\[(.*?)\|(.*?)\]\]|''(.*?)''|\$([a-z]\w*)/gi;
  let out = '', i = 0, m;
  const text = s => { if (s) out += `\n    o += ${q(s)};`; };
  while ((m = re.exec(t))) {
    text(t.slice(i, m.index)); i = re.lastIndex;
    if (m[2]) out += `\n    o += link(${q(m[2])}, ${q(m[3])}, () => {});`;
    else if (m[4]) text(`<h2>${m[4]}</h2>`);
    else if (m[5]) out += `\n    o += esc(State.variables.${m[5]});`;
    else {
      const [, name, arg] = m[1].match(/^(\/?\w+)\s*([\s\S]*)$/);
      if (name === 'if') out += `\n    if (${ex(arg)}) {`;
      else if (name === 'else') out += '\n    } else {';
      else if (name === '/if') out += '\n    }';
      else if (name === 'link') { const a = arg.match(/^"(.*?)" "(.*?)"$/); out += `\n    o += link(${q(a[1])}, ${q(a[2])}, () => {`; }
      else if (name === '/link') out += ' });';
      else if (name === 'run' || name === 'set') out += ` ${ex(arg)};`;
      else if (name === 'print') out += `\n    o += esc(${ex(arg)});`;
      else throw Error('macro ' + name);
    }
  }
  text(t.slice(i));
  return out;
}
const skip = ['StoryTitle', 'StoryData', 'StoryScript', 'StoryCaption', 'PassageHeader', 'PassageDone'];
const js = P.StoryScript + '\n\nconst PASSAGES = {\n' + Object.keys(P).filter(n => !skip.includes(n)).map(n => `  ${q(n)}() {\n    let o = "";${compile(P[n])}\n    return o;\n  }`).join(',\n') + '\n};';
fs.writeFileSync(__dirname + '/index.html', fs.readFileSync(__dirname + '/src/template.html', 'utf8').replace('/*GAME*/', () => js).replace('/*WORLD*/', () => fs.readFileSync(__dirname + '/src/world.js', 'utf8')).replace('/*BODY*/', () => fs.readFileSync(__dirname + '/src/body.js', 'utf8')).replace('/*CAST*/', () => fs.readFileSync(__dirname + '/src/cast.js', 'utf8')).replace('/*ME*/', () => fs.readFileSync(__dirname + '/src/me.js', 'utf8')).replace('/*NIGHT*/', () => fs.readFileSync(__dirname + '/src/night.js', 'utf8')).replace('/*DANCE*/', () => fs.readFileSync(__dirname + '/src/dance.js', 'utf8')).replace('/*MOVES*/', () => fs.readFileSync(__dirname + '/src/moves.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/strangers.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/rough.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/skydata.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/campus.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/courses.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/strike.js', 'utf8')).replace('/*FIGHT*/', () => fs.readFileSync(__dirname + '/src/fight.js', 'utf8')).replace('/*MEET*/', () => fs.readFileSync(__dirname + '/src/meet.js', 'utf8')).replace('/*DOLL*/', () => fs.readFileSync(__dirname + '/src/doll.js', 'utf8')).replace('/*WEATHER*/', () => fs.readFileSync(__dirname + '/src/calendar.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/weather.js', 'utf8')).replace('/*UNI*/', () => fs.readFileSync(__dirname + '/src/uni.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/tuition.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/squeeze.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/src/lecture.js', 'utf8')).replace('/*DARK*/', () => fs.readFileSync(__dirname + '/src/dark.js', 'utf8')).replace('/*BOLD*/', () => fs.readFileSync(__dirname + '/src/bold.js', 'utf8')).replace('/*KINKS*/', () => fs.readFileSync(__dirname + '/src/kinks.js', 'utf8')).replace('/*CRIME*/', () => fs.readFileSync(__dirname + '/src/crime.js', 'utf8')).replace('/*PEOPLE*/', () => fs.readFileSync(__dirname + '/src/people.js', 'utf8')).replace('/*SKIN*/', () => fs.readFileSync(__dirname + '/src/skin.js', 'utf8')).replace('/*DEV*/', () => fs.readFileSync(__dirname + '/src/dev.js', 'utf8')).replace('/*LIFE*/', () => fs.readFileSync(__dirname + '/src/life.js', 'utf8')).replace('/*STORIES*/', () => fs.readFileSync(__dirname + '/src/stories.js', 'utf8')).replace('/*EVENTS*/', () => fs.readFileSync(__dirname + '/src/events.js', 'utf8')));
