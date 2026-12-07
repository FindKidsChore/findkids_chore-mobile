module.exports = {
  pushPreferences: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/push-preferences.openapi.json",
    output: {
      target: "./src/api/push-preferences/push-preferences.ts",
      schemas: "./src/api/push-preferences/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
