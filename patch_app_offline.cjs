const fs = require('fs');
let appFile = fs.readFileSync('src/App.tsx', 'utf-8');

if (!appFile.includes('apiAdapter.processOfflineQueue')) {
    appFile = appFile.replace(
        "import { apiAdapter } from './services/apiAdapter';",
        "import { apiAdapter } from './services/apiAdapter';\nimport { useEffect } from 'react';"
    );
    appFile = appFile.replace(
        "const [fairEngineWeights, setFairEngineWeights] = useState<FairEngineWeights>(() => {",
        "  useEffect(() => {\n    const handleOnline = () => apiAdapter.processOfflineQueue();\n    window.addEventListener('online', handleOnline);\n    return () => window.removeEventListener('online', handleOnline);\n  }, []);\n\n  const [fairEngineWeights, setFairEngineWeights] = useState<FairEngineWeights>(() => {"
    );
    fs.writeFileSync('src/App.tsx', appFile);
    console.log("App.tsx patched to listen to 'online' event for offline queue sync.");
}
