module.exports = {
  callActions: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/call-actions.openapi.json",
    output: {
      target: "./src/api/call-actions/call-actions.ts",
      schemas: "./src/api/call-actions/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
