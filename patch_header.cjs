const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

file = file.replace(
  '<h1 className="text-sm sm:text-lg font-black text-white tracking-wide truncate">',
  '<h1 className="text-sm sm:text-lg font-black tracking-wide truncate bg-gradient-to-r from-yellow-400 to-cyan-400 bg-clip-text text-transparent animate-pulse drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">'
);

fs.writeFileSync('src/components/Header.tsx', file);
