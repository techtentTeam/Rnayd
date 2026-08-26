const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

file = file.replace(
  "<ContentSupporterPortalView\n                lang={lang}\n              />",
  "<ContentSupporterPortalView\n                lang={lang}\n                publishers={publishers}\n              />"
);

fs.writeFileSync('src/App.tsx', file);
