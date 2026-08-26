const fs = require('fs');
let file = fs.readFileSync('src/hooks/useRecommendationEngine.ts', 'utf-8');

file = file.replace(
  "p.lifecycleStage !== 'RAEDA_GRADUATE'",
  "p.lifecycleStage !== 'GRADUATED'"
);

fs.writeFileSync('src/hooks/useRecommendationEngine.ts', file);
