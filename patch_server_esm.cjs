const fs = require('fs');
let serverFile = fs.readFileSync('server.ts', 'utf-8');

// Replace standard ESM imports for __dirname with a simpler, build-safe approach
serverFile = serverFile.replace(
  "const __filename = fileURLToPath(import.meta.url);\nconst __dirname = path.dirname(__filename);",
  "// Handle ESM to CJS build path issues safely\nconst _distPath = path.resolve(process.cwd(), 'dist');"
);

// Fix the path references to use the safe path
serverFile = serverFile.replace(
  "const distPath = path.join(process.cwd(), 'dist');",
  "const distPath = _distPath;"
);
serverFile = serverFile.replace(
  "const distPath = path.join(__dirname, 'dist');",
  "const distPath = _distPath;"
);

fs.writeFileSync('server.ts', serverFile);
console.log("ESM path issues in server.ts patched for CommonJS build.");
