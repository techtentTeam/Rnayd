const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  '<span className="text-[10px] font-mono text-slate-400">95%</span>',
  '<span className="text-[10px] font-mono text-slate-400">{recommendations.watchTimeRecommendation.watchTimeProgressPercent ?? recommendations.watchTimeRecommendation.monetizationProgressPercent ?? 0}%</span>'
);

file = file.replace(
  '<span className="text-[10px] font-mono text-slate-400">98%</span>',
  '<span className="text-[10px] font-mono text-slate-400">{recommendations.subscribersRecommendation.subscribersProgressPercent ?? recommendations.subscribersRecommendation.monetizationProgressPercent ?? 0}%</span>'
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
