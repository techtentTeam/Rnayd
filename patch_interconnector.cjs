const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

const listener = `
  // Interconnector Cross-Sector Navigation Listener
  useEffect(() => {
    const unsub = eventBus.subscribe('SECTOR_TAB_CHANGED', (event: any) => {
      const data = event.payload;
      if (data && data.to) {
        setCurrentTab(data.to);
        // Optionally pass contextData to the specific view via a global context or state if needed
      }
    });
    return () => unsub();
  }, []);
`;

// Insert it right after the existing cross-sector interconnector listener
file = file.replace(
  /  \/\/ Register Cross-Sector Interconnection Listener/,
  listener + "\n  // Register Cross-Sector Interconnection Listener"
);

// We need to make sure eventBus is imported in App.tsx
if (!file.includes('import { eventBus }')) {
  file = file.replace(
    "import { sectorInterconnector } from './services/sectorInterconnector';",
    "import { sectorInterconnector } from './services/sectorInterconnector';\nimport { eventBus } from './services/eventBus';"
  );
}

fs.writeFileSync('src/App.tsx', file);
console.log("App.tsx patched to listen to SECTOR_TAB_CHANGED.");
