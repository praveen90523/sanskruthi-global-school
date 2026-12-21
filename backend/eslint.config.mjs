import tseslint from "typescript-eslint";

export default [
  { ignores: ["dist/**", "uploads/**"] },
  ...tseslint.configs.recommended.map(config => ({
    ...config,
    files: ["src/**/*.ts", "scripts/**/*.ts", "tests/**/*.ts"],
  })),
];
