const fs = require('fs');
let file = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add lazy imports for the new views
const lazyImports = `const AdminPortalView = React.lazy(() => import('./components/AdminPortalView').then(module => ({ default: module.AdminPortalView })));
const ContentSupporterRegistrationView = React.lazy(() => import('./components/ContentSupporterRegistrationView').then(module => ({ default: module.ContentSupporterRegistrationView })));
const ContentSupporterPortalView = React.lazy(() => import('./components/ContentSupporterPortalView').then(module => ({ default: module.ContentSupporterPortalView })));`;

file = file.replace(
  "const AdminPortalView = React.lazy(() => import('./components/AdminPortalView').then(module => ({ default: module.AdminPortalView })));",
  lazyImports
);

// 2. Add the views to the switch case
const viewLogic = `        {currentTab === 'contentSupporterRegister' && (
          <SectorErrorBoundary moduleName="ContentSupporterRegistrationView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterRegistrationView
                lang={lang}
                onRegisterSuccess={() => {
                  setRole('CONTENT_SUPPORTER');
                  handleTabChange('contentSupporter');
                }}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}
        {currentTab === 'contentSupporter' && (
          <SectorErrorBoundary moduleName="ContentSupporterPortalView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterPortalView
                lang={lang}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}`;

// Insert right before AdminPortalView rendering
const adminViewString = `        {currentTab === 'admin' && (`;
file = file.replace(adminViewString, viewLogic + '\n' + adminViewString);

fs.writeFileSync('src/App.tsx', file);
