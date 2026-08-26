const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  '<div className="text-[10px] sm:text-xs text-slate-400 mb-0.5">{isAr ? \'التفاعلات\' : \'Actions\'}</div>',
  '<div className="text-[10px] sm:text-xs text-black mb-0.5 font-semibold">{isAr ? \'التفاعلات\' : \'Actions\'}</div>'
);

file = file.replace(
  '<div className="text-[10px] sm:text-xs text-slate-400 mb-0.5">{isAr ? \'القنوات\' : \'Channels\'}</div>',
  '<div className="text-[10px] sm:text-xs text-black mb-0.5 font-semibold">{isAr ? \'القنوات\' : \'Channels\'}</div>'
);

file = file.replace(
  '<div className="text-[10px] sm:text-xs text-slate-400 mb-0.5">{isAr ? \'المنصات\' : \'Platforms\'}</div>',
  '<div className="text-[10px] sm:text-xs text-black mb-0.5 font-semibold">{isAr ? \'المنصات\' : \'Platforms\'}</div>'
);

file = file.replace(
  '<div className="text-[10px] sm:text-xs text-slate-400 mb-0.5">{isAr ? \'المساهمة\' : \'Impact\'}</div>',
  '<div className="text-[10px] sm:text-xs text-black mb-0.5 font-semibold">{isAr ? \'المساهمة\' : \'Impact\'}</div>'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
