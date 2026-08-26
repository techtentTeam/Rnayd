const fs = require('fs');
let file = fs.readFileSync('src/components/SupportStopwatchWidget.tsx', 'utf-8');

file = file.replace(
  "import React, { useState, useEffect } from 'react';",
  "import React, { useState, useEffect } from 'react';\nimport { useSupporterBadges } from '../hooks/useSupporterBadges';"
);

file = file.replace(
  /  \/\/ Badge Logic[\s\S]*?progressToNextBadge = Math\.min\(100,[\s\S]*?\* 100\);/,
  "  const { calculatedViews, badgeTitle, badgeIcon, progressToNextBadge } = useSupporterBadges(totalDonatedMinutes, completedSessions, supportedChannelsCount, isAr);"
);

fs.writeFileSync('src/components/SupportStopwatchWidget.tsx', file);
console.log("SupportStopwatchWidget patched for Loose Coupling.");
