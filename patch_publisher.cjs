const fs = require('fs');
let file = fs.readFileSync('src/types.ts', 'utf-8');

file = file.replace(
  'monetizationProgressPercent?: number;  // نسبة الاقتراب من تحقيق شروط ربح المنصة (0 - 100)',
  'monetizationProgressPercent?: number;  // نسبة الاقتراب من تحقيق شروط ربح المنصة (0 - 100)\n  watchTimeProgressPercent?: number;     // نسبة الاقتراب من سقف المشاهدات\n  subscribersProgressPercent?: number;   // نسبة الاقتراب من سقف الاشتراكات'
);

fs.writeFileSync('src/types.ts', file);
