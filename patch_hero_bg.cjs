const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  'className="bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/80 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors duration-500"',
  'className="bg-[#0290F0] border border-slate-800/80 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors duration-500"'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
