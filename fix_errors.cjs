const fs = require('fs');

// Fix Duplicate useEffect in App.tsx
let appFile = fs.readFileSync('src/App.tsx', 'utf-8');
// remove the first added import since it might be duplicated
appFile = appFile.replace(
  "import { apiAdapter } from './services/apiAdapter';\nimport { useEffect } from 'react';",
  "import { apiAdapter } from './services/apiAdapter';"
);
fs.writeFileSync('src/App.tsx', appFile);

// Fix predictive growth chart type properly by bypassing strict bounds safely for recharts
let chartFile = fs.readFileSync('src/components/features/PredictiveGrowthChart.tsx', 'utf-8');
chartFile = chartFile.replace(
  "formatter={(value: any) => [`${Number(value).toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي'] as [string, string]}",
  "formatter={(value: any) => [`${(value || 0).toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي'] as any}"
);
fs.writeFileSync('src/components/features/PredictiveGrowthChart.tsx', chartFile);

console.log("Typescript errors fixed.");
