const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

file = file.replace(
  /<DalalSectorView\s+channels=\{dalalChannels\}\s+lang=\{lang\}\s*\/>/,
  "<DalalSectorView channels={dalalChannels} lang={lang} setCurrentTab={setCurrentTab} />"
);

fs.writeFileSync('src/App.tsx', file);
console.log("App.tsx passes setCurrentTab to Dalal");
