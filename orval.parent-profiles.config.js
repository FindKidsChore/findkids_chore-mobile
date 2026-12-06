module.exports = {
  parentProfiles: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/parent-profiles.openapi.json",
    output: {
      target: "./src/api/parent-profiles/parent-profiles.ts",
      schemas: "./src/api/parent-profiles/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
