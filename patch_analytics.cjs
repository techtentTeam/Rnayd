const fs = require('fs');
let file = fs.readFileSync('src/components/AnalyticsView.tsx', 'utf-8');

// Imports
file = file.replace(
  "import { GeographicalHeatmap } from './features/GeographicalHeatmap';",
  "import { GeographicalHeatmap } from './features/GeographicalHeatmap';\nimport { PredictiveGrowthChart } from './features/PredictiveGrowthChart';\nimport { usePredictiveGrowth } from '../hooks/usePredictiveGrowth';"
);

// Hook call
file = file.replace(
  "  const COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];",
  "  const COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];\n  const predictiveGrowthData = usePredictiveGrowth();"
);

// Inject component
file = file.replace(
  "      {/* D3 Geographical Heatmap */}",
  "      {/* Predictive Growth Chart */}\n      <PredictiveGrowthChart lang={lang} data={predictiveGrowthData} />\n\n      {/* D3 Geographical Heatmap */}"
);

fs.writeFileSync('src/components/AnalyticsView.tsx', file);
console.log("AnalyticsView patched.");
