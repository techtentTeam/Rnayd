import tseslint from 'typescript-eslint';

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    rules: {
      "no-empty": ["error", { "allowEmptyCatch": false }],
      "@typescript-eslint/no-empty-function": ["error", { "allow": ["constructors", "arrowFunctions"] }],
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "off"
    },
  },
  {
    files: ["src/components/**/*", "src/components/**/*.tsx", "src/components/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "firebase/app",
              message: "⚠️ توقف! لا يجوز استدعاء Firebase مباشرة في المكونات الغبية. استخدم الخدمات في src/services."
            },
            {
              name: "firebase/firestore",
              message: "⚠️ خطأ في المعمارية: الواجهة يجب ألا تعرف شيئاً عن قواعد البيانات. استخدم Hook من src/hooks."
            },
            {
              name: "firebase/messaging",
              message: "⚠️ خطأ في المعمارية: يُحظر استيراد firebase/messaging داخل مكونات الواجهة الغبية."
            },
            {
              name: "axios",
              message: "⚠️ خطأ في المعمارية: يحظر استدعاء axios داخل مكونات الواجهة (Dumb UI). استخدم طبقة الخدمات src/services/apiAdapter.ts."
            },
            {
              name: "@prisma/client",
              message: "⚠️ خطأ جسيم: يحظر استيراد قواعد البيانات Prisma داخل المكونات العرضية. تعامل حصرياً عبر طبقة الخدمات والـ Props."
            }
          ],
          patterns: [
            {
              group: ["**/firebaseConfigs", "firebase/*", "**/server/*"],
              message: "المكونات يجب أن تكون Dumb. انقل هذا المنطق إلى طبقة الـ Services."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "firebase/messaging",
              message: "⚠️ حظر معماري: يُمنع استيراد firebase/messaging في عميل المتصفح؛ التنبيهات تعمل عبر Service Worker الموحد."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    ignores: ["src/lib/firebase.ts", "src/**/__tests__/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "firebase/messaging",
              message: "⚠️ حظر معماري: يُمنع استيراد firebase/messaging في عميل المتصفح؛ التنبيهات تعمل عبر Service Worker الموحد."
            },
            {
              name: "express",
              message: "⚠️ حظر معماري (SBC): يُمنع استيراد express داخل طبقة Frontend (src/)."
            },
            {
              name: "pg",
              message: "⚠️ حظر معماري (SBC): يُمنع استيراد محرك قواعد البيانات pg داخل طبقة Frontend (src/)."
            },
            {
              name: "drizzle-kit",
              message: "⚠️ حظر معماري (SBC): يُمنع استيراد drizzle-kit داخل طبقة Frontend (src/)."
            }
          ],
          patterns: [
            {
              group: ["firebase/*", "firebase-admin*", "drizzle-orm*"],
              message: "⚠️ حظر معماري (SBC): يُحظر استيراد حزم firebase/* أو firebase-admin* أو drizzle-orm* مباشرة في كود الواجهة أو الخطافات."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["shared/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ متماثلة ونقية ويُحظر استيراد React داخلها."
            },
            {
              name: "react-dom",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ متماثلة ونقية ويُحظر استيراد react-dom داخلها."
            },
            {
              name: "axios",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ لا تستدعي عملاء الشبكة."
            },
            {
              name: "@prisma/client",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ لا تستدعي قواعد البيانات."
            },
            {
              name: "express",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ لا تستدعي أطر الخادم."
            },
            {
              name: "pg",
              message: "⚠️ حظر معماري (SBC): طبقة shared/ لا تستدعي محركات قواعد البيانات."
            }
          ],
          patterns: [
            {
              group: ["**/src/*", "**/src", "../src/*", "../../src/*", "**/server/*", "**/server", "../server/*", "../../server/*", "firebase/*", "firebase-admin*", "drizzle-orm*"],
              message: "⚠️ حظر معماري (SBC): طبقة shared/ لا يجوز لها الاستيراد من src/ أو server/ أو حزم البنية التحتية."
            }
          ]
        }
      ]
    }
  }
);

