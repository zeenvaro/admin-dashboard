import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs.map(config => {
    const hasTsPlugin = config.plugins && (config.plugins["@typescript-eslint"] || config.plugins["typescript-eslint"]);
    const hasTsRules = config.rules && Object.keys(config.rules).some(key => key.startsWith("@typescript-eslint/"));
    if (config.rules && (hasTsPlugin || hasTsRules)) {
      return {
        ...config,
        rules: {
          ...config.rules,
          "@typescript-eslint/no-explicit-any": "warn",
          "@typescript-eslint/no-unused-vars": "warn",
          "@typescript-eslint/ban-ts-comment": "warn"
        }
      };
    }
    return config;
  }),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".netlify/**",
    ".vercel/**",
    "scratch/**",
  ]),
]);

export default eslintConfig;
