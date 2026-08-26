const fs = require('fs');
let file = fs.readFileSync('src/components/PublisherPortalView.tsx', 'utf-8');

const importReplacement = "import { usePublisherPortalLogic } from '../hooks/usePublisherPortalLogic';\nimport {  UserCheck";
file = file.replace("import {\n  UserCheck", importReplacement);

const logicStart = "  const isAr = lang === 'ar';";
const logicEnd = "  const sovereignValidationStages = \\[\n";

const regex = new RegExp(logicStart + "[\\s\\S]*?(?=" + logicEnd + ")", "m");

const hookCall = `  const isAr = lang === 'ar';
  const {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    loggedInPublisher,
    loginIdentifier,
    setLoginIdentifier,
    loginAccessCode,
    setLoginAccessCode,
    loginError,
    loginSuccessMsg,
    submittedSuccess,
    formError,
    isSubmitting,
    formData,
    setFormData,
    showOwnerDevModal,
    setShowOwnerDevModal,
    handleOwnerQuickLogin,
    handleLoginSubmit,
    handleSubmit,
    handleLogout
  } = usePublisherPortalLogic({ publishers, setPublishers, lang });

`;

file = file.replace(regex, hookCall);

fs.writeFileSync('src/components/PublisherPortalView.tsx', file);
console.log("Patched PublisherPortalView.tsx.");
