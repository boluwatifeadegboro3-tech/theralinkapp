import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

// jsx-a11y's recommended rules are downgraded from "error" to "warn" here:
// this codebase has ~294 files using custom `<div onClick>` patterns with
// no prior a11y linting, so turning them on as errors would fail `npm run
// lint` (and therefore CI) immediately across most of the app. Warnings
// still surface every violation in `npm run lint`'s output — including in
// CI logs — without blocking the build; tighten specific rules to "error"
// once the existing violations are fixed.
const a11yWarnings = Object.fromEntries(
  Object.entries(jsxA11y.flatConfigs.recommended.rules).map(([rule, severity]) => [
    rule,
    Array.isArray(severity) ? ["warn", ...severity.slice(1)] : "warn",
  ]),
);

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "jsx-a11y": jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...a11yWarnings,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
);
