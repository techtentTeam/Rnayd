const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  '<Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />',
  '<Sparkles className="w-8 h-8 text-yellow-400" />'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
