const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  'className="text-xl md:text-3xl lg:text-4xl font-black tracking-tight leading-snug bg-gradient-to-r from-yellow-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(250,204,21,0.6)] animate-pulse flex items-center justify-center gap-2"',
  'className="text-xl md:text-3xl lg:text-4xl font-black tracking-tight leading-snug text-teal-400 drop-shadow-[0_0_10px_rgba(45,212,191,0.6)] animate-pulse flex items-center justify-center gap-2"'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
