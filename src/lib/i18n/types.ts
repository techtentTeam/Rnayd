export interface TranslationSchema {
  // Navigation & Header
  platformName: string;
  platformSubtitle: string;
  heroTitle: string;
  heroDescription: string;
  corePlatform: string;
  jasmineSector: string;
  dalalSector: string;
  raedaSector: string;
  publisherSystem: string;
  supporterSystem: string;
  adminPortal: string;
  analyticsSystem: string;
  aiAssistant: string;
  gazaPilotBadge: string;
  pwaInstall: string;
  role: string;
  roleSupporter: string;
  rolePublisher: string;
  roleAdmin: string;
  roleAuditor: string;

  // Core Platform & Publisher Directory
  publishersDirectoryTitle: string;
  searchPlaceholder: string;
  filterCategory: string;
  filterPlatform: string;
  filterStage: string;
  fairEngineSorting: string;
  visitCountSorting: string;
  mostVisitedSorting: string;
  newestSorting: string;
  verificationSorting: string;
  publisherCount: string;
  openChannelLink: string;
  outboundNoticeTitle: string;
  outboundNoticeDesc: string;
  confirmOutbound: string;
  cancel: string;
  totalOutboundVisits: string;
  lastImpression: string;
  verifiedPublisher: string;
  reportsCountLabel: string;
  fairOpportunityScore: string;
  tuneFairWeights: string;
  sortByLabel: string;
  platformFilterLabel: string;
  liveDynamicRanking: string;
  viewFairScoreLog: string;
  directRedirectionPolicy: string;
  fairnessTransparencyLogTitle: string;
  currentFairScoreLabel: string;
  fairnessLogDescription: string;
  initialFairnessReason: string;
  closeLog: string;

  // Sectors
  jasmineTitle: string;
  jasmineDesc: string;
  dalalTitle: string;
  dalalDesc: string;
  raedaTitle: string;
  raedaDesc: string;

  // Publisher Life Cycle & Management
  publisherManagementTitle: string;
  publisherManagementDesc: string;
  officialDataForVerification: string;
  defaultLocationGaza: string;
  verificationPendingSubscribers: string;
  lifecycleTitle: string;
  stage1: string;
  stage2: string;
  stage3: string;
  stage4: string;
  stage5: string;
  stage6: string;
  stage7: string;
  stage8: string;
  stage1Desc: string;
  stage2Desc: string;
  stage3Desc: string;
  stage4Desc: string;
  stage5Desc: string;
  stage6Desc: string;
  stage7Desc: string;
  stage8Desc: string;

  // Supporter Navigation
  supporterPortalTitle: string;
  supporterPortalDesc: string;
  threeStepGuideTitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  filterByRegion: string;
  filterByCategory: string;
  allRegions: string;

  // Fair Opportunity Engine
  fairEngineTitle: string;
  fairEngineDesc: string;
  visitsWeightLabel: string;
  verificationWeightLabel: string;
  reportPenaltyWeightLabel: string;
  recencyWeightLabel: string;
  lifecycleWeightLabel: string;
  recalculateScores: string;
  resetDefaultWeights: string;

  // Verification & Governance
  verificationTitle: string;
  phoneVerified: string;
  emailVerified: string;
  urlValid: string;
  dataCompleteness: string;
  approvePublisher: string;
  rejectPublisher: string;
  requestInfo: string;

  // Analytics
  analyticsTitle: string;
  totalPublishersCard: string;
  totalOutboundVisitsCard: string;
  dalalTransitionCard: string;
  raedaGraduatedCard: string;
  visitsByCategory: string;
  lifecycleDistribution: string;

  // Registration & Forms
  registerPublisherTitle: string;
  publisherNameInput: string;
  locationInput: string;
  descriptionInput: string;
  platformSelect: string;
  externalUrlInput: string;
  phoneInput: string;
  emailInput: string;
  categorySelect: string;
  submitApplication: string;
  successSubmitMessage: string;

  // Admin & Audit
  auditLogsTitle: string;
  reportQueueTitle: string;
  reporterType: string;
  reportReason: string;
  resolveReport: string;
  dismissReport: string;

  // AI Assistant
  aiModalTitle: string;
  aiPromptPlaceholder: string;
  askAI: string;
  aiThinking: string;

  // Focused Viewport
  focusedMode: string;
  focusedModeSubtitle: string;
  focusPreferences: string;
  nextChannel: string;
  prevChannel: string;
  randomChannel: string;
  sessionImpact: string;
  singleCardMode: string;
  compactGridMode: string;
  highNeedPriority: string;
  fairScorePriority: string;
  recentPriority: string;
  autoAdvanceOnSupport: string;
  minVerificationLevel: string;
  allTiers: string;
  goldAndPlatinum: string;
  platinumOnly: string;
  supportDirectly: string;
  noChannelsMatchFocus: string;
  resetFocusFilters: string;
  exitFocusedMode: string;
  keyboardNavigationTip: string;

  // Categories
  catFieldReporting: string;
  catReliefMedical: string;
  catShelterFood: string;
  catCivilRescue: string;
  catYouthResilience: string;
  catCommunityNews: string;
  catCrisisZone: string;
  catHumanitarianAid: string;
  catEcoInitiative: string;
  catInnovationHub: string;
}
