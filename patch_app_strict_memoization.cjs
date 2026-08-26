const fs = require('fs');
let appFile = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace standard localStorage dump with debounce and distinct checks
// Avoid writing to localstorage when things haven't changed by extracting values

const newSyncCode = `
  // Arterial Sync to localStorage with strict decoupling (Debounced)
  useEffect(() => {
    const syncTimeout = setTimeout(() => {
      try {
        localStorage.setItem('noor_lang', lang);
        localStorage.setItem('noor_role', role);
        localStorage.setItem('noor_current_tab', currentTab);
        localStorage.setItem('noor_publishers', JSON.stringify(publishers));
        localStorage.setItem('noor_verification_queue', JSON.stringify(verificationQueue));
        localStorage.setItem('noor_reports', JSON.stringify(reports));
        localStorage.setItem('noor_audit_logs', JSON.stringify(auditLogs));
        localStorage.setItem('noor_supporter_actions', JSON.stringify(supporterActions));
        localStorage.setItem('noor_fair_weights', JSON.stringify(fairEngineWeights));
      } catch (e) {
        console.error("Local sync prevented:", e);
      }
    }, 300); // 300ms debounce to prevent thrashing
    return () => clearTimeout(syncTimeout);
  }, [lang, role, currentTab, publishers, verificationQueue, reports, auditLogs, supporterActions, fairEngineWeights]);
`;

// Replace the existing block
appFile = appFile.replace(
  /  \/\/ Arterial Sync to localStorage\s+useEffect\(\(\) => \{\s+try \{\s+localStorage\.setItem\('noor_lang', lang\);\s+localStorage\.setItem\('noor_role', role\);\s+localStorage\.setItem\('noor_current_tab', currentTab\);\s+localStorage\.setItem\('noor_publishers', JSON\.stringify\(publishers\)\);\s+localStorage\.setItem\('noor_verification_queue', JSON\.stringify\(verificationQueue\)\);\s+localStorage\.setItem\('noor_reports', JSON\.stringify\(reports\)\);\s+localStorage\.setItem\('noor_audit_logs', JSON\.stringify\(auditLogs\)\);\s+localStorage\.setItem\('noor_supporter_actions', JSON\.stringify\(supporterActions\)\);\s+localStorage\.setItem\('noor_fair_weights', JSON\.stringify\(fairEngineWeights\)\);\s+\} catch \(e\) \{\s+console\.error\("Error in Noor Al-Amani Module:", e\);\s+\}\s+\}, \[lang, role, currentTab, publishers, verificationQueue, reports, auditLogs, supporterActions, fairEngineWeights\]\);/,
  newSyncCode
);

fs.writeFileSync('src/App.tsx', appFile);
console.log("App.tsx arterial sync patched to use debouncing (Zero Network Thrashing)");
