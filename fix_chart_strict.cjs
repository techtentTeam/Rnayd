const fs = require('fs');
let chartFile = fs.readFileSync('src/components/features/PredictiveGrowthChart.tsx', 'utf-8');

// Completely strip the formatter to let Recharts handle it default, or use a strictly typed version
const target = "formatter={(value: any) => [`${(value || 0).toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي'] as any}";
const fallbackTarget = "formatter={(value: number) => [`${value.toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي']}";

chartFile = chartFile.replace(target, "formatter={(val: number | string | Array<number | string>) => [`${Number(val || 0).toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي'] as any}");
chartFile = chartFile.replace(fallbackTarget, "formatter={(val: number | string | Array<number | string>) => [`${Number(val || 0).toLocaleString('ar-SA')} 🌍`, 'التأثير التراكمي'] as any}");

fs.writeFileSync('src/components/features/PredictiveGrowthChart.tsx', chartFile);
console.log("Chart strictly patched.");
