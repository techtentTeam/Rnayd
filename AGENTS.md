# Noor Al-Amani Platform - Agents & Gemini Developer Directives

## العقيدة الهندسية والتشغيلية الجوهرية لمنصة نور الأماني (Humanitarian Content Directory System - HCDS)
**[CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]**

### 1. التوصيف الهيكلي والقانوني للمنصة (Humanitarian Reference Platform & Information Mediator):
منصة نور الأماني هي **منصة مرجعية (Reference Platform)** تعمل كـ **وسيط معلوماتي (Information Mediator)** ونظام دليل إنساني لصناع المحتوى **(Humanitarian Content Directory System - HCDS)**، ولا تنتمي بأي شكل من الأشكال إلى منصات البث (Streaming) أو استضافة المحتوى (Content Hosting) أو زيادة المشاهدات المصطنعة (Traffic Farming).

### 2. حدود مسؤولية المنصة (Platform Responsibility Boundary):
تنتهي وظيفة "نور الأماني" حصرياً ومحدداً عند:
1. استقبال طلب تسجيل الناشر / صانع المحتوى الإنساني.
2. التحقق من بياناته وأدلته الميدانية ومستوى التوثيق.
3. تصنيف القناة ضمن التخصصات الإنسانية المناسبة.
4. إدراجها وفهرستها داخل قاعدة البيانات.
5. ترتيبها المرجعي وفق معايير خوارزمية العدالة (`FairScore`).
6. عرض الرابط الموثق وتسهيل وصول الداعمين إليه.
7. احتساب اختيار الداعم لفتح الرابط المرجعي بشكل محايد وآمن ومقاوم للتكرار الاحتيالي.

**مخطط حدود المسؤولية الهندسية:**
```text
الناشر / صانع المحتوى
         │
         ▼
نور الأماني (HCDS)
(فهرسة ── تصنيف ── تحقق ── ترتيب عادل ── دليل مرجعي)
         │
         ▼
اختيار الداعم الحر للرابط
         │
         ▼
المنصة الأصلية (YouTube, TikTok, Facebook, Twitch, Kick, Rumble, ...)
         │
         ▼
المشاهدة والاشتراك والتفاعل والتسييل المستقل داخل المنصة الأصلية
```

### 3. المبادئ الهندسية السيادية الثلاثة:
- **المبدأ الأول (عدم الاستضافة والربح):** نور الأماني لا يصنع المحتوى، ولا يستضيفه، ولا يعيد بثه، ولا يجمع أموالاً أو تبرعات، ولا يحقق الربح من المحتوى، بل يوفر مرجعاً منظماً ومحايداً يساعد الداعمين على الوصول إلى صناع المحتوى بسهولة وعدالة.
- **المبدأ الثاني (حياد المنصة الكامل):** نور الأماني لا يقرر من يجب دعمه، ولا يفرض توجيهاً قسرياً، بل يعرض جميع الناشرين المقبولين والموثقين وفق معايير شفافة، ويمنح الداعم حرية الاختيار والقرار الكاملة.
- **المبدأ الثالث (استقلال المنصات الأصلية):** تبقى جميع حقوق المحتوى، والإعلانات، والمشاهدات، والاشتراكات، والتعليقات، وسياسات تحقيق الدخل (Monetization) خاضعة بالكامل لسياسات المنصة الأصلية المالكة للمحتوى.

### 4. حظر كامل للدعم المالي المباشر أو جمع التبرعات النقدية:
منصة نور الأماني **ليست** منصة تبرعات مالية، و**لا** تجمع أموالاً، و**لا** تدير شحنات أو قوافل مادية، بل تمكن صناع المحتوى من تحقيق الاستقلالية والكرامة عبر التسييل الذاتي المستدام من المنصات العالمية المالكة للمحتوى مباشرة.

### 5. رادار التقارير والقرارات الإنسانية الدولية (UN Radar):
مؤشر استخباري لرصد إنذارات الأزمات الساخنة (WHO, OCHA, FAO IPC, UNHCR)، لفهرسة قنوات صناع المحتوى والمبادرات الميدانية التي تغطي تلك الأزمات وإبرازها في الدليل المرجعي للداعمين الباحثين عن تلك البؤر.

---

## DUMB INTERFACE CONSTRAINT (قيد الواجهات الغبية والتركيب العرضي المحض)
**(NA-DUMB-UI-CONSTRAINT-001 v1.0)**

لتضمين أعلى مستويات النقاء البرمجي والامتثال التام لدستور المعمارية السيادية لـ Noor Al-Amani Platform، يخضع الوكيل الذكي ومولدات الكود بالقوة الجبرية للمبادئ التالية:

1. **منع العمليات الجانبية داخل المكونات (No Side Effects in UI):**
   يُمنع منعاً باتاً كتابة أي عمليات جلب بيانات مباشرة (`fetch`, `axios`, `firebase/firestore`) أو معالجة منطق أعمال ثقيل (`Business Logic`) داخل مكونات واجهة المستخدم العرضية (`UI Components`).

2. **استقبال البيانات عبر الـ Props فقط (Strict Props-Only Data Flow):**
   يجب أن تستقبل المكونات العرضية بياناتها ونصوصها التفاعلية حصرياً من خلال الـ `Props` دون إنشاء حالات عالمية مستقلمة أو الاتصال بالخوادم ذاتياً.

3. **فصل المنطق في الخدمات والخطافات (Separation into Services & Custom Hooks):**
   أي منطق حسابي، أو معالجة معادلات محرك العدالة (`FairEngine`), أو التفاعل مع قاعدة البيانات الخلفية، يجب أن يتم عزله وتضمينه في خدمات منفصلة (`src/services/*`, `src/lib/*`) أو خطافات مخصصة (`Custom Hooks`).

4. **تفويض الأحداث (Event Delegation):**
   المكون العرضي لا يعالج أثر الحدث بنفسه ولا يغير الحالة العالمية، بل يمرر الحدث عبر دالة استدعاء راجعة (`Callback` / `onAction`) للمكون الأب أو يحث حدثاً عبر ناقل الأحداث السيادي (`eventBus`).

---

## SOVEREIGN PROTOCOLS COMPLIANCE
- **Protocol 88 (Zero-Waste & Resource Shield):** Strict local memoization with `useMemo` & `useCallback`, zero unnecessary server calls.
- **Protocol 43 (Loose Coupling):** Independent presentation modules decoupled from backend state logic.
- **Protocol 55 (Strict Operation Traceability & Sovereign Command Numbering):** Mandatory explicit sequential numbering (`[الأمر السيادي رقم X.Y]`) and complete audit tracing for all platform execution directives, state modifications, and UI updates.
- **NA-ADR Sovereign Directive:** Strict adherence to module independence (Publisher, Supporter, Jasmine, Dalal, Raeda, Verification, Ranking, Analytics, Governance).

## PROTOCOL 18: Sovereign Decoupling Protocol (بروتوكول 18: الفك السيادي والنزاهة المنطقية)
**[CMD-2026-0730-SOVEREIGN-INSTRUCTIONS-LOCK-102]**

- **Green Zone (UI Components):**
  1. No Firebase/Firestore or Auth imports inside `src/components`.
  2. Dumb UI Principle: Components must be blind to data origins. They only receive `Props` and render.
  3. No Logic in JSX: No mathematical calculations or business logic inside UI files. Logic must be called via sovereign hooks.
  4. No Invasive Imports: Components must not import helper functions from other components. Shared functions must be in `src/lib` or `src/utils`.

- **Yellow Zone (Hooks & Services):**
  1. Single Source of Truth (SSOT): All logic resides in centralized hooks/services.
  2. Standard JSON Contract: Hooks return standard JSON structures. Changing the backend shouldn't require touching a single UI pixel.
  3. Functional Independence: Hooks must be unit-testable without a browser or UI rendering.

**Strict AI Agent Accountability:**
- The AI Agent is strictly forbidden from injecting Firebase code or backend logic inside HTML/JSX files.
- The AI Agent must build sanitized bridges, services, and hooks that deliver ready-to-use data to the UI.

## PROTOCOL 19: Strict Folder Structure (الدستور المعماري للملفات)
**[CMD-2026-0730-ARCHITECTURE-BLUEPRINT-104]**
The AI Agent must strictly adhere to the project blueprint defined in `ARCHITECTURE.md`:
- **src/components/**: Dumb UI only.
- **src/services/**: Smart Logic, API calls, and Firebase logic.
- **src/hooks/**: Custom Hooks.
- **src/lib/**: Utils and helpers.
- Never place business logic inside UI components.

## PROTOCOL 20: Database Sterilization (المكنسة البرمجية)
**[CMD-2026-0730-CRON-JOB-STERILIZATION-108]**
The AI Agent must implement and maintain background cron jobs (المكنسة البرمجية) to automatically purge dead records, expired sessions, cancelled trips, and old notifications to ensure database index optimization and system performance.

---

## قانون الاستخدام السيادي المطلق للبكسلات ومساحات الشاشة وحظر إهدارها
**(Zero-Wasted-Pixel & Full-Screen PWA Supremacy Law)**
**[CMD-2026-0828-SOVEREIGN-PIXEL-SUPREMACY-LAW-001]**
**مستوى الصلاحية:** أمر سيادي دائم وإلزامي صادر من القيادة العليا يحكم وكيل جوجل ستوديو وكافة أسطر كود الواجهات طوال فترة تطوير المنصة.

### 1. الاستغلال المطلق لمساحة الشاشة (100% Screen Real Estate Optimization):
- يُحظر منعاً باتاً ترك هوامش داخلية زائدة (Excessive Padding/Margin)، أو حواف مهدرة، أو مساحات خالية غير مبررة في واجهات التطبيق.
- يجب أن تتمدد عناصر الواجهة (Layouts, Cards, Grid System) لتملأ كل بكسل متاح على الشاشة بعرض كامل (100%)، مع الحفاظ على التناسق البصري السلس والمريح لسائقي الشاحنات وأصحاب البضائع أثناء القيادة أو الاستخدام السريع.

### 2. قانون ملء الشاشة المطلق لأجهزة أبل والأندرويد (Standalone Viewport Lock):
- التوظيف الإلزامي لخاصية `"display": "standalone"` في ملف `manifest.json` وضبط الـ Viewport لـ `viewport-fit=cover` لضمان إلغاء شريط المتصفح العلوي والسفلي بالكامل، وتحويل التطبيق ليعمل كملء شاشة حقيقي (True Full-Screen) يستغل مساحة الجهاز حتى حواف الشاشة (Edge-to-Edge).

### 3. حظر الحشوات العشوائية والمكونات الضخمة (Compact & Dense Information Density):
- يجب تصميم كروت الأحمال، أزرار تأكيد الاستلام (OTP)، وقوائم البضائع بمساحات مدمجة، ذكية، وعالية الكثافة المعلوماتية، تمنع الحاجة للتمرير المفرط (Excessive Scrolling) وتتيح للمستخدم رؤية البيانات الحرجة بنظرة واحدة ودون إهدار مساحة البكسلات.

### البنود التنفيذية الثلاثة الملزمة:
- **البند الأول:** يلتزم وكيل الذكاء الاصطناعي (Google Studio) التزاماً كلياً وصارماً بتصميم أكواد الواجهات وفق معيار (Zero-Wasted-Pixel)، بحيث يتم استغلال كل بكسل على شاشات الهواتف الذكية بأعلى كفاءة تشغيلية.
- **البند الثاني:** أي كود واجهة يحتوي على هوامش ضخمة، حواف مهدرة، أو يفشل في استغلال مساحة الشاشة الكاملة بوضع Standalone يُعتبر كوداً مرفوضاً وغير معتمد برمجياً.
- **البند الثالث:** يُعد هذا القانون جزءاً لا يتجزأ من الذاكرة الدائمة للوكيل، ودستوراً أبدياً لا يجوز الحياد عنه في أي مرحلة من مراحل كتابة كود الواجهات.
