const fs = require('fs');
let file = fs.readFileSync('src/components/ContentSupporterDashboard.tsx', 'utf-8');

file = file.replace(
  "style={{ width: `\\$\\{governanceScore\\}%` }}",
  "style={{ width: `${governanceScore}%` }}"
);

fs.writeFileSync('src/components/ContentSupporterDashboard.tsx', file);
