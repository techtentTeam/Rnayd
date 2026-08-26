const fs = require('fs');
let indexHtml = fs.readFileSync('index.html', 'utf-8');

const targetMeta = `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover" />`;
const cspMeta = `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;" />`;

if (!indexHtml.includes("Content-Security-Policy")) {
    indexHtml = indexHtml.replace(targetMeta, cspMeta);
    fs.writeFileSync('index.html', indexHtml);
    console.log("CSP meta tag added to index.html");
}
