import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// Which components each component may import. Defined in architecture/system/components.md
const ALLOWED_IMPORTS = {
  core: [],
  themes: ["core"],
  layout: ["core", "themes"],
  viewer: ["core", "layout"],
  storage: ["core"],
  exporters: ["core", "layout", "viewer"],
  app: ["core", "themes", "viewer", "storage", "exporters"],
};
const components = Object.keys(ALLOWED_IMPORTS);

const componentRules = components.map((component) => {
  const forbidden = components.filter(
    (other) => other !== component && !ALLOWED_IMPORTS[component].includes(other),
  );
  const patterns = [
    {
      regex: `^\\.{1,2}/(.*/)?(${forbidden.join("|")})(/|$)`,
      message: `${component} may not import this. See architecture/system/components.md.`,
    },
  ];
  if (component !== "app") {
    patterns.push({ regex: "^react(-dom)?(/|$)", message: "Only app may use React." });
  }
  return {
    files: [`src/${component}/**/*.{ts,tsx}`],
    rules: { "no-restricted-imports": ["error", { patterns }] },
  };
});

export default defineConfig(
  globalIgnores(["dist", "coverage", "playwright-report", "test-results"]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // Allows leaving a property out with `const { unwanted: _unwanted, ...rest } = object`
      "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
    },
  },
  { files: ["src/app/**/*.{ts,tsx}"], extends: [reactHooks.configs.flat.recommended] },
  ...componentRules,
);
