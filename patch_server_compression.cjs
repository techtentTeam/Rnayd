const fs = require('fs');
let serverFile = fs.readFileSync('server.ts', 'utf-8');

const compressionImport = "import compression from 'compression';\n";
const compressionMiddleware = "  app.use(compression());\n";

if (!serverFile.includes('import compression')) {
    serverFile = serverFile.replace("import express from 'express';", "import express from 'express';\n" + compressionImport);
    serverFile = serverFile.replace("app.use(express.json());", compressionMiddleware + "  app.use(express.json());");
    fs.writeFileSync('server.ts', serverFile);
    console.log("Compression middleware injected into server.ts");
}
