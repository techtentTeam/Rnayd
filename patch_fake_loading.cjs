const fs = require('fs');

// Patch HomeScreenView.tsx
let homeScreen = fs.readFileSync('src/components/HomeScreenView.tsx', 'utf-8');

homeScreen = homeScreen.replace(
  /  const \[internalLoading, setInternalLoading\] = React\.useState\(true\);\s*React\.useEffect\(\(\) => \{\s*\/\/ Simulate a brief initialization phase to ensure smooth rendering of complex widgets\s*const timer = setTimeout\(\(\) => \{\s*setInternalLoading\(false\);\s*\}, 600\);\s*return \(\) => clearTimeout\(timer\);\s*\}, \[\]\);/g,
  ""
);

homeScreen = homeScreen.replace(
  /  if \(isLoading \|\| internalLoading\) \{/g,
  "  if (isLoading) {"
);

fs.writeFileSync('src/components/HomeScreenView.tsx', homeScreen);

// Patch useSupporterActions.ts
let supporterHooks = fs.readFileSync('src/hooks/useSupporterActions.ts', 'utf-8');

const targetHook = `      // التغذية العكسية الحية الهادئة (Subtle UI Feedback)
      setTimeout(() => {
        // حقن sessionId إن لم يكن موجوداً
        const finalAction: SupporterAction = {
          ...action,
          sessionId: action.sessionId || 'session-local-1' // استبدل بمعرف الجلسة الحقيقي
        };

        originalOnRecordAction(finalAction);
        
        // إبلاغ محرك العدالة بشكل منفصل
        eventBus.publish('PUBLISHER_VISITED', { publisherId: action.publisherId });

        setLoadingActionId(null);
        setSuccessActionId(action.publisherId);

        // إخفاء حالة النجاح الهادئة بعد فترة قصيرة
        setTimeout(() => {
          setSuccessActionId(null);
        }, 1500);
      }, 300); // محاكاة الشبكة`;

const replacementHook = `      // التنفيذ الفوري الحقيقي (True Execution) دون تزييف شبكي
      const finalAction: SupporterAction = {
        ...action,
        sessionId: action.sessionId || 'session-local-1'
      };

      originalOnRecordAction(finalAction);
      
      // إبلاغ محرك العدالة بشكل منفصل
      eventBus.publish('PUBLISHER_VISITED', { publisherId: action.publisherId });

      setSuccessActionId(action.publisherId);
      setTimeout(() => {
        setSuccessActionId(null);
      }, 1500);`;

supporterHooks = supporterHooks.replace(targetHook, replacementHook);
fs.writeFileSync('src/hooks/useSupporterActions.ts', supporterHooks);
