const fs = require('fs');
let file = fs.readFileSync('src/types.ts', 'utf-8');

file = file.replace(
  "export type UserRole = 'SUPPORTER' | 'PUBLISHER' | 'CELEBRITY' | 'ADMIN' | 'AUDITOR';",
  "export type UserRole = 'SUPPORTER' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'CELEBRITY' | 'ADMIN' | 'AUDITOR';"
);

fs.writeFileSync('src/types.ts', file);
