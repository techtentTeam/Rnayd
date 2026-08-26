const fs = require('fs');
let file = fs.readFileSync('src/components/NearMonetizationChannelsWidget.tsx', 'utf-8');

file = file.replace(
  "import { Publisher, Language } from '../types';",
  "import { Publisher, Language } from '../types';\nimport { useNearMonetizationChannels } from '../hooks/useNearMonetizationChannels';"
);

file = file.replace(
  "  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;\n\n  // Filter channels near monetization (or sort by progress)\n  const nearChannels = publishers.filter((p) => p.isNearMonetization || (p.monetizationProgressPercent && p.monetizationProgressPercent >= 75));",
  "  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;\n\n  // Filter channels using sovereign hook\n  const nearChannels = useNearMonetizationChannels(publishers);"
);

fs.writeFileSync('src/components/NearMonetizationChannelsWidget.tsx', file);
console.log("NearMonetizationChannelsWidget patched.");
