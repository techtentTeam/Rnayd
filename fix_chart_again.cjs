const fs = require('fs');
let file = fs.readFileSync('src/components/features/PredictiveGrowthChart.tsx', 'utf-8');

file = file.replace(
  /formatter=\{\(.*?\).*?\}/g,
  ""
);

fs.writeFileSync('src/components/features/PredictiveGrowthChart.tsx', file);
console.log("Chart strictly patched.");
