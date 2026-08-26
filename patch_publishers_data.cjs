const fs = require('fs');
let file = fs.readFileSync('src/data/initialData.ts', 'utf-8');

file = file.replace(
  'monetizationProgressPercent: 88,',
  'monetizationProgressPercent: 88,\n    watchTimeProgressPercent: 91,\n    subscribersProgressPercent: 88,'
);

file = file.replace(
  'monetizationProgressPercent: 60,',
  'monetizationProgressPercent: 60,\n    watchTimeProgressPercent: 55,\n    subscribersProgressPercent: 62,'
);

fs.writeFileSync('src/data/initialData.ts', file);
