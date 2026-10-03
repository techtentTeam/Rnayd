const fs = require('fs');
const path = 'src/lib/i18n/locales/';
const files = fs.readdirSync(path).filter(f => f.endsWith('.ts') && f !== 'index.ts' && f !== 'ar.ts' && f !== 'en.ts');

const enContent = fs.readFileSync('src/lib/i18n/locales/en.ts', 'utf8');

// Extract the new block between stage8Desc and supporterPortalTitle
const match = enContent.match(/(\s+\/\/ Adaptive 5-Stage Lifecycle Keys[\s\S]*?)(?=\s+\/\/ Supporter Navigation)/);
if (!match) {
  console.error('Could not find addition block in en.ts');
  process.exit(1);
}

const additionBlock = match[1];

for (const file of files) {
  let content = fs.readFileSync(path + file, 'utf8');
  if (content.includes('// Supporter Navigation')) {
    content = content.replace(/\s+\/\/ Supporter Navigation/, additionBlock + '\n\n  // Supporter Navigation');
    fs.writeFileSync(path + file, content);
    console.log('Synchronized ' + file);
  } else {
    console.warn('Could not find anchor in ' + file);
  }
}
