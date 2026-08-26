const fs = require('fs');
const unused = [
  'src/components/ZeroCostVideoTracker.tsx',
  'src/data/noor-alamani-assistant-sovereign-guide.ts',
  'src/lib/dormantSweeper.ts',
  'src/services/jasmineService.ts',
  'src/components/features/SupporterVaultCard.tsx',
  'src/components/SupporterPortal/ConceptTooltip.tsx'
];
for (const file of unused) {
  const baseName = file.split('/').pop().replace(/\.tsx?$/, '');
  const refs = require('child_process').execSync(`grep -r "${baseName}" src/ | grep -v "${file}" || true`).toString();
  if (!refs.trim()) {
    console.log(`GHOST FILE: ${file}`);
  }
}
