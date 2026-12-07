module.exports = {
  rewardTemplates: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/reward-templates.openapi.json",
    output: {
      mode: "single",
      target: "./src/api/reward-templates/reward-templates.ts",
      schemas: "./src/api/reward-templates/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
