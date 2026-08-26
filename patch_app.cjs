const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

file = file.replace(
  "              onOpenFairEngineConfig={() => setIsFairEngineModalOpen(true)}\n",
  ""
);

fs.writeFileSync('src/App.tsx', file);
console.log("Patched App.tsx.");
