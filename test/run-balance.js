const fs=require('fs'); let x=fs.readFileSync(__dirname + '/../index.html','utf8'); x=x.slice(x.indexOf('<script>\n')+9,x.lastIndexOf('</script>'));
x=x.slice(0,x.indexOf('const SHOPS')); 
const stub=`const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function link(l,d,r){links.push([d,r,l]);return ''};function render(){};\n`;
const test=fs.readFileSync(__dirname + '/balance.js','utf8'); (0,eval)(stub+x+test+'\n}');
