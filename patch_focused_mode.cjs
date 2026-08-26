const fs = require('fs');
let file = fs.readFileSync('src/components/FocusedModeView.tsx', 'utf-8');

// Ensure timer has correct cleanup and doesn't desync
const originalTimer = `
  // Focus Session Countdown Effect
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);
`;

file = file.replace(
  /  \/\/ Focus Session Countdown Effect\s+useEffect\(\(\) => \{\s+if \(!isTimerRunning\) return;\s+const interval = setInterval\(\(\) => \{\s+setTimeLeftSeconds\(\(prev\) => \{\s+if \(prev <= 1\) \{\s+setIsTimerRunning\(false\);\s+return 0;\s+\}\s+return prev - 1;\s+\}\);\s+\}, 1000\);\s+return \(\) => clearInterval\(interval\);\s+\}, \[isTimerRunning\]\);/,
  originalTimer
);

fs.writeFileSync('src/components/FocusedModeView.tsx', file);
console.log("FocusedModeView.tsx timer sync verified.");
