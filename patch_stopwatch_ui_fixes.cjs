const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  "import { MOCK_PUBLISHERS } from '../data/initialData';",
  "import { initialPublishers } from '../data/initialData';"
);

file = file.replace(
  "const getRecommendation = useRecommendationEngine(MOCK_PUBLISHERS);",
  "const getRecommendation = useRecommendationEngine(initialPublishers);"
);

file = file.replace(
  "import { Eye, UserPlus, ArrowRight, ArrowLeft } from 'lucide-react';",
  "import { Eye, UserPlus } from 'lucide-react';"
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);

let hookFile = fs.readFileSync('src/hooks/useRecommendationEngine.ts', 'utf-8');
hookFile = hookFile.replace("p.lifecycleStage !== 'RAEDA_GRADUATE'", "p.lifecycleStage !== 'GRADUATED'");
fs.writeFileSync('src/hooks/useRecommendationEngine.ts', hookFile);
