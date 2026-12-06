module.exports = {
  chores: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/chores.openapi.json",
    output: {
      mode: "single",
      target: "./src/api/chores-management/chores-management.ts",
      schemas: "./src/api/chores-management/schemas",
      client: "react-query",
      prettier: true,
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
