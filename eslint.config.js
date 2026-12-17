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
    ignores: ["src/lib/firebase.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "firebase/messaging",
              message: "⚠️ حظر معماري: يُمنع استيراد firebase/messaging في عميل المتصفح؛ التنبيهات تعمل عبر Service Worker الموحد."
            }
          ],
          patterns: [
            {
              group: ["firebase/*"],
              message: "⚠️ حظر معماري: يُحظر استيراد حزم firebase/* مباشرة في كود الواجهة أو الخطافات."
            }
          ]
        }
      ]
    }
  }
);
