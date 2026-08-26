const fs = require('fs');
let file = fs.readFileSync('src/components/CorePlatformView.tsx', 'utf-8');

file = file.replace(
  /className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500\/50 hover:border-cyan-400 text-cyan-400 font-bold px-4 py-2 rounded-xl text-xs transition shadow-\[0_0_10px_rgba\(34,211,238,0\.3\)\] whitespace-nowrap"/,
  'className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-yellow-500/50 hover:border-yellow-400 text-yellow-400 font-bold px-4 py-2 rounded-xl text-xs transition shadow-[0_0_10px_rgba(250,204,21,0.3)] whitespace-nowrap"'
);

file = file.replace(
  /<Zap className="w-4 h-4 fill-cyan-400\/20 text-cyan-400" \/>/,
  '<Zap className="w-4 h-4 fill-yellow-400/20 text-yellow-400" />'
);

file = file.replace(
  /<span className="text-cyan-400 drop-shadow-\[0_0_5px_rgba\(34,211,238,0\.5\)\]">\{t\.focusedMode\}<\/span>/,
  '<span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">{t.focusedMode}</span>'
);

fs.writeFileSync('src/components/CorePlatformView.tsx', file);
