const fs = require('fs');
let serverFile = fs.readFileSync('server.ts', 'utf-8');

const securityHeadersCode = `
  // Sovereign Cybersecurity Implementation (CSP, HSTS, X-Content-Type-Options)
  app.use((req, res, next) => {
    // Content Security Policy (Strict Sovereign Protocol)
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;"
    );
    // HTTP Strict Transport Security (HSTS)
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    // Prevent MIME-sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Prevent Clickjacking
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });
`;

if (!serverFile.includes('Content-Security-Policy')) {
  // Insert right after setting up middleware (e.g. app.use(express.json());)
  serverFile = serverFile.replace(
    "app.use(express.json());",
    "app.use(express.json());" + securityHeadersCode
  );
  fs.writeFileSync('server.ts', serverFile);
  console.log("Security headers injected into server.ts");
}
