module.exports = {
  language: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/language.openapi.json",
    output: {
      target: "./src/api/language/language.ts",
      schemas: "./src/api/language/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
