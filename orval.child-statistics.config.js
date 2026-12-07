module.exports = {
  childStatistics: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/child-statistics.openapi.json",
    output: {
      target: "./src/api/child-statistics/child-statistics.ts",
      schemas: "./src/api/child-statistics/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
