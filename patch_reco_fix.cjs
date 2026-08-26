const fs = require('fs');
let file = fs.readFileSync('src/hooks/useRecommendationEngine.ts', 'utf-8');

file = file.replace(
  "p.lifecycleStage !== 'GRADUATED'",
  "p.lifecycleStage !== 'RAEDA_GRADUATE'"
);

fs.writeFileSync('src/hooks/useRecommendationEngine.ts', file);
