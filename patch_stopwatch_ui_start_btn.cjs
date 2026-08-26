const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

// Also make sure 'Play' is exported/imported if we need it
file = file.replace(
  '<span className="text-[10px] font-mono text-slate-400">{recommendations.watchTimeRecommendation.watchTimeProgressPercent ?? recommendations.watchTimeRecommendation.monetizationProgressPercent ?? 0}%</span>',
  '<span className="text-[10px] font-mono text-emerald-400">{recommendations.watchTimeRecommendation.watchTimeProgressPercent ?? recommendations.watchTimeRecommendation.monetizationProgressPercent ?? 0}% {isAr ? "اكتمل" : "Completed"}</span>'
);

file = file.replace(
  '<span className="text-[10px] font-mono text-slate-400">{recommendations.subscribersRecommendation.subscribersProgressPercent ?? recommendations.subscribersRecommendation.monetizationProgressPercent ?? 0}%</span>',
  '<span className="text-[10px] font-mono text-teal-400">{recommendations.subscribersRecommendation.subscribersProgressPercent ?? recommendations.subscribersRecommendation.monetizationProgressPercent ?? 0}% {isAr ? "اكتمل" : "Completed"}</span>'
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
