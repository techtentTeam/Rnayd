const execSync = require('child_process').execSync;
const out = execSync('npx ts-prune -p tsconfig.json').toString();
const unused = out.split('\n')
  .filter(line => line.includes(' - '))
  .filter(line => !line.includes('(used in module)'))
  .map(line => {
    const [fileAndLine, name] = line.split(' - ');
    return { file: fileAndLine.split(':')[0], name };
  });

const uniqueFiles = [...new Set(unused.map(u => u.file))].filter(Boolean);

for (const file of uniqueFiles) {
  if (['src/main.tsx', 'src/types.ts', 'src/App.tsx', 'src/lib/i18n.ts', 'src/data/initialData.ts'].includes(file)) continue;

  const baseName = file.split('/').pop().replace(/\.tsx?$/, '');
  const refs = execSync(`grep -r "${baseName}" src/ | grep -v "${file}" | grep -v "sectors/.*/index.ts" || true`).toString();
  if (!refs.trim()) {
    console.log(`GHOST FILE: ${file} (export: ${unused.find(u => u.file === file).name})`);
  }
}
