const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf-8');

const target = `createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);`;

const replacement = `import { SectorErrorBoundary } from './components/common/SectorErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SectorErrorBoundary fallbackTitleAr="حدث استثناء خارج نطاق القطاعات">
      <App />
    </SectorErrorBoundary>
  </StrictMode>,
);`;

content = content.replace(target, replacement);
fs.writeFileSync('src/main.tsx', content);
