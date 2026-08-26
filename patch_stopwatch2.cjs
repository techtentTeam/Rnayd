const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  "import React, { useState, useEffect } from 'react';",
  "import React from 'react';\nimport { useSupportStopwatch } from '../hooks/useSupportStopwatch';"
);

const stateBlockRegex = /const \[selectedMinutes, setSelectedMinutes\] = useState<number>\(10\);[\s\S]*?return `\$\{mins\.toString\(\)\.padStart\(2, '0'\)\}:\$\{secs\.toString\(\)\.padStart\(2, '0'\)\}`;[\s\S]*?\};/;

file = file.replace(
  stateBlockRegex,
  `const {
    selectedMinutes,
    secondsLeft,
    isRunning,
    completedSessions,
    totalDonatedMinutes,
    handleSelectMinutes,
    handleToggleTimer,
    handleReset,
    formatTime,
  } = useSupportStopwatch();`
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
console.log("SupportStopwatchWidget patched logic into hook.");
