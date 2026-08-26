const fs = require('fs');
let file = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

file = file.replace(
  'className="w-full flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/50 hover:border-slate-700/50 rounded-2xl p-3 sm:p-4 shadow-sm backdrop-blur-sm transition-all cursor-pointer group"',
  'className="w-full flex items-center justify-between bg-white hover:bg-gray-50 border border-white rounded-2xl p-3 sm:p-4 shadow-xl transition-all cursor-pointer group"'
);

// Replace the values' text-white to text-black
file = file.replace(
  '<div className="text-sm sm:text-base font-bold text-white">{analytics.totalActions}</div>',
  '<div className="text-sm sm:text-base font-bold text-black">{analytics.totalActions}</div>'
);

file = file.replace(
  '<div className="text-sm sm:text-base font-bold text-white">{analytics.uniquePublishersSupported}</div>',
  '<div className="text-sm sm:text-base font-bold text-black">{analytics.uniquePublishersSupported}</div>'
);

file = file.replace(
  '<div className="text-sm sm:text-base font-bold text-white">{Object.keys(analytics.platformsImpacted).length}</div>',
  '<div className="text-sm sm:text-base font-bold text-black">{Object.keys(analytics.platformsImpacted).length}</div>'
);

// Leave text-emerald-400 for contributionRatio% or change it to text-emerald-600 for contrast? text-emerald-600 is better on white.
file = file.replace(
  '<div className="text-sm sm:text-base font-bold text-emerald-400">{analytics.contributionRatio}%</div>',
  '<div className="text-sm sm:text-base font-bold text-emerald-600">{analytics.contributionRatio}%</div>'
);

// We also have dividers `<div className="w-px h-8 bg-slate-800/50"></div>`
// Change them to be visible on white bg. `bg-gray-200`
file = file.replaceAll(
  '<div className="w-px h-8 bg-slate-800/50"></div>',
  '<div className="w-px h-8 bg-gray-200"></div>'
);

fs.writeFileSync('src/components/HomeScreenView.tsx', file);
