import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    rules: {
      // Enforce the "no raw Prisma object to client" boundary at the lint
      // level for the app/api routing surface: importing @prisma/client
      // outside the repository layer is a governance violation, not a
      // style preference.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/generated/prisma/*", "@/generated/prisma"],
              message:
                "Do not import the generated Prisma client outside src/server/repositories. Use repositories + DTOs instead.",
            },
            {
              group: ["@/lib/db/client"],
              message:
                "Do not import the Prisma client singleton outside src/server/repositories. Call a repository function instead.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/server/repositories/**/*.ts", "src/lib/db/**/*.ts"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    ignores: [".next/**", "node_modules/**", "tests/e2e/**"],
  },
];

export default eslintConfig;
