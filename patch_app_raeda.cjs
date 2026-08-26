const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

file = file.replace(
  /<RaedaSectorView\s+archives=\{raedaArchives\}\s+lang=\{lang\}\s*\/>/,
  "<RaedaSectorView archives={raedaArchives} lang={lang} setCurrentTab={setCurrentTab} />"
);

fs.writeFileSync('src/App.tsx', file);
console.log("App.tsx passes setCurrentTab to Raeda");
