const fs = require('fs');
let file = fs.readFileSync('src/hooks/useCorePlatformLogic.ts', 'utf-8');

file = file.replace(
  "  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);\n  const [selectedFairHistoryPublisher, setSelectedFairHistoryPublisher] = useState<Publisher | null>(null);\n",
  ""
);

const handleConfirmOutboundRegex = /  const handleConfirmOutbound = useCallback\(\(\) => \{[\s\S]*?setActiveOutboundPublisher\(null\);\n  \}, \[activeOutboundPublisher, setPublishers, onRecordAction\]\);\n/;

file = file.replace(
  handleConfirmOutboundRegex,
  `  const handleOpenPublisher = useCallback((targetPublisher: Publisher) => {
    const updatedPublisher = {
      ...targetPublisher,
      totalVisitsFromPlatform: (targetPublisher.totalVisitsFromPlatform || 0) + 1,
    };
    setPublishers((prev) =>
      prev.map((p) => (p.id === targetPublisher.id ? updatedPublisher : p))
    );
    onRecordAction({
      id: \`act-\$\{Date.now()\}\`,
      publisherId: targetPublisher.id,
      publisherName: targetPublisher.name,
      platform: targetPublisher.platform,
      timestamp: new Date().toISOString(),
    });
    window.open(targetPublisher.externalUrl, '_blank', 'noopener,noreferrer');
  }, [setPublishers, onRecordAction]);\n`
);

// Replace exports
file = file.replace(
  "    activeOutboundPublisher,\n    setActiveOutboundPublisher,\n    selectedFairHistoryPublisher,\n    setSelectedFairHistoryPublisher,\n    processedPublishers,\n    handleConfirmOutbound,",
  "    processedPublishers,\n    handleOpenPublisher,"
);

fs.writeFileSync('src/hooks/useCorePlatformLogic.ts', file);
console.log("Patched useCorePlatformLogic.");
