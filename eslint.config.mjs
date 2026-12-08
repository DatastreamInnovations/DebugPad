import nextConfig from "eslint-config-next";

/**
 * eslint-config-next registers eslint-plugin-jsx-a11y but enables only six
 * of its rules, as warnings. These are the ones this project treats as
 * errors, so an accessibility regression fails CI instead of scrolling past.
 */
const a11yRules = Object.fromEntries(
  [
    "alt-text",
    "anchor-has-content",
    "aria-props",
    "aria-proptypes",
    "aria-role",
    "aria-unsupported-elements",
    "click-events-have-key-events",
    "heading-has-content",
    "html-has-lang",
    "interactive-supports-focus",
    "label-has-associated-control",
    "mouse-events-have-key-events",
    "no-access-key",
    "no-autofocus",
    "no-distracting-elements",
    "no-noninteractive-element-interactions",
    "no-redundant-roles",
    "no-static-element-interactions",
    "role-has-required-aria-props",
    "role-supports-aria-props",
    "scope",
    "tabindex-no-positive",
  ].map((rule) => [`jsx-a11y/${rule}`, "error"]),
);

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...nextConfig,
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: a11yRules,
  },
  {
    ignores: ["out/", ".next/", "infra/"],
  },
];

export default config;
