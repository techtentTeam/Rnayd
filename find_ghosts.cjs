const fs = require('fs');
const execSync = require('child_process').execSync;

const out = execSync('npx ts-prune -p tsconfig.json').toString();
const unused = out.split('\n')
  .filter(line => line.includes(' - '))
  .filter(line => !line.includes('(used in module)'))
  .map(line => {
    const [file, name] = line.split(' - ');
    return { file: file.split(':')[0], name };
  });

// Now we count occurrences of these files in all other files
const files = unused.map(u => u.file);
const uniqueFiles = [...new Set(files)];

for (const file of uniqueFiles) {
  // If it's the main entry points, skip
  if (['src/main.tsx', 'src/types.ts', 'src/App.tsx', 'src/lib/i18n.ts'].includes(file)) continue;

  const baseName = file.split('/').pop().replace(/\.tsx?$/, '');
  const refs = execSync(`grep -rn "${baseName}" src/ | grep -v "${file}" || true`).toString();
  if (!refs.trim()) {
    console.log(`GHOST FILE: ${file}`);
  }
}
