const fs = require('fs');
let file = fs.readFileSync('src/components/features/PredictiveGrowthChart.tsx', 'utf-8');

file = file.replace(
  "export const PredictiveGrowthChart: React.FC<PredictiveGrowthChartProps> = ({ lang }) => {",
  "export const PredictiveGrowthChart: React.FC<PredictiveGrowthChartProps & { data: any[] }> = ({ lang, data }) => {"
);

const dataRegex = /\s*\/\/\s*Mock data representing historical growth \+ future predictive curve\s*const data = \[\s*\{ month: 'Jan', volunteers: 4000, isPredictive: false \},\s*\{ month: 'Feb', volunteers: 6500, isPredictive: false \},\s*\{ month: 'Mar', volunteers: 9200, isPredictive: false \},\s*\{ month: 'Apr', volunteers: 13500, isPredictive: false \},\s*\{ month: 'May', volunteers: 19000, isPredictive: true \},\s*\{ month: 'Jun', volunteers: 28500, isPredictive: true \},\s*\{ month: 'Jul', volunteers: 42000, isPredictive: true \},\s*\];/;

file = file.replace(dataRegex, "");

fs.writeFileSync('src/components/features/PredictiveGrowthChart.tsx', file);
console.log("PredictiveGrowthChart patched to receive data via props.");

let homeFile = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');
homeFile = homeFile.replace(
  "import { PredictiveGrowthChart } from './features/PredictiveGrowthChart';",
  "import { PredictiveGrowthChart } from './features/PredictiveGrowthChart';\nimport { usePredictiveGrowth } from '../hooks/usePredictiveGrowth';"
);

homeFile = homeFile.replace(
  "const HomeScreenViewComponent: React.FC<HomeScreenViewProps> = ({",
  "const HomeScreenViewComponent: React.FC<HomeScreenViewProps> = ({\n"
);

// We need to inject usePredictiveGrowth call into HomeScreenView
homeFile = homeFile.replace(
  "  const isAr = lang === 'ar';",
  "  const isAr = lang === 'ar';\n  const predictiveGrowthData = usePredictiveGrowth();"
);

homeFile = homeFile.replace(
  "<PredictiveGrowthChart lang={lang} />",
  "<PredictiveGrowthChart lang={lang} data={predictiveGrowthData} />"
);

fs.writeFileSync('src/components/HomeScreenView.tsx', homeFile);
console.log("HomeScreenView patched to use usePredictiveGrowth.");

