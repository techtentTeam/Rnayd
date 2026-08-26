const fs = require('fs');
let file = fs.readFileSync('src/components/CorePlatformView.tsx', 'utf-8');

// Remove unused prop
file = file.replace(
  "  onOpenFairEngineConfig: () => void;\n",
  ""
);
file = file.replace(
  "  onOpenFairEngineConfig,\n",
  ""
);

// Update destructured values from hook
file = file.replace(
  /    activeOutboundPublisher,\n    setActiveOutboundPublisher,\n    selectedFairHistoryPublisher,\n    setSelectedFairHistoryPublisher,\n    processedPublishers,\n    handleConfirmOutbound,/,
  "    processedPublishers,\n    handleOpenPublisher,"
);

// Update "Open Channel Link" button action
file = file.replace(
  "onClick={() => setActiveOutboundPublisher(publisher)}",
  "onClick={() => handleOpenPublisher(publisher)}"
);

// Remove Fair Score History button click, keep it static
file = file.replace(
  "onClick={() => setSelectedFairHistoryPublisher(publisher)}",
  ""
);
file = file.replace(
  "className=\"flex items-center gap-1 group/score hover:opacity-80 transition\"",
  "className=\"flex items-center gap-1 group/score cursor-default\""
);
file = file.replace(
  "title={t.viewFairScoreLog}",
  "title={t.fairOpportunityScore}"
);
file = file.replace(
  "<TrendingUp className=\"w-3 h-3 text-emerald-400 group-hover/score:scale-110 transition\" />",
  "<TrendingUp className=\"w-3 h-3 text-emerald-400\" />"
);

// Remove the Modals from the bottom of the component
// The modals start at {/* Outbound Notice Confirmation Modal */}
const modalRegex = /\{\/\* Outbound Notice Confirmation Modal \*\/\}.*\{\/\* Fair Score History Transparency Modal \*\/\}.*\s*\)\}\n    <\/div>/s;
file = file.replace(modalRegex, "    </div>");

fs.writeFileSync('src/components/CorePlatformView.tsx', file);
console.log("Patched CorePlatformView.tsx.");
