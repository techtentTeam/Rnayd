const fs = require('fs');
let file = fs.readFileSync('src/components/ContentSupporterDashboard.tsx', 'utf-8');

file = file.replace(/\\\$\\{governanceScore\\}%/, '${governanceScore}%');
// Also if there's a backslash before the backtick, remove it:
file = file.replace(/\\\`/g, '`');

fs.writeFileSync('src/components/ContentSupporterDashboard.tsx', file);
