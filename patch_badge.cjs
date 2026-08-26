const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  'className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 shadow-sm"',
  'className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-semibold shadow-sm"'
);

file = file.replace(
  '<ShieldCheck className="w-4 h-4 text-emerald-400" />',
  '<ShieldCheck className="w-4 h-4 text-black" />'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
