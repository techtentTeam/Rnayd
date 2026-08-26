const fs = require('fs');
let file = fs.readFileSync('src/components/Header.tsx', 'utf-8');

file = file.replace(
  '<ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white" />',
  '<ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]" />'
);

fs.writeFileSync('src/components/Header.tsx', file);
