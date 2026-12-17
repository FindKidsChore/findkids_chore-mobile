module.exports = {
  achievements: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/achievements.openapi.json",
    output: {
      mode: "single",
      target: "./src/api/achievements/achievements.ts",
      schemas: "./src/api/achievements/schemas",
      client: "react-query",
      prettier: true,
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
