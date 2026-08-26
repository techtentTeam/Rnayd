const fs = require('fs');
let tsconfig = JSON.parse(fs.readFileSync('tsconfig.json', 'utf-8'));

tsconfig.compilerOptions.strict = true;
tsconfig.compilerOptions.noImplicitAny = true;
tsconfig.compilerOptions.strictNullChecks = true;

fs.writeFileSync('tsconfig.json', JSON.stringify(tsconfig, null, 2));
console.log("TypeScript Strict Mode enabled in tsconfig.json");
